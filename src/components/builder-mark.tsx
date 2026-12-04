import type { SVGProps } from "react";
export function BuilderMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" {...props}>
      <path
        d="M11 18 9 6l12 6h6l12-6-2 12c3 3 4 6 4 10 0 8-6 13-17 13S7 36 7 28c0-4 1-7 4-10Z"
        fill="currentColor"
      />
      <path
        d="m16 26 3 3-3 3m8 0h8"
        stroke="var(--mark-cutout, #0b0c0b)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 37C4 38 3 33 4 28" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
