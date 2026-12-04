namespace Writer.Api.Contracts;

/// <summary>Contains a character's custom fields.</summary>
public sealed record CharacterCustomFieldsResponse(
    IReadOnlyList<CharacterCustomFieldResponse> Fields);
