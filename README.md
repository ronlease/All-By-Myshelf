# All By Myshelf

A personal collection dashboard that aggregates data from external APIs (Discogs, Hardcover, and others) into a single read-only view.

## Features

- **Records** — syncs your Discogs vinyl/CD collection; paginated table with search, column filters, grouping, and album art thumbnails
- **Record detail** — cover art, format, genre, year, Discogs marketplace pricing (low/median/high), personal notes, and star rating
- **Wantlist** — browse and sync your Discogs wantlist
- **Duplicates** — detect duplicate releases in your collection
- **Board games** — syncs your board game collection from BoardGameGeek; paginated table with search, grouping, and thumbnails
- **Random picker** — suggests a random record, book, or board game, context-aware (defaults to last-viewed collection); records can be filtered by decade, format, and genre, and books by author and genre
- **Store finder** — locates record stores or bookstores near a US zip code or city using OpenStreetMap, with a toggle between the two
- **Books** — syncs your read books from Hardcover; paginated table with cover thumbnails, author, title, year
- **Collection value** — estimates total collection value from Discogs marketplace lowest-price data
- **Maintenance** — maintenance view for collection upkeep
- **Statistics** — breakdowns across records, books, and board games
- **Settings** — configuration page with theme switching
- **Sync progress** — live progress indicator with rate-limit countdown during Discogs syncs
- **Side drawer navigation** — all pages accessible from a slide-out drawer

## Tech Stack

- **API:** ASP.NET Core 11, Entity Framework Core 11, PostgreSQL 17
- **Frontend:** Angular 22, standalone components, Angular Material
- **Auth:** Auth0 (single user)
- **Testing:** xUnit, FluentAssertions, Moq
- **Docs:** Swashbuckle (OpenAPI/Swagger), PlantUML (C4 models)
- **Infrastructure:** Docker, Docker Compose, AWS (planned)

## Prerequisites

