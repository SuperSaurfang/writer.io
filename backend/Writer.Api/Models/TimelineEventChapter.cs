namespace Writer.Api.Models;

internal sealed class TimelineEventChapter
{
    public Guid TimelineEventId { get; set; }

    public Guid ChapterId { get; set; }

    public TimelineEvent TimelineEvent { get; set; } = null!;

    public Chapter Chapter { get; set; } = null!;
}
