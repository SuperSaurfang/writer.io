using System.ComponentModel.DataAnnotations;
using Writer.Api.Models;

namespace Writer.Api.Contracts;

/// <summary>Payload for creating a story event in a project's timeline.</summary>
public sealed record CreateTimelineEventRequest : IValidatableObject
{
    /// <summary>The event title.</summary>
    [Required, StringLength(200)]
    public required string Title { get; init; }

    /// <summary>An optional description of the event.</summary>
    [StringLength(4000)]
    public string? Description { get; init; }

    /// <summary>A free-form label for when the event occurs in story time.</summary>
    [Required, StringLength(200)]
    public required string StoryTimeLabel { get; init; }

    /// <summary>Whether the event occurs before, during, or after the main story.</summary>
    [EnumDataType(typeof(TimelineStoryPosition))]
    public required TimelineStoryPosition StoryPosition { get; init; }

    /// <summary>Character identifiers associated with the event.</summary>
    [Required]
    public required IReadOnlyList<Guid> CharacterIds { get; init; }

    /// <summary>Chapter identifiers associated with the event.</summary>
    [Required]
    public required IReadOnlyList<Guid> ChapterIds { get; init; }

    /// <inheritdoc />
    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (string.IsNullOrWhiteSpace(Title))
        {
            yield return new ValidationResult("An event title is required.", [nameof(Title)]);
        }

        if (string.IsNullOrWhiteSpace(StoryTimeLabel))
        {
            yield return new ValidationResult(
                "A story time label is required.",
                [nameof(StoryTimeLabel)]);
        }
    }
}
