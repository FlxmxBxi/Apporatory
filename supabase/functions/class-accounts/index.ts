// Makes and removes the Auth accounts behind a class's login cards. Only the
// teacher who owns the class can call it. Each student's Auth password is
// derived from a server-only secret, never from the card password, so the
// card password works only through student-login and its wrong-try pause.
import { createClient } from "npm:@supabase/supabase-js@2.119.2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const LOGIN_SECRET = Deno.env.get("STUDENT_LOGIN_SECRET") ?? SERVICE_KEY;
const STUDENT_EMAIL_DOMAIN = "students.apporatory.invalid";

const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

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

async function makeAccount(studentId: string) {
  const email = `s-${crypto.randomUUID()}@${STUDENT_EMAIL_DOMAIN}`;
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password: await accountPassword(email),
    email_confirm: true,
    app_metadata: { apporatory: "class-student" },
  });
  if (error || !data.user) throw new Error(error?.message ?? "Could not make the account");
  const attached = await admin.rpc("attach_student_account", { student_id: studentId, account_id: data.user.id });
  if (attached.error) {
    await admin.auth.admin.deleteUser(data.user.id);
    throw new Error(attached.error.message);
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return reply(405, { error: "Use POST." });

  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: who } = await admin.auth.getUser(token);
  if (!who?.user) return reply(401, { error: "Sign in first." });

  let body: { action?: string; class_id?: string; student_id?: string };
  try {
    body = await req.json();
  } catch {
    return reply(400, { error: "Send JSON." });
  }

  const { data: cls } = await admin.from("classes").select("id, teacher_id").eq("id", body.class_id ?? "").maybeSingle();
  if (!cls || cls.teacher_id !== who.user.id) return reply(403, { error: "Only this class's teacher can do that." });

  if (body.action === "create") {
    const { data: pending, error } = await admin
      .from("class_students").select("id").eq("class_id", cls.id).is("user_id", null);
    if (error) return reply(500, { error: error.message });
    let created = 0;
    const failures: string[] = [];
    const queue = [...(pending ?? [])];
    const worker = async () => {
      for (let row = queue.shift(); row; row = queue.shift()) {
        try {
          await makeAccount(row.id);
          created++;
        } catch (e) {
          failures.push((e as Error).message);
        }
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
    return reply(failures.length && !created ? 500 : 200, { created, failed: failures.length, errors: failures.slice(0, 3) });
  }

  if (body.action === "remove") {
    const { data: row } = await admin
      .from("class_students").select("id, user_id").eq("id", body.student_id ?? "").eq("class_id", cls.id).maybeSingle();
    if (!row) return reply(404, { error: "That student isn't in this class." });
    if (row.user_id) {
      const { error } = await admin.auth.admin.deleteUser(row.user_id);
      if (error) return reply(500, { error: error.message });
    }
    const { error } = await admin.from("class_students").delete().eq("id", row.id);
    if (error) return reply(500, { error: error.message });
    return reply(200, { removed: 1 });
  }

  return reply(400, { error: "Unknown action." });
});
