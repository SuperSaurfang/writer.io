namespace Writer.Api.Contracts;

/// <summary>Describes the signed-in user's account.</summary>
public sealed record CurrentUserResponse(
    Guid Id,
    string? Email,
    string? DisplayName,
    string? PictureUrl,
    Guid? LastOpenedProjectId);
