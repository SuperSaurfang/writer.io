using Writer.Api.Contracts;

namespace Writer.Api.Services;

internal interface IBookExportService
{
    Task<BookExportFile?> ExportAsync(
        Guid userId,
        Guid projectId,
        Guid bookId,
        BookExportRequest request,
        CancellationToken cancellationToken);
}

internal sealed record BookExportFile(string FileName, string ContentType, byte[] Content);
