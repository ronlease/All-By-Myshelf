# BoardGameGeek Feature — Frontend

Displays the board game collection sourced from BoardGameGeek.

## Components

| Component | Description |
|-----------|-------------|
| `BoardGamesComponent` | Main list view with pagination, search, sorting, and grouping |
| `BoardGameDetailComponent` | Single game detail page |

## Services

- **BoardGameGeekService** — API calls to `/api/v1/boardgames/*` (list, detail, random, sync status, trigger sync)

## Routes

| Route | Component | Description |
|-------|-----------|-------------|
| `/board-games` | BoardGamesComponent | Collection list |
| `/board-games/:id` | BoardGameDetailComponent | Game detail |

## UI Features

- Full-text search across title, designers, genre, year
- Grouping by Designer, Decade, Genre, or Year (collapsible groups)
- Sortable columns (title, designer, genre, players, year) with persistence; Players sorts
  numerically on the minimum player count
- Pagination (25 items per page)
- Thumbnail, title, designer (Material chips in grouped view, comma-separated text in the table), genre, player count, year display
- Auto-reloads on sync completion via `SyncStateService`
