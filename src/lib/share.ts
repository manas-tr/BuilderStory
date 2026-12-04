export function xDraftUrl({
  headline,
  year,
  url,
  demo,
}: {
  headline: string;
  year: number;
  url: string;
  demo: boolean;
}) {
  const text = demo
    ? "Tried the Builder Story preview. Your GitHub year, with a little more personality."
    : headline.replaceAll("\n", " ") +
      "\n\nMy " +
      year +
      " Builder Story, built from my public GitHub work.\n\nWhat did your year look like?";
  return "https://x.com/intent/post?" + new URLSearchParams({ text, url }).toString();
}
