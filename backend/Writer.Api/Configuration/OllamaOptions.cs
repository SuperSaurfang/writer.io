namespace Writer.Api.Configuration;

/// <summary>Configures the Ollama provider and the models exposed to application users.</summary>
public sealed class OllamaOptions
{
    /// <summary>The configuration section used to bind these options.</summary>
    public const string SectionName = "AI:Ollama";

    /// <summary>Whether the application should expose the Ollama provider.</summary>
    public bool Enabled { get; set; }

    /// <summary>The base URL of the Ollama server.</summary>
    public string BaseUrl { get; set; } = "http://localhost:11434";

    /// <summary>Model identifiers explicitly enabled by the application operator.</summary>
    public string[] AllowedModels { get; set; } = [];
}
