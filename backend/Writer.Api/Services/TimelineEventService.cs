using Microsoft.EntityFrameworkCore;
using Writer.Api.Contracts;
using Writer.Api.Data;
using Writer.Api.Models;

namespace Writer.Api.Services;

internal sealed class TimelineEventService(WriterDbContext dbContext) : ITimelineEventService
{
    public async Task<IReadOnlyList<TimelineEventResponse>?> GetAllAsync(
        Guid userId,
        Guid projectId,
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

        var events = await dbContext.TimelineEvents
            .AsNoTracking()
            .Where(timelineEvent => timelineEvent.ProjectId == projectId)
            .Include(timelineEvent => timelineEvent.CharacterLinks)
            .Include(timelineEvent => timelineEvent.ChapterLinks)
            .AsSplitQuery()
            .OrderBy(timelineEvent => timelineEvent.StoryPosition)
            .ThenBy(timelineEvent => timelineEvent.SortOrder)
            .ThenBy(timelineEvent => timelineEvent.Id)
            .ToListAsync(cancellationToken);

        return events.Select(ToResponse).ToArray();
    }

    public async Task<TimelineEventResponse?> GetByIdAsync(
        Guid userId,
        Guid projectId,
        Guid eventId,
        CancellationToken cancellationToken)
    {
        var timelineEvent = await GetOwnedEventQuery(userId, projectId, eventId)
            .AsNoTracking()
            .Include(item => item.CharacterLinks)
            .Include(item => item.ChapterLinks)
            .AsSplitQuery()
            .SingleOrDefaultAsync(cancellationToken);

        return timelineEvent is null ? null : ToResponse(timelineEvent);
    }

    public async Task<SaveTimelineEventResult> CreateAsync(
        Guid userId,
        Guid projectId,
        CreateTimelineEventRequest request,
        CancellationToken cancellationToken)
    {
        var project = await dbContext.Projects
            .SingleOrDefaultAsync(
                item => item.Id == projectId && item.UserAccountId == userId,
                cancellationToken);
        if (project is null)
        {
            return new(SaveTimelineEventStatus.NotFound);
        }

        if (!await ReferencesBelongToProjectAsync(
                projectId,
                request.CharacterIds,
                request.ChapterIds,
                cancellationToken))
        {
            return new(SaveTimelineEventStatus.InvalidReferences);
        }

        var sortOrder = await GetNextSortOrderAsync(
            projectId,
            request.StoryPosition,
            cancellationToken);
        var now = DateTimeOffset.UtcNow;
        var timelineEvent = new TimelineEvent
        {
            ProjectId = projectId,
            Title = request.Title.Trim(),
            Description = NormalizeOptionalText(request.Description),
            StoryTimeLabel = request.StoryTimeLabel.Trim(),
            StoryPosition = request.StoryPosition,
            SortOrder = sortOrder,
            CreatedAt = now,
            LastEditedAt = now,
            Project = project,
        };
        SetCharacterLinks(timelineEvent, request.CharacterIds);
        SetChapterLinks(timelineEvent, request.ChapterIds);

        project.LastEditedAt = now;
        dbContext.TimelineEvents.Add(timelineEvent);
        await dbContext.SaveChangesAsync(cancellationToken);
        return new(SaveTimelineEventStatus.Saved, ToResponse(timelineEvent));
    }

    public async Task<SaveTimelineEventResult> UpdateAsync(
        Guid userId,
        Guid projectId,
        Guid eventId,
        UpdateTimelineEventRequest request,
        CancellationToken cancellationToken)
    {
        var timelineEvent = await GetOwnedEventQuery(userId, projectId, eventId)
            .Include(item => item.Project)
            .Include(item => item.CharacterLinks)
            .Include(item => item.ChapterLinks)
            .SingleOrDefaultAsync(cancellationToken);
        if (timelineEvent is null)
        {
            return new(SaveTimelineEventStatus.NotFound);
        }

        if (!await ReferencesBelongToProjectAsync(
                projectId,
                request.CharacterIds,
                request.ChapterIds,
                cancellationToken))
        {
            return new(SaveTimelineEventStatus.InvalidReferences);
        }

        var now = DateTimeOffset.UtcNow;
        var previousPosition = timelineEvent.StoryPosition;
        timelineEvent.Title = request.Title.Trim();
        timelineEvent.Description = NormalizeOptionalText(request.Description);
        timelineEvent.StoryTimeLabel = request.StoryTimeLabel.Trim();
        timelineEvent.StoryPosition = request.StoryPosition;
        timelineEvent.LastEditedAt = now;
        timelineEvent.Project.LastEditedAt = now;
        SynchronizeCharacterLinks(timelineEvent, request.CharacterIds);
        SynchronizeChapterLinks(timelineEvent, request.ChapterIds);

        if (previousPosition != request.StoryPosition)
        {
            timelineEvent.SortOrder = await GetNextSortOrderAsync(
                projectId,
                request.StoryPosition,
                cancellationToken);
            await ReindexEventsAsync(
                projectId,
                previousPosition,
                timelineEvent.Id,
                cancellationToken);
        }

        await dbContext.SaveChangesAsync(cancellationToken);
        return new(SaveTimelineEventStatus.Saved, ToResponse(timelineEvent));
    }

