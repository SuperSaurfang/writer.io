namespace Writer.Api.Models;

internal sealed class Character
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid ProjectId { get; set; }

    public string FirstName { get; set; } = string.Empty;

    public string? LastName { get; set; }

    public string? Nickname { get; set; }

    public int? Age { get; set; }

    public string? Gender { get; set; }

    public string? Appearance { get; set; }

    public string? Role { get; set; }

    public string? Summary { get; set; }

    public string? Motivation { get; set; }

    public string? Goals { get; set; }

    public string? Dreams { get; set; }

    public string? Biography { get; set; }

    public string CustomFieldsJson { get; set; } = "{\"fields\":[]}";

    public DateTimeOffset CreatedAt { get; set; }

    public DateTimeOffset LastEditedAt { get; set; }

    public Project Project { get; set; } = null!;
}
