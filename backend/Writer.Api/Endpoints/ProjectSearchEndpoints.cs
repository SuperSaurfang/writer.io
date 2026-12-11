using System.Security.Claims;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Writer.Api.Contracts;
using Writer.Api.Services;

namespace Writer.Api.Endpoints;

internal static class ProjectSearchEndpoints
{
    internal static WebApplication MapProjectSearchEndpoints(this WebApplication app)
    {
        app.MapGet(
                "/api/projects/{projectId:guid}/search",
                async Task<Results<
                    Ok<IReadOnlyList<ProjectSearchResultResponse>>,
                    NotFound,
                    UnauthorizedHttpResult,
                    BadRequest<ProblemDetails>>> (
                    Guid projectId,
                    [FromQuery] string? query,
                    ClaimsPrincipal principal,
                    IProjectSearchService searchService,
                    CancellationToken cancellationToken) =>
                {
                    var normalizedQuery = query is null
                        ? null
                        : string.Join(
                            ' ',
                            query.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries));
                    if (normalizedQuery is null || normalizedQuery.Length < 2 ||
                        normalizedQuery.Length > 100)
                    {
                        return TypedResults.BadRequest(new ProblemDetails
                        {
                            Title = "The search query must contain between 2 and 100 characters.",
                            Status = StatusCodes.Status400BadRequest,
                        });
                    }

                    if (!Guid.TryParse(
                            principal.FindFirstValue(ClaimTypes.NameIdentifier),
                            out var userId))
                    {
                        return TypedResults.Unauthorized();
                    }

                    var results = await searchService.SearchAsync(
                        userId,
                        projectId,
                        normalizedQuery,
                        cancellationToken);
                    return results is null
                        ? TypedResults.NotFound()
                        : TypedResults.Ok(results);
                })
            .RequireAuthorization()
            .WithTags("Search")
            .WithName("SearchProject")
            .WithSummary("Search chapter and character content in a project")
            .WithDescription("Searches only a project owned by the authenticated user.")
            .Produces<IReadOnlyList<ProjectSearchResultResponse>>(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status401Unauthorized);

        return app;
    }
}
