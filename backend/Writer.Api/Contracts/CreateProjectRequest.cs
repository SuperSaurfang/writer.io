using System.ComponentModel.DataAnnotations;

namespace Writer.Api.Contracts;

/// <summary>Payload for creating a project for the current user.</summary>
public sealed record CreateProjectRequest
{
    /// <summary>The required display name of the project.</summary>
    [Required, StringLength(200)]
    public required string Name { get; init; }

    /// <summary>An optional description of the project.</summary>
    [StringLength(4000)]
    public string? Description { get; init; }

    /// <summary>An optional, freely entered genre.</summary>
    [StringLength(100)]
    public string? Genre { get; init; }
}
