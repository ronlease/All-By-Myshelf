namespace AllByMyshelf.Api.Features.Settings;

/// <summary>
/// Response DTO with masked token values.
/// Tokens show first 4 + "••••" + last 2 characters (or "••••••" if too short).
/// </summary>
/// <param name="BoardGameGeekApiToken">Masked BoardGameGeek API token.</param>
/// <param name="BoardGameGeekUsername">BoardGameGeek username.</param>
/// <param name="DiscogsPersonalAccessToken">Masked Discogs personal access token.</param>
/// <param name="DiscogsUsername">Discogs username.</param>
/// <param name="HardcoverApiToken">Masked Hardcover API token.</param>
/// <param name="Theme">Theme: light, dark, or os-default.</param>
public record SettingsDto(
    string BoardGameGeekApiToken,
    string BoardGameGeekUsername,
    string DiscogsPersonalAccessToken,
    string DiscogsUsername,
    string HardcoverApiToken,
    string Theme);

/// <summary>
/// Request DTO for updating settings.
/// Null fields are left unchanged.
/// </summary>
/// <param name="BoardGameGeekApiToken">New BoardGameGeek API token.</param>
/// <param name="BoardGameGeekUsername">New BoardGameGeek username.</param>
/// <param name="DiscogsPersonalAccessToken">New Discogs personal access token.</param>
/// <param name="DiscogsUsername">New Discogs username.</param>
/// <param name="HardcoverApiToken">New Hardcover API token.</param>
/// <param name="Theme">New theme: light, dark, or os-default.</param>
public record UpdateSettingsDto(
    string? BoardGameGeekApiToken,
    string? BoardGameGeekUsername,
    string? DiscogsPersonalAccessToken,
    string? DiscogsUsername,
    string? HardcoverApiToken,
    string? Theme);
