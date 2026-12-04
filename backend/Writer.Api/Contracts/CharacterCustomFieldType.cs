namespace Writer.Api.Contracts;

/// <summary>Defines the supported value types for a character's custom field.</summary>
public enum CharacterCustomFieldType
{
    /// <summary>A single line of text.</summary>
    Text,

    /// <summary>Multiple lines of text.</summary>
    MultilineText,

    /// <summary>A numeric value.</summary>
    Number,

    /// <summary>A date using the ISO 8601 date format.</summary>
    Date,

    /// <summary>A true or false value.</summary>
    Boolean,

    /// <summary>A single value selected from a fixed set of options.</summary>
    Select,

    /// <summary>Multiple values selected from a fixed set of options.</summary>
    MultiSelect,
}
