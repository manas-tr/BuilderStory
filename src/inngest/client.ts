import { Inngest } from "inngest";
export const inngest = new Inngest({
  id: "builder-story",
  isDev: process.env.VERCEL ? false : process.env.INNGEST_DEV === "1",
  checkpointing: { maxRuntime: "50s" },
});
