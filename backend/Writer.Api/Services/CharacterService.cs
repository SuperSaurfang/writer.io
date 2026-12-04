using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.EntityFrameworkCore;
using Writer.Api.Contracts;
using Writer.Api.Data;
using Writer.Api.Models;

namespace Writer.Api.Services;

internal sealed class CharacterService(WriterDbContext dbContext) : ICharacterService
{
    private static readonly JsonSerializerOptions CustomFieldsJsonOptions = CreateJsonOptions();

    public async Task<IReadOnlyList<CharacterResponse>?> GetAllAsync(
        Guid userId,
        Guid projectId,
        CancellationToken cancellationToken)
    {
        var ownsProject = await dbContext.Projects
            .AnyAsync(project => project.Id == projectId && project.UserAccountId == userId, cancellationToken);
        if (!ownsProject)
        {
            return null;
        }

        var characters = await dbContext.Characters
            .AsNoTracking()
            .Where(character => character.ProjectId == projectId)
            .OrderBy(character => character.LastName)
            .ThenBy(character => character.FirstName)
            .ThenBy(character => character.CreatedAt)
            .ToListAsync(cancellationToken);

        return characters.Select(ToResponse).ToArray();
    }

    public async Task<CharacterResponse?> GetByIdAsync(
        Guid userId,
        Guid projectId,
        Guid characterId,
        CancellationToken cancellationToken)
    {
        var character = await dbContext.Characters
            .AsNoTracking()
            .SingleOrDefaultAsync(
                character =>
                    character.Id == characterId &&
                    character.ProjectId == projectId &&
                    character.Project.UserAccountId == userId,
                cancellationToken);
        return character is null ? null : ToResponse(character);
    }

    public async Task<CharacterResponse?> CreateAsync(
        Guid userId,
        Guid projectId,
        CharacterRequest request,
        CancellationToken cancellationToken)
    {
        var project = await dbContext.Projects
            .SingleOrDefaultAsync(
                project => project.Id == projectId && project.UserAccountId == userId,
                cancellationToken);
        if (project is null)
        {
            return null;
        }

        var now = DateTimeOffset.UtcNow;
        var character = new Character
        {
            ProjectId = projectId,
            FirstName = request.FirstName.Trim(),
            LastName = NormalizeOptionalText(request.LastName),
            Nickname = NormalizeOptionalText(request.Nickname),
            Age = request.Age,
            Gender = NormalizeOptionalText(request.Gender),
            Appearance = NormalizeOptionalText(request.Appearance),
            Role = NormalizeOptionalText(request.Role),
            Summary = NormalizeOptionalText(request.Summary),
            Motivation = NormalizeOptionalText(request.Motivation),
            Goals = NormalizeOptionalText(request.Goals),
            Dreams = NormalizeOptionalText(request.Dreams),
            Biography = NormalizeOptionalText(request.Biography),
            CustomFieldsJson = SerializeCustomFields(request.CustomFields),
            CreatedAt = now,
            LastEditedAt = now,
        };

        project.LastEditedAt = now;
        dbContext.Characters.Add(character);
        await dbContext.SaveChangesAsync(cancellationToken);
        return ToResponse(character);
    }

    public async Task<CharacterResponse?> UpdateAsync(
        Guid userId,
        Guid projectId,
        Guid characterId,
        CharacterRequest request,
        CancellationToken cancellationToken)
    {
        var character = await dbContext.Characters
            .Include(character => character.Project)
            .SingleOrDefaultAsync(
                character =>
                    character.Id == characterId &&
                    character.ProjectId == projectId &&
                    character.Project.UserAccountId == userId,
                cancellationToken);
        if (character is null)
        {
            return null;
        }

        var now = DateTimeOffset.UtcNow;
        character.FirstName = request.FirstName.Trim();
        character.LastName = NormalizeOptionalText(request.LastName);
        character.Nickname = NormalizeOptionalText(request.Nickname);
        character.Age = request.Age;
        character.Gender = NormalizeOptionalText(request.Gender);
        character.Appearance = NormalizeOptionalText(request.Appearance);
        character.Role = NormalizeOptionalText(request.Role);
        character.Summary = NormalizeOptionalText(request.Summary);
        character.Motivation = NormalizeOptionalText(request.Motivation);
        character.Goals = NormalizeOptionalText(request.Goals);
        character.Dreams = NormalizeOptionalText(request.Dreams);
        character.Biography = NormalizeOptionalText(request.Biography);
        character.CustomFieldsJson = SerializeCustomFields(request.CustomFields);
        character.LastEditedAt = now;
        character.Project.LastEditedAt = now;

        await dbContext.SaveChangesAsync(cancellationToken);
        return ToResponse(character);
    }

    public async Task<bool> DeleteAsync(
        Guid userId,
        Guid projectId,
        Guid characterId,
        CancellationToken cancellationToken)
    {
        var character = await dbContext.Characters
            .Include(character => character.Project)
            .SingleOrDefaultAsync(
                character =>
                    character.Id == characterId &&
                    character.ProjectId == projectId &&
                    character.Project.UserAccountId == userId,
                cancellationToken);
        if (character is null)
        {
            return false;
        }

        character.Project.LastEditedAt = DateTimeOffset.UtcNow;
        dbContext.Characters.Remove(character);
        await dbContext.SaveChangesAsync(cancellationToken);
        return true;
    }

    private static CharacterResponse ToResponse(Character character) =>
        new(
            character.Id,
            character.ProjectId,
            character.FirstName,
            character.LastName,
            character.Nickname,
            character.Age,
            character.Gender,
            character.Appearance,
            character.Role,
            character.Summary,
            character.Motivation,
            character.Goals,
            character.Dreams,
            character.Biography,
            DeserializeCustomFields(character.CustomFieldsJson),
            character.CreatedAt,
            character.LastEditedAt);

    private static string SerializeCustomFields(CharacterCustomFieldsRequest customFields) =>
        JsonSerializer.Serialize(
            new CharacterCustomFieldsResponse(customFields.Fields
                .OrderBy(field => field.Order)
                .Select(field => new CharacterCustomFieldResponse(
                    field.Key.Trim(),
                    field.Label.Trim(),
                    field.Type,
                    field.Value.Clone(),
                    field.Order,
                    NormalizeOptionalText(field.Description),
                    NormalizeOptions(field.Options)))
                .ToArray()),
            CustomFieldsJsonOptions);

    private static CharacterCustomFieldsResponse DeserializeCustomFields(string customFieldsJson) =>
        JsonSerializer.Deserialize<CharacterCustomFieldsResponse>(
            customFieldsJson,
            CustomFieldsJsonOptions)
        ?? throw new InvalidOperationException("A character's custom fields cannot be null.");

    private static IReadOnlyList<string>? NormalizeOptions(IReadOnlyList<string>? options) =>
        options is null
            ? null
            : options.Select(option => option.Trim()).ToArray();

    private static string? NormalizeOptionalText(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    private static JsonSerializerOptions CreateJsonOptions()
    {
        var options = new JsonSerializerOptions(JsonSerializerDefaults.Web);
        options.Converters.Add(
            new JsonStringEnumConverter<CharacterCustomFieldType>(
                JsonNamingPolicy.CamelCase,
                allowIntegerValues: false));
        return options;
    }
}
