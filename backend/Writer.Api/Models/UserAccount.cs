namespace Writer.Api.Models;

internal sealed class UserAccount
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string? Email { get; set; }

    public string? DisplayName { get; set; }

    public DateTimeOffset CreatedAt { get; set; }

    public DateTimeOffset LastLoginAt { get; set; }

    public Guid? LastOpenedProjectId { get; set; }

    public Project? LastOpenedProject { get; set; }

    public ICollection<ExternalLogin> ExternalLogins { get; } = [];

    public ICollection<Project> Projects { get; } = [];
}
