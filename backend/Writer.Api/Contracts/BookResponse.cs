namespace Writer.Api.Contracts;

/// <summary>Describes a book belonging to a project.</summary>
public sealed record BookResponse(
    Guid Id,
    Guid ProjectId,
    string Title,
    string? Description,
    string? CoverImage,
    DateTimeOffset CreatedAt,
    DateTimeOffset LastEditedAt,
    IReadOnlyList<ChapterSummaryResponse> Chapters);
