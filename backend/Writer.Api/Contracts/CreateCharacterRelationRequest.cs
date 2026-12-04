using System.ComponentModel.DataAnnotations;
using Writer.Api.Models;

namespace Writer.Api.Contracts;

/// <summary>Payload for creating a relationship from the route character to another character.</summary>
public sealed record CreateCharacterRelationRequest : IValidatableObject
{
    /// <summary>The other character in the relationship.</summary>
    [Required]
    public required Guid RelatedCharacterId { get; init; }

    /// <summary>The relationship label from the route character's perspective.</summary>
    [Required, StringLength(200)]
    public required string Label { get; init; }

    /// <summary>An optional label from the other character's perspective.</summary>
    [StringLength(200)]
    public string? ReverseLabel { get; init; }

    /// <summary>An optional description of the relationship.</summary>
    [StringLength(4000)]
    public string? Description { get; init; }

    /// <summary>The relationship's current state.</summary>
    [EnumDataType(typeof(CharacterRelationStatus))]
    public required CharacterRelationStatus Status { get; init; }

    /// <inheritdoc />
    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (string.IsNullOrWhiteSpace(Label))
        {
            yield return new ValidationResult(
                "A relationship label is required.",
                [nameof(Label)]);
        }
    }
}
