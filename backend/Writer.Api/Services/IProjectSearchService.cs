using Writer.Api.Contracts;

namespace Writer.Api.Services;

internal interface IProjectSearchService
{
    Task<IReadOnlyList<ProjectSearchResultResponse>?> SearchAsync(
        Guid userId,
        Guid projectId,
        string query,
        CancellationToken cancellationToken);
}
