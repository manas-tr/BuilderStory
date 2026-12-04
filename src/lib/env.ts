import "server-only";
export function authConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
}
export function backendConfigured() {
  return (
    authConfigured() &&
    Boolean(
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      process.env.TOKEN_ENCRYPTION_KEY &&
      ((process.env.INNGEST_EVENT_KEY && process.env.INNGEST_SIGNING_KEY) ||
        (!process.env.VERCEL && process.env.INNGEST_DEV === "1")),
    )
  );
}
export function requiredEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error("Missing server configuration: " + name);
  return value;
}
export function appUrl() {
  const url = new URL(requiredEnv("APP_URL"));
  if (process.env.VERCEL_ENV === "production" && url.protocol !== "https:")
    throw new Error("APP_URL must use HTTPS");
  return url.origin;
}
