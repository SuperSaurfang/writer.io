using Microsoft.EntityFrameworkCore;
using Writer.Api.Contracts;
using Writer.Api.Data;
using Writer.Api.Models;

namespace Writer.Api.Services;

internal sealed class ChapterService(WriterDbContext dbContext) : IChapterService
{
    public async Task<ChapterResponse?> GetByIdAsync(
        Guid userId,
        Guid projectId,
        Guid bookId,
        Guid chapterId,
        CancellationToken cancellationToken)
    {
        var chapter = await dbContext.Chapters
            .AsNoTracking()
            .SingleOrDefaultAsync(
                chapter =>
                    chapter.Id == chapterId &&
                    chapter.BookId == bookId &&
                    chapter.Book.ProjectId == projectId &&
                    chapter.Book.Project.UserAccountId == userId,
                cancellationToken);
        return chapter is null ? null : ToResponse(chapter);
    }

    public async Task<ChapterResponse?> CreateAsync(
        Guid userId,
        Guid projectId,
        Guid bookId,
        ChapterRequest request,
        CancellationToken cancellationToken)
    {
        var book = await dbContext.Books
            .Include(book => book.Project)
            .SingleOrDefaultAsync(
                book =>
                    book.Id == bookId &&
                    book.ProjectId == projectId &&
                    book.Project.UserAccountId == userId,
                cancellationToken);
        if (book is null)
        {
            return null;
        }

        var now = DateTimeOffset.UtcNow;
        var chapter = new Chapter
        {
            BookId = bookId,
            Title = request.Title.Trim(),
            MarkdownContent = request.MarkdownContent,
            CreatedAt = now,
            LastEditedAt = now,
        };

        book.LastEditedAt = now;
        book.Project.LastEditedAt = now;
        dbContext.Chapters.Add(chapter);
        await dbContext.SaveChangesAsync(cancellationToken);
        return ToResponse(chapter);
    }

    public async Task<ChapterResponse?> UpdateAsync(
        Guid userId,
        Guid projectId,
        Guid bookId,
        Guid chapterId,
        ChapterRequest request,
        CancellationToken cancellationToken)
    {
        var chapter = await dbContext.Chapters
            .Include(chapter => chapter.Book)
            .ThenInclude(book => book.Project)
            .SingleOrDefaultAsync(
                chapter =>
                    chapter.Id == chapterId &&
                    chapter.BookId == bookId &&
                    chapter.Book.ProjectId == projectId &&
                    chapter.Book.Project.UserAccountId == userId,
                cancellationToken);
        if (chapter is null)
        {
            return null;
        }

        var now = DateTimeOffset.UtcNow;
        chapter.Title = request.Title.Trim();
        chapter.MarkdownContent = request.MarkdownContent;
        chapter.LastEditedAt = now;
        chapter.Book.LastEditedAt = now;
        chapter.Book.Project.LastEditedAt = now;

        await dbContext.SaveChangesAsync(cancellationToken);
        return ToResponse(chapter);
    }

    private static ChapterResponse ToResponse(Chapter chapter) =>
        new(
            chapter.Id,
            chapter.BookId,
            chapter.Title,
            chapter.MarkdownContent,
            chapter.CreatedAt,
            chapter.LastEditedAt);

}
