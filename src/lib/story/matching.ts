import type { Person, Story, Twin } from "./types";
export type Candidate = { person: Person; topics: string[]; languages: string[] };
export function findTwin(story: Story, candidates: Candidate[]): Twin | null {
  if (story.sparse) return null;
  const matches = candidates
    .filter((c) => c.person.id !== story.person.id)
    .map((c) => {
      const sharedTopics = [...new Set(c.topics)].filter((t) => story.topics.includes(t)),
        sharedLanguages = [...new Set(c.languages)].filter((t) => story.languages.includes(t));
      return {
        person: c.person,
        sharedTopics,
        sharedLanguages,
        score:
          (0.7 * sharedTopics.length) / (new Set([...c.topics, ...story.topics]).size || 1) +
          (0.3 * sharedLanguages.length) /
            (new Set([...c.languages, ...story.languages]).size || 1),
      };
    })
    .filter(
      (c) => c.sharedTopics.length >= 1 && c.sharedTopics.length + c.sharedLanguages.length >= 2,
    )
    .sort((a, b) => b.score - a.score || a.person.id.localeCompare(b.person.id));
  if (!matches[0]) return null;
  const { person, sharedTopics, sharedLanguages } = matches[0];
  return { person, sharedTopics, sharedLanguages };
}