    public async Task<bool> DeleteAsync(
        Guid userId,
        Guid projectId,
        Guid eventId,
        CancellationToken cancellationToken)
    {
        var timelineEvent = await GetOwnedEventQuery(userId, projectId, eventId)
            .Include(item => item.Project)
            .SingleOrDefaultAsync(cancellationToken);
        if (timelineEvent is null)
        {
            return false;
        }

        var remainingEvents = await dbContext.TimelineEvents
            .Where(item =>
                item.ProjectId == projectId &&
                item.StoryPosition == timelineEvent.StoryPosition &&
                item.Id != eventId)
            .OrderBy(item => item.SortOrder)
            .ThenBy(item => item.Id)
            .ToListAsync(cancellationToken);
        for (var index = 0; index < remainingEvents.Count; index++)
        {
            remainingEvents[index].SortOrder = index;
        }

        timelineEvent.Project.LastEditedAt = DateTimeOffset.UtcNow;
        dbContext.TimelineEvents.Remove(timelineEvent);
        await dbContext.SaveChangesAsync(cancellationToken);
        return true;
    }

    public async Task<ReorderTimelineEventsResult> ReorderAsync(
        Guid userId,
        Guid projectId,
        TimelineEventOrderRequest request,
        CancellationToken cancellationToken)
    {
        var project = await dbContext.Projects
            .SingleOrDefaultAsync(
                item => item.Id == projectId && item.UserAccountId == userId,
                cancellationToken);
        if (project is null)
        {
            return new(ReorderTimelineEventsStatus.NotFound);
        }

        var events = await dbContext.TimelineEvents
            .Where(item =>
                item.ProjectId == projectId &&
                item.StoryPosition == request.StoryPosition)
            .ToListAsync(cancellationToken);
        var requestedIds = request.EventIds;
        var requestedIdSet = requestedIds.ToHashSet();
        if (requestedIds.Count != events.Count ||
            requestedIdSet.Count != requestedIds.Count ||
            !requestedIdSet.SetEquals(events.Select(item => item.Id)))
        {
            return new(ReorderTimelineEventsStatus.InvalidOrder);
        }

        var eventsById = events.ToDictionary(item => item.Id);
        var now = DateTimeOffset.UtcNow;
        for (var index = 0; index < requestedIds.Count; index++)
        {
            var timelineEvent = eventsById[requestedIds[index]];
            timelineEvent.SortOrder = index;
            timelineEvent.LastEditedAt = now;
        }

        project.LastEditedAt = now;
        await dbContext.SaveChangesAsync(cancellationToken);
        return new(ReorderTimelineEventsStatus.Reordered);
    }

    private IQueryable<TimelineEvent> GetOwnedEventQuery(
        Guid userId,
        Guid projectId,
        Guid eventId) =>
        dbContext.TimelineEvents.Where(timelineEvent =>
            timelineEvent.Id == eventId &&
            timelineEvent.ProjectId == projectId &&
            timelineEvent.Project.UserAccountId == userId);

    private async Task<bool> ReferencesBelongToProjectAsync(
        Guid projectId,
        IReadOnlyList<Guid> characterIds,
        IReadOnlyList<Guid> chapterIds,
        CancellationToken cancellationToken)
    {
        if (characterIds.Count != characterIds.Distinct().Count() ||
            chapterIds.Count != chapterIds.Distinct().Count())
        {
            return false;
        }

        var distinctCharacterIds = characterIds.ToArray();
        var distinctChapterIds = chapterIds.ToArray();
        var characterCount = await dbContext.Characters
            .CountAsync(
                character =>
                    character.ProjectId == projectId &&
                    distinctCharacterIds.Contains(character.Id),
                cancellationToken);
        if (characterCount != distinctCharacterIds.Length)
        {
            return false;
        }

        var chapterCount = await dbContext.Chapters
            .CountAsync(
                chapter =>
                    chapter.Book.ProjectId == projectId &&
                    distinctChapterIds.Contains(chapter.Id),
                cancellationToken);
        return chapterCount == distinctChapterIds.Length;
    }

