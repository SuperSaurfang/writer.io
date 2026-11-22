namespace Writer.Api.Models;

internal sealed class Chapter
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid BookId { get; set; }

    public string Title { get; set; } = string.Empty;

    public string MarkdownContent { get; set; } = string.Empty;

    public int SortOrder { get; set; }

    public DateTimeOffset CreatedAt { get; set; }

    public DateTimeOffset LastEditedAt { get; set; }

    public Book Book { get; set; } = null!;
}
