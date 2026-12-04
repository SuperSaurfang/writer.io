using Writer.Api.Contracts;

namespace Writer.Api.Services;

internal interface ICharacterService
{
    Task<IReadOnlyList<CharacterResponse>?> GetAllAsync(
        Guid userId,
        Guid projectId,
        CancellationToken cancellationToken);

    Task<CharacterResponse?> GetByIdAsync(
        Guid userId,
        Guid projectId,
        Guid characterId,
        CancellationToken cancellationToken);

    Task<CharacterResponse?> CreateAsync(
        Guid userId,
        Guid projectId,
        CharacterRequest request,
        CancellationToken cancellationToken);

    Task<CharacterResponse?> UpdateAsync(
        Guid userId,
        Guid projectId,
        Guid characterId,
        CharacterRequest request,
        CancellationToken cancellationToken);

    Task<bool> DeleteAsync(
        Guid userId,
        Guid projectId,
        Guid characterId,
        CancellationToken cancellationToken);
}
