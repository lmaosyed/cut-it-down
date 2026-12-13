# Security and data handling

This repository is intended for local development and demonstration. Do not expose a demo server or default credentials directly to the internet.

Keep API keys in local environment files. Do not commit uploaded documents, recordings, database dumps, personal records, or model binaries from unknown sources. Use synthetic examples for issues and tests.

Before shared hosting, configure authentication and authorization, HTTPS, fresh secrets, request limits, backups, and dependency monitoring appropriate to the application. Report security issues privately through GitHub security reporting when available; do not include credentials in a public issue.

## Dependency audit notes

The release audit retains moderate transitive advisories in `glob` and `minimatch` through the optional Google API SDK, and in the legacy esbuild loader bundled with Drizzle Kit. No high or critical findings remain in the Bun dependency audit. Do not expose development tooling as a public service. Track upstream fixes before production deployment.
