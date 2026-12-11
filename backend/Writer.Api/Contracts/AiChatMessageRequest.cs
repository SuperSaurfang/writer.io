using System.ComponentModel.DataAnnotations;

namespace Writer.Api.Contracts;

/// <summary>A message sent as part of an AI chat request.</summary>
public sealed record AiChatMessageRequest
{
    /// <summary>The role that authored the message.</summary>
    public required AiChatRole Role { get; init; }

    /// <summary>The text content of the message.</summary>
    [Required, StringLength(20_000)]
    public required string Content { get; init; }
}
