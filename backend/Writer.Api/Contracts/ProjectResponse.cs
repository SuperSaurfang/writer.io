namespace Writer.Api.Contracts;

/// <summary>Describes a project owned by the current user.</summary>
public sealed record ProjectResponse(
    Guid Id,
    string Name,
    string? Description,
    string? Genre,
    DateTimeOffset CreatedAt,
    DateTimeOffset LastEditedAt);
