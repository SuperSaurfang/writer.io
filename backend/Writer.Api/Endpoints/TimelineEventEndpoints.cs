using System.Security.Claims;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Writer.Api.Contracts;
using Writer.Api.Services;

namespace Writer.Api.Endpoints;

internal static class TimelineEventEndpoints
{
    internal static WebApplication MapTimelineEventEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/projects/{projectId:guid}/timeline")
            .WithTags("Timeline")
            .RequireAuthorization();

        group.MapGet("/", async Task<Results<
                Ok<IReadOnlyList<TimelineEventResponse>>,
                NotFound,
                UnauthorizedHttpResult>> (
                Guid projectId,
                ClaimsPrincipal principal,
                ITimelineEventService timelineEventService,
                CancellationToken cancellationToken) =>
            {
                var userId = GetUserId(principal);
                if (userId is null)
                {
                    return TypedResults.Unauthorized();
                }

                var events = await timelineEventService.GetAllAsync(
                    userId.Value,
                    projectId,
                    cancellationToken);
                return events is null
                    ? TypedResults.NotFound()
                    : TypedResults.Ok(events);
            })
            .WithName("GetProjectTimeline")
            .WithSummary("List timeline events in a project")
            .WithDescription("Returns events in story-section and manually defined order for a project owned by the authenticated user.")
            .Produces<IReadOnlyList<TimelineEventResponse>>(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status401Unauthorized);

        group.MapGet("/events/{eventId:guid}",
                async Task<Results<
                    Ok<TimelineEventResponse>,
                    NotFound,
                    UnauthorizedHttpResult>> (
                    Guid projectId,
                    Guid eventId,
                    ClaimsPrincipal principal,
                    ITimelineEventService timelineEventService,
                    CancellationToken cancellationToken) =>
                {
                    var userId = GetUserId(principal);
                    if (userId is null)
                    {
                        return TypedResults.Unauthorized();
                    }

                    var timelineEvent = await timelineEventService.GetByIdAsync(
                        userId.Value,
                        projectId,
                        eventId,
                        cancellationToken);
                    return timelineEvent is null
                        ? TypedResults.NotFound()
                        : TypedResults.Ok(timelineEvent);
                })
            .WithName("GetProjectTimelineEvent")
            .WithSummary("Get one timeline event")
            .WithDescription("Returns the event only when its project belongs to the authenticated user.")
            .Produces<TimelineEventResponse>(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status401Unauthorized);

        group.MapPost("/events", async Task<Results<
                Created<TimelineEventResponse>,
                NotFound,
                UnauthorizedHttpResult,
                BadRequest<ProblemDetails>>> (
                Guid projectId,
                CreateTimelineEventRequest request,
                ClaimsPrincipal principal,
                ITimelineEventService timelineEventService,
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

                var result = await timelineEventService.CreateAsync(
                    userId.Value,
                    projectId,
                    request,
                    cancellationToken);
                return result.Status switch
                {
                    SaveTimelineEventStatus.Saved => TypedResults.Created(
                        $"/api/projects/{projectId}/timeline/events/{result.Event!.Id}",
                        result.Event),
                    SaveTimelineEventStatus.NotFound => TypedResults.NotFound(),
                    SaveTimelineEventStatus.InvalidReferences => InvalidReferences(),
                    _ => throw new InvalidOperationException(
                        $"Unsupported timeline event creation result: {result.Status}."),
                };
            })
            .WithName("CreateProjectTimelineEvent")
            .WithSummary("Create an event in a project timeline")
            .WithDescription("Creates an event and validates all character and chapter references against the project.")
            .Produces<TimelineEventResponse>(StatusCodes.Status201Created)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status400BadRequest);

        group.MapPut("/events/{eventId:guid}",
                async Task<Results<
                    Ok<TimelineEventResponse>,
                    NotFound,
                    UnauthorizedHttpResult,
                    BadRequest<ProblemDetails>>> (
                    Guid projectId,
                    Guid eventId,
                    UpdateTimelineEventRequest request,
                    ClaimsPrincipal principal,
                    ITimelineEventService timelineEventService,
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

                    var result = await timelineEventService.UpdateAsync(
                        userId.Value,
                        projectId,
                        eventId,
                        request,
                        cancellationToken);
                    return result.Status switch
                    {
                        SaveTimelineEventStatus.Saved => TypedResults.Ok(result.Event!),
                        SaveTimelineEventStatus.NotFound => TypedResults.NotFound(),
                        SaveTimelineEventStatus.InvalidReferences => InvalidReferences(),
                        _ => throw new InvalidOperationException(
                            $"Unsupported timeline event update result: {result.Status}."),
                    };
                })
            .WithName("UpdateProjectTimelineEvent")
            .WithSummary("Update a project timeline event")
            .WithDescription("Updates the event only when it belongs to the authenticated user's project.")
            .Produces<TimelineEventResponse>(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status400BadRequest);

        group.MapDelete("/events/{eventId:guid}",
                async Task<Results<
                    NoContent,
                    NotFound,
                    UnauthorizedHttpResult,
                    BadRequest<ProblemDetails>>> (
                    Guid projectId,
                    Guid eventId,
                    ClaimsPrincipal principal,
                    ITimelineEventService timelineEventService,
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

                    var deleted = await timelineEventService.DeleteAsync(
                        userId.Value,
                        projectId,
                        eventId,
                        cancellationToken);
                    return deleted ? TypedResults.NoContent() : TypedResults.NotFound();
                })
            .WithName("DeleteProjectTimelineEvent")
            .WithSummary("Delete a project timeline event")
            .WithDescription("Deletes the event only when it belongs to the authenticated user's project.")
            .Produces(StatusCodes.Status204NoContent)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status400BadRequest);

        group.MapPut("/events/order",
                async Task<Results<
                    NoContent,
                    NotFound,
                    UnauthorizedHttpResult,
                    BadRequest<ProblemDetails>>> (
                    Guid projectId,
                    TimelineEventOrderRequest request,
                    ClaimsPrincipal principal,
                    ITimelineEventService timelineEventService,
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

                    var result = await timelineEventService.ReorderAsync(
                        userId.Value,
                        projectId,
                        request,
                        cancellationToken);
                    return result.Status switch
                    {
                        ReorderTimelineEventsStatus.Reordered => TypedResults.NoContent(),
                        ReorderTimelineEventsStatus.NotFound => TypedResults.NotFound(),
                        ReorderTimelineEventsStatus.InvalidOrder => TypedResults.BadRequest(
                            new ProblemDetails
                            {
                                Title = "The event order must contain each event in this story section exactly once.",
                                Status = StatusCodes.Status400BadRequest,
                            }),
                        _ => throw new InvalidOperationException(
                            $"Unsupported timeline event reorder result: {result.Status}."),
                    };
                })
            .WithName("ReorderProjectTimelineEvents")
            .WithSummary("Reorder events within a story section")
            .WithDescription("Persists the complete event order for one section of the authenticated user's project timeline.")
            .Produces(StatusCodes.Status204NoContent)
            .Produces(StatusCodes.Status400BadRequest)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status401Unauthorized);

        return app;
    }

    private static BadRequest<ProblemDetails> InvalidReferences() =>
        TypedResults.BadRequest(new ProblemDetails
        {
            Title = "All character and chapter references must belong to this project and be unique.",
            Status = StatusCodes.Status400BadRequest,
        });

    private static Guid? GetUserId(ClaimsPrincipal principal) =>
        Guid.TryParse(principal.FindFirstValue(ClaimTypes.NameIdentifier), out var userId)
            ? userId
            : null;
}
