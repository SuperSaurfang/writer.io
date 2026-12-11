using System.ComponentModel.DataAnnotations;
using Writer.Api.Models;

namespace Writer.Api.Contracts;

/// <summary>Specifies the complete order of events within one story section.</summary>
public sealed record TimelineEventOrderRequest
{
    /// <summary>The story section whose order is being changed.</summary>
    [EnumDataType(typeof(TimelineStoryPosition))]
    public required TimelineStoryPosition StoryPosition { get; init; }

    /// <summary>Event identifiers in their desired order.</summary>
    [Required]
    public required IReadOnlyList<Guid> EventIds { get; init; }
}
