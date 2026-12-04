import { z } from "zod";
export const personSchema = z.object({
  id: z.string(),
  login: z.string().regex(/^[a-zA-Z0-9-]{1,39}$/),
  name: z.string().max(120),
  avatarUrl: z.string(),
  location: z.string().max(200).nullable(),
});
export type Person = z.infer<typeof personSchema>;
export const repoSchema = z.object({
  name: z.string(),
  fullName: z.string(),
  url: z.string().url(),
  description: z.string().nullable(),
  language: z.string().nullable(),
  topics: z.array(z.string()),
  commits: z.number().nonnegative(),
  pullRequests: z.number().nonnegative(),
  activeMonths: z.array(z.number()),
});
export type StoryRepo = z.infer<typeof repoSchema>;
export const storySchema = z.object({
  version: z.literal(1),
  year: z.number().int(),
  asOf: z.string(),
  person: personSchema,
  headline: z.string(),
  subtitle: z.string(),
  theme: z.string(),
  repos: z.array(repoSchema),
  languages: z.array(z.string()),
  topics: z.array(z.string()),
  activeMonths: z.number(),
  publicCommits: z.number(),
  publicPullRequests: z.number(),
  partial: z.boolean(),
  sparse: z.boolean(),
});
export type Story = z.infer<typeof storySchema>;
export type MonthSnapshot = {
  month: number;
  partial: boolean;
  repos: Array<Omit<StoryRepo, "activeMonths">>;
};
export type Twin = { person: Person; sharedTopics: string[]; sharedLanguages: string[] };
export type CardKind = "story" | "obsessions" | "twin";
export type Palette = "acid-green" | "after-hours" | "daydream" | "ultraviolet";
