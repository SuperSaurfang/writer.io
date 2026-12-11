using System.ComponentModel.DataAnnotations;

namespace Writer.Api.Contracts;

/// <summary>Payload for sending a conversation to an enabled AI model.</summary>
public sealed record AiChatRequest : IValidatableObject
{
    /// <summary>The operator-enabled model identifier to use.</summary>
    [Required, StringLength(200)]
    public required string Model { get; init; }

    /// <summary>The conversation messages, in chronological order.</summary>
    [Required, MinLength(1), MaxLength(50)]
    public required IReadOnlyList<AiChatMessageRequest> Messages { get; init; }

    /// <inheritdoc />
    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (Messages is null || Messages.Count is 0 or > 50)
        {
            yield return new ValidationResult(
                "A conversation must contain between 1 and 50 messages.",
                [nameof(Messages)]);
            yield break;
        }

        var totalCharacters = 0;
        for (var index = 0; index < Messages.Count; index++)
        {
            var message = Messages[index];
            if (message is null ||
                !Enum.IsDefined(message.Role) ||
                string.IsNullOrWhiteSpace(message.Content) ||
                message.Content.Length > 20_000)
            {
                yield return new ValidationResult(
                    $"Message {index} must have a supported role and contain between 1 and 20000 characters.",
                    [nameof(Messages)]);
                continue;
            }

            totalCharacters += message.Content.Length;
        }

        if (totalCharacters > 100_000)
        {
            yield return new ValidationResult(
                "A conversation cannot exceed 100000 characters in total.",
                [nameof(Messages)]);
        }
    }
}
