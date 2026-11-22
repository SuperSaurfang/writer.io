using System.Security.Claims;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Writer.Api.Contracts;
using Writer.Api.Services;

namespace Writer.Api.Endpoints;

internal static class BookEndpoints
{
    internal static WebApplication MapBookEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/projects/{projectId:guid}/books")
            .WithTags("Books")
            .RequireAuthorization();

        group.MapGet("/", async Task<Results<Ok<IReadOnlyList<BookResponse>>, NotFound, UnauthorizedHttpResult>> (
                Guid projectId,
                ClaimsPrincipal principal,
                IBookService bookService,
                CancellationToken cancellationToken) =>
            {
                var userId = GetUserId(principal);
                if (userId is null)
                {
                    return TypedResults.Unauthorized();
                }

                var books = await bookService.GetAllAsync(userId.Value, projectId, cancellationToken);
                return books is null
                    ? TypedResults.NotFound()
                    : TypedResults.Ok(books);
            })
            .WithName("GetProjectBooks")
            .WithSummary("List books in one of the current user's projects")
            .WithDescription("Returns books only when the project belongs to the authenticated user.")
            .Produces<IReadOnlyList<BookResponse>>(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status401Unauthorized);

        group.MapGet("/{bookId:guid}",
                async Task<Results<Ok<BookResponse>, NotFound, UnauthorizedHttpResult>> (
                    Guid projectId,
                    Guid bookId,
                    ClaimsPrincipal principal,
                    IBookService bookService,
                    CancellationToken cancellationToken) =>
                {
                    var userId = GetUserId(principal);
                    if (userId is null)
                    {
                        return TypedResults.Unauthorized();
                    }

                    var book = await bookService.GetByIdAsync(
                        userId.Value,
                        projectId,
                        bookId,
                        cancellationToken);
                    return book is null
                        ? TypedResults.NotFound()
                        : TypedResults.Ok(book);
                })
            .WithName("GetProjectBookById")
            .WithSummary("Get one book in a project")
            .WithDescription("Returns the book only when both the book and its project belong to the authenticated user.")
            .Produces<BookResponse>(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status401Unauthorized);

        group.MapPost("/", async Task<Results<
                Created<BookResponse>,
                NotFound,
                UnauthorizedHttpResult,
                BadRequest<ProblemDetails>>> (
                Guid projectId,
                BookRequest request,
                ClaimsPrincipal principal,
                IBookService bookService,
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

                var book = await bookService.CreateAsync(
                    userId.Value,
                    projectId,
                    request,
                    cancellationToken);
                return book is null
                    ? TypedResults.NotFound()
                    : TypedResults.Created($"/api/projects/{projectId}/books/{book.Id}", book);
            })
            .WithName("CreateProjectBook")
            .WithSummary("Create a book in one of the current user's projects")
            .WithDescription("Creates a book only when the project belongs to the authenticated user.")
            .Produces<BookResponse>(StatusCodes.Status201Created)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status400BadRequest);

        group.MapPut("/{bookId:guid}",
                async Task<Results<
                    Ok<BookResponse>,
                    NotFound,
                    UnauthorizedHttpResult,
                    BadRequest<ProblemDetails>>> (
                    Guid projectId,
                    Guid bookId,
                    BookRequest request,
                    ClaimsPrincipal principal,
                    IBookService bookService,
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

                    var book = await bookService.UpdateAsync(
                        userId.Value,
                        projectId,
                        bookId,
                        request,
                        cancellationToken);
                    return book is null
                        ? TypedResults.NotFound()
                        : TypedResults.Ok(book);
                })
            .WithName("UpdateProjectBook")
            .WithSummary("Update a book in one of the current user's projects")
            .WithDescription("Updates the book only when it and its project belong to the authenticated user.")
            .Produces<BookResponse>(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status400BadRequest);

        group.MapDelete("/{bookId:guid}",
                async Task<Results<
                    NoContent,
                    NotFound,
                    UnauthorizedHttpResult,
                    BadRequest<ProblemDetails>>> (
                    Guid projectId,
                    Guid bookId,
                    ClaimsPrincipal principal,
                    IBookService bookService,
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

                    var deleted = await bookService.DeleteAsync(
                        userId.Value,
                        projectId,
                        bookId,
                        cancellationToken);
                    return deleted ? TypedResults.NoContent() : TypedResults.NotFound();
                })
            .WithName("DeleteProjectBook")
            .WithSummary("Delete a book from one of the current user's projects")
            .WithDescription("Deletes the book only when it and its project belong to the authenticated user.")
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
