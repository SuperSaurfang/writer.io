using Microsoft.EntityFrameworkCore;
using Npgsql;
using Writer.Api.Contracts;
using Writer.Api.Data;
using Writer.Api.Models;

namespace Writer.Api.Services;

internal sealed class CharacterRelationService(WriterDbContext dbContext) : ICharacterRelationService
{
    private const string UniquePairIndexName =
        "IX_CharacterRelations_ProjectId_FirstCharacterId_SecondCharacterId";

    public async Task<IReadOnlyList<CharacterRelationResponse>?> GetAllAsync(
        Guid userId,
        Guid projectId,
        Guid characterId,
        CancellationToken cancellationToken)
    {
        var characterExists = await dbContext.Characters
            .AnyAsync(
                character =>
                    character.Id == characterId &&
                    character.ProjectId == projectId &&
                    character.Project.UserAccountId == userId,
                cancellationToken);
        if (!characterExists)
        {
            return null;
        }

        var relations = await dbContext.CharacterRelations
            .AsNoTracking()
            .Where(relation =>
                relation.ProjectId == projectId &&
                (relation.FirstCharacterId == characterId ||
                    relation.SecondCharacterId == characterId))
            .OrderBy(relation => relation.CreatedAt)
            .ThenBy(relation => relation.Id)
            .ToListAsync(cancellationToken);

        return relations.Select(ToResponse).ToArray();
    }

    public async Task<CreateCharacterRelationResult> CreateAsync(
        Guid userId,
        Guid projectId,
        Guid characterId,
        CreateCharacterRelationRequest request,
        CancellationToken cancellationToken)
    {
        var sourceCharacter = await dbContext.Characters
            .Include(character => character.Project)
            .SingleOrDefaultAsync(
                character =>
                    character.Id == characterId &&
                    character.ProjectId == projectId &&
                    character.Project.UserAccountId == userId,
                cancellationToken);
        if (sourceCharacter is null)
        {
            return new(CreateCharacterRelationStatus.NotFound);
        }

        if (characterId == request.RelatedCharacterId)
        {
            return new(CreateCharacterRelationStatus.SelfRelationship);
        }

        var targetExists = await dbContext.Characters
            .AnyAsync(
                character =>
                    character.Id == request.RelatedCharacterId &&
                    character.ProjectId == projectId &&
                    character.Project.UserAccountId == userId,
                cancellationToken);
        if (!targetExists)
        {
            return new(CreateCharacterRelationStatus.NotFound);
        }

        var (firstCharacterId, secondCharacterId) = OrderCharacterIds(
            characterId,
            request.RelatedCharacterId);
        var relationExists = await dbContext.CharacterRelations
            .AnyAsync(
                relation =>
                    relation.ProjectId == projectId &&
                    relation.FirstCharacterId == firstCharacterId &&
                    relation.SecondCharacterId == secondCharacterId,
                cancellationToken);
        if (relationExists)
        {
            return new(CreateCharacterRelationStatus.AlreadyExists);
        }

        var now = DateTimeOffset.UtcNow;
        var relation = new CharacterRelation
        {
            ProjectId = projectId,
            FirstCharacterId = firstCharacterId,
            SecondCharacterId = secondCharacterId,
            SourceCharacterId = characterId,
            Label = request.Label.Trim(),
            ReverseLabel = NormalizeOptionalText(request.ReverseLabel),
            Description = NormalizeOptionalText(request.Description),
            Status = request.Status,
            CreatedAt = now,
            LastEditedAt = now,
            Project = sourceCharacter.Project,
        };

        sourceCharacter.Project.LastEditedAt = now;
        dbContext.CharacterRelations.Add(relation);
        try
        {
            await dbContext.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException exception) when (IsUniquePairViolation(exception))
        {
            return new(CreateCharacterRelationStatus.AlreadyExists);
        }

        return new(CreateCharacterRelationStatus.Created, ToResponse(relation));
    }

    public async Task<CharacterRelationResponse?> UpdateAsync(
        Guid userId,
        Guid projectId,
        Guid characterId,
        Guid relationId,
        UpdateCharacterRelationRequest request,
        CancellationToken cancellationToken)
    {
        var relation = await dbContext.CharacterRelations
            .Include(item => item.Project)
            .SingleOrDefaultAsync(
                item =>
                    item.Id == relationId &&
                    item.ProjectId == projectId &&
                    item.Project.UserAccountId == userId &&
                    (item.FirstCharacterId == characterId || item.SecondCharacterId == characterId),
                cancellationToken);
        if (relation is null)
        {
            return null;
        }

        var now = DateTimeOffset.UtcNow;
        relation.Label = request.Label.Trim();
        relation.ReverseLabel = NormalizeOptionalText(request.ReverseLabel);
        relation.Description = NormalizeOptionalText(request.Description);
        relation.Status = request.Status;
        relation.LastEditedAt = now;
        relation.Project.LastEditedAt = now;

        await dbContext.SaveChangesAsync(cancellationToken);
        return ToResponse(relation);
    }

    public async Task<bool> DeleteAsync(
        Guid userId,
        Guid projectId,
        Guid characterId,
        Guid relationId,
        CancellationToken cancellationToken)
    {
        var relation = await dbContext.CharacterRelations
            .Include(item => item.Project)
            .SingleOrDefaultAsync(
                item =>
                    item.Id == relationId &&
                    item.ProjectId == projectId &&
                    item.Project.UserAccountId == userId &&
                    (item.FirstCharacterId == characterId || item.SecondCharacterId == characterId),
                cancellationToken);
        if (relation is null)
        {
            return false;
        }

        relation.Project.LastEditedAt = DateTimeOffset.UtcNow;
        dbContext.CharacterRelations.Remove(relation);
        await dbContext.SaveChangesAsync(cancellationToken);
        return true;
    }

    private static CharacterRelationResponse ToResponse(CharacterRelation relation) =>
        new(
            relation.Id,
            relation.SourceCharacterId,
            relation.SourceCharacterId == relation.FirstCharacterId
                ? relation.SecondCharacterId
                : relation.FirstCharacterId,
            relation.Label,
            relation.ReverseLabel,
            relation.Description,
            relation.Status,
            relation.CreatedAt,
            relation.LastEditedAt);

    private static (Guid FirstCharacterId, Guid SecondCharacterId) OrderCharacterIds(
        Guid first,
        Guid second) =>
        first.CompareTo(second) < 0 ? (first, second) : (second, first);

    private static string? NormalizeOptionalText(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    private static bool IsUniquePairViolation(DbUpdateException exception) =>
        exception.InnerException is PostgresException
        {
            SqlState: PostgresErrorCodes.UniqueViolation,
            ConstraintName: UniquePairIndexName,
        };
}
