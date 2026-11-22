using System.ComponentModel.DataAnnotations;

namespace Writer.Api.Contracts;

/// <summary>Payload for creating or updating a chapter.</summary>
public sealed record ChapterRequest
{
    /// <summary>The chapter title shown in the project overview.</summary>
    [Required, StringLength(200)]
    public required string Title { get; init; }

    /// <summary>The chapter body in Markdown format.</summary>
    [Required(AllowEmptyStrings = true), StringLength(1000000)]
    public required string MarkdownContent { get; init; }
}
