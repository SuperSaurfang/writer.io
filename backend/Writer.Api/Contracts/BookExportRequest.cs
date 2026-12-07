using System.ComponentModel.DataAnnotations;

namespace Writer.Api.Contracts;

/// <summary>Options for exporting selected chapters of a book.</summary>
public sealed record BookExportRequest
{
    /// <summary>The output format: pdf or docx.</summary>
    [Required]
    public required string Format { get; init; }

    /// <summary>The IDs of chapters to include.</summary>
    [Required, MinLength(1)]
    public required IReadOnlyList<Guid> ChapterIds { get; init; }

    /// <summary>Optional document layout settings.</summary>
    public BookExportOptions Options { get; init; } = new();

    /// <summary>An optional base name for the downloaded file.</summary>
    [StringLength(120)]
    public string? FileName { get; init; }
}

/// <summary>Layout settings shared by PDF and DOCX exports.</summary>
public sealed record BookExportOptions
{
    /// <summary>Whether to add a title page.</summary>
    public bool TitlePage { get; init; }

    /// <summary>Whether to add a table of contents.</summary>
    public bool IncludeTableOfContents { get; init; } = true;

    /// <summary>Whether each chapter should begin on a new page.</summary>
    public bool ChapterStartOnNewPage { get; init; } = true;
}
