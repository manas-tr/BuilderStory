import { GuidePage } from "@/components/guide-page";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "GitHub Wrapped: Your Year in Building",
  "Create a GitHub year in review with shareable Builder Story cards. Explore public projects, recurring themes, and the people who build like you.",
  "/github-wrapped",
);
export default function Page() {
  return (
    <GuidePage
      guide={{
        path: "/github-wrapped",
        eyebrow: "GITHUB WRAPPED",
        title: "Your GitHub year, beyond the green squares.",
        intro:
          "A contribution graph tells you when you showed up. A Builder Story helps you look back at what you kept building. Connect GitHub to turn public contribution metadata into a personal year in review.",
        sections: [
          {
            title: "What is a GitHub Wrapped?",
            body: "A GitHub Wrapped is a year-in-review experience built from GitHub activity. Builder Story focuses on three things: a personal cover, the projects you returned to, and a builder twin with shared project interests. It is made for developers, indie builders, and technical founders with public work.",
          },
          {
            title: "How your story is created",
            body: "After GitHub sign-in, the app reads your public profile and month-by-month public commit and pull request contributions. It groups activity by project and highlights recurring themes using repository topics. The language labels describe current repository metadata, not hours spent coding. Your story shows its snapshot date and flags capped source results.",
          },
          {
            title: "Three cards, one personal story",
            body: "Your cover puts your GitHub portrait and a playful project-inspired headline front and center. The obsessions card features the projects with activity across the most months. The twin card introduces an opted-in builder when there is enough overlap in project interests and languages. Every card can be exported as a 1080 by 1350 PNG.",
          },
          {
            title: "Made for sharing, with your permission",
            body: "Choose a color palette, download a card, and share it where your builder community hangs out. Your story starts private. Public links and twin matching each have a separate opt-in, and you can turn them off again in the studio.",
          },
        ],
        faq: [
          {
            question: "Is Builder Story free to use?",
            answer:
              "The current product has no paid plan or per-card charge. GitHub and hosting limits still apply, so availability during a launch spike may be limited.",
          },
          {
            question: "Do I need to upload a GitHub archive?",
            answer:
              "No. You connect GitHub and the story is generated automatically. There is no questionnaire or archive upload.",
          },
          {
            question: "Does it read private code?",
            answer:
              "No. Builder Story does not request private repository access and does not read source files. It works with public contribution and repository metadata.",
          },
          {
            question: "What if most of my work is private?",
            answer:
              "Your story may be sparse. The app shows that limitation instead of inventing achievements or guessing at your private work.",
          },
          {
            question: "Is this an official GitHub product?",
            answer:
              "No. Builder Story is an independent product that uses GitHub data with your permission.",
          },
        ],
        related: { href: "/github-twin", label: "How builder twin matching works" },
      }}
    />
  );
}
