# Builder Story

A Next.js app for Vercel that turns public GitHub contribution metadata into shareable story cards and opt-in builder twins.

All project files, dependencies, caches, and build artifacts live in this folder. Do not use or change the TAIM project or its CLI authentication. The intended Supabase project is `wbucybcdcbsemdfthyek`.

## Current state

Implemented locally:

- Responsive landing page and interactive demo studio with fictional profiles.
- Four color editions, shaped portrait frames, three 4:5 cards, PNG export.
- Server-side GitHub OAuth through Supabase, encrypted temporary provider tokens, asynchronous imports.
- Durable Inngest retries, bounded concurrency, an outbox recovery job, and one active import per builder.
- Public-only contribution filtering, source caps, deterministic narratives, meaningful matching thresholds.
- Separate consent for public links and matching. Account deletion cascades through app data.
- SEO landing pages, metadata, canonical URLs, Open Graph image, sitemap, robots rules, and structured data.
- Tests for story facts, private-data exclusion, encryption, consent, RLS, import deduplication, and limits.

This is not a claim that a large production audience has been load-tested. Live OAuth, queue delivery, hosted database configuration, and deployment require the service setup below.

## Hosted verification: December 5, 2026

- Connected through the Supabase integration to project `wbucybcdcbsemdfthyek`, named `builderStory`, in `ap-south-1`.
- Applied the schema and restricted client execution of the pre-existing RLS event trigger. Local migration filenames match the hosted migration history.
- Hosted transactional checks passed for owner isolation, anonymous denial, server-only jobs/functions, active-import deduplication, daily budget, atomic token removal, matching consent, and account cascade. All fixtures were rolled back.
- Saved the verified project URL and publishable key in ignored `.env.local`; generated the encryption key locally.
- Auth settings respond successfully, but GitHub sign-in is currently disabled.
- Data API rejects `builder_story` as an unexposed schema. Expose it before app integration tests.
- Server credential and Inngest credentials are still missing. The integration provides publishable keys but no tool for retrieving server secrets or changing Auth provider configuration.
- Full OAuth, worker delivery, real user imports, and Vercel deployment remain unverified.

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

## Background processing

Create an Inngest app and set `INNGEST_EVENT_KEY` and `INNGEST_SIGNING_KEY`. Sync `/api/inngest` on the deployed app. Verify signature enforcement before opening signup.

For local integration tests, run the Inngest Dev Server and set `INNGEST_DEV=1` only locally. The app still requires Supabase credentials and the encryption key.

An OAuth callback saves an encrypted import job transactionally, then dispatches its job ID. Failed dispatch stays in the database outbox; a five-minute scheduled function retries it. A worker fetches each month in a separate durable step. Credentials never enter event payloads or step results. Completion writes the story and erases the token atomically.

Imports expire after one hour. The five-minute recovery job clears expired credentials and removes terminal job metadata after seven days. Configure Inngest execution-history retention separately; its step results include public profile/activity data.

## Vercel

1. Push this folder as its own repository under the intended account. No repository has been created or pushed automatically.
2. Import it in Vercel with the Next.js preset and Node 22 or newer.
3. Add environment variables from `.env.example` for the intended deployment environment. Never set `INNGEST_DEV` in Vercel.
4. Set `APP_URL` to the exact HTTPS production origin, then add the matching Supabase redirect allowlist entry.
5. Deploy and sync Inngest. No Vercel cron configuration is needed because scheduling is handled by Inngest.
6. Test a real login, import, export, opt-in/out, public link revocation, and deletion with a disposable test account.
7. Submit `/sitemap.xml` to Search Console after choosing the permanent domain. Preview and local builds are deliberately noindex.

## Capacity and launch gates

- Landing/demo/guide routes are statically rendered. Public story data is cached with explicit revocation invalidation.
- PNG generation happens in the visitor's browser, not an expensive screenshot server.
- Imports use the signing-in user's GitHub token, with per-user primary API budgets.
- Worker concurrency starts at 12. Raise it only after measuring database and provider headroom.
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
