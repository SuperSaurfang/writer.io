namespace Writer.Api.Models;

internal sealed class CharacterRelation
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid ProjectId { get; set; }

    public Guid FirstCharacterId { get; set; }

    public Guid SecondCharacterId { get; set; }

    public Guid SourceCharacterId { get; set; }

    public string Label { get; set; } = string.Empty;

    public string? ReverseLabel { get; set; }

    public string? Description { get; set; }

    public CharacterRelationStatus Status { get; set; }

    public DateTimeOffset CreatedAt { get; set; }

    public DateTimeOffset LastEditedAt { get; set; }

    public Project Project { get; set; } = null!;
}
