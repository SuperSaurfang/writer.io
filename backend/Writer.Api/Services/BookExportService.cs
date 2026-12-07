using Microsoft.EntityFrameworkCore;
using Writer.Api.Contracts;
using Writer.Api.Data;

namespace Writer.Api.Services;

internal sealed class BookExportService(WriterDbContext dbContext) : IBookExportService
{
    public async Task<BookExportFile?> ExportAsync(
        Guid userId,
        Guid projectId,
        Guid bookId,
        BookExportRequest request,
        CancellationToken cancellationToken)
    {
        var book = await dbContext.Books
            .AsNoTracking()
            .Include(currentBook => currentBook.Chapters)
            .SingleOrDefaultAsync(
                currentBook =>
                    currentBook.Id == bookId &&
                    currentBook.ProjectId == projectId &&
                    currentBook.Project.UserAccountId == userId,
                cancellationToken);
        if (book is null)
        {
            return null;
        }

        var format = request.Format.Trim().ToLowerInvariant();
        if (format is not ("pdf" or "docx"))
        {
            throw new ArgumentException("The export format must be pdf or docx.", nameof(request));
        }

        if (request.ChapterIds.Count == 0 ||
            request.ChapterIds.Count != request.ChapterIds.Distinct().Count())
        {
            throw new ArgumentException(
                "At least one unique chapter ID must be selected.",
                nameof(request));
        }

        var selectedIds = request.ChapterIds.ToHashSet();
        var allChapterIds = book.Chapters.Select(chapter => chapter.Id).ToHashSet();
        if (!selectedIds.IsSubsetOf(allChapterIds))
        {
            throw new ArgumentException(
                "Every selected chapter must belong to this book.",
                nameof(request));
        }

        var chapters = book.Chapters
            .Where(chapter => selectedIds.Contains(chapter.Id))
            .OrderBy(chapter => chapter.SortOrder)
            .ThenBy(chapter => chapter.CreatedAt)
            .Select(chapter => new ExportChapter(chapter.Title, chapter.MarkdownContent))
            .ToArray();
        var options = request.Options ?? new BookExportOptions();
        var content = format == "pdf"
            ? BookDocumentRenderer.CreatePdf(book.Title, chapters, options)
            : BookDocumentRenderer.CreateDocx(book.Title, chapters, options);
        var extension = format == "pdf" ? ".pdf" : ".docx";
        var contentType = format == "pdf"
            ? "application/pdf"
            : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        var fileName = CreateFileName(request.FileName, book.Title, extension);

        return new BookExportFile(fileName, contentType, content);
    }

    private static string CreateFileName(string? requestedName, string title, string extension)
    {
        var name = string.IsNullOrWhiteSpace(requestedName) ? title : requestedName;
        name = name.Trim();
        if (name.EndsWith(".pdf", StringComparison.OrdinalIgnoreCase) ||
            name.EndsWith(".docx", StringComparison.OrdinalIgnoreCase))
        {
            name = Path.GetFileNameWithoutExtension(name);
        }

        var safeName = new string(name
            .Where(character =>
                !char.IsControl(character) &&
                !"< > : \" / \\ | ? *".Replace(" ", string.Empty).Contains(character))
            .Take(120)
            .ToArray())
            .Trim(' ', '.');
        if (string.IsNullOrWhiteSpace(safeName))
        {
            safeName = "Buch";
        }

        return $"{safeName}{extension}";
    }
}

internal sealed record ExportChapter(string Title, string MarkdownContent);
