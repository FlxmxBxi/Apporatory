// Class students log in here with the username and password from their
// login card. student_login_attempt() checks the card password and pauses the
// account for five minutes after five wrong tries; only then does this
// function open a normal Supabase session for the student.
import { createClient } from "npm:@supabase/supabase-js@2.119.2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const LOGIN_SECRET = Deno.env.get("STUDENT_LOGIN_SECRET") ?? SERVICE_KEY;

const options = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(SUPABASE_URL, SERVICE_KEY, options);

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function reply(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

async function accountPassword(email: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(LOGIN_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(email)));
  return btoa(String.fromCharCode(...mac)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return reply(405, { error: "Use POST." });

  let body: { username?: unknown; password?: unknown };
  try {
    body = await req.json();
  } catch {
    return reply(400, { error: "Send JSON." });
  }
  const username = typeof body.username === "string" ? body.username.trim().slice(0, 40) : "";
  const password = typeof body.password === "string" ? body.password.trim().slice(0, 40) : "";
  if (!username || !password) return reply(400, { ok: false, reason: "missing" });

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
  const { data: verdict, error } = await admin.rpc("student_login_attempt", {
    login_username: username,
    login_password: password,
    client_ip: ip,
  });
  if (error) return reply(500, { ok: false, reason: "error" });
  if (!verdict.ok) return reply(verdict.reason === "wrong" ? 401 : 429, verdict);

  const { data: found, error: lookupError } = await admin.auth.admin.getUserById(verdict.user_id);
  if (lookupError || !found.user?.email) return reply(500, { ok: false, reason: "error" });
  const email = found.user.email;
  const secret = await accountPassword(email);

  const client = createClient(SUPABASE_URL, ANON_KEY, options);
  let signIn = await client.auth.signInWithPassword({ email, password: secret });
  if (signIn.error) {
    // The secret was rotated since the account was made: re-key and retry.
    await admin.auth.admin.updateUserById(verdict.user_id, { password: secret });
    signIn = await client.auth.signInWithPassword({ email, password: secret });
  }
  if (signIn.error || !signIn.data.session) return reply(500, { ok: false, reason: "error" });

  const { access_token, refresh_token } = signIn.data.session;
  return reply(200, {
    ok: true,
    session: { access_token, refresh_token },
    student: {
      username: verdict.username,
      theme: verdict.theme,
      class_name: verdict.class_name,
      class_code: verdict.class_code,
      class_grade: verdict.class_grade,
    },
  });
});
