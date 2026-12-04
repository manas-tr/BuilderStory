import { describe, it, expect } from "vitest";
import { buildStory, monthWindows } from "@/lib/story/engine";
import { findTwin } from "@/lib/story/matching";
import { demoStory, demoTwin } from "@/lib/demo";
import { normalizeMonth } from "@/lib/github";
import type { MonthSnapshot } from "@/lib/story/types";
const repo = { ...demoStory.repos[0], activeMonths: undefined };
const months: MonthSnapshot[] = [
  { month: 0, partial: false, repos: [{ ...repo, commits: 5, pullRequests: 1 }] },
  { month: 1, partial: false, repos: [{ ...repo, commits: 7, pullRequests: 2 }] },
];
describe("evidence-based stories", () => {
  it("aggregates public facts across months without doubling active months", () => {
    const s = buildStory(demoStory.person, months, 2026, "2026-03-01T00:00:00Z");
    expect(s.publicCommits).toBe(12);
    expect(s.publicPullRequests).toBe(3);
    expect(s.activeMonths).toBe(2);
    expect(s.repos).toHaveLength(1);
    expect(s.theme).toBe("The toolmaker");
  });
  it("never invents achievements for an empty account", () => {
    const s = buildStory(demoStory.person, [], 2026, "2026-03-01T00:00:00Z");
    expect(s.sparse).toBe(true);
    expect(s.publicCommits).toBe(0);
    expect(s.repos).toEqual([]);
    expect(s.headline).toContain("unwritten");
  });
  it("propagates incomplete source coverage", () =>
    expect(
      buildStory(demoStory.person, [{ ...months[0], partial: true }], 2026, "2026-03-01T00:00:00Z")
        .partial,
    ).toBe(true));
  it("does not assign the toolmaker archetype to unrelated topics", () => {
    const s = buildStory(
      demoStory.person,
      [{ ...months[0], repos: [{ ...repo, topics: ["gardening"] }] }],
      2026,
      "2026-03-01",
    );
    expect(s.theme).toBe("The curious builder");
  });
  it("uses UTC month boundaries and never future months", () => {
    const windows = monthWindows(2026, new Date("2026-02-03T12:00:00Z"));
    expect(windows).toHaveLength(2);
    expect(windows[0].to).toBe("2026-01-31T23:59:59.999Z");
    expect(windows[1].to).toBe("2026-02-03T12:00:00.000Z");
    expect(() => monthWindows(2027, new Date("2026-01-01"))).toThrow();
  });
  it("covers leap day without overlapping month windows", () => {
    const w = monthWindows(2024, new Date("2026-01-01"));
    expect(w[1].to).toBe("2024-02-29T23:59:59.999Z");
    expect(Date.parse(w[2].from) - Date.parse(w[1].to)).toBe(1);
  });
  it("drops private repositories even if the upstream token can see them", () => {
    const r = {
      name: "hidden",
      nameWithOwner: "test/hidden",
      url: "https://github.com/test/hidden",
      description: null,
      isPrivate: true,
      primaryLanguage: { name: "Rust" },
      repositoryTopics: { nodes: [] },
    };
    const result = normalizeMonth(
      {
        commitContributionsByRepository: [
          {
            repository: r,
            contributions: { nodes: [{ commitCount: 900 }], pageInfo: { hasNextPage: false } },
          },
        ],
        pullRequestContributions: {
          nodes: [{ pullRequest: { repository: r } }],
          pageInfo: { hasNextPage: false },
        },
      },
      0,
    );
    expect(result.repos).toEqual([]);
  });
});
describe("meaningful twins", () => {
  it("requires shared project interests, not just a common language", () =>
    expect(
      findTwin(demoStory, [
        { person: demoTwin.person, topics: ["health"], languages: ["TypeScript", "Python"] },
      ]),
    ).toBeNull());
  it("never matches someone with themselves", () =>
    expect(
      findTwin(demoStory, [
        { person: demoStory.person, topics: demoStory.topics, languages: demoStory.languages },
      ]),
    ).toBeNull());
  it("returns a factual reason and no made-up compatibility percentage", () => {
    const match = findTwin(demoStory, [
      { person: demoTwin.person, topics: ["developer-tools"], languages: ["Python"] },
    ]);
    expect(match?.sharedTopics).toEqual(["developer-tools"]);
    expect(match?.sharedLanguages).toEqual(["Python"]);
    expect(match).not.toHaveProperty("score");
  });
  it("returns no fictional person for an empty matching pool", () =>
    expect(findTwin(demoStory, [])).toBeNull());
});
