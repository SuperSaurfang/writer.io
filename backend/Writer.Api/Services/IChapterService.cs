using Writer.Api.Contracts;

namespace Writer.Api.Services;

internal interface IChapterService
{
    Task<ChapterResponse?> GetByIdAsync(
        Guid userId,
        Guid projectId,
        Guid bookId,
        Guid chapterId,
        CancellationToken cancellationToken);

    Task<ChapterResponse?> GetForAiSummaryAsync(
        Guid userId,
        Guid projectId,
        Guid chapterId,
        CancellationToken cancellationToken);

    Task<ChapterResponse?> CreateAsync(
        Guid userId,
        Guid projectId,
        Guid bookId,
        ChapterRequest request,
        CancellationToken cancellationToken);

    Task<ChapterResponse?> UpdateAsync(
        Guid userId,
        Guid projectId,
        Guid bookId,
        Guid chapterId,
        ChapterRequest request,
        CancellationToken cancellationToken);

    Task<ChapterSummaryResponse?> UpdateTitleAsync(
        Guid userId,
        Guid projectId,
        Guid bookId,
        Guid chapterId,
        ChapterTitleRequest request,
        CancellationToken cancellationToken);

    Task<bool> DeleteAsync(
        Guid userId,
        Guid projectId,
        Guid bookId,
        Guid chapterId,
        CancellationToken cancellationToken);

    Task<bool?> ReorderAsync(
        Guid userId,
        Guid projectId,
        Guid bookId,
        ChapterOrderRequest request,
        CancellationToken cancellationToken);
}
