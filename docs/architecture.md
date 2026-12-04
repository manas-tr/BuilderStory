# Architecture

Browser -> Vercel Next.js -> Supabase Auth and Postgres.
OAuth callback -> encrypted import job -> Vercel after() -> GitHub public metadata -> deterministic story -> atomic database completion.

Supabase PKCE handles login. Provider credentials are removed from the session, encrypted with AES-256-GCM bound to their owner, and erased on success or failure. A conditional queued-to-running update elects one worker. The studio resumes queued jobs through an authenticated, same-origin POST. Failed or timed-out imports require reconnecting. This is best-effort background work, without durable retries.

Functions run for at most 300 seconds; GitHub requests have a 20-second timeout and a combined four-minute budget. Active job leases expire after five minutes. Daily authenticated Vercel cleanup erases expired credentials and purges terminal job metadata older than seven days. Studio visits also expire the current user's stale jobs.

The builder_story schema has owner-only profile reads and server-only jobs and mutations. One active job and three daily imports per user are enforced in PostgreSQL. Completed stories are reused for 24 hours. Public links and twin matching require separate consent. Account deletion cascades app data and invalidates shared-page caches.

Public GitHub results are bounded and private repositories are excluded. Partial results are labeled. Matching uses shared project interests, not fabricated compatibility percentages. Export renders locally in the browser. Landing pages are static and public-story data is cached with revocation.

Production volume has not been load-tested. SEO cannot guarantee viral reach or unlimited free capacity.
