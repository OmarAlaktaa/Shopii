using System.Text.Json;

namespace Shopii.API.Services;

/// <summary>
/// Loads the per-language UI label dictionaries embedded in the API assembly.
/// A singleton so the JSON files are parsed once at startup rather than per request.
/// </summary>
public sealed class LabelCatalog
{
    private const string ResourcePrefix = "Shopii.API.Resources.Labels.";

    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        PropertyNameCaseInsensitive = false,
        ReadCommentHandling = JsonCommentHandling.Disallow,
        AllowTrailingCommas = false,
    };

    private readonly Dictionary<string, IReadOnlyDictionary<string, string>> _labels;

    public LabelCatalog()
    {
        _labels = new Dictionary<string, IReadOnlyDictionary<string, string>>(StringComparer.Ordinal);

        foreach (var language in Languages)
        {
            using var stream = typeof(LabelCatalog).Assembly.GetManifestResourceStream(
                $"{ResourcePrefix}{language.Code}.json");

            if (stream is null)
            {
                throw new InvalidOperationException(
                    $"Missing embedded label resource '{language.Code}.json'.");
            }

            var labels = JsonSerializer.Deserialize<Dictionary<string, string>>(stream, JsonOptions)
                ?? throw new InvalidOperationException(
                    $"Embedded label resource '{language.Code}.json' is empty.");

            _labels[language.Code] = labels;
        }
    }

    public static IReadOnlyList<LanguageInfo> Languages { get; } =
    [
        new LanguageInfo("en", "English", "ltr"),
        new LanguageInfo("ar", "العربية", "rtl"),
    ];

    public bool IsSupported(string? code) =>
        code is not null && _labels.ContainsKey(code);

    public LabelSet GetLabels(string code) =>
        new(code, GetDirection(code), _labels[code]);

    private static string GetDirection(string code) =>
        Languages.FirstOrDefault(language => language.Code == code)?.Dir ?? "ltr";
}

public sealed record LanguageInfo(string Code, string NativeName, string Dir);

public sealed record LabelSet(string Language, string Dir, IReadOnlyDictionary<string, string> Labels);
