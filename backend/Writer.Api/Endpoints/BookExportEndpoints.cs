using System.Security.Claims;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Writer.Api.Contracts;
using Writer.Api.Services;

namespace Writer.Api.Endpoints;

internal static class BookExportEndpoints
{
    internal static WebApplication MapBookExportEndpoints(this WebApplication app)
    {
        app.MapPost(
                "/api/projects/{projectId:guid}/books/{bookId:guid}/export",
                async Task<Results<
                    FileContentHttpResult,
                    NotFound,
                    UnauthorizedHttpResult,
                    BadRequest<ProblemDetails>>> (
                    Guid projectId,
                    Guid bookId,
                    BookExportRequest request,
                    ClaimsPrincipal principal,
                    IBookExportService exportService,
                    HttpContext context,
                    IAntiforgery antiforgery,
                    CancellationToken cancellationToken) =>
                {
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

                    try
                    {
                        var file = await exportService.ExportAsync(
                            userId.Value,
                            projectId,
                            bookId,
                            request,
                            cancellationToken);
                        return file is null
                            ? TypedResults.NotFound()
                            : TypedResults.File(file.Content, file.ContentType, file.FileName);
                    }
                    catch (ArgumentException exception)
                    {
                        return TypedResults.BadRequest(new ProblemDetails
                        {
                            Title = exception.Message,
                            Status = StatusCodes.Status400BadRequest,
                        });
                    }
                })
            .WithTags("Books")
            .WithName("ExportProjectBook")
            .WithSummary("Export selected chapters of a book as PDF or DOCX")
            .WithDescription("Exports only selected chapters belonging to the authenticated user's book.")
            .RequireAuthorization()
            .Produces(StatusCodes.Status200OK, contentType: "application/pdf")
            .Produces(StatusCodes.Status200OK, contentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document")
            .Produces(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status401Unauthorized);

        return app;
    }

    private static Guid? GetUserId(ClaimsPrincipal principal) =>
        Guid.TryParse(principal.FindFirstValue(ClaimTypes.NameIdentifier), out var userId)
            ? userId
            : null;
}
