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

Then fill in your Auth0 credentials and set `apiBaseUrl` to the API address (`https://localhost:7208`).

## Production build

The production build replaces `environment.ts` with `src/environments/environment.prod.ts`, so create that file too and fill it in:

```bash
cp src/environments/environment.template.ts src/environments/environment.prod.ts
npx ng build --configuration production
```

## Running tests

```bash
npx ng test
```
