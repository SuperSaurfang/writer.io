using Microsoft.AspNetCore.Http.HttpResults;

namespace Writer.Api.Endpoints;

internal static class HealthEndpoints
{
    internal static WebApplication MapHealthEndpoints(this WebApplication app)
    {
        app.MapGet("/health", () => TypedResults.Ok(new HealthResponse("ok")))
            .WithName("GetHealth")
            .WithSummary("Check API availability")
            .Produces<Ok<HealthResponse>>(StatusCodes.Status200OK);

        return app;
    }
}

/// <summary>Reports whether the API process is responsive.</summary>
public sealed record HealthResponse(string Status);
