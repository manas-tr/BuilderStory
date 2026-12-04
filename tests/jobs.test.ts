import { beforeEach, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ admin: vi.fn(), month: vi.fn(), decrypt: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ adminClient: mocks.admin }));
vi.mock("@/lib/github", () => ({ githubMonth: mocks.month }));
vi.mock("@/lib/crypto", () => ({ openToken: mocks.decrypt }));
import { runImport } from "@/lib/jobs";
let claimed: boolean;
let updates: Record<string, unknown>[];
let filters: unknown[][];
let rpc: ReturnType<typeof vi.fn>;
beforeEach(() => {
  claimed = false;
  updates = [];
  filters = [];
  rpc = vi.fn().mockResolvedValue({ data: true, error: null });
  mocks.decrypt.mockReturnValue("test-token");
  mocks.month
    .mockReset()
    .mockImplementation(async (_token, _login, month) => ({ month, repos: [], partial: false }));
  mocks.admin.mockReturnValue({
    rpc,
    from: () => {
      const chain = {
        update(value: Record<string, unknown>) {
          updates.push(value);
          return chain;
        },
        eq(...args: unknown[]) {
          filters.push(args);
          return chain;
        },
        gt() {
          return chain;
        },
        select() {
          return chain;
        },
        async maybeSingle() {
          if (claimed) return { data: null, error: null };
          claimed = true;
          return {
            data: { id: "job", user_id: "owner", year: 2025, token_ciphertext: "encrypted" },
            error: null,
          };
        },
        async single() {
          return {
            data: {
              github_id: "123",
              login: "builder",
              display_name: "Builder",
              avatar_url: "https://avatars.githubusercontent.com/u/123",
              location: null,
            },
            error: null,
          };
        },
        then(resolve: (value: unknown) => unknown) {
          return Promise.resolve({ error: null }).then(resolve);
        },
      };
      return chain;
    },
  });
});
it("claims once across concurrent invocations and atomically completes a validated story", async () => {
  await Promise.all([runImport("job", "owner"), runImport("job", "owner")]);
  expect(mocks.month).toHaveBeenCalledTimes(12);
  expect(rpc).toHaveBeenCalledTimes(1);
  expect(rpc).toHaveBeenCalledWith(
    "complete_import",
    expect.objectContaining({ p_job_id: "job", p_story: expect.objectContaining({ year: 2025 }) }),
  );
  expect(filters).toContainEqual(["user_id", "owner"]);
  expect(filters).toContainEqual(["status", "queued"]);
});
it("erases credentials after a GitHub failure without publishing partial work", async () => {
  mocks.month.mockRejectedValue(new Error("rate-limited"));
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  await runImport("job", "owner");
  expect(updates).toContainEqual(
    expect.objectContaining({ status: "failed", token_ciphertext: null }),
  );
  expect(rpc).not.toHaveBeenCalled();
  log.mockRestore();
});
it("does no provider work when another worker already claimed the job", async () => {
  claimed = true;
  await runImport("job", "owner");
  expect(mocks.decrypt).not.toHaveBeenCalledWith("encrypted", "not-owner");
  expect(mocks.month).not.toHaveBeenCalled();
  expect(rpc).not.toHaveBeenCalled();
});
