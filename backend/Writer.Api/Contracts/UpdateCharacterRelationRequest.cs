using System.ComponentModel.DataAnnotations;
using Writer.Api.Models;

namespace Writer.Api.Contracts;

/// <summary>Payload for updating a relationship's labels, description, and status.</summary>
public sealed record UpdateCharacterRelationRequest : IValidatableObject
{
    /// <summary>The relationship label from the source character's perspective.</summary>
    [Required, StringLength(200)]
    public required string Label { get; init; }

    /// <summary>An optional label from the target character's perspective.</summary>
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
