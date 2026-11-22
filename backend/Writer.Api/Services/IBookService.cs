using Writer.Api.Contracts;

namespace Writer.Api.Services;

internal interface IBookService
{
    Task<IReadOnlyList<BookResponse>?> GetAllAsync(
        Guid userId,
        Guid projectId,
        CancellationToken cancellationToken);

    Task<BookResponse?> GetByIdAsync(
        Guid userId,
        Guid projectId,
        Guid bookId,
        CancellationToken cancellationToken);

    Task<BookResponse?> CreateAsync(
        Guid userId,
        Guid projectId,
        BookRequest request,
        CancellationToken cancellationToken);

    Task<BookResponse?> UpdateAsync(
        Guid userId,
        Guid projectId,
        Guid bookId,
        BookRequest request,
        CancellationToken cancellationToken);

    Task<bool> DeleteAsync(
        Guid userId,
        Guid projectId,
        Guid bookId,
        CancellationToken cancellationToken);
}
