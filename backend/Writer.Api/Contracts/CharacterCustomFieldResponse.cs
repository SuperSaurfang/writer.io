using System.Text.Json;

namespace Writer.Api.Contracts;

/// <summary>Describes a custom field returned with a character.</summary>
public sealed record CharacterCustomFieldResponse(
    string Key,
    string Label,
    CharacterCustomFieldType Type,
    JsonElement Value,
    int Order,
    string? Description,
    IReadOnlyList<string>? Options);