    private async Task<int> GetNextSortOrderAsync(
        Guid projectId,
        TimelineStoryPosition storyPosition,
        CancellationToken cancellationToken)
    {
        var maximumSortOrder = await dbContext.TimelineEvents
            .Where(item =>
                item.ProjectId == projectId &&
                item.StoryPosition == storyPosition)
            .Select(item => (int?)item.SortOrder)
            .MaxAsync(cancellationToken);
        return (maximumSortOrder ?? -1) + 1;
    }

    private async Task ReindexEventsAsync(
        Guid projectId,
        TimelineStoryPosition storyPosition,
        Guid excludedEventId,
        CancellationToken cancellationToken)
    {
        var events = await dbContext.TimelineEvents
            .Where(item =>
                item.ProjectId == projectId &&
                item.StoryPosition == storyPosition &&
                item.Id != excludedEventId)
            .OrderBy(item => item.SortOrder)
            .ThenBy(item => item.Id)
            .ToListAsync(cancellationToken);
        for (var index = 0; index < events.Count; index++)
        {
            events[index].SortOrder = index;
        }
    }

    private static void SetCharacterLinks(
        TimelineEvent timelineEvent,
        IReadOnlyList<Guid> characterIds)
    {
        foreach (var characterId in characterIds)
        {
            timelineEvent.CharacterLinks.Add(new TimelineEventCharacter
            {
                TimelineEventId = timelineEvent.Id,
                CharacterId = characterId,
            });
        }
    }

    private static void SetChapterLinks(
        TimelineEvent timelineEvent,
        IReadOnlyList<Guid> chapterIds)
    {
        foreach (var chapterId in chapterIds)
        {
            timelineEvent.ChapterLinks.Add(new TimelineEventChapter
            {
                TimelineEventId = timelineEvent.Id,
                ChapterId = chapterId,
            });
        }
    }

    private void SynchronizeCharacterLinks(
        TimelineEvent timelineEvent,
        IReadOnlyList<Guid> characterIds)
    {
        var requestedIds = characterIds.ToHashSet();
        foreach (var link in timelineEvent.CharacterLinks.ToArray())
        {
            if (requestedIds.Remove(link.CharacterId))
            {
                continue;
            }

            timelineEvent.CharacterLinks.Remove(link);
            dbContext.TimelineEventCharacters.Remove(link);
        }

        foreach (var characterId in requestedIds)
        {
            timelineEvent.CharacterLinks.Add(new TimelineEventCharacter
            {
                TimelineEventId = timelineEvent.Id,
                CharacterId = characterId,
            });
        }
    }

    private void SynchronizeChapterLinks(
        TimelineEvent timelineEvent,
        IReadOnlyList<Guid> chapterIds)
    {
        var requestedIds = chapterIds.ToHashSet();
        foreach (var link in timelineEvent.ChapterLinks.ToArray())
        {
            if (requestedIds.Remove(link.ChapterId))
            {
                continue;
            }

            timelineEvent.ChapterLinks.Remove(link);
            dbContext.TimelineEventChapters.Remove(link);
        }

        foreach (var chapterId in requestedIds)
        {
            timelineEvent.ChapterLinks.Add(new TimelineEventChapter
            {
                TimelineEventId = timelineEvent.Id,
                ChapterId = chapterId,
            });
        }
    }

    private static TimelineEventResponse ToResponse(TimelineEvent timelineEvent) =>
        new(
            timelineEvent.Id,
            timelineEvent.ProjectId,
            timelineEvent.Title,
            timelineEvent.Description,
            timelineEvent.StoryTimeLabel,
            timelineEvent.StoryPosition,
            timelineEvent.SortOrder,
            timelineEvent.CharacterLinks
                .Select(link => link.CharacterId)
                .Order()
                .ToArray(),
            timelineEvent.ChapterLinks
                .Select(link => link.ChapterId)
                .Order()
                .ToArray(),
            timelineEvent.CreatedAt,
            timelineEvent.LastEditedAt);

    private static string? NormalizeOptionalText(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
