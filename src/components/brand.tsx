import Link from "next/link";
import { BuilderMark } from "./builder-mark";
export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="Builder Story home">
      <BuilderMark className="brand-mark" />
      builder<span className="brand-light">story</span>
      <span className="brand-period">.</span>
    </Link>
  );
}