- [.NET 11 SDK](https://dotnet.microsoft.com/download/dotnet/11.0)
- [Node.js 26](https://nodejs.org/) (26.15.0 or newer — see `.nvmrc`; CI builds on the same major)
- [Docker](https://www.docker.com/) with Docker Compose plugin
- A trusted HTTPS development certificate (`dotnet dev-certs https --trust`)
- [Claude Code](https://claude.ai/code) (optional, for AI-assisted development)

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/ronlease/All-By-Myshelf.git
cd All-By-Myshelf
```

### 2. Start the database

```bash
docker compose up -d
```

### 3. Configure API secrets

```bash
cd src/AllByMyshelf.Api
dotnet user-secrets set "ConnectionStrings:Default" "Host=localhost;Database=allbymyshelf;Username=allbymyshelf;Password=localdev"
dotnet user-secrets set "Auth0:Domain" "<your-auth0-domain>"
dotnet user-secrets set "Auth0:Audience" "<your-auth0-audience>"
dotnet user-secrets set "BoardGameGeek:ApiToken" "<your-boardgamegeek-api-token>"
dotnet user-secrets set "BoardGameGeek:Username" "<your-boardgamegeek-username>"
dotnet user-secrets set "Discogs:PersonalAccessToken" "<your-discogs-personal-access-token>"
dotnet user-secrets set "Discogs:Username" "<your-discogs-username>"
dotnet user-secrets set "Hardcover:ApiToken" "<your-hardcover-api-token>"
cd ../..
```

### 4. Run database migrations

```bash
dotnet ef database update --project src/AllByMyshelf.Api
```

### 5. Run the API

```bash
dotnet run --project src/AllByMyshelf.Api --no-launch-profile -- --environment Development --urls https://localhost:7208
```

API runs at `https://localhost:7208`. Swagger UI available at `https://localhost:7208/swagger`.

### 6. Configure the frontend

```bash
cd src/AllByMyshelf.Web
cp src/environments/environment.template.ts src/environments/environment.ts
```

Edit `src/environments/environment.ts` and fill in your Auth0 credentials. `apiBaseUrl` defaults to `https://localhost:7208`, the API address from step 5; change it only if your API runs elsewhere.

### 7. Run the frontend

```bash
npm install
npx ng serve --ssl
```

Frontend runs at `https://localhost:4200`.

> **Auth0 setup:** Add `https://localhost:4200` to Allowed Web Origins and Allowed Logout URLs, and `https://localhost:4200/callback` to Allowed Callback URLs in your Auth0 application settings.

## Running Tests

```bash
# All tests
dotnet test

# Unit tests only
dotnet test tests/AllByMyshelf.Unit

# Integration tests only
dotnet test tests/AllByMyshelf.Integration
```

## Project Structure

```
All-By-Myshelf/
  src/
    AllByMyshelf.Api/
      Common/                 # Shared types (PagedResult, SyncServiceBase, SyncStartResult)
      Features/
        BoardGameGeek/        # Board games, sync, BoardGameGeek XML API client
        Config/               # GET /api/v1/config/features
        Discogs/              # Releases, sync, duplicates, Discogs API client
        Hardcover/            # Books, sync, Hardcover API client
        Settings/             # User settings (theme, API tokens)
        Statistics/           # Unified statistics (music, books, board games)
        Wantlist/             # Discogs wantlist browsing
      Infrastructure/
        Configuration/        # Database-backed configuration provider
        Data/                 # EF Core DbContext and entity configurations
        InputSanitizer.cs     # Input sanitizing and log redaction
      Migrations/             # EF Core migrations
      Models/
        Entities/             # EF Core entity classes
      Program.cs
    AllByMyshelf.Web/         # Angular 22 frontend
  tests/
    AllByMyshelf.Unit/        # xUnit unit tests
    AllByMyshelf.Integration/ # xUnit integration tests
  docs/
    backlog/                  # Product backlog (index, items, archive)
    c4/                       # PlantUML C4 architecture diagrams
    domain.md                 # Domain rules
  .claude/
    CLAUDE.md                 # Claude Code project instructions
    ifeelfine.json            # Plugin hook and skill configuration
    settings.json             # Plugins and permissions
  docker-compose.yml
```

## AI-Assisted Development

This project uses [Claude Code](https://claude.ai/code) with the `core` and `dotnet-angular` plugins from [I-Feel-Fine](https://github.com/ronlease/I-Feel-Fine). Project rules live in `.claude/CLAUDE.md` and `docs/domain.md`.

Install once per machine, from the repository root. The hooks need `bash` and `jq`.

```bash
claude plugin marketplace add ronlease/I-Feel-Fine
claude plugin install core@i-feel-fine --scope project
claude plugin install dotnet-angular@i-feel-fine --scope project
```

## External APIs

| API | Status | Docs |
|---|---|---|
| BoardGameGeek | Live | [boardgamegeek.com/wiki/page/BGG_XML_API2](https://boardgamegeek.com/wiki/page/BGG_XML_API2) |
| Discogs | Live | [discogs.com/developers](https://www.discogs.com/developers/) |
| Hardcover | Live | [docs.hardcover.app](https://docs.hardcover.app/api/getting-started/) |
| Nominatim (OpenStreetMap) | Live | [nominatim.org/release-docs/latest/api/Search/](https://nominatim.org/release-docs/latest/api/Search/) |
| Overpass API (OpenStreetMap) | Live | [overpass-api.de](https://overpass-api.de/) |

## Secrets Reference

Never commit secrets. All secrets are managed via `dotnet user-secrets` locally.

| Key | Description |
|---|---|
| `ConnectionStrings:Default` | PostgreSQL connection string |
| `Auth0:Domain` | Auth0 tenant domain (e.g. `dev-xxxx.us.auth0.com`) |
| `Auth0:Audience` | Auth0 API identifier (e.g. `https://localhost/api`) |
| `BoardGameGeek:ApiToken` | BoardGameGeek API token |
| `BoardGameGeek:Username` | BoardGameGeek username |
| `Discogs:PersonalAccessToken` | Discogs personal access token |
| `Discogs:Username` | Discogs username |
| `Hardcover:ApiToken` | Hardcover API token (from hardcover.app/account/api) |

## License

MIT License. See [LICENSE](LICENSE) for details.
