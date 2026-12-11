namespace Writer.Api.Contracts;

/// <summary>Contains a chapter or character match in a project search.</summary>
/// <param name="Type">The result type: <c>chapter</c> or <c>character</c>.</param>
/// <param name="Id">The identifier of the chapter or character.</param>
/// <param name="Title">The visible chapter or character title.</param>
/// <param name="BookId">The containing book identifier for chapter matches.</param>
/// <param name="BookTitle">The containing book title for chapter matches.</param>
/// <param name="Context">A text excerpt containing the matching term.</param>
public sealed record ProjectSearchResultResponse(
    string Type,
    Guid Id,
    string Title,
    Guid? BookId,
    string? BookTitle,
    string Context);
