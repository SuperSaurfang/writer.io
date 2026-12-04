namespace Writer.Api.Contracts;

/// <summary>Describes a character belonging to a project.</summary>
public sealed record CharacterResponse(
    Guid Id,
    Guid ProjectId,
    string FirstName,
    string? LastName,
    string? Nickname,
    int? Age,
    string? Gender,
    string? Appearance,
    string? Role,
    string? Summary,
    string? Motivation,
    string? Goals,
    string? Dreams,
    string? Biography,
    CharacterCustomFieldsResponse CustomFields,
    DateTimeOffset CreatedAt,
    DateTimeOffset LastEditedAt);
