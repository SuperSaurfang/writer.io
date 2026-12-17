namespace Writer.Api.Models;

internal sealed class Book
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid ProjectId { get; set; }

    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }

    public string? CoverImage { get; set; }

    public DateTimeOffset CreatedAt { get; set; }

    public DateTimeOffset LastEditedAt { get; set; }

    public Project Project { get; set; } = null!;

    public ICollection<Chapter> Chapters { get; } = [];
}
