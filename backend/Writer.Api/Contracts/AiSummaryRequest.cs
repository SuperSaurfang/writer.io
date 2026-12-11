using System.ComponentModel.DataAnnotations;

namespace Writer.Api.Contracts;

/// <summary>Payload for summarizing a stored resource in the user's project.</summary>
public sealed record AiSummaryRequest
{
    /// <summary>The operator-enabled AI model to use.</summary>
    [Required, StringLength(200)]
    public required string Model { get; init; }
}
