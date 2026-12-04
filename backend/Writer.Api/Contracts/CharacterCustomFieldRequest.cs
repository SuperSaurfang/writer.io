using System.ComponentModel.DataAnnotations;
using System.Text.Json;

namespace Writer.Api.Contracts;

/// <summary>Describes a custom character field supplied when creating or updating a character.</summary>
public sealed record CharacterCustomFieldRequest
{
    /// <summary>The stable key used to identify this custom field.</summary>
    [Required, StringLength(100), RegularExpression("^[A-Za-z0-9_-]+$")]
    public required string Key { get; init; }

    /// <summary>The display name of this custom field.</summary>
    [Required, StringLength(100)]
    public required string Label { get; init; }

    /// <summary>The data type of this custom field.</summary>
    public required CharacterCustomFieldType Type { get; init; }

    /// <summary>The field value, whose JSON type must match <see cref="Type"/>.</summary>
    public required JsonElement Value { get; init; }

    /// <summary>The display order of this field.</summary>
    [Range(0, int.MaxValue)]
    public int Order { get; init; }

    /// <summary>An optional explanation of this field.</summary>
    [StringLength(1000)]
    public string? Description { get; init; }

    /// <summary>Allowed values for selection fields.</summary>
    [MaxLength(100)]
    public IReadOnlyList<string>? Options { get; init; }
}
