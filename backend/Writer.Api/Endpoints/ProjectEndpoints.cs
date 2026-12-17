using System.Security.Claims;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Writer.Api.Contracts;
using Writer.Api.Services;

namespace Writer.Api.Endpoints;

internal static class ProjectEndpoints
{
    internal static WebApplication MapProjectEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/projects")
            .WithTags("Projects")
            .RequireAuthorization();

        group.MapGet("/", async Task<Results<Ok<IReadOnlyList<ProjectResponse>>, UnauthorizedHttpResult>> (
                ClaimsPrincipal principal,
                IProjectService projectService,
                CancellationToken cancellationToken) =>
            {
                var userId = GetUserId(principal);
                if (userId is null)
                {
                    return TypedResults.Unauthorized();
                }

                var projects = await projectService.GetAllAsync(userId.Value, cancellationToken);
                return TypedResults.Ok(projects);
            })
            .WithName("GetProjects")
            .WithSummary("List the current user's projects")
            .WithDescription("Returns only projects owned by the authenticated user.")
            .Produces<IReadOnlyList<ProjectResponse>>(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status401Unauthorized);

        group.MapGet("/{projectId:guid}",
                async Task<Results<Ok<ProjectResponse>, NotFound, UnauthorizedHttpResult>> (
                    Guid projectId,
                    ClaimsPrincipal principal,
                    IProjectService projectService,
                    CancellationToken cancellationToken) =>
                {
                    var userId = GetUserId(principal);
                    if (userId is null)
                    {
                        return TypedResults.Unauthorized();
                    }

                    var project = await projectService.GetByIdAsync(
                        userId.Value,
                        projectId,
                        cancellationToken);
                    return project is null
                        ? TypedResults.NotFound()
                        : TypedResults.Ok(project);
                })
            .WithName("GetProjectById")
            .WithSummary("Get one of the current user's projects")
            .WithDescription("Returns the requested project only when it belongs to the authenticated user.")
            .Produces<ProjectResponse>(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status401Unauthorized);

        group.MapPut("/{projectId:guid}/last-opened",
                async Task<Results<
                    NoContent,
                    NotFound,
                    UnauthorizedHttpResult,
                    BadRequest<ProblemDetails>>> (
                    Guid projectId,
                    ClaimsPrincipal principal,
                    IProjectService projectService,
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

                    var updated = await projectService.MarkAsLastOpenedAsync(
                        userId.Value,
                        projectId,
                        cancellationToken);
                    return updated ? TypedResults.NoContent() : TypedResults.NotFound();
                })
            .WithName("MarkProjectAsLastOpened")
            .WithSummary("Remember a project as the current user's most recently opened project")
            .WithDescription("Updates the preference only when the project belongs to the authenticated user.")
            .Produces(StatusCodes.Status204NoContent)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status400BadRequest);

        group.MapPost("/", async Task<Results<
                Created<ProjectResponse>,
                UnauthorizedHttpResult,
                BadRequest<ProblemDetails>>> (
                CreateProjectRequest request,
                ClaimsPrincipal principal,
                IProjectService projectService,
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

                var project = await projectService.CreateAsync(userId.Value, request, cancellationToken);
                return TypedResults.Created($"/api/projects/{project.Id}", project);
            })
            .WithName("CreateProject")
            .WithSummary("Create a project for the current user")
            .WithDescription("Creates a project owned by the authenticated user.")
            .Produces<ProjectResponse>(StatusCodes.Status201Created)
            .Produces(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status400BadRequest);

        group.MapPut("/{projectId:guid}",
                async Task<Results<
                    Ok<ProjectResponse>,
                    NotFound,
                    UnauthorizedHttpResult,
                    BadRequest<ProblemDetails>>> (
                    Guid projectId,
                    UpdateProjectRequest request,
                    ClaimsPrincipal principal,
                    IProjectService projectService,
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

                    var project = await projectService.UpdateAsync(
                        userId.Value,
                        projectId,
                        request,
                        cancellationToken);
                    return project is null
                        ? TypedResults.NotFound()
                        : TypedResults.Ok(project);
                })
            .WithName("UpdateProject")
            .WithSummary("Update one of the current user's projects")
            .Produces<ProjectResponse>(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status400BadRequest);

        group.MapDelete("/{projectId:guid}",
                async Task<Results<
                    NoContent,
                    NotFound,
                    UnauthorizedHttpResult,
                    BadRequest<ProblemDetails>>> (
                    Guid projectId,
                    ClaimsPrincipal principal,
                    IProjectService projectService,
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

                    var deleted = await projectService.DeleteAsync(
                        userId.Value,
                        projectId,
                        cancellationToken);
                    return deleted ? TypedResults.NoContent() : TypedResults.NotFound();
                })
            .WithName("DeleteProject")
            .WithSummary("Delete one of the current user's projects")
            .WithDescription("Deletes the project only when it belongs to the authenticated user.")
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
