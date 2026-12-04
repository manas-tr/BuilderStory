import { Suspense } from "react";
import { DemoStudio } from "@/components/demo-studio";
export const metadata = {
  title: "Try the story studio",
  robots: { index: false, follow: false },
  alternates: { canonical: "/demo" },
};
export default function Demo() {
  return (
    <Suspense
      fallback={
        <main id="main" className="message-page">
          <h1>Your story studio.</h1>
          <p>Loading the preview…</p>
        </main>
      }
    >
      <DemoStudio />
    </Suspense>
  );
}
