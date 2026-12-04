using System.Security.Claims;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Writer.Api.Contracts;
using Writer.Api.Services;

namespace Writer.Api.Endpoints;

internal static class CharacterEndpoints
{
    internal static WebApplication MapCharacterEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/projects/{projectId:guid}/characters")
            .WithTags("Characters")
            .RequireAuthorization();

        group.MapGet("/", async Task<Results<
                Ok<IReadOnlyList<CharacterResponse>>,
                NotFound,
                UnauthorizedHttpResult>> (
                Guid projectId,
                ClaimsPrincipal principal,
                ICharacterService characterService,
                CancellationToken cancellationToken) =>
            {
                var userId = GetUserId(principal);
                if (userId is null)
                {
                    return TypedResults.Unauthorized();
                }

                var characters = await characterService.GetAllAsync(
                    userId.Value,
                    projectId,
                    cancellationToken);
                return characters is null
                    ? TypedResults.NotFound()
                    : TypedResults.Ok(characters);
            })
            .WithName("GetProjectCharacters")
            .WithSummary("List characters in one of the current user's projects")
            .WithDescription("Returns characters only when the project belongs to the authenticated user.")
            .Produces<IReadOnlyList<CharacterResponse>>(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status401Unauthorized);

        group.MapGet("/{characterId:guid}",
                async Task<Results<
                    Ok<CharacterResponse>,
                    NotFound,
                    UnauthorizedHttpResult>> (
                    Guid projectId,
                    Guid characterId,
                    ClaimsPrincipal principal,
                    ICharacterService characterService,
                    CancellationToken cancellationToken) =>
                {
                    var userId = GetUserId(principal);
                    if (userId is null)
                    {
                        return TypedResults.Unauthorized();
                    }

                    var character = await characterService.GetByIdAsync(
                        userId.Value,
                        projectId,
                        characterId,
                        cancellationToken);
                    return character is null
                        ? TypedResults.NotFound()
                        : TypedResults.Ok(character);
                })
            .WithName("GetProjectCharacterById")
            .WithSummary("Get one character in a project")
            .WithDescription("Returns the character only when it and its project belong to the authenticated user.")
            .Produces<CharacterResponse>(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status401Unauthorized);

        group.MapPost("/", async Task<Results<
                Created<CharacterResponse>,
                NotFound,
                UnauthorizedHttpResult,
                BadRequest<ProblemDetails>>> (
                Guid projectId,
                CharacterRequest request,
                ClaimsPrincipal principal,
                ICharacterService characterService,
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

                var userId = GetUserId(principal);
                if (userId is null)
                {
                    return TypedResults.Unauthorized();
                }

                var character = await characterService.CreateAsync(
                    userId.Value,
                    projectId,
                    request,
                    cancellationToken);
                return character is null
                    ? TypedResults.NotFound()
                    : TypedResults.Created(
                        $"/api/projects/{projectId}/characters/{character.Id}",
                        character);
            })
            .WithName("CreateProjectCharacter")
            .WithSummary("Create a character in one of the current user's projects")
            .WithDescription("Creates a character only when the project belongs to the authenticated user.")
            .Produces<CharacterResponse>(StatusCodes.Status201Created)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status400BadRequest);

        group.MapPut("/{characterId:guid}",
                async Task<Results<
                    Ok<CharacterResponse>,
                    NotFound,
                    UnauthorizedHttpResult,
                    BadRequest<ProblemDetails>>> (
                    Guid projectId,
                    Guid characterId,
                    CharacterRequest request,
                    ClaimsPrincipal principal,
                    ICharacterService characterService,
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

                    var userId = GetUserId(principal);
                    if (userId is null)
                    {
                        return TypedResults.Unauthorized();
                    }

                    var character = await characterService.UpdateAsync(
                        userId.Value,
                        projectId,
                        characterId,
                        request,
                        cancellationToken);
                    return character is null
                        ? TypedResults.NotFound()
                        : TypedResults.Ok(character);
                })
            .WithName("UpdateProjectCharacter")
            .WithSummary("Update a character in one of the current user's projects")
            .WithDescription("Updates the character only when it and its project belong to the authenticated user.")
            .Produces<CharacterResponse>(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status400BadRequest);

        group.MapDelete("/{characterId:guid}",
                async Task<Results<
                    NoContent,
                    NotFound,
                    UnauthorizedHttpResult,
                    BadRequest<ProblemDetails>>> (
                    Guid projectId,
                    Guid characterId,
                    ClaimsPrincipal principal,
                    ICharacterService characterService,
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

                    var userId = GetUserId(principal);
                    if (userId is null)
                    {
                        return TypedResults.Unauthorized();
                    }

                    var deleted = await characterService.DeleteAsync(
                        userId.Value,
                        projectId,
                        characterId,
                        cancellationToken);
                    return deleted ? TypedResults.NoContent() : TypedResults.NotFound();
                })
            .WithName("DeleteProjectCharacter")
            .WithSummary("Delete a character from one of the current user's projects")
            .WithDescription("Deletes the character only when it and its project belong to the authenticated user.")
            .Produces(StatusCodes.Status204NoContent)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status400BadRequest);

        return app;
    }

    private static Guid? GetUserId(ClaimsPrincipal principal) =>
        Guid.TryParse(principal.FindFirstValue(ClaimTypes.NameIdentifier), out var userId)
            ? userId
            : null;
}
