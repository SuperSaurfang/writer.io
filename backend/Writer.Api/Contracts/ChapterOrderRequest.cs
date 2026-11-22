using System.ComponentModel.DataAnnotations;

namespace Writer.Api.Contracts;

/// <summary>Specifies the complete order of chapters in a book.</summary>
public sealed record ChapterOrderRequest
{
    /// <summary>Chapter identifiers in their desired order.</summary>
    [Required]
    public required IReadOnlyList<Guid> ChapterIds { get; init; }
}
