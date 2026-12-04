import Link from "next/link";
import { Brand } from "@/components/brand";
import { DeleteAccount } from "@/components/delete-account";
export const metadata = { title: "Your data & privacy", alternates: { canonical: "/privacy" } };
export default function Privacy() {
  return (
    <>
      <header className="site-header">
        <Brand />
        <Link href="/studio" className="text-button">
          Your studio
        </Link>
      </header>
      <main id="main" className="prose-page">
        <span className="eyebrow">YOUR WORK. YOUR CHOICE.</span>
        <h1>A story you control.</h1>
        <h2>What we read</h2>
        <p>
          When you connect GitHub, we read your profile and public contribution metadata:
          repositories, commit counts, pull requests, project topics, and repository languages. We
          do not request access to private repositories or read source code. GitHub sign-in through
          Supabase may also provide your email for authentication; it is never put on a card.
        </p>
        <h2>What we keep</h2>
        <p>
          Your generated story, public profile, matching preferences, and import status are stored
          in Supabase. The GitHub access token used for your import is encrypted at rest and removed
          when the job succeeds or fails. Imports expire after one hour; a cleanup job removes
          expired credentials on its next five-minute run. Background processing runs through
          Inngest; events contain job identifiers, and step results contain public activity
          metadata, never provider tokens. Public step results may remain in the processor’s
          execution history according to its configured retention policy.
        </p>
        <h2>Sharing and matching</h2>
        <p>
          Stories are private until you enable a public link. Twin matching is a separate, optional
          choice. Opting in makes your profile, location as written on GitHub, and project interests
          visible to other opted-in builders who match you. You can turn either option off in the
          studio. Copies someone has already downloaded cannot be recalled.
        </p>
        <h2>What a story means</h2>
        <p>
          Headlines are lighthearted interpretations of visible project themes. They are not an
          assessment of your skills, productivity, personality, or career. GitHub contribution
          attribution has limitations, and capped results are labeled as partial. A match indicates
          shared project interests, not a verified identity or a compatibility guarantee.
        </p>
        <h2>Delete your data</h2>
        <p>
          Deleting your Builder Story account removes your saved story, matching profile, and import
          credentials. It does not delete anything on GitHub. You can also revoke Builder Story in
          your GitHub application settings.
        </p>
        <DeleteAccount />
        <h2>Contact</h2>
        <p>
          Builder Story is operated by Manas Tripathi. For privacy questions, support, or data
          requests, email <a href="mailto:manast2485@gmail.com">manast2485@gmail.com</a>.
        </p>
        <Link className="text-button" href="/">
          Back to Builder Story
        </Link>
      </main>
    </>
  );
}
