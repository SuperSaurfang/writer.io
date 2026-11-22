using System.ComponentModel.DataAnnotations;

namespace Writer.Api.Contracts;

/// <summary>Payload for changing only a chapter's display title.</summary>
public sealed record ChapterTitleRequest
{
    /// <summary>The chapter title shown in the project overview.</summary>
    [Required, StringLength(200)]
    public required string Title { get; init; }
}
