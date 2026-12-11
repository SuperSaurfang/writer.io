namespace Writer.Api.Services;

internal static class AiSystemPromptFile
{
    private static readonly string PromptPath = Path.Combine(
        AppContext.BaseDirectory,
        "Resources",
        "Prompts",
        "writer-assistant-system-prompt.txt");

    internal static string Load()
    {
        if (!File.Exists(PromptPath))
        {
            throw new InvalidOperationException(
                $"The AI system prompt file '{PromptPath}' was not found.");
        }

        var prompt = File.ReadAllText(PromptPath).Trim();
        return string.IsNullOrWhiteSpace(prompt)
            ? throw new InvalidOperationException(
                $"The AI system prompt file '{PromptPath}' is empty.")
            : prompt;
    }
}
