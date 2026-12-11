using Writer.Api.Models;

namespace Writer.Api.Contracts;

/// <summary>Describes a story event in a project's timeline.</summary>
public sealed record TimelineEventResponse(
    Guid Id,
    Guid ProjectId,
    string Title,
    string? Description,
    string StoryTimeLabel,
    TimelineStoryPosition StoryPosition,
    int SortOrder,
    IReadOnlyList<Guid> CharacterIds,
    IReadOnlyList<Guid> ChapterIds,
    DateTimeOffset CreatedAt,
    DateTimeOffset LastEditedAt);
