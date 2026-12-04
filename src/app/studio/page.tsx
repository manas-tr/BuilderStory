import { redirect } from "next/navigation";
import { authConfigured } from "@/lib/env";
import { sessionClient } from "@/lib/supabase/server";
import { StudioLoader } from "@/components/studio-loader";
export const metadata = { title: "Your story studio", robots: { index: false, follow: false } };
export default async function StudioPage() {
  if (!authConfigured()) redirect("/connect?error=unavailable");
  const supabase = await sessionClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");
  return <StudioLoader />;
}
