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

    public async Task<ChapterResponse?> GetForAiSummaryAsync(
        Guid userId,
        Guid projectId,
        Guid chapterId,
        CancellationToken cancellationToken)
    {
        var chapter = await dbContext.Chapters
            .AsNoTracking()
            .SingleOrDefaultAsync(
                chapter =>
                    chapter.Id == chapterId &&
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
        var sortOrder = await dbContext.Chapters
            .Where(existingChapter => existingChapter.BookId == bookId)
            .Select(existingChapter => (int?)existingChapter.SortOrder)
            .MaxAsync(cancellationToken) ?? -1;
        var chapter = new Chapter
        {
            BookId = bookId,
            Title = request.Title.Trim(),
            MarkdownContent = request.MarkdownContent,
            SortOrder = sortOrder + 1,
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

    public async Task<ChapterSummaryResponse?> UpdateTitleAsync(
        Guid userId,
        Guid projectId,
        Guid bookId,
        Guid chapterId,
        ChapterTitleRequest request,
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
        chapter.LastEditedAt = now;
        chapter.Book.LastEditedAt = now;
        chapter.Book.Project.LastEditedAt = now;

        await dbContext.SaveChangesAsync(cancellationToken);
        return new ChapterSummaryResponse(
            chapter.Id,
            chapter.BookId,
            chapter.Title,
            chapter.CreatedAt,
            chapter.LastEditedAt);
    }

    public async Task<bool> DeleteAsync(
        Guid userId,
        Guid projectId,
        Guid bookId,
        Guid chapterId,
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
            return false;
        }

        var now = DateTimeOffset.UtcNow;
        chapter.Book.LastEditedAt = now;
        chapter.Book.Project.LastEditedAt = now;
        dbContext.Chapters.Remove(chapter);
        await dbContext.SaveChangesAsync(cancellationToken);
        return true;
    }

    public async Task<bool?> ReorderAsync(
        Guid userId,
        Guid projectId,
        Guid bookId,
        ChapterOrderRequest request,
        CancellationToken cancellationToken)
    {
        var book = await dbContext.Books
            .Include(currentBook => currentBook.Project)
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

        var chapterIds = request.ChapterIds;
        var chapterIdSet = chapterIds.ToHashSet();
        if (chapterIds.Count != book.Chapters.Count ||
            chapterIdSet.Count != chapterIds.Count ||
            !chapterIdSet.SetEquals(book.Chapters.Select(chapter => chapter.Id)))
        {
            return false;
        }

        var chaptersById = book.Chapters.ToDictionary(chapter => chapter.Id);
        for (var index = 0; index < chapterIds.Count; index++)
        {
            chaptersById[chapterIds[index]].SortOrder = index;
        }

        var now = DateTimeOffset.UtcNow;
        book.LastEditedAt = now;
        book.Project.LastEditedAt = now;
        await dbContext.SaveChangesAsync(cancellationToken);
        return true;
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
