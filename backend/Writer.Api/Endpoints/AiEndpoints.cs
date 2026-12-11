using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Writer.Api.Contracts;
using Writer.Api.Services;

namespace Writer.Api.Endpoints;

internal static class AiEndpoints
{
    internal static WebApplication MapAiEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/ai")
            .WithTags("AI")
            .RequireAuthorization();

        group.MapGet("/models",
                async Task<Results<
                    Ok<IReadOnlyList<AiModelResponse>>,
                    ProblemHttpResult>> (
                    IOllamaAiService aiService,
                    CancellationToken cancellationToken) =>
                {
                    try
                    {
                        var models = await aiService.GetAvailableModelsAsync(cancellationToken);
                        return TypedResults.Ok(models);
                    }
                    catch (OllamaUnavailableException)
                    {
                        return TypedResults.Problem(
                            title: "The configured AI provider is unavailable.",
                            statusCode: StatusCodes.Status503ServiceUnavailable);
                    }
                })
            .WithName("GetAvailableAiModels")
            .WithSummary("List operator-enabled and locally installed AI models")
            .WithDescription("Returns only Ollama models that are both installed and explicitly enabled in server configuration.")
            .Produces<IReadOnlyList<AiModelResponse>>(StatusCodes.Status200OK)
            .ProducesProblem(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status503ServiceUnavailable);

        group.MapPost("/chat",
                async Task<Results<
                    Ok<AiChatResponse>,
                    BadRequest<ProblemDetails>,
                    ProblemHttpResult>> (
                    AiChatRequest request,
                    HttpContext context,
                    IAntiforgery antiforgery,
                    IOllamaAiService aiService,
                    CancellationToken cancellationToken) =>
                {
                    if (!await antiforgery.IsRequestValidAsync(context))
                    {
                        return TypedResults.BadRequest(new ProblemDetails
                        {
                            Title = "A valid antiforgery token is required.",
                            Status = StatusCodes.Status400BadRequest,
                        });
                    }

                    try
                    {
                        var response = await aiService.ChatAsync(request, cancellationToken);
                        return TypedResults.Ok(response);
                    }
                    catch (OllamaModelUnavailableException)
                    {
                        return TypedResults.BadRequest(new ProblemDetails
                        {
                            Title = "The requested model is not enabled or installed.",
                            Status = StatusCodes.Status400BadRequest,
                        });
                    }
                    catch (OllamaUnavailableException)
                    {
                        return TypedResults.Problem(
                            title: "The configured AI provider is unavailable.",
                            statusCode: StatusCodes.Status503ServiceUnavailable);
                    }
                })
            .WithName("ChatWithAiModel")
            .WithSummary("Send a conversation to an operator-enabled Ollama model")
            .WithDescription("Forwards a non-streaming conversation to Ollama after checking model availability and antiforgery protection.")
            .Produces<AiChatResponse>(StatusCodes.Status200OK)
            .ProducesProblem(StatusCodes.Status400BadRequest)
            .ProducesProblem(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status503ServiceUnavailable);

        return app;
    }
}
