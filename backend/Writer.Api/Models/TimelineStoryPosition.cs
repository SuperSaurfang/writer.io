namespace Writer.Api.Models;

/// <summary>Defines the event's position relative to the main story.</summary>
public enum TimelineStoryPosition
{
    /// <summary>The event takes place before the main story.</summary>
    BeforeStory,

    /// <summary>The event takes place during the main story.</summary>
    DuringStory,

    /// <summary>The event takes place after the main story.</summary>
    AfterStory,
}
