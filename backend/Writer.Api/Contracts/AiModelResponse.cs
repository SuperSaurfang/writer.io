namespace Writer.Api.Contracts;

/// <summary>Describes an AI model the application operator has enabled.</summary>
public sealed record AiModelResponse(string Id, string Provider, string DisplayName);
