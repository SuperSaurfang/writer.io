namespace Writer.Api.Models;

internal sealed class TimelineEvent
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid ProjectId { get; set; }

    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }

    public string StoryTimeLabel { get; set; } = string.Empty;

    public TimelineStoryPosition StoryPosition { get; set; }

    public int SortOrder { get; set; }

    public DateTimeOffset CreatedAt { get; set; }

    public DateTimeOffset LastEditedAt { get; set; }

    public Project Project { get; set; } = null!;

    public ICollection<TimelineEventCharacter> CharacterLinks { get; } = [];

    public ICollection<TimelineEventChapter> ChapterLinks { get; } = [];
}
