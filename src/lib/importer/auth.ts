const REALM = 'Basic realm="Plug HQ Importer"';

function jsonError(message: string, status: number, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extra,
    },
  });
}

export function importerAuthFromRequest(request: Request): { accessToken?: string } {
  const header = request.headers.get("authorization");
  if (header?.startsWith("Bearer ")) {
    const accessToken = header.slice(7).trim();
    return accessToken ? { accessToken } : {};
  }
  return {};
}

async function verifySupabaseAdmin(token: string): Promise<boolean | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return null;

  try {
    const userResponse = await fetch(`${url}/auth/v1/user`, {
      headers: { apikey: anon, Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!userResponse.ok) return false;

    const rpcResponse = await fetch(`${url}/rest/v1/rpc/is_active_admin`, {
      method: "POST",
      headers: {
        apikey: anon,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: "{}",
      cache: "no-store",
    });
    if (!rpcResponse.ok) return false;
    return (await rpcResponse.json()) === true;
  } catch {
    return false;
  }
}

export async function checkImporterAccess(request: Request): Promise<Response | null> {
  const header = request.headers.get("authorization");

  if (header?.startsWith("Bearer ")) {
    const token = header.slice(7).trim();
    const activeAdmin = token ? await verifySupabaseAdmin(token) : false;
    if (activeAdmin === null) return jsonError("Importer is not configured", 503);
    if (activeAdmin) return null;
    return jsonError("Authentication required", 401, { "X-Auth-Scheme": "Bearer" });
  }

  const secret = process.env.IMPORTER_SHARED_SECRET;
  if (!secret) {
    if (process.env.VERCEL) {
      return jsonError("Importer is not configured", 503);
    }
    return null;
  }

  if (!header?.startsWith("Basic ")) {
    return jsonError("Authentication required", 401, { "WWW-Authenticate": REALM });
  }

  let decoded: string;
  try {
    decoded = atob(header.slice(6));
  } catch {
    decoded = "";
  }

  const separator = decoded.indexOf(":");
  const authorized =
    separator !== -1 &&
    decoded.slice(0, separator) === "admin" &&
    decoded.slice(separator + 1) === secret;

  if (authorized) return null;

  return jsonError("Authentication required", 401, { "WWW-Authenticate": REALM });
}
