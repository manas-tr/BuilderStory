# Builder Story

A Next.js app for Vercel that turns public GitHub contribution metadata into shareable story cards and opt-in builder twins.

All project files, dependencies, caches, and build artifacts live in this folder. Do not use or change the TAIM project or its CLI authentication. The intended Supabase project is `wbucybcdcbsemdfthyek`.

## Current state

Implemented locally:

- Responsive landing page and interactive demo studio with fictional profiles.
- Four color editions, shaped portrait frames, three 4:5 cards, PNG export.
- Server-side GitHub OAuth through Supabase, encrypted temporary provider tokens, asynchronous imports.
- Vercel background imports with a database claim, one active import per builder, and daily cleanup.
- Public-only contribution filtering, source caps, deterministic narratives, meaningful matching thresholds.
- Separate consent for public links and matching. Account deletion cascades through app data.
- SEO landing pages, metadata, canonical URLs, Open Graph image, sitemap, robots rules, and structured data.
- Tests for story facts, private-data exclusion, encryption, consent, RLS, import deduplication, and limits.

Production is deployed at https://builder-story.vercel.app. Supabase Auth and the builder_story Data API are configured. Hosted RLS checks and a real GitHub login/import/export have passed. Large-audience load testing remains outstanding.

## Local development

Node 22 or newer is required. Dependencies are pinned; use the lockfile.

```powershell
npm ci
npm run dev
```

Open http://127.0.0.1:3000/demo. The demo does not need credentials. Never present its fictional profiles as real matches.

Copy `.env.example` to `.env.local` and fill secrets locally. Never send secrets in chat or commit them. Set `APP_URL=http://127.0.0.1:3000` when using that exact preview origin, or use localhost consistently in the browser and redirect allowlist.

## Supabase: only the new project

1. Open https://supabase.com/dashboard/project/wbucybcdcbsemdfthyek.
2. Apply `supabase/migrations/20261204203200_builder_story.sql` using the project's SQL editor. The migration is transactional and creates only the dedicated `builder_story` schema.
3. Add `builder_story` to the Data API's exposed schemas. Keep the existing exposed schemas. The schema grants owner-only profile reads to authenticated users; writes, jobs, and RPCs are server-only.
4. Set `NEXT_PUBLIC_SUPABASE_URL`, the publishable key, and the project's service-role/secret key in the corresponding environment variables. The elevated key must never have a `NEXT_PUBLIC_` prefix.
5. Enable the GitHub auth provider using a new OAuth app owned by `manas-tr`. Its GitHub authorization callback is `https://wbucybcdcbsemdfthyek.supabase.co/auth/v1/callback`.
6. Configure Supabase Site URL and exact allowed redirect URLs for local `/auth/callback` and the final Vercel domain. Do not use broad production wildcards.
7. Keep private repository scopes disabled. The app requests `read:user user:email`, not `repo`.
8. Generate a 32-byte random base64 `TOKEN_ENCRYPTION_KEY` locally and store it as a server secret. Rotating it invalidates pending imports; let the old queue drain or expire first.

The app intentionally does not reuse the global Supabase or GitHub CLI connections.

## Background processing and deployment

The OAuth callback saves an encrypted import job and starts a Vercel function using Next.js after(). A conditional PostgreSQL update claims the job once. The studio's authenticated POST /api/import resumes queued work if the callback was interrupted. Each GitHub request times out after 20 seconds; the overall request budget is four minutes within a five-minute function limit. Completion saves the story and removes the token atomically. A failed import requires reconnecting GitHub. Background work is best-effort, not a durable queue.

A daily authenticated Vercel cron at /api/cleanup removes expired tokens and terminal job records older than seven days. Set CRON_SECRET to a random server secret. Returning users also trigger cleanup for their own expired imports.

Deploy with Node 24 and the environment variables in .env.example. APP_URL must match the Supabase production redirect allowlist. Keep all credentials server-side. No additional worker service is required.

## Capacity and launch gates

- Landing/demo/guide routes are statically rendered. Public story data is cached with explicit revocation invalidation.
- PNG generation happens in the visitor's browser, not an expensive screenshot server.
- Imports use the signing-in user's GitHub token, with per-user primary API budgets.
- Vercel handles concurrency; each user has one database-claimed import. Global throughput has not been load-tested.
- One active job per user; at most three imports per rolling day; successful stories are reused for 24 hours.
- API fetches have timeouts; capped source results are labeled partial.
- Add Vercel Firewall rate limits for OAuth initiation, avatar reads, and authenticated APIs before a public launch.
- Monitor queue delay, callback failures, import failures, API rate limits, database latency, and successful exports.
- Run a staging load test against the actual plans. Separate page views from authenticated imports in capacity estimates.
- Verify free-tier limits and commercial hosting terms. Large traffic is not guaranteed to remain free.
- Complete operator contact/legal information before general availability.

## Verification

```powershell
npm run typecheck
npm test
npm run build
```

Database tests run an in-memory PostgreSQL engine with Supabase-style auth roles and the actual migration. They are useful for SQL/RLS invariants, but do not replace hosted PostgREST and live OAuth tests.

## Story and matching limits

GitHub attribution is incomplete by design. Each month reads up to 100 contributing repositories and 100 pull request contributions. Any cap is reflected in the story. Repository language and topic metadata are current snapshots, not time-series measurements. No private code is fetched.

Matches require at least one shared topic and two shared topic/language features, among opted-in profiles from the same story year and generated within 90 days. SQL returns a bounded candidate set; the application ranks normalized overlap. This is interest discovery, not a career or suitability assessment.

## Sources and decisions

- Architecture and known constraints: `docs/architecture.md`
- Launch approach based on the supplied Flowjam article: `docs/launch-plan.md`
- Demo portrait assets are fictional portrait references approved in this conversation.
- The builder-cat mark is original; GitHub's icon is used only for GitHub sign-in. This app is independent of GitHub and Spotify.
