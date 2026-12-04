import { Asterisk, Code2, GitPullRequest, Terminal } from "lucide-react";
import type { CardKind, Palette, Story, Twin } from "@/lib/story/types";
import { Portrait } from "./portrait";
export function Poster({
  story,
  kind = "story",
  palette = "acid-green",
  twin,
  demo = false,
}: {
  story: Story;
  kind?: CardKind;
  palette?: Palette;
  twin?: Twin | null;
  demo?: boolean;
}) {
  const yearLabel =
    Number(story.asOf.slice(0, 4)) === story.year ? story.year + " SO FAR" : String(story.year);
  return (
    <article
      className={"poster theme-" + palette + " poster-" + kind}
      aria-label={
        kind === "twin"
          ? "Builder twin card"
          : kind === "obsessions"
            ? "Your building obsessions"
            : "Builder Story poster"
      }
    >
      <div className="poster-aurora top" />
      <div className="poster-aurora bottom" />
      <div className="poster-content">
        <div className="poster-topline">
          <span>
            <Asterisk /> BUILDERSTORY
          </span>
          <span>{yearLabel}</span>
        </div>
        {kind === "story" ? (
          <>
            <h2 className="poster-title">
              <span>MY {story.year}</span>BUILDER
              <br />
              STORY
              <span className="title-spark" aria-hidden="true">
                ✳
              </span>
            </h2>
            <div className="cover-portrait">
              <Portrait person={story.person} />
              <span className="portrait-name">{story.person.name}</span>
            </div>
            <div className="cover-caption">
              <span className="poster-eyebrow">{story.theme}</span>
              <h3>{story.headline}</h3>
              <p>{story.subtitle}</p>
            </div>
            <div className="poster-featuring">
              <span>FEATURING</span>
              <b>
                {story.repos
                  .slice(0, 3)
                  .map((r) => r.name)
                  .join("  ·  ") || "Your next idea"}
              </b>
            </div>
          </>
        ) : kind === "obsessions" ? (
          <>
            <span className="poster-eyebrow section-eyebrow">YOUR RECURRING CHARACTERS</span>
            <h2 className="obsessions-title">
              You kept
              <br />
              coming <em>back.</em>
            </h2>
            <div className="repo-list">
              {story.repos.slice(0, 3).map((repo, i) => (
                <div className="repo-item" key={repo.fullName}>
                  <span className="repo-icon">
                    {i === 0 ? <Terminal /> : i === 1 ? <Code2 /> : <GitPullRequest />}
                  </span>
                  <div>
                    <h3>{repo.name}</h3>
                    <p>
                      {repo.activeMonths.length} active{" "}
                      {repo.activeMonths.length === 1 ? "month" : "months"} ·{" "}
                      {repo.language ?? "A language of its own"}
                    </p>
                  </div>
                  <Asterisk className="repo-spark" />
                </div>
              ))}
            </div>
            {story.sparse && (
              <p className="sparse-copy">Your next obsession is still waiting to be built.</p>
            )}
            <div className="obsessions-footer">
              <span className="poster-eyebrow">YOUR CURRENT REPO LANGUAGES</span>
              <div className="language-tags">
                {story.languages.slice(0, 3).map((l) => (
                  <span key={l}>{l}</span>
                ))}
              </div>
              <p>
                Same curiosity.
                <br />
                Different ways to build.
              </p>
            </div>
          </>
        ) : (
          <>
            <span className="poster-eyebrow section-eyebrow">YOUR BUILDER TWIN</span>
            <h2 className="twin-title">
              Same rabbit holes.
              <br />
              <em>Another human.</em>
            </h2>
            <div className="twin-portraits">
              <div>
                <span className="person-label">YOU</span>
                <Portrait person={story.person} />
                <h3>{story.person.name}</h3>
                <p>{story.person.location || "Somewhere on Earth"}</p>
              </div>
              <span className="twin-connector" aria-hidden="true">
                ✳
              </span>
              <div>
                <span className="person-label">{twin ? "YOUR TWIN" : "STILL OUT THERE"}</span>
                {twin ? (
                  <Portrait person={twin.person} />
                ) : (
                  <div className="portrait empty-portrait">?</div>
                )}
                <h3>{twin ? twin.person.name : "An open chapter"}</h3>
                <p>{twin?.person.location || "Somewhere on Earth"}</p>
              </div>
            </div>
            <div className="twin-shared">
              <span className="poster-eyebrow">
                {twin ? "YOUR SHARED OBSESSIONS" : "GOOD MATCHES TAKE PEOPLE"}
              </span>
              <p>
                {twin
                  ? [
                      ...twin.sharedTopics.slice(0, 2).map((t) => t.replaceAll("-", " ")),
                      ...twin.sharedLanguages.slice(0, 2),
                    ].join(" · ")
                  : "Your twin may not have joined yet."}
              </p>
            </div>
            <p className="twin-manifesto">
              {twin
                ? "Different journeys.\nSomething in common."
                : "Keep building.\nThey’re out there."}
            </p>
          </>
        )}
        <footer className="poster-footer">
          <span>@{story.person.login}</span>
          <span>
            {demo
              ? "FICTIONAL DEMO"
              : story.partial
                ? "PUBLIC GITHUB · PARTIAL SAMPLE"
                : "BASED ON PUBLIC GITHUB WORK"}
          </span>
          <Asterisk />
        </footer>
      </div>
    </article>
  );
}
