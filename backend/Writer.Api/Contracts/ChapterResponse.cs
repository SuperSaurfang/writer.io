namespace Writer.Api.Contracts;

/// <summary>Describes a chapter and its Markdown content.</summary>
public sealed record ChapterResponse(
    Guid Id,
    Guid BookId,
    string Title,
    string MarkdownContent,
    DateTimeOffset CreatedAt,
    DateTimeOffset LastEditedAt);
