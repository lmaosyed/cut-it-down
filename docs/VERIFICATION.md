# Verification

Reviewed on 2026-12-12. These are development checks, not a claim of production certification.

## Checks performed

Both workspace production builds passed. Database migrations applied to a fresh PostgreSQL database. Removed browser-visible admin-password configuration and replaced the misleading gate with public status metrics.

## Not covered

Google Safe Browsing requires a separately supplied API key. The HTTP smoke test passed health, anonymous-access rejection, signup, session lookup, custom alias creation, redirect target verification, link history, account deletion, and session invalidation.

## Repeat the checks

Use the commands in the repository README. GitHub Actions repeats the committed build/test workflow on pushes and pull requests.
