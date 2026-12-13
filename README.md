# CutItDown

A URL-shortening application with invisible short IDs, account-owned links, custom aliases, and visit statistics.

**Stack:** Node.js 24, Bun 1.3, Next.js, NestJS, tRPC, Drizzle, PostgreSQL, Redis.

## What you can explore

- Anonymous shortening and account-owned custom aliases.
- Account management, link history, expiry, and per-link statistics.
- Redis-backed request limits and a public aggregate status page.

## Quick start

Run from the repository root. Python commands assume Python 3.12; JavaScript projects use Node.js 24. On Windows, activate virtual environments with `.venv\Scripts\activate`.

```sh
cp .env.example .env
docker compose up -d
bun install --frozen-lockfile
bun run migrate
bun run dev
```

http://localhost:3000 (API: http://localhost:3001)

## How it works

URL submission → validation and rate limit → database → short ID → redirect and visit statistics.

`apps/web/` is the UI; `apps/api/src/` contains auth, links, limits, and statistics; `drizzle/` contains database migrations. The older urlshortner-ui directory is consolidated here.

## Validate changes

```sh
bun run build
# With the API running against a disposable database:
node scripts/smoke-test.mjs
```

See [verification notes](docs/VERIFICATION.md) for the checks performed and their boundaries.

## Scope and limitations

Google Safe Browsing is optional and disabled without GOOGLE_API_KEY. Accounts use bearer sessions stored by the browser; use HTTPS and stronger deployment hardening before public service hosting. The status page exposes public aggregate metrics and is not an administrator console.

Local credentials, personal records, uploads, recordings, and generated model/data files are excluded. See [security notes](SECURITY.md) and [contributing](CONTRIBUTING.md).

## Attribution

Derived from [Zero Width Shortener](https://github.com/zws-im/zws), originally maintained by Jonah Snider. The original Apache-2.0 license and attribution are retained. This version adds the account, alias, expiry, and local-review workflows described above.
