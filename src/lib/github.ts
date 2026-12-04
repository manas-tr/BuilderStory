import "server-only";
import { z } from "zod";
import { NonRetriableError, RetryAfterError } from "inngest";
import type { MonthSnapshot, Person, StoryRepo } from "./story/types";
const repository = z.object({
  name: z.string(),
  nameWithOwner: z.string(),
  url: z.string().url(),
  description: z.string().nullable(),
  isPrivate: z.boolean(),
  primaryLanguage: z.object({ name: z.string() }).nullable(),
  repositoryTopics: z.object({
    nodes: z.array(z.object({ topic: z.object({ name: z.string() }) })),
  }),
});
const repositoryFields =
  "name nameWithOwner url description isPrivate primaryLanguage { name } repositoryTopics(first: 12) { nodes { topic { name } } }";
async function graphql(token: string, query: string, variables: Record<string, unknown>) {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
      "User-Agent": "BuilderStory/1.0",
    },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(20000),
    cache: "no-store",
  });
  if (response.status === 401) throw new NonRetriableError("github_auth_expired");
  if (response.status === 429 || response.status === 403) {
    const reset = Number(response.headers.get("x-ratelimit-reset")) * 1000;
    const delay =
      Number(response.headers.get("retry-after")) || Math.ceil((reset - Date.now()) / 1000) || 60;
    throw new RetryAfterError(
      "github_temporarily_limited",
      Math.min(Math.max(delay, 30), 3600) + "s",
    );
  }
  if (!response.ok) throw new Error("github_unavailable");
  const body = await response.json();
  if (body.errors?.length) {
    if (body.errors.some((e: { type?: string }) => e.type === "RATE_LIMITED"))
      throw new RetryAfterError("github_rate_limit", "60s");
    throw new Error("github_query_failed");
  }
  return body.data;
}
export async function githubPerson(token: string): Promise<Person> {
  const body = await graphql(
    token,
    "query { viewer { databaseId login name avatarUrl location } }",
    {},
  );
  const viewer = z
    .object({
      viewer: z.object({
        databaseId: z.number().int().positive(),
        login: z.string(),
        name: z.string().nullable(),
        avatarUrl: z.string().url(),
        location: z.string().nullable(),
      }),
    })
    .parse(body).viewer;
  return {
    id: String(viewer.databaseId),
    login: viewer.login,
    name: (viewer.name || viewer.login).slice(0, 120),
    avatarUrl: viewer.avatarUrl,
    location: viewer.location?.slice(0, 200) ?? null,
  };
}
export async function githubMonth(
  token: string,
  login: string,
  month: number,
  from: string,
  to: string,
): Promise<MonthSnapshot> {
  const query =
    "query($login:String!,$from:DateTime!,$to:DateTime!){ user(login:$login){ contributionsCollection(from:$from,to:$to){ commitContributionsByRepository(maxRepositories:100){ repository{" +
    repositoryFields +
    "} contributions(first:31){nodes{commitCount} pageInfo{hasNextPage}}} pullRequestContributions(first:100){nodes{pullRequest{repository{" +
    repositoryFields +
    "}}} pageInfo{hasNextPage}} }}}";
  const schema = z.object({
    user: z.object({
      contributionsCollection: z.object({
        commitContributionsByRepository: z.array(
          z.object({
            repository,
            contributions: z.object({
              nodes: z.array(z.object({ commitCount: z.number().int().nonnegative() })),
              pageInfo: z.object({ hasNextPage: z.boolean() }),
            }),
          }),
        ),
        pullRequestContributions: z.object({
          nodes: z.array(z.object({ pullRequest: z.object({ repository }) })),
          pageInfo: z.object({ hasNextPage: z.boolean() }),
        }),
      }),
    }),
  });
  const data = schema.parse(await graphql(token, query, { login, from, to })).user
    .contributionsCollection;
  return normalizeMonth(data, month);
}
export function normalizeMonth(
  data: {
    commitContributionsByRepository: Array<{
      repository: z.infer<typeof repository>;
      contributions: { nodes: Array<{ commitCount: number }>; pageInfo: { hasNextPage: boolean } };
    }>;
    pullRequestContributions: {
      nodes: Array<{ pullRequest: { repository: z.infer<typeof repository> } }>;
      pageInfo: { hasNextPage: boolean };
    };
  },
  month: number,
): MonthSnapshot {
  const repos = new Map<string, Omit<StoryRepo, "activeMonths">>();
  const get = (r: z.infer<typeof repository>) => {
    let value = repos.get(r.nameWithOwner);
    if (!value) {
      value = {
        name: r.name,
        fullName: r.nameWithOwner,
        url: r.url,
        description: r.description,
        language: r.primaryLanguage?.name ?? null,
        topics: r.repositoryTopics.nodes.map((n) => n.topic.name),
        commits: 0,
        pullRequests: 0,
      };
      repos.set(r.nameWithOwner, value);
    }
    return value;
  };
  for (const r of data.commitContributionsByRepository)
    if (!r.repository.isPrivate)
      get(r.repository).commits += r.contributions.nodes.reduce((s, n) => s + n.commitCount, 0);
  for (const r of data.pullRequestContributions.nodes)
    if (!r.pullRequest.repository.isPrivate) get(r.pullRequest.repository).pullRequests++;
  return {
    month,
    repos: [...repos.values()],
    partial:
      data.commitContributionsByRepository.length >= 100 ||
      data.commitContributionsByRepository.some((r) => r.contributions.pageInfo.hasNextPage) ||
      data.pullRequestContributions.pageInfo.hasNextPage,
  };
}
