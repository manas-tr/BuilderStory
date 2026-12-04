# Architecture

## Boundaries

Browser -> Next.js server -> Supabase Auth and Postgres.
OAuth callback -> transactional import outbox -> Inngest -> GitHub GraphQL -> deterministic story -> Postgres.
Authenticated studio -> private JSON API. Public links -> tagged data cache. Image export -> browser canvas.

The custom builder_story schema isolates this product. All mutations use a verified Supabase user and exact Origin validation. The service key stays on the server; RLS also protects direct authenticated reads.

## Authentication and credentials

Supabase uses PKCE for the server-initiated GitHub OAuth flow. After exchange, the provider token is removed from the stored Supabase session by replacing it with only Supabase access/refresh tokens. Cookies are HTTP-only. A provider token is encrypted using AES-256-GCM with the owning user ID as authenticated additional data and a fresh random nonce.

Tokens only exist in memory while making GitHub requests, or as ciphertext in active jobs. Inngest events carry job IDs, never tokens. Step outputs contain public metadata only.

## Consistency

An advisory transaction lock serializes enqueue for a user; a partial unique index backs up the one-active-job invariant. Daily admission counts are stored in PostgreSQL, not process memory.

The outbox closes the transaction-to-event-delivery gap. Event IDs and function idempotency suppress duplicates, while database completion is repeat-safe. Expired, deleted, or failed jobs cannot publish a late story. Account deletion cascades queued credentials.

## Privacy and publication

Private profile reads are owner-scoped. Only opted-in profiles qualify as twin candidates. Public stories use unguessable slugs assigned only on publication. Unpublishing and account deletion invalidate the slug's tagged cache immediately for subsequent requests. Previously opened pages and downloaded images cannot be recalled.

Public share pages are noindex by default. Search acquisition focuses on the product pages, not indexing individual builders without a separate search-indexing choice.

## Runtime limits

GitHub is queried by UTC month, with bounded repository and pull request results. Capped collections set partial=true. Private repositories are filtered out even if an upstream token has broader permissions. Each monthly step has a request timeout and uses the provider's rate-limit response for retries.

No LLM, paid X API, browser scraping, arbitrary URL fetch, or remote screenshot service is required.

## Remaining production work

Service credentials, hosted migration/exposed-schema configuration, OAuth provider setup, signed Inngest delivery, real integration tests, Vercel deployment, operational dashboards, perimeter rate limits, and staging load tests must be verified on the chosen accounts.

SEO structure improves crawlability and presentation. Neither SEO nor this architecture guarantees viral reach or unbounded free capacity.
