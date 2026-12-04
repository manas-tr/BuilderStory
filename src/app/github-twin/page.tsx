import { GuidePage } from "@/components/guide-page";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata(
  "Find Your GitHub Twin: Meet Builders With Shared Interests",
  "Find a builder twin through shared GitHub project topics and languages. Opt-in matching, clear match reasons, and a beautiful card to share.",
  "/github-twin",
);
export default function Page() {
  return (
    <GuidePage
      guide={{
        path: "/github-twin",
        eyebrow: "BUILDER TWINS",
        title: "Somewhere, someone builds like you.",
        intro:
          "Your GitHub twin is someone who shares your project rabbit holes. Builder Story looks for overlap in the public work people actually contribute to, then shows you what you have in common.",
        sections: [
          {
            title: "A match needs a reason",
            body: "Common programming languages alone are not enough. Matching requires at least one shared project topic and at least two shared features across topics and languages. The app ranks candidates by overlap and shows the reasons on your twin card. There is no invented compatibility percentage.",
          },
          {
            title: "People, with permission",
            body: "You join the matching pool only when you turn on twin discovery. Other opted-in builders can then see your GitHub profile, location as written on your profile, and shared project interests when you match. Your private account email and import credentials are never part of matching.",
          },
          {
            title: "Your twin could be anywhere",
            body: "The first version matches by project interests, not location. It does not assume that GitHub profile locations are verified, and it does not promise a match in your city. Different places can still produce very similar obsessions.",
          },
          {
            title: "A conversation starter, not a verdict",
            body: "A twin is an invitation to explore someone's work. It does not establish identity, founder status, professional suitability, or cofounder compatibility. Visit their GitHub profile, see what they are building, and decide whether you want to reach out yourself.",
          },
        ],
        faq: [
          {
            question: "Can I find a twin without joining the pool?",
            answer:
              "You can explore the fictional twin card in the preview. Real matching requires signing in, generating a story, and opting in.",
          },
          {
            question: "What happens if there is no match?",
            answer:
              "The app says there is no strong match yet. It never substitutes a fictional user. More participating builders can create better matches over time.",
          },
          {
            question: "Can I turn off matching?",
            answer:
              "Yes. Turn off twin discovery in your studio. You will be excluded from new match queries. Cards people previously downloaded cannot be recalled.",
          },
          {
            question: "Does Builder Story send messages for me?",
            answer:
              "No. It gives you a GitHub profile link when there is a match. Any conversation is your choice.",
          },
        ],
        related: { href: "/github-wrapped", label: "Explore your GitHub year in review" },
      }}
    />
  );
}
