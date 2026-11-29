export function env(name: string) {
  return process.env[name]?.trim() || "";
}

export function hasSupabase() {
  return Boolean(env("NEXT_PUBLIC_SUPABASE_URL") && env("SUPABASE_SERVICE_ROLE_KEY"));
}

export function importerSecret() {
  return env("IMPORTER_SHARED_SECRET");
}

export function appUrl() {
  return env("NEXT_PUBLIC_APP_URL") || "http://localhost:3000";
}

export function isLocalOpenAuth() {
  return (env("AUTH_MODE") || "local_open") === "local_open";
}
