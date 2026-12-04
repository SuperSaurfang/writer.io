using Writer.Api.Models;

namespace Writer.Api.Contracts;

/// <summary>Describes a relationship between two characters.</summary>
public sealed record CharacterRelationResponse(
    Guid Id,
    Guid SourceCharacterId,
    Guid TargetCharacterId,
    string Label,
    string? ReverseLabel,
    string? Description,
    CharacterRelationStatus Status,
    DateTimeOffset CreatedAt,
    DateTimeOffset LastEditedAt);
