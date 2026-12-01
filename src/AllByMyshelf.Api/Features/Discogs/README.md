# Discogs Feature

Manages the vinyl record collection and wantlist sourced from the Discogs REST API.

## External API

- **Discogs API** (`https://api.discogs.com/`)
- Authentication via personal access token (`Discogs:PersonalAccessToken`)
- Syncing also requires `Discogs:Username`
- On a 429 rate-limit response, waits for the `Retry-After` period (60 seconds if absent) and retries

## Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/v1/releases` | Paginated list with filters (artist, title, format, genre, year, search) |
| GET | `/api/v1/releases/{id}` | Full release detail with pricing |
| GET | `/api/v1/releases/random` | Random release with optional decade/format/genre filters |
| GET | `/api/v1/releases/recent` | Up to 10 releases added in the last 30 days |
| GET | `/api/v1/releases/duplicates` | Releases with same artist+title but different Discogs IDs |
| GET | `/api/v1/releases/maintenance` | Releases with incomplete data (missing cover, genre, year) |
| PUT | `/api/v1/releases/{id}/notes-rating` | Update user notes and rating (1–5 stars) |
| POST | `/api/v1/releases/{id}/resync` | Re-sync a single release from Discogs |
| POST | `/api/v1/sync` | Trigger Discogs sync (accepts SyncOptionsDto) |
| GET | `/api/v1/sync/status` | Current sync progress |
| GET | `/api/v1/sync/estimate` | Returns estimated sync scope (new/cached/total releases) |

## Key Components

- **DiscogsClient** — HTTP client with rate-limit handling and pause/resume events; URL-encodes usernames in API paths
- **ReleasesService** — Business logic layer
- **SyncService** — `BackgroundService` that syncs both collection and wantlist with progress tracking; `ShouldRefresh()` determines whether to re-fetch based on mode
- **ReleasesRepository** — EF Core data access for releases
- **ReleasesController** — Release endpoints
- **SyncController** — Sync trigger and status endpoints

## Sync Behavior

- Background worker with detailed progress tracking (current/total/status/phase/isRunning/retryAfterSeconds)
- Fetches full collection (100 per page), then for each release fetches detail and marketplace stats
- **Three sync modes:**
  - **Incremental** — skips detail/pricing API calls for previously synced releases; only fetches for new additions
  - **Full** — re-fetches detail/pricing for all releases regardless of prior sync state
  - **Stale** — re-fetches releases where `DetailSyncedAt` is older than `StaleDays` (default 30)
- `Release.DetailSyncedAt` field tracks when detail/pricing was last fetched for age-based re-sync
- Extracts unique track-level artists from release tracklists (for searching compilations/soundtracks)
- Strips Discogs disambiguation suffixes (e.g., "(2)") from artist names
- Pauses on a 429 rate limit and resumes after the `Retry-After` period
- Syncs wantlist after collection; removes items no longer on user's wantlist
- **Single release re-sync** via `POST /api/v1/releases/{id}/resync` for on-demand refresh

## Models

- `Release`, `WantlistRelease` — EF Core entities (`Release.DetailSyncedAt` tracks age for stale sync)
- `ReleaseDto`, `ReleaseDetailDto`, `DuplicateGroupDto`, `MaintenanceReleaseDto` — Response DTOs
- `TrackDto` — Track position, title, and per-track artists (record)
- `ReleaseFilter`, `RandomReleaseFilter` — Query filter models
- `SyncProgressDto` — Sync status (Current, IsRunning, Phase, RetryAfterSeconds, Status, Total)
- `SyncOptionsDto` — Sync mode (incremental/full/stale), data categories, stale days (record)
- `SyncEstimateDto` — New/cached/total release counts for sync preview (record)
- `SyncConstants` — Named constants for modes, phases, statuses
- `DiscogsOptions` — Configuration options (Username, PersonalAccessToken)
