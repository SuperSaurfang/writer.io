using System.ComponentModel.DataAnnotations;

namespace Writer.Api.Contracts;

/// <summary>Payload for creating or updating a book in a project.</summary>
public sealed record BookRequest
{
    /// <summary>The required title of the book.</summary>
    [Required, StringLength(200)]
    public required string Title { get; init; }

    /// <summary>An optional description of the book.</summary>
    [StringLength(4000)]
    public string? Description { get; init; }

    /// <summary>An optional base64 data URL for the book cover.</summary>
    public string? CoverImage { get; init; }
}
