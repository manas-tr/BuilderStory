"use client";
import { useState } from "react";
import type { Person } from "@/lib/story/types";
export function Portrait({ person }: { person: Person }) {
  const [failed, setFailed] = useState(false);
  if (person.avatarUrl.startsWith("demo:"))
    return (
      <div
        role="img"
        aria-label={person.name + "  -  fictional example"}
        className={"portrait demo-" + person.avatarUrl.split(":")[1]}
      />
    );
  if (failed)
    return (
      <div className="portrait portrait-fallback" role="img" aria-label={person.name}>
        {person.name.slice(0, 1).toUpperCase()}
      </div>
    );
  return (
    <div className="portrait">
      <img
        src={"/api/avatar/" + encodeURIComponent(person.id)}
        alt={person.name}
        onError={() => setFailed(true)}
        crossOrigin="anonymous"
      />
    </div>
  );
}
