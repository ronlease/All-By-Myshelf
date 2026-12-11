# All By Myshelf

A single-user, read-only dashboard that aggregates personal collections from external APIs
(Discogs, Hardcover, BoardGameGeek). Runs locally with Docker Compose; AWS is planned.

Domain rules: [docs/domain.md](../docs/domain.md). Read it before touching sync, entities,
statistics or authentication.

## Stack

- ASP.NET Core 10 Web API, Entity Framework Core 10, PostgreSQL
- Angular 22 (standalone components), Angular Material
- Auth0 (single user)
- xUnit, FluentAssertions, Moq; Vitest for the web app
- Swashbuckle (OpenAPI), PlantUML C4

## Commands

Run from the repo root.

```
dotnet build AllByMyshelf.slnx
dotnet test AllByMyshelf.slnx --collect:"XPlat Code Coverage" --settings coverlet.runsettings --results-directory ./test-results
dotnet format AllByMyshelf.slnx --verify-no-changes
```

Run from `src/AllByMyshelf.Web`.

```
npx ng build
npx ng test --watch=false
npx ng lint
npx prettier --check --end-of-line auto "src/**/*.{ts,html,scss}"
```

EF Core: the data project and startup project are both `src/AllByMyshelf.Api`. The database
runs from `docker-compose.yml`.

## Workflow

- Work in thin vertical slices. One backlog item is one slice.
- "Backlog" means `docs/backlog/index.md` (ABM items). Read an item's file only when working it.
  Every feature needs an item before code. The public hosting backlog
  (`docs/backlog-public-hosting.md`, PUB items) applies only when named explicitly.
- Skills and agents come from the i-feel-fine plugins. `.claude/ifeelfine.json` configures them.
- Never commit on `main`. Commit locally as you go. Push or open a PR only when asked.

## Conventions

- Organize by feature, not by layer: `src/AllByMyshelf.Api/Features/*` and
  `src/AllByMyshelf.Web/src/app/features/*`. Every feature folder has a README.md.
- Model slice for new features: `Features/Hardcover` and `features/hardcover`.
- Declare fields, properties, methods and variables within a class in alphabetical order
  (C# and TypeScript).
- No abbreviations in names (`BoardGameGeek`, not `Bgg`).
- C# follows Microsoft conventions: `var` when the type is obvious, primary constructors where
  they fit, `async`/`await` with no `.Result` or `.Wait()`.
- Data access goes through repositories. Entity configuration lives in
  `IEntityTypeConfiguration<T>` classes.
- External API clients are typed `HttpClient`s inside their feature folder.
- Errors return `ProblemDetails`.
- Angular: no NgModules, `inject()` for dependencies, signals for state, typed forms, Material
  before custom CSS. Show loading and error states. Split components over about 150 lines.
- Secrets go through `dotnet user-secrets`. Never hardcode credentials.

## API documentation and diagrams

- Every endpoint and request/response property has XML doc comments, which Swashbuckle includes.
- C4 sources: `docs/c4/context.puml`, `container.puml`, `component-api.puml`,
  `component-web.puml`. Each feature slice is a component. After editing a source, run
  `./scripts/render-c4.sh` (needs Docker) and commit the regenerated PNGs; the C4 Render Check
  job fails when they are stale.

## Invariants

- Every API route is under `/api/v1/`.
- Every API controller endpoint requires authentication.
- Every collection entity inherits from `CollectionEntityBase`.
- A sync never changes `CreatedAt` on an existing record.
- Tests never make real network calls.
- Line coverage stays at 90% or higher (exclusions are in `coverlet.runsettings`).
- EF Core migrations are explicit. Applying them at startup is allowed.
