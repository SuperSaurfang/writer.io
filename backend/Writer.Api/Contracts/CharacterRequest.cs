using System.ComponentModel.DataAnnotations;
using System.Globalization;
using System.Text.Json;

namespace Writer.Api.Contracts;

/// <summary>Payload for creating or updating a character in a project.</summary>
public sealed record CharacterRequest : IValidatableObject
{
    /// <summary>The character's required first name.</summary>
    [Required, StringLength(100)]
    public required string FirstName { get; init; }

    /// <summary>The character's optional last name.</summary>
    [StringLength(100)]
    public string? LastName { get; init; }

    /// <summary>The character's optional nickname.</summary>
    [StringLength(100)]
    public string? Nickname { get; init; }

    /// <summary>The character's optional age.</summary>
    [Range(0, 10000)]
    public int? Age { get; init; }

    /// <summary>The character's optional gender or self-description.</summary>
    [StringLength(100)]
    public string? Gender { get; init; }

    /// <summary>A description of the character's appearance.</summary>
    [StringLength(4000)]
    public string? Appearance { get; init; }

    /// <summary>The character's role or function in the story.</summary>
    [StringLength(200)]
    public string? Role { get; init; }

    /// <summary>A short summary of the character.</summary>
    [StringLength(4000)]
    public string? Summary { get; init; }

    /// <summary>The character's motivation.</summary>
    [StringLength(4000)]
    public string? Motivation { get; init; }

    /// <summary>The character's goals.</summary>
    [StringLength(4000)]
    public string? Goals { get; init; }

    /// <summary>The character's dreams.</summary>
    [StringLength(4000)]
    public string? Dreams { get; init; }

    /// <summary>The character's biography.</summary>
    [StringLength(4000)]
    public string? Biography { get; init; }

    /// <summary>Custom fields stored with this character.</summary>
    [Required]
    public CharacterCustomFieldsRequest CustomFields { get; init; } = new();

    /// <inheritdoc />
    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (CustomFields is null || CustomFields.Fields is null)
        {
            yield return new ValidationResult(
                "Custom fields and their field list must not be null.",
                [nameof(CustomFields)]);
            yield break;
        }

        var fieldKeys = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        for (var index = 0; index < CustomFields.Fields.Count; index++)
        {
            var field = CustomFields.Fields[index];
            if (field is null)
            {
                yield return new ValidationResult(
                    "Custom field definitions must not be null.",
                    [$"CustomFields.Fields[{index}]"]);
                continue;
            }

            var fieldResults = new List<ValidationResult>();
            Validator.TryValidateObject(
                field,
                new ValidationContext(field),
                fieldResults,
                validateAllProperties: true);

            foreach (var result in fieldResults)
            {
                var memberNames = result.MemberNames
                    .Select(member => $"CustomFields.Fields[{index}].{member}");
                yield return new ValidationResult(result.ErrorMessage, memberNames);
            }

            if (!string.IsNullOrWhiteSpace(field.Key) && !fieldKeys.Add(field.Key.Trim()))
            {
                yield return new ValidationResult(
                    "Custom field keys must be unique within a character.",
                    [$"CustomFields.Fields[{index}].Key"]);
            }

            var valueError = ValidateCustomFieldValue(field);
            if (valueError is not null)
            {
                yield return new ValidationResult(
                    valueError,
                    [$"CustomFields.Fields[{index}].Value"]);
            }

            var optionsError = ValidateCustomFieldOptions(field);
            if (optionsError is not null)
            {
                yield return new ValidationResult(
                    optionsError,
                    [$"CustomFields.Fields[{index}].Options"]);
            }
        }
    }

    private static string? ValidateCustomFieldValue(CharacterCustomFieldRequest field)
    {
        if (field.Value.ValueKind == JsonValueKind.Undefined)
        {
            return "A custom field value is required.";
        }

        return field.Type switch
        {
            CharacterCustomFieldType.Text or CharacterCustomFieldType.MultilineText
                when field.Value.ValueKind == JsonValueKind.String &&
                    field.Value.GetString()!.Length <= 4000 => null,
            CharacterCustomFieldType.Number
                when field.Value.ValueKind == JsonValueKind.Number &&
                    field.Value.TryGetDouble(out _) => null,
            CharacterCustomFieldType.Date
                when field.Value.ValueKind == JsonValueKind.String &&
                    DateOnly.TryParseExact(
                        field.Value.GetString(),
                        "yyyy-MM-dd",
                        CultureInfo.InvariantCulture,
                        DateTimeStyles.None,
                        out _) => null,
            CharacterCustomFieldType.Boolean
                when field.Value.ValueKind is JsonValueKind.True or JsonValueKind.False => null,
            CharacterCustomFieldType.Select
                when field.Value.ValueKind == JsonValueKind.String &&
                    field.Options?.Contains(field.Value.GetString()!, StringComparer.Ordinal) == true
                => null,
            CharacterCustomFieldType.MultiSelect
                when IsValidMultiSelectValue(field.Value, field.Options) => null,
            _ => $"The value does not match the custom field type '{field.Type}'.",
        };
    }

    private static string? ValidateCustomFieldOptions(CharacterCustomFieldRequest field)
    {
        var isSelection = field.Type is
            CharacterCustomFieldType.Select or CharacterCustomFieldType.MultiSelect;
        if (!isSelection && field.Options is { Count: > 0 })
        {
            return "Options are only supported for selection custom fields.";
        }

        if (isSelection && (field.Options is null || field.Options.Count == 0))
        {
            return "Selection custom fields must define at least one option.";
        }

        if (field.Options is null)
        {
            return null;
        }

        if (field.Options.Any(string.IsNullOrWhiteSpace))
        {
            return "Custom field options must not be empty.";
        }

        if (field.Options.Any(option => option != option.Trim()))
        {
            return "Custom field options must not start or end with whitespace.";
        }

        if (field.Options.Any(option => option.Length > 200))
        {
            return "Custom field options must not exceed 200 characters.";
        }

        if (field.Options.Distinct(StringComparer.Ordinal).Count() != field.Options.Count)
        {
            return "Custom field options must be unique.";
        }

        return null;
    }

    private static bool IsValidMultiSelectValue(
        JsonElement value,
        IReadOnlyList<string>? options)
    {
        if (value.ValueKind != JsonValueKind.Array || options is null)
        {
            return false;
        }

        var allowedOptions = new HashSet<string>(options, StringComparer.Ordinal);
        var selectedOptions = new HashSet<string>(StringComparer.Ordinal);
        foreach (var selectedOption in value.EnumerateArray())
        {
            if (selectedOption.ValueKind != JsonValueKind.String)
            {
                return false;
            }

            var selectedValue = selectedOption.GetString();
            if (selectedValue is null ||
                !allowedOptions.Contains(selectedValue) ||
                !selectedOptions.Add(selectedValue))
            {
                return false;
            }
        }

        return true;
    }
}
