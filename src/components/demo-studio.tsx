"use client";
import { useSearchParams } from "next/navigation";
import { Studio } from "./studio";
import { demoStory, demoTwin } from "@/lib/demo";
export function DemoStudio() {
  const card = useSearchParams().get("card");
  return (
    <Studio
      story={demoStory}
      twin={demoTwin}
      demo
      initialCard={card === "twin" ? "twin" : card === "obsessions" ? "obsessions" : "story"}
    />
  );
}
