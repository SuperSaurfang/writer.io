namespace Writer.Api.Contracts;

/// <summary>Contains the request token required for cookie-authenticated state changes.</summary>
public sealed record AntiforgeryTokenResponse(string RequestToken);
