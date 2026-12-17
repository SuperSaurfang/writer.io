using Writer.Api.Contracts;

namespace Writer.Api.Services;

internal interface IProjectService
{
    Task<IReadOnlyList<ProjectResponse>> GetAllAsync(Guid userId, CancellationToken cancellationToken);

    Task<ProjectResponse?> GetByIdAsync(Guid userId, Guid projectId, CancellationToken cancellationToken);

    Task<bool> MarkAsLastOpenedAsync(
        Guid userId,
        Guid projectId,
        CancellationToken cancellationToken);

    Task<ProjectResponse> CreateAsync(
        Guid userId,
        CreateProjectRequest request,
        CancellationToken cancellationToken);

    Task<ProjectResponse?> UpdateAsync(
        Guid userId,
        Guid projectId,
        UpdateProjectRequest request,
        CancellationToken cancellationToken);

    Task<bool> DeleteAsync(Guid userId, Guid projectId, CancellationToken cancellationToken);
}
