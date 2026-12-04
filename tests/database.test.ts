import { PGlite } from "@electric-sql/pglite";
import { beforeAll, afterAll, describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { demoStory } from "@/lib/demo";
let db: PGlite;
const a = "11111111-1111-4111-8111-111111111111",
  b = "22222222-2222-4222-8222-222222222222";
const person = (id: string) =>
  JSON.stringify({
    id,
    login: "builder-" + id,
    name: "Builder " + id,
    avatarUrl: "https://avatars.githubusercontent.com/u/" + id,
    location: null,
  });
async function enqueue(user: string, id = randomUUID(), gh = "123") {
  return db.query<{ enqueue_import: string }>(
    "select builder_story.enqueue_import($1,$2,2026,$3,$4::jsonb)",
    [user, id, "encrypted-test-value", person(gh)],
  );
}
beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    "create role anon; create role authenticated; create role service_role bypassrls; create schema auth; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$; grant usage on schema auth to authenticated; grant execute on function auth.uid() to authenticated;",
  );
  await db.exec(
    readFileSync(
      new URL("../supabase/migrations/20261204203200_builder_story.sql", import.meta.url),
      "utf8",
    ),
  );
  await db.query("insert into auth.users values ($1),($2)", [a, b]);
});
afterAll(async () => {
  await db?.close();
});
describe("database invariants on real PostgreSQL (PGlite)", () => {
  it("deduplicates active imports per builder", async () => {
    const first = await enqueue(a),
      second = await enqueue(a);
    expect(first.rows[0].enqueue_import).toBe(second.rows[0].enqueue_import);
  });
  it("denies anonymous access and client job reads", async () => {
    await db.exec("set role anon");
    await expect(db.query("select * from builder_story.profiles")).rejects.toThrow(
      /permission denied/,
    );
    await db.exec("reset role;set role authenticated");
    await expect(
      db.query("select token_ciphertext from builder_story.import_jobs"),
    ).rejects.toThrow(/permission denied/);
    await db.exec("reset role");
  });
  it("uses RLS to isolate one builder from another", async () => {
    await enqueue(b, randomUUID(), "456");
    await db.exec("set role authenticated");
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [a]);
    const rows = await db.query("select user_id from builder_story.profiles");
    expect(rows.rows).toEqual([{ user_id: a }]);
    await expect(
      db.query("update builder_story.profiles set matching_enabled=true"),
    ).rejects.toThrow(/permission denied/);
    await db.exec("reset role");
  });
  it("prevents clients from executing service-only queue functions", async () => {
    await db.exec("set role authenticated");
    await expect(enqueue(a)).rejects.toThrow(/permission denied/);
    await db.exec("reset role");
  });
  it("atomically publishes a completed story and erases its credential", async () => {
    const rows = await db.query<{ id: string }>(
      "select id from builder_story.import_jobs where user_id=$1",
      [a],
    );
    const id = rows.rows[0].id;
    const story = { ...demoStory, person: { ...demoStory.person, id: "123" } };
    const result = await db.query("select builder_story.complete_import($1,$2::jsonb)", [
      id,
      JSON.stringify(story),
    ]);
    expect(result.rows[0]).toEqual({ complete_import: true });
    const job = await db.query(
      "select status,token_ciphertext from builder_story.import_jobs where id=$1",
      [id],
    );
    expect(job.rows[0]).toEqual({ status: "completed", token_ciphertext: null });
  });
  it("enforces a persistent daily import budget", async () => {
    for (let i = 0; i < 2; i++) {
      const r = await enqueue(a);
      await db.query(
        "update builder_story.import_jobs set status='failed',token_ciphertext=null where id=$1",
        [r.rows[0].enqueue_import],
      );
    }
    await expect(enqueue(a)).rejects.toThrow(/IMPORT_LIMIT/);
  });
  it("never returns a candidate who has not opted in", async () => {
    await db.query("update builder_story.profiles set matching_enabled=true where user_id=$1", [a]);
    await db.query(
      "update builder_story.profiles set story=$1::jsonb,story_year=2026,generated_at=now(),topics=ARRAY['developer-tools'],languages=ARRAY['Python'] where user_id=$2",
      [JSON.stringify(demoStory), b],
    );
    expect(
      (await db.query("select * from builder_story.match_candidates($1)", [a])).rows,
    ).toHaveLength(0);
    await db.query("update builder_story.profiles set matching_enabled=true where user_id=$1", [b]);
    expect(
      (await db.query("select * from builder_story.match_candidates($1)", [a])).rows,
    ).toHaveLength(1);
  });
  it("removes pending credentials when an account is deleted", async () => {
    await db.query("delete from auth.users where id=$1", [b]);
    expect(
      (await db.query("select * from builder_story.import_jobs where user_id=$1", [b])).rows,
    ).toHaveLength(0);
    expect(
      (await db.query("select * from builder_story.profiles where user_id=$1", [b])).rows,
    ).toHaveLength(0);
  });
});
