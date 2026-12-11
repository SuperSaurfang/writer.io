using System.Text.Json;
using System.Text.RegularExpressions;
using Markdig;
using Microsoft.EntityFrameworkCore;
using Writer.Api.Contracts;
using Writer.Api.Data;

namespace Writer.Api.Services;

internal sealed class ProjectSearchService(WriterDbContext dbContext) : IProjectSearchService
{
    private const int ContextLength = 180;
    private const int ContextPadding = 65;
    private const int MaximumChapterMatches = 5;

    public async Task<IReadOnlyList<ProjectSearchResultResponse>?> SearchAsync(
        Guid userId,
        Guid projectId,
        string query,
        CancellationToken cancellationToken)
    {
        var ownsProject = await dbContext.Projects
            .AnyAsync(
                project => project.Id == projectId && project.UserAccountId == userId,
                cancellationToken);
        if (!ownsProject)
        {
            return null;
        }

        var chapters = await dbContext.Chapters
            .AsNoTracking()
            .Where(chapter =>
                chapter.Book.ProjectId == projectId &&
                chapter.Book.Project.UserAccountId == userId)
            .OrderBy(chapter => chapter.Book.CreatedAt)
            .ThenBy(chapter => chapter.BookId)
            .ThenBy(chapter => chapter.SortOrder)
            .Select(chapter => new ChapterSearchData(
                chapter.Id,
                chapter.BookId,
                chapter.Title,
                chapter.Book.Title,
                chapter.MarkdownContent))
            .ToListAsync(cancellationToken);

        var results = new List<ProjectSearchResultResponse>();
        foreach (var chapter in chapters)
        {
            if (Contains(chapter.Title, query))
            {
                results.Add(new(
                    "chapter",
                    chapter.Id,
                    chapter.Title,
                    chapter.BookId,
                    chapter.BookTitle,
                    $"Kapitelüberschrift: {CreateSnippet(chapter.Title, query)}"));
            }

            var plainText = Markdown.ToPlainText(chapter.MarkdownContent);
            foreach (var snippet in FindSnippets(plainText, query, MaximumChapterMatches))
            {
                results.Add(new(
                    "chapter",
                    chapter.Id,
                    chapter.Title,
                    chapter.BookId,
                    chapter.BookTitle,
                    $"Inhalt: {snippet}"));
            }
        }

        var characters = await dbContext.Characters
            .AsNoTracking()
            .Where(character =>
                character.ProjectId == projectId &&
                character.Project.UserAccountId == userId)
            .OrderBy(character => character.LastName)
            .ThenBy(character => character.FirstName)
            .ThenBy(character => character.Id)
            .Select(character => new CharacterSearchData(
                character.Id,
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
                character.CustomFieldsJson))
            .ToListAsync(cancellationToken);

        foreach (var character in characters)
        {
            var title = FormatName(character.FirstName, character.LastName);
            foreach (var field in GetCharacterFields(character))
            {
                var matchingSnippet = FindSnippets(field.Value, query, 1).FirstOrDefault();
                if (matchingSnippet is null)
                {
                    continue;
                }

                results.Add(new(
                    "character",
                    character.Id,
                    title,
                    null,
                    null,
                    $"{field.Label}: {matchingSnippet}"));
            }
        }

        var relations = await (
            from relation in dbContext.CharacterRelations.AsNoTracking()
            join source in dbContext.Characters.AsNoTracking()
                on new { relation.SourceCharacterId, relation.ProjectId }
                equals new { SourceCharacterId = source.Id, source.ProjectId }
            join target in dbContext.Characters.AsNoTracking()
                on new
                {
                    TargetCharacterId = relation.SourceCharacterId == relation.FirstCharacterId
                        ? relation.SecondCharacterId
                        : relation.FirstCharacterId,
                    relation.ProjectId,
                }
                equals new { TargetCharacterId = target.Id, target.ProjectId }
            where relation.ProjectId == projectId &&
                relation.Project.UserAccountId == userId
            orderby relation.CreatedAt
            select new RelationSearchData(
                source.Id,
                source.FirstName,
                source.LastName,
                target.FirstName,
                target.LastName,
                relation.Label,
                relation.ReverseLabel,
                relation.Description))
            .ToListAsync(cancellationToken);

        foreach (var relation in relations)
        {
            var searchableFields = new[]
            {
                ("Beziehung", relation.Label),
                ("Gegenbeziehung", relation.ReverseLabel ?? string.Empty),
                ("Beschreibung", relation.Description ?? string.Empty),
            };
            foreach (var (label, value) in searchableFields)
            {
                var matchingSnippet = FindSnippets(value, query, 1).FirstOrDefault();
                if (matchingSnippet is null)
                {
                    continue;
                }

                results.Add(new(
                    "character",
                    relation.SourceCharacterId,
                    $"{FormatName(relation.SourceFirstName, relation.SourceLastName)} ↔ " +
                        FormatName(relation.TargetFirstName, relation.TargetLastName),
                    null,
                    null,
                    $"Beziehung ({label}): {matchingSnippet}"));
            }
        }

        return results;
    }

