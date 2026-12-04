namespace Writer.Api.Models;

/// <summary>Describes the lifecycle state of a relationship between characters.</summary>
public enum CharacterRelationStatus
{
    /// <summary>The relationship is planned but has not started.</summary>
    Planned,

    /// <summary>The relationship is currently active.</summary>
    Active,

    /// <summary>The relationship has ended.</summary>
    Ended,
}
