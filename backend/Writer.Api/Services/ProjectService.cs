using Microsoft.EntityFrameworkCore;
using Writer.Api.Contracts;
using Writer.Api.Data;
using Writer.Api.Models;

namespace Writer.Api.Services;

internal sealed class ProjectService(WriterDbContext dbContext) : IProjectService
{
    public async Task<IReadOnlyList<ProjectResponse>> GetAllAsync(
        Guid userId,
        CancellationToken cancellationToken)
    {
        return await dbContext.Projects
            .AsNoTracking()
            .Where(project => project.UserAccountId == userId)
            .OrderByDescending(project => project.LastEditedAt)
            .Select(project => new ProjectResponse(
                project.Id,
                project.Name,
                project.Description,
                project.Genre,
                project.CreatedAt,
                project.LastEditedAt))
            .ToListAsync(cancellationToken);
    }

    public async Task<ProjectResponse?> GetByIdAsync(
        Guid userId,
        Guid projectId,
        CancellationToken cancellationToken)
    {
        var project = await dbContext.Projects
            .AsNoTracking()
            .SingleOrDefaultAsync(
                project => project.Id == projectId && project.UserAccountId == userId,
                cancellationToken);
        return project is null ? null : ToResponse(project);
    }

    public async Task<bool> MarkAsLastOpenedAsync(
        Guid userId,
        Guid projectId,
        CancellationToken cancellationToken)
    {
        var user = await dbContext.UserAccounts
            .SingleOrDefaultAsync(user => user.Id == userId, cancellationToken);
        if (user is null)
        {
            return false;
        }

        var ownsProject = await dbContext.Projects
            .AnyAsync(
                project => project.Id == projectId && project.UserAccountId == userId,
                cancellationToken);
        if (!ownsProject)
        {
            return false;
        }

        if (user.LastOpenedProjectId != projectId)
        {
            user.LastOpenedProjectId = projectId;
            await dbContext.SaveChangesAsync(cancellationToken);
        }

        return true;
    }

    public async Task<ProjectResponse> CreateAsync(
        Guid userId,
        CreateProjectRequest request,
        CancellationToken cancellationToken)
    {
        var now = DateTimeOffset.UtcNow;
        var project = new Project
        {
            UserAccountId = userId,
            Name = request.Name.Trim(),
            Description = NormalizeOptionalText(request.Description),
            Genre = NormalizeOptionalText(request.Genre),
            CreatedAt = now,
            LastEditedAt = now,
        };

        dbContext.Projects.Add(project);
        await dbContext.SaveChangesAsync(cancellationToken);
        return ToResponse(project);
    }

    public async Task<ProjectResponse?> UpdateAsync(
        Guid userId,
        Guid projectId,
        UpdateProjectRequest request,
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

        project.Name = request.Name.Trim();
        project.Description = NormalizeOptionalText(request.Description);
        project.Genre = NormalizeOptionalText(request.Genre);
        project.LastEditedAt = DateTimeOffset.UtcNow;
        await dbContext.SaveChangesAsync(cancellationToken);
        return ToResponse(project);
    }

    public async Task<bool> DeleteAsync(
        Guid userId,
        Guid projectId,
        CancellationToken cancellationToken)
    {
        var project = await dbContext.Projects
            .SingleOrDefaultAsync(
                project => project.Id == projectId && project.UserAccountId == userId,
                cancellationToken);
        if (project is null)
        {
            return false;
        }

        dbContext.Projects.Remove(project);
        await dbContext.SaveChangesAsync(cancellationToken);
        return true;
    }

    private static ProjectResponse ToResponse(Project project) =>
        new(
            project.Id,
            project.Name,
            project.Description,
            project.Genre,
            project.CreatedAt,
            project.LastEditedAt);

    private static string? NormalizeOptionalText(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