    private static IEnumerable<(string Label, string Value)> GetCharacterFields(
        CharacterSearchData character)
    {
        yield return ("Name", $"{character.FirstName} {character.LastName}".Trim());
        yield return ("Spitzname", character.Nickname ?? string.Empty);
        yield return ("Alter", character.Age?.ToString() ?? string.Empty);
        yield return ("Geschlecht", character.Gender ?? string.Empty);
        yield return ("Aussehen", character.Appearance ?? string.Empty);
        yield return ("Rolle", character.Role ?? string.Empty);
        yield return ("Zusammenfassung", character.Summary ?? string.Empty);
        yield return ("Motivation", character.Motivation ?? string.Empty);
        yield return ("Ziele", character.Goals ?? string.Empty);
        yield return ("Träume", character.Dreams ?? string.Empty);
        yield return ("Biografie", character.Biography ?? string.Empty);

        using var customFields = JsonDocument.Parse(character.CustomFieldsJson);
        if (!customFields.RootElement.TryGetProperty("fields", out var fields) ||
            fields.ValueKind != JsonValueKind.Array)
        {
            yield break;
        }

        foreach (var field in fields.EnumerateArray())
        {
            if (field.ValueKind != JsonValueKind.Object)
            {
                continue;
            }

            var label = field.TryGetProperty("label", out var labelElement)
                ? labelElement.GetString() ?? "Benutzerdefiniertes Feld"
                : "Benutzerdefiniertes Feld";
            var value = field.TryGetProperty("value", out var valueElement)
                ? GetJsonText(valueElement)
                : string.Empty;
            yield return (label, value);
        }
    }

    private static string GetJsonText(JsonElement value) =>
        value.ValueKind switch
        {
            JsonValueKind.String => value.GetString() ?? string.Empty,
            JsonValueKind.Number => value.ToString(),
            JsonValueKind.True => "true",
            JsonValueKind.False => "false",
            JsonValueKind.Array => string.Join(
                ' ',
                value.EnumerateArray().Select(GetJsonText).Where(text => text.Length > 0)),
            JsonValueKind.Object => string.Join(
                ' ',
                value.EnumerateObject()
                    .Select(property => GetJsonText(property.Value))
                    .Where(text => text.Length > 0)),
            _ => string.Empty,
        };

    private static IEnumerable<string> FindSnippets(string text, string query, int limit)
    {
        var normalizedText = Regex.Replace(text, @"\s+", " ").Trim();
        var index = 0;
        for (var matchCount = 0; matchCount < limit; matchCount++)
        {
            index = normalizedText.IndexOf(query, index, StringComparison.OrdinalIgnoreCase);
            if (index < 0)
            {
                yield break;
            }

            yield return CreateSnippet(normalizedText, query, index);
            index += query.Length;
        }
    }

    private static string CreateSnippet(string text, string query, int? matchIndex = null)
    {
        var normalizedText = Regex.Replace(text, @"\s+", " ").Trim();
        var index = matchIndex ?? normalizedText.IndexOf(query, StringComparison.OrdinalIgnoreCase);
        if (index < 0)
        {
            return normalizedText.Length <= ContextLength
                ? normalizedText
                : normalizedText[..ContextLength] + "…";
        }

        var start = Math.Max(0, index - ContextPadding);
        var length = Math.Min(ContextLength, normalizedText.Length - start);
        var snippet = normalizedText.Substring(start, length);
        return $"{(start > 0 ? "…" : string.Empty)}{snippet}" +
            $"{(start + length < normalizedText.Length ? "…" : string.Empty)}";
    }

    private static bool Contains(string value, string query) =>
        value.Contains(query, StringComparison.OrdinalIgnoreCase);

    private static string FormatName(string firstName, string? lastName) =>
        string.Join(
            ' ',
            new[] { firstName, lastName }.Where(value => !string.IsNullOrWhiteSpace(value)));

    private sealed record ChapterSearchData(
        Guid Id,
        Guid BookId,
        string Title,
        string BookTitle,
        string MarkdownContent);

    private sealed record CharacterSearchData(
        Guid Id,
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
        string CustomFieldsJson);

    private sealed record RelationSearchData(
        Guid SourceCharacterId,
        string SourceFirstName,
        string? SourceLastName,
        string TargetFirstName,
        string? TargetLastName,
        string Label,
        string? ReverseLabel,
        string? Description);
}
