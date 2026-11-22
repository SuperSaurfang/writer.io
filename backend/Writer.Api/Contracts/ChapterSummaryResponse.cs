namespace Writer.Api.Contracts;

/// <summary>Describes a chapter in a book's chapter list.</summary>
public sealed record ChapterSummaryResponse(
    Guid Id,
    Guid BookId,
    string Title,
    DateTimeOffset CreatedAt,
    DateTimeOffset LastEditedAt);
