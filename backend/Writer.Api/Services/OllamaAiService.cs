using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.Extensions.Options;
using Writer.Api.Configuration;
using Writer.Api.Contracts;

namespace Writer.Api.Services;

/// <summary>Calls the locally configured Ollama HTTP API.</summary>
/// <param name="httpClient">The HTTP client used to contact Ollama.</param>
/// <param name="options">The operator-managed Ollama settings.</param>
/// <param name="logger">The logger used to report provider failures.</param>
public sealed class OllamaAiService(
    HttpClient httpClient,
    IOptionsMonitor<OllamaOptions> options,
    ILogger<OllamaAiService> logger) : IOllamaAiService
{
    /// <inheritdoc />
    public async Task<IReadOnlyList<AiModelResponse>> GetAvailableModelsAsync(
        CancellationToken cancellationToken)
    {
        var settings = options.CurrentValue;
        if (!settings.Enabled || settings.AllowedModels.Length == 0)
        {
            return [];
        }

        using var request = new HttpRequestMessage(
            HttpMethod.Get,
            GetEndpoint(settings.BaseUrl, "api/tags"));
        using var response = await SendAsync(request, cancellationToken);
        if (!response.IsSuccessStatusCode)
        {
            throw CreateUnavailableException(response.StatusCode);
        }

        OllamaTagsResponse? tags;
        try
        {
            tags = await response.Content.ReadFromJsonAsync<OllamaTagsResponse>(
                cancellationToken);
        }
        catch (JsonException exception)
        {
            throw new OllamaUnavailableException(
                "Ollama returned an invalid model list.",
                exception);
        }

        if (tags?.Models is null)
        {
            throw new OllamaUnavailableException("Ollama returned an invalid model list.");
        }

        var installedModels = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        foreach (var model in tags.Models
            .Select(model => model.Name ?? model.Model)
            .OfType<string>()
            .Where(name => !string.IsNullOrWhiteSpace(name)))
        {
            var identifier = model.Trim();
            installedModels.TryAdd(NormalizeModelIdentifier(identifier), identifier);
        }

        return settings.AllowedModels
            .Select(model => NormalizeModelIdentifier(model.Trim()))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .Where(installedModels.ContainsKey)
            .Select(identifier => installedModels[identifier])
            .Select(model => new AiModelResponse(model, "ollama", model))
            .ToArray();
    }

    /// <inheritdoc />
    public Task<AiChatResponse> ChatAsync(
        AiChatRequest request,
        CancellationToken cancellationToken) =>
        ChatCoreAsync(request, null, cancellationToken);

    /// <inheritdoc />
    public Task<AiChatResponse> ChatWithContextAsync(
        AiChatRequest request,
        string systemContext,
        CancellationToken cancellationToken) =>
        ChatCoreAsync(request, systemContext, cancellationToken);

    private async Task<AiChatResponse> ChatCoreAsync(
        AiChatRequest request,
        string? systemContext,
        CancellationToken cancellationToken)
    {
        var settings = options.CurrentValue;
        if (!settings.Enabled)
        {
            throw new OllamaUnavailableException("The Ollama provider is disabled.");
        }

        var availableModels = await GetAvailableModelsAsync(cancellationToken);
        if (!availableModels.Any(model =>
                string.Equals(model.Id, request.Model, StringComparison.OrdinalIgnoreCase)))
        {
            throw new OllamaModelUnavailableException();
        }

        var systemPrompt = AiSystemPromptFile.Load();
        if (!string.IsNullOrWhiteSpace(systemContext))
        {
            systemPrompt = $"{systemPrompt}{Environment.NewLine}{Environment.NewLine}{systemContext}";
        }

        var messages = new List<OllamaChatMessage>
        {
            new("system", systemPrompt),
        };
        messages.AddRange(request.Messages.Select(message => new OllamaChatMessage(
                message.Role switch
                {
                    AiChatRole.User => "user",
                    AiChatRole.Assistant => "assistant",
                    _ => throw new OllamaModelUnavailableException(),
                },
                message.Content)));
        using var chatRequest = new HttpRequestMessage(
            HttpMethod.Post,
            GetEndpoint(settings.BaseUrl, "api/chat"))
        {
            Content = JsonContent.Create(new OllamaChatRequest(
                request.Model,
                messages,
                Stream: false)),
        };
        using var response = await SendAsync(chatRequest, cancellationToken);
        if (response.StatusCode == HttpStatusCode.NotFound)
        {
            throw new OllamaModelUnavailableException();
        }

        if (!response.IsSuccessStatusCode)
        {
            throw CreateUnavailableException(response.StatusCode);
        }

        OllamaChatResponse? ollamaResponse;
        try
        {
            ollamaResponse = await response.Content.ReadFromJsonAsync<OllamaChatResponse>(
                cancellationToken);
        }
        catch (JsonException exception)
        {
            throw new OllamaUnavailableException(
                "Ollama returned an invalid chat response.",
                exception);
        }

        if (string.IsNullOrWhiteSpace(ollamaResponse?.Message?.Content))
        {
            throw new OllamaUnavailableException("Ollama returned an empty chat response.");
        }

        return new AiChatResponse(
            ollamaResponse.Model ?? request.Model,
            ollamaResponse.Message.Content);
    }

    private async Task<HttpResponseMessage> SendAsync(
        HttpRequestMessage request,
        CancellationToken cancellationToken)
    {
        try
        {
            return await httpClient.SendAsync(
                request,
                HttpCompletionOption.ResponseHeadersRead,
                cancellationToken);
        }
        catch (HttpRequestException exception)
        {
            logger.LogWarning(exception, "Could not connect to the configured Ollama service.");
            throw new OllamaUnavailableException("Ollama is unavailable.", exception);
        }
        catch (OperationCanceledException exception) when (!cancellationToken.IsCancellationRequested)
        {
            logger.LogWarning(exception, "The configured Ollama service timed out.");
            throw new OllamaUnavailableException("Ollama did not respond in time.", exception);
        }
    }

    private OllamaUnavailableException CreateUnavailableException(HttpStatusCode statusCode)
    {
        logger.LogWarning(
            "The configured Ollama service returned HTTP status {StatusCode}.",
            (int)statusCode);
        return new OllamaUnavailableException("Ollama could not complete the request.");
    }

    private static Uri GetEndpoint(string baseUrl, string path) =>
        new(new Uri($"{baseUrl.TrimEnd('/')}/", UriKind.Absolute), path);

    private static string NormalizeModelIdentifier(string model)
    {
        var lastSlash = model.LastIndexOf('/');
        var lastColon = model.LastIndexOf(':');
        return lastColon > lastSlash ? model : $"{model}:latest";
    }

    private sealed record OllamaTagsResponse(IReadOnlyList<OllamaModel>? Models);

    private sealed record OllamaModel(string? Name, string? Model);

    private sealed record OllamaChatRequest(
        string Model,
        IReadOnlyList<OllamaChatMessage> Messages,
        bool Stream);

    private sealed record OllamaChatMessage(string Role, string Content);

    private sealed record OllamaChatResponse(string? Model, OllamaResponseMessage? Message);

    private sealed record OllamaResponseMessage(string? Role, string? Content);
}
