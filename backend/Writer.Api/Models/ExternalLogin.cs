namespace Writer.Api.Models;

internal sealed class ExternalLogin
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public required string Provider { get; set; }

    public required string Subject { get; set; }

    public string? Email { get; set; }

    public Guid UserAccountId { get; set; }

    public UserAccount UserAccount { get; set; } = null!;
}
