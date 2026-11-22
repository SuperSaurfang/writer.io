using System.Security.Claims;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Writer.Api.Contracts;
using Writer.Api.Services;

namespace Writer.Api.Endpoints;

internal static class ChapterEndpoints
{
    internal static WebApplication MapChapterEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/projects/{projectId:guid}/books/{bookId:guid}/chapters")
            .WithTags("Chapters")
            .RequireAuthorization();

        group.MapGet("/{chapterId:guid}",
                async Task<Results<Ok<ChapterResponse>, NotFound, UnauthorizedHttpResult>> (
                    Guid projectId,
                    Guid bookId,
                    Guid chapterId,
                    ClaimsPrincipal principal,
                    IChapterService chapterService,
                    CancellationToken cancellationToken) =>
                {
                    var userId = GetUserId(principal);
                    if (userId is null)
                    {
                        return TypedResults.Unauthorized();
                    }

                    var chapter = await chapterService.GetByIdAsync(
                        userId.Value,
                        projectId,
                        bookId,
                        chapterId,
                        cancellationToken);
                    return chapter is null
                        ? TypedResults.NotFound()
                        : TypedResults.Ok(chapter);
                })
            .WithName("GetBookChapter")
            .WithSummary("Get a chapter and its Markdown content")
            .WithDescription("Returns a chapter only when it belongs to a book and project owned by the authenticated user.")
            .Produces<ChapterResponse>(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status401Unauthorized);

        group.MapPost("/", async Task<Results<
                Created<ChapterResponse>,
                NotFound,
                UnauthorizedHttpResult,
                BadRequest<ProblemDetails>>> (
                Guid projectId,
                Guid bookId,
                ChapterRequest request,
                ClaimsPrincipal principal,
                IChapterService chapterService,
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

                var chapter = await chapterService.CreateAsync(
                    userId.Value,
                    projectId,
                    bookId,
                    request,
                    cancellationToken);
                return chapter is null
                    ? TypedResults.NotFound()
                    : TypedResults.Created(
                        $"/api/projects/{projectId}/books/{bookId}/chapters/{chapter.Id}",
                        chapter);
            })
            .WithName("CreateBookChapter")
            .WithSummary("Create a chapter in one of the current user's books")
            .WithDescription("Creates a chapter with a separate display title and Markdown content.")
            .Produces<ChapterResponse>(StatusCodes.Status201Created)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status400BadRequest);

        group.MapPut("/{chapterId:guid}",
                async Task<Results<
                    Ok<ChapterResponse>,
                    NotFound,
                    UnauthorizedHttpResult,
                    BadRequest<ProblemDetails>>> (
                    Guid projectId,
                    Guid bookId,
                    Guid chapterId,
                    ChapterRequest request,
                    ClaimsPrincipal principal,
                    IChapterService chapterService,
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

                    var chapter = await chapterService.UpdateAsync(
                        userId.Value,
                        projectId,
                        bookId,
                        chapterId,
                        request,
                        cancellationToken);
                    return chapter is null
                        ? TypedResults.NotFound()
                        : TypedResults.Ok(chapter);
                })
            .WithName("UpdateBookChapter")
            .WithSummary("Update a chapter's title and Markdown content")
            .WithDescription("Updates a chapter only when its book and project belong to the authenticated user.")
            .Produces<ChapterResponse>(StatusCodes.Status200OK)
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
