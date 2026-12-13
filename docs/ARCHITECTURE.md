# Architecture

A URL-shortening application with invisible short IDs, account-owned links, custom aliases, and visit statistics.

## Data flow

URL submission → validation and rate limit → database → short ID → redirect and visit statistics.

## Code map

`apps/web/` is the UI; `apps/api/src/` contains auth, links, limits, and statistics; `drizzle/` contains database migrations. The older urlshortner-ui directory is consolidated here.

## Boundaries

Google Safe Browsing is optional and disabled without GOOGLE_API_KEY. Accounts use bearer sessions stored by the browser; use HTTPS and stronger deployment hardening before public service hosting. The status page exposes public aggregate metrics and is not an administrator console.
