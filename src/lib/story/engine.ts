import type { MonthSnapshot, Person, Story, StoryRepo } from "./types";
const THEMES = [
  {
    tags: ["developer-tools", "cli", "devtools", "command-line", "tooling"],
    theme: "The toolmaker",
    headline: "Small tools.\nBig obsessions.",
    subtitle: "A year of building things for other builders.",
  },
  {
    tags: ["ai", "machine-learning", "llm", "artificial-intelligence"],
    theme: "The experimenter",
    headline: "A little curious.\nA lot of building.",
    subtitle: "Following the questions, one experiment at a time.",
  },
  {
    tags: ["design-system", "ui", "frontend", "css", "react"],
    theme: "The interface maker",
    headline: "Details matter.\nYou built them.",
    subtitle: "Making the things people see, touch, and use.",
  },
  {
    tags: ["infrastructure", "database", "distributed-systems", "backend"],
    theme: "The foundation builder",
    headline: "Behind the scenes.\nUnder everything.",
    subtitle: "Working on the foundations other things are built on.",
  },
  {
    tags: ["game", "gamedev", "game-development"],
    theme: "The world builder",
    headline: "New worlds.\nMade by you.",
    subtitle: "Turning small experiments into places to play.",
  },
];
export function buildStory(
  person: Person,
  months: MonthSnapshot[],
  year: number,
  asOf: string,
): Story {
  const byRepo = new Map<string, StoryRepo>();
  for (const month of months)
    for (const repo of month.repos) {
      if (repo.commits + repo.pullRequests === 0) continue;
      const key = repo.fullName.toLowerCase(),
        existing = byRepo.get(key);
      if (existing) {
        existing.commits += repo.commits;
        existing.pullRequests += repo.pullRequests;
        if (!existing.activeMonths.includes(month.month)) existing.activeMonths.push(month.month);
      } else
        byRepo.set(key, {
          ...repo,
          topics: [...new Set(repo.topics)],
          activeMonths: [month.month],
        });
    }
  const repos = [...byRepo.values()].sort(
    (a, b) =>
      b.activeMonths.length - a.activeMonths.length ||
      b.commits + b.pullRequests - (a.commits + a.pullRequests) ||
      a.fullName.localeCompare(b.fullName),
  );
  const weighted = (values: (r: StoryRepo) => string[]) => {
    const counts = new Map<string, number>();
    for (const repo of repos)
      for (const v of new Set(values(repo))) counts.set(v, (counts.get(v) ?? 0) + 1);
    return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([v]) => v);
  };
  const topics = weighted((r) => r.topics.map((t) => t.toLowerCase())).slice(0, 12),
    languages = weighted((r) => (r.language ? [r.language] : [])).slice(0, 5);
  const theme = THEMES.map((t) => ({
    ...t,
    score: t.tags.reduce((s, tag) => s + (topics.includes(tag) ? 1 : 0), 0),
  })).sort((a, b) => b.score - a.score)[0];
  const sparse = repos.length === 0;
  return {
    version: 1,
    year,
    asOf,
    person,
    headline: sparse
      ? "Your next chapter\nis unwritten."
      : theme.score
        ? theme.headline
        : "An idea. A repo.\nAnother beginning.",
    subtitle: sparse
      ? "There is not enough visible work to tell your story yet."
      : theme.score
        ? theme.subtitle
        : "Following your curiosity, one project at a time.",
    theme: sparse ? "An open chapter" : theme.score ? theme.theme : "The curious builder",
    repos: repos.slice(0, 100),
    topics,
    languages,
    activeMonths: new Set(repos.flatMap((r) => r.activeMonths)).size,
    publicCommits: repos.reduce((s, r) => s + r.commits, 0),
    publicPullRequests: repos.reduce((s, r) => s + r.pullRequests, 0),
    partial: months.some((m) => m.partial) || repos.length > 100,
    sparse,
  };
}
export function monthWindows(year: number, now = new Date()) {
  if (!Number.isInteger(year) || year < 2008 || year > now.getUTCFullYear())
    throw new Error("Invalid story year");
  const endMonth = year === now.getUTCFullYear() ? now.getUTCMonth() : 11;
  return Array.from({ length: endMonth + 1 }, (_, month) => ({
    month,
    from: new Date(Date.UTC(year, month, 1)).toISOString(),
    to: new Date(Math.min(Date.UTC(year, month + 1, 1) - 1, now.getTime())).toISOString(),
  }));
}
