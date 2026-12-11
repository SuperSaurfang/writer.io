namespace Writer.Api.Models;

internal sealed class Project
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid UserAccountId { get; set; }

    public string Name { get; set; } = string.Empty;

    public string? Description { get; set; }

    public string? Genre { get; set; }

    public DateTimeOffset CreatedAt { get; set; }

    public DateTimeOffset LastEditedAt { get; set; }

    public UserAccount UserAccount { get; set; } = null!;

    public ICollection<Book> Books { get; } = [];

    public ICollection<Character> Characters { get; } = [];

    public ICollection<TimelineEvent> TimelineEvents { get; } = [];
}
