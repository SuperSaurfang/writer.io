namespace Writer.Api.Models;

internal sealed class TimelineEventCharacter
{
    public Guid TimelineEventId { get; set; }

    public Guid CharacterId { get; set; }

    public TimelineEvent TimelineEvent { get; set; } = null!;

    public Character Character { get; set; } = null!;
}
