using System.Diagnostics.CodeAnalysis;

namespace AllByMyshelf.Api.Features.Discogs;

/// <summary>
/// Estimated scope and cost of a sync operation, returned by GET /api/v1/sync/estimate.
/// </summary>
/// <param name="CachedReleases">Number of releases that already have detail data cached.</param>
/// <param name="NewReleases">Number of new releases that would need detail/pricing API calls.</param>
/// <param name="TotalReleases">Total releases in the collection.</param>
[ExcludeFromCodeCoverage]
public record SyncEstimateDto(
    int CachedReleases,
    int NewReleases,
    int TotalReleases
);
