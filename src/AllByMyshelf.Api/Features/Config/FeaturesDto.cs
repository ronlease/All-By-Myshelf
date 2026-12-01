namespace AllByMyshelf.Api.Features.Config;

/// <summary>
/// Feature availability flags returned by GET /api/v1/config/features.
/// </summary>
/// <param name="BoardGameGeekEnabled">Whether the BoardGameGeek API token and username are configured.</param>
/// <param name="DiscogsEnabled">Whether the Discogs personal access token is configured.</param>
/// <param name="HardcoverEnabled">Whether the Hardcover API token is configured.</param>
public record FeaturesDto(
    bool BoardGameGeekEnabled,
    bool DiscogsEnabled,
    bool HardcoverEnabled);
