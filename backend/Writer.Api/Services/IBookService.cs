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
        CreateBookRequest request,
        CancellationToken cancellationToken);
}
