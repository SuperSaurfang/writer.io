using System.ComponentModel.DataAnnotations;

namespace Writer.Api.Contracts;

/// <summary>Contains the custom fields to save with a character.</summary>
public sealed record CharacterCustomFieldsRequest
{
    /// <summary>The custom fields in display order.</summary>
    [Required]
    public IReadOnlyList<CharacterCustomFieldRequest> Fields { get; init; } = [];
}
