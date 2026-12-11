using Writer.Api.Contracts;

namespace Writer.Api.Services;

/// <summary>Provides access to operator-enabled models on the configured Ollama server.</summary>
public interface IOllamaAiService
{
    /// <summary>Lists enabled models that are currently installed in Ollama.</summary>
    Task<IReadOnlyList<AiModelResponse>> GetAvailableModelsAsync(
        CancellationToken cancellationToken);

    /// <summary>Sends a conversation to an enabled Ollama model.</summary>
    Task<AiChatResponse> ChatAsync(
        AiChatRequest request,
        CancellationToken cancellationToken);

    /// <summary>Sends a conversation with server-provided project context to an enabled Ollama model.</summary>
    Task<AiChatResponse> ChatWithContextAsync(
        AiChatRequest request,
        string systemContext,
        CancellationToken cancellationToken);
}
