using Writer.Api.Contracts;

namespace Writer.Api.Services;

internal interface ITimelineEventService
{
    Task<IReadOnlyList<TimelineEventResponse>?> GetAllAsync(
        Guid userId,
        Guid projectId,
        CancellationToken cancellationToken);

    Task<TimelineEventResponse?> GetByIdAsync(
        Guid userId,
        Guid projectId,
        Guid eventId,
        CancellationToken cancellationToken);

    Task<SaveTimelineEventResult> CreateAsync(
        Guid userId,
        Guid projectId,
        CreateTimelineEventRequest request,
        CancellationToken cancellationToken);

    Task<SaveTimelineEventResult> UpdateAsync(
        Guid userId,
        Guid projectId,
        Guid eventId,
        UpdateTimelineEventRequest request,
        CancellationToken cancellationToken);

    Task<bool> DeleteAsync(
        Guid userId,
        Guid projectId,
        Guid eventId,
        CancellationToken cancellationToken);

    Task<ReorderTimelineEventsResult> ReorderAsync(
        Guid userId,
        Guid projectId,
        TimelineEventOrderRequest request,
        CancellationToken cancellationToken);
}

internal enum SaveTimelineEventStatus
{
    Saved,
    NotFound,
    InvalidReferences,
}

internal sealed record SaveTimelineEventResult(
    SaveTimelineEventStatus Status,
    TimelineEventResponse? Event = null);

internal enum ReorderTimelineEventsStatus
{
    Reordered,
    NotFound,
    InvalidOrder,
}

internal sealed record ReorderTimelineEventsResult(ReorderTimelineEventsStatus Status);
