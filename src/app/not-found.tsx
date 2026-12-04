import Link from "next/link";
import { Brand } from "@/components/brand";
export default function NotFound() {
  return (
    <>
      <header className="site-header">
        <Brand />
      </header>
      <main id="main" className="message-page">
        <span className="eyebrow">AN UNWRITTEN CHAPTER</span>
        <h1>This story isn’t here.</h1>
        <p>The link may be wrong, or its builder may have made it private.</p>
        <Link className="button button-lime" href="/">
          Back to the beginning
        </Link>
      </main>
    </>
  );
}
