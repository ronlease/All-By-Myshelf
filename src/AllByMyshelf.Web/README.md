# AllByMyshelf.Web

Angular 22 frontend for All By Myshelf. See the [root README](../../README.md) for full setup instructions.

## Development server

```bash
npx ng serve --ssl
```

Runs at `https://localhost:4200`. Requires `src/environments/environment.ts` to exist — copy from the template:

```bash
cp src/environments/environment.template.ts src/environments/environment.ts
```

Then fill in your Auth0 credentials. `apiBaseUrl` defaults to `https://localhost:7208`; change it only if your API runs elsewhere. The Auth0 access token is attached only to requests under `apiBaseUrl`.

## Production build

The production build replaces `environment.ts` with `src/environments/environment.prod.ts`, so create that file too and fill it in:

```bash
cp src/environments/environment.template.ts src/environments/environment.prod.ts
npx ng build --configuration production
```

## Running tests

Unit tests run on [Vitest](https://vitest.dev) with jsdom, so no browser is needed.

```bash
npx ng test                 # watch mode in an interactive terminal
npx ng test --watch=false   # single run, as in CI
```

Each run writes a coverage report to `coverage/` and fails below 90% statements, branches, functions or lines.
