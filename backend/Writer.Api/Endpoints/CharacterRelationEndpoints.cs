using System.Security.Claims;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Writer.Api.Contracts;
using Writer.Api.Services;

namespace Writer.Api.Endpoints;

internal static class CharacterRelationEndpoints
{
    internal static WebApplication MapCharacterRelationEndpoints(this WebApplication app)
    {
        var group = app.MapGroup(
                "/api/projects/{projectId:guid}/characters/{characterId:guid}/relations")
            .WithTags("Character relations")
            .RequireAuthorization();

        group.MapGet("/", async Task<Results<
                Ok<IReadOnlyList<CharacterRelationResponse>>,
                NotFound,
                UnauthorizedHttpResult>> (
                Guid projectId,
                Guid characterId,
                ClaimsPrincipal principal,
                ICharacterRelationService relationService,
                CancellationToken cancellationToken) =>
            {
                var userId = GetUserId(principal);
                if (userId is null)
                {
                    return TypedResults.Unauthorized();
                }

                var relations = await relationService.GetAllAsync(
                    userId.Value,
                    projectId,
                    characterId,
                    cancellationToken);
                return relations is null
                    ? TypedResults.NotFound()
                    : TypedResults.Ok(relations);
            })
            .WithName("GetCharacterRelations")
            .WithSummary("List relationships for a character")
            .WithDescription("Returns relationships only when the character belongs to the authenticated user's project.")
            .Produces<IReadOnlyList<CharacterRelationResponse>>(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status401Unauthorized);

        group.MapPost("/", async Task<Results<
                Created<CharacterRelationResponse>,
                NotFound,
                UnauthorizedHttpResult,
                BadRequest<ProblemDetails>,
                Conflict<ProblemDetails>>> (
                Guid projectId,
                Guid characterId,
                CreateCharacterRelationRequest request,
                ClaimsPrincipal principal,
                ICharacterRelationService relationService,
                HttpContext context,
                IAntiforgery antiforgery,
                CancellationToken cancellationToken) =>
            {
                cancellationToken.ThrowIfCancellationRequested();
                if (!await antiforgery.IsRequestValidAsync(context))
                {
                    return TypedResults.BadRequest(new ProblemDetails
                    {
                        Title = "A valid antiforgery token is required.",
                        Status = StatusCodes.Status400BadRequest,
                    });
                }

                var userId = GetUserId(principal);
                if (userId is null)
                {
                    return TypedResults.Unauthorized();
                }

                var result = await relationService.CreateAsync(
                    userId.Value,
                    projectId,
                    characterId,
                    request,
                    cancellationToken);
                return result.Status switch
                {
                    CreateCharacterRelationStatus.Created =>
                        TypedResults.Created(
                            $"/api/projects/{projectId}/characters/{characterId}/relations/{result.Relation!.Id}",
                            result.Relation),
                    CreateCharacterRelationStatus.NotFound => TypedResults.NotFound(),
                    CreateCharacterRelationStatus.SelfRelationship =>
                        TypedResults.BadRequest(new ProblemDetails
                        {
                            Title = "A character cannot have a relationship with itself.",
                            Status = StatusCodes.Status400BadRequest,
                        }),
                    CreateCharacterRelationStatus.AlreadyExists =>
                        TypedResults.Conflict(new ProblemDetails
                        {
                            Title = "A relationship between these characters already exists.",
                            Status = StatusCodes.Status409Conflict,
                        }),
                    _ => throw new InvalidOperationException(
                        $"Unsupported relationship creation result: {result.Status}."),
                };
            })
            .WithName("CreateCharacterRelation")
            .WithSummary("Create a relationship between two characters")
            .WithDescription("Creates at most one relationship for a character pair in the authenticated user's project.")
            .Produces<CharacterRelationResponse>(StatusCodes.Status201Created)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status400BadRequest)
            .ProducesProblem(StatusCodes.Status409Conflict);

        group.MapPut("/{relationId:guid}",
                async Task<Results<
                    Ok<CharacterRelationResponse>,
                    NotFound,
                    UnauthorizedHttpResult,
                    BadRequest<ProblemDetails>>> (
                    Guid projectId,
                    Guid characterId,
                    Guid relationId,
                    UpdateCharacterRelationRequest request,
                    ClaimsPrincipal principal,
                    ICharacterRelationService relationService,
                    HttpContext context,
                    IAntiforgery antiforgery,
                    CancellationToken cancellationToken) =>
                {
                    cancellationToken.ThrowIfCancellationRequested();
                    if (!await antiforgery.IsRequestValidAsync(context))
                    {
                        return TypedResults.BadRequest(new ProblemDetails
                        {
                            Title = "A valid antiforgery token is required.",
                            Status = StatusCodes.Status400BadRequest,
                        });
                    }

                    var userId = GetUserId(principal);
                    if (userId is null)
                    {
                        return TypedResults.Unauthorized();
                    }

                    var relation = await relationService.UpdateAsync(
                        userId.Value,
                        projectId,
                        characterId,
                        relationId,
                        request,
                        cancellationToken);
                    return relation is null
                        ? TypedResults.NotFound()
                        : TypedResults.Ok(relation);
                })
            .WithName("UpdateCharacterRelation")
            .WithSummary("Update a relationship")
            .WithDescription("Updates a relationship only when it belongs to the authenticated user's project and includes the route character.")
            .Produces<CharacterRelationResponse>(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status400BadRequest);

        group.MapDelete("/{relationId:guid}",
                async Task<Results<
                    NoContent,
                    NotFound,
                    UnauthorizedHttpResult,
                    BadRequest<ProblemDetails>>> (
                    Guid projectId,
                    Guid characterId,
                    Guid relationId,
                    ClaimsPrincipal principal,
                    ICharacterRelationService relationService,
                    HttpContext context,
                    IAntiforgery antiforgery,
                    CancellationToken cancellationToken) =>
                {
                    cancellationToken.ThrowIfCancellationRequested();
                    if (!await antiforgery.IsRequestValidAsync(context))
                    {
                        return TypedResults.BadRequest(new ProblemDetails
                        {
                            Title = "A valid antiforgery token is required.",
                            Status = StatusCodes.Status400BadRequest,
                        });
                    }

                    var userId = GetUserId(principal);
                    if (userId is null)
                    {
                        return TypedResults.Unauthorized();
                    }

                    var deleted = await relationService.DeleteAsync(
                        userId.Value,
                        projectId,
                        characterId,
                        relationId,
                        cancellationToken);
                    return deleted ? TypedResults.NoContent() : TypedResults.NotFound();
                })
            .WithName("DeleteCharacterRelation")
            .WithSummary("Delete a relationship")
            .WithDescription("Deletes a relationship only when it belongs to the authenticated user's project and includes the route character.")
            .Produces(StatusCodes.Status204NoContent)
            .Produces(StatusCodes.Status404NotFound)
            .Produces(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status400BadRequest);

        return app;
    }

    private static Guid? GetUserId(ClaimsPrincipal principal) =>
        Guid.TryParse(principal.FindFirstValue(ClaimTypes.NameIdentifier), out var userId)
            ? userId
            : null;
}
