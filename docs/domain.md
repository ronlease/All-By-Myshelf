# Domain

Domain concepts and rules. It describes what the code does today.

## Concepts

- **Collection entity**: a synced item. Inherits `CollectionEntityBase`: `Id` (Guid),
  `CreatedAt`, `LastSyncedAt`, `Title`.
- **Sync**: a background run that copies an external collection into the local database.
- **Wantlist**: Discogs releases the user wants, stored apart from the collection.

## Rules

### Sync

- A sync mirrors the source: it inserts new records, updates existing ones matched by external
  ID, and deletes local records the source no longer returns. An empty response deletes all.
- Releases deduplicate incoming records by Discogs ID.
- The Discogs client retries on HTTP 429.

### Statistics and paging

- Empty collections report zero counts.
- A page past the end returns no items and the correct total count.

## Required tests

- Syncing the same data twice creates no duplicate rows and leaves `CreatedAt` unchanged.
- A record with a known external ID is updated, not inserted again.
- A failed external call leaves local data unchanged.
- A wantlist sync does not change releases, and a release sync does not change the wantlist.
- A protected endpoint returns 401 without a token, and with an expired token.
- Page N where N times page size equals the total is full; page N+1 is empty.
- Empty collections give zero statistics without an error.
- A malformed or empty BoardGameGeek XML response is handled.
