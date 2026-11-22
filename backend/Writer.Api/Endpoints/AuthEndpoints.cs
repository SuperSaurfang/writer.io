using System.Security.Claims;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.Google;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Writer.Api.Contracts;
using Writer.Api.Services;

namespace Writer.Api.Endpoints;

internal static class AuthEndpoints
{
    internal const string ExternalCookieScheme = "ExternalCookie";

    private const string GoogleProvider = "Google";
    private const string GooglePictureClaim = "picture";

    internal static WebApplication MapAuthEndpoints(this WebApplication app, Uri frontendBaseUrl)
    {
        var group = app.MapGroup("/api/auth").WithTags("Authentication");

        group.MapGet("/google/login", (IConfiguration configuration) => StartGoogleLogin(configuration))
            .AllowAnonymous()
            .WithName("StartGoogleLogin")
            .WithSummary("Start Google sign-in or registration")
            .WithDescription("Redirects the user to Google. A new local account is created on the first successful sign-in.")
            .Produces(StatusCodes.Status302Found)
            .ProducesProblem(StatusCodes.Status503ServiceUnavailable);

        group.MapGet("/google/callback", async Task<Results<UnauthorizedHttpResult, RedirectHttpResult>> (
                HttpContext context,
                IUserAccountService userAccountService,
                CancellationToken cancellationToken) =>
            {
                var externalResult = await context.AuthenticateAsync(ExternalCookieScheme);
                if (!externalResult.Succeeded || externalResult.Principal is null)
                {
                    await context.SignOutAsync(ExternalCookieScheme);
                    return TypedResults.Unauthorized();
                }

                var user = await userAccountService.SignInWithExternalIdentityAsync(
                    GoogleProvider,
                    externalResult.Principal,
                    cancellationToken);
                await context.SignOutAsync(ExternalCookieScheme);
                if (user is null)
                {
                    return TypedResults.Unauthorized();
                }

                var claims = new List<Claim>
                {
                    new(ClaimTypes.NameIdentifier, user.Id.ToString()),
                };
                if (!string.IsNullOrWhiteSpace(user.DisplayName))
                {
                    claims.Add(new Claim(ClaimTypes.Name, user.DisplayName));
                }
                if (!string.IsNullOrWhiteSpace(user.Email))
                {
                    claims.Add(new Claim(ClaimTypes.Email, user.Email));
                }
                var pictureUrl = GetHttpsPictureUrl(externalResult.Principal);
                if (pictureUrl is not null)
                {
                    claims.Add(new Claim(GooglePictureClaim, pictureUrl));
                }

                var identity = new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme);
                await context.SignInAsync(
                    CookieAuthenticationDefaults.AuthenticationScheme,
                    new ClaimsPrincipal(identity));
                return TypedResults.Redirect(frontendBaseUrl.ToString());
            })
            .AllowAnonymous()
            .WithName("CompleteGoogleLogin")
            .WithSummary("Complete Google sign-in and create an account on first login")
            .WithDescription("Consumes the short-lived external authentication cookie, persists the account, and issues the application session cookie.")
            .Produces(StatusCodes.Status302Found)
            .Produces(StatusCodes.Status401Unauthorized);

        group.MapGet("/antiforgery", (HttpContext context, IAntiforgery antiforgery) =>
            {
                var tokens = antiforgery.GetAndStoreTokens(context);
                return TypedResults.Ok(new AntiforgeryTokenResponse(
                    tokens.RequestToken ?? throw new InvalidOperationException("An antiforgery request token was not generated.")));
            })
            .AllowAnonymous()
            .WithName("GetAntiforgeryToken")
            .WithSummary("Get a request token for cookie-authenticated state changes")
            .Produces<AntiforgeryTokenResponse>(StatusCodes.Status200OK);

        group.MapGet("/me", async Task<Results<Ok<CurrentUserResponse>, UnauthorizedHttpResult>> (
                ClaimsPrincipal principal,
                IUserAccountService userAccountService,
                CancellationToken cancellationToken) =>
            {
                var idValue = principal.FindFirstValue(ClaimTypes.NameIdentifier);
                if (!Guid.TryParse(idValue, out var id))
                {
                    return TypedResults.Unauthorized();
                }

                var user = await userAccountService.GetByIdAsync(id, cancellationToken);
                return user is null
                    ? TypedResults.Unauthorized()
                    : TypedResults.Ok(new CurrentUserResponse(
                        user.Id,
                        user.Email,
                        user.DisplayName,
                        principal.FindFirstValue(GooglePictureClaim),
                        user.LastOpenedProjectId));
            })
            .RequireAuthorization()
            .WithName("GetCurrentUser")
            .WithSummary("Get the current user's account")
            .Produces<CurrentUserResponse>(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status401Unauthorized);

        group.MapPost("/logout", async Task<Results<NoContent, BadRequest<ProblemDetails>>> (
                HttpContext context,
                IAntiforgery antiforgery,
                CancellationToken cancellationToken) =>
            {
                cancellationToken.ThrowIfCancellationRequested();
                if (!await antiforgery.IsRequestValidAsync(context))
                {
                    return TypedResults.BadRequest(new ProblemDetails
                    {
                        Title = "A valid antiforgery token is required.",
                        Status = StatusCodes.Status400BadRequest,
                    });
                }

                await context.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
                return TypedResults.NoContent();
            })
            .RequireAuthorization()
            .WithName("Logout")
            .WithSummary("End the current user's session")
            .WithDescription("Requires the antiforgery request token from GET /api/auth/antiforgery.")
            .Produces(StatusCodes.Status204NoContent)
            .ProducesProblem(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status401Unauthorized);

        return app;
    }

    private static Results<ProblemHttpResult, ChallengeHttpResult> StartGoogleLogin(
        IConfiguration configuration)
    {
        if (string.IsNullOrWhiteSpace(configuration["Authentication:Google:ClientId"]) ||
            string.IsNullOrWhiteSpace(configuration["Authentication:Google:ClientSecret"]))
        {
            return TypedResults.Problem(
                title: "Google login is not configured.",
                statusCode: StatusCodes.Status503ServiceUnavailable);
        }

        var properties = new AuthenticationProperties
        {
            RedirectUri = "/api/auth/google/callback",
        };
        return TypedResults.Challenge(properties, [GoogleDefaults.AuthenticationScheme]);
    }

    private static string? GetHttpsPictureUrl(ClaimsPrincipal principal)
    {
        var pictureUrl = principal.FindFirstValue(GooglePictureClaim);
        return Uri.TryCreate(pictureUrl, UriKind.Absolute, out var uri) &&
            uri.Scheme == Uri.UriSchemeHttps
                ? uri.AbsoluteUri
                : null;
    }
}
