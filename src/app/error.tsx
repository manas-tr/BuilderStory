"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="main" className="message-page">
      <h1>A small plot twist.</h1>
      <p>We couldn’t load this page. Please try again.</p>
      <button className="button button-lime" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
