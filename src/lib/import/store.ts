import { hasSupabase } from "./env";
import { LocalImportStore } from "./local-store";
import type { ImportStore } from "./types";

let store: ImportStore | null = null;

export function getImportStore(): ImportStore {
  if (store) return store;
  // SQL-first phase: Supabase adapter can be added when credentials exist.
  // For now, local fallback keeps importer functional in development.
  if (hasSupabase()) {
    console.warn("Supabase env detected but SupabaseImportStore not implemented yet; using local store.");
  }
  store = new LocalImportStore();
  return store;
}
