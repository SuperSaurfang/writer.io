using Microsoft.EntityFrameworkCore;
using Writer.Api.Contracts;
using Writer.Api.Data;
using Writer.Api.Models;

namespace Writer.Api.Services;

internal sealed class BookService(WriterDbContext dbContext) : IBookService
{
    public async Task<IReadOnlyList<BookResponse>?> GetAllAsync(
        Guid userId,
        Guid projectId,
        CancellationToken cancellationToken)
    {
        var ownsProject = await dbContext.Projects
            .AnyAsync(project => project.Id == projectId && project.UserAccountId == userId, cancellationToken);
        if (!ownsProject)
        {
            return null;
        }

        return await dbContext.Books
            .AsNoTracking()
            .Where(book => book.ProjectId == projectId)
            .OrderBy(book => book.CreatedAt)
            .Select(book => new BookResponse(
                book.Id,
                book.ProjectId,
                book.Title,
                book.Description,
                book.CreatedAt,
                book.LastEditedAt))
            .ToListAsync(cancellationToken);
    }

    public async Task<BookResponse?> GetByIdAsync(
        Guid userId,
        Guid projectId,
        Guid bookId,
        CancellationToken cancellationToken)
    {
        var book = await dbContext.Books
            .AsNoTracking()
            .SingleOrDefaultAsync(
                book =>
                    book.Id == bookId &&
                    book.ProjectId == projectId &&
                    book.Project.UserAccountId == userId,
                cancellationToken);
        return book is null ? null : ToResponse(book);
    }

    public async Task<BookResponse?> CreateAsync(
        Guid userId,
        Guid projectId,
        CreateBookRequest request,
        CancellationToken cancellationToken)
    {
        var project = await dbContext.Projects
            .SingleOrDefaultAsync(
                project => project.Id == projectId && project.UserAccountId == userId,
                cancellationToken);
        if (project is null)
        {
            return null;
        }

        var now = DateTimeOffset.UtcNow;
        var book = new Book
        {
            ProjectId = projectId,
            Title = request.Title.Trim(),
            Description = NormalizeOptionalText(request.Description),
            CreatedAt = now,
            LastEditedAt = now,
        };

        project.LastEditedAt = now;
        dbContext.Books.Add(book);
        await dbContext.SaveChangesAsync(cancellationToken);
        return ToResponse(book);
    }

    private static BookResponse ToResponse(Book book) =>
        new(
            book.Id,
            book.ProjectId,
            book.Title,
            book.Description,
            book.CreatedAt,
            book.LastEditedAt);

    private static string? NormalizeOptionalText(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
