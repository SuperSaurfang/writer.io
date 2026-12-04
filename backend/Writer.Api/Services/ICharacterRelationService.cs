using Writer.Api.Contracts;

namespace Writer.Api.Services;

internal interface ICharacterRelationService
{
    Task<IReadOnlyList<CharacterRelationResponse>?> GetAllAsync(
        Guid userId,
        Guid projectId,
        Guid characterId,
        CancellationToken cancellationToken);

    Task<CreateCharacterRelationResult> CreateAsync(
        Guid userId,
        Guid projectId,
        Guid characterId,
        CreateCharacterRelationRequest request,
        CancellationToken cancellationToken);

    Task<CharacterRelationResponse?> UpdateAsync(
        Guid userId,
        Guid projectId,
        Guid characterId,
        Guid relationId,
        UpdateCharacterRelationRequest request,
        CancellationToken cancellationToken);

    Task<bool> DeleteAsync(
        Guid userId,
        Guid projectId,
        Guid characterId,
        Guid relationId,
        CancellationToken cancellationToken);
}

internal enum CreateCharacterRelationStatus
{
    Created,
    NotFound,
    SelfRelationship,
    AlreadyExists,
}

internal sealed record CreateCharacterRelationResult(
    CreateCharacterRelationStatus Status,
    CharacterRelationResponse? Relation = null);
