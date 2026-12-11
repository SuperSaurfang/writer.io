namespace Writer.Api.Services;

internal sealed class OllamaUnavailableException(string message, Exception? innerException = null)
    : Exception(message, innerException);

internal sealed class OllamaModelUnavailableException()
    : Exception("The requested Ollama model is not enabled or installed.");
