import { connection } from "next/server";
import { createClient } from "@supabase/supabase-js";

/**
 * Vercel calls this once a day (see vercel.json) so the free Supabase project
 * sees activity and isn't paused. It runs one tiny query; the rows that come
 * back don't matter, only that the request reached the database.
 */
export async function GET() {
  await connection();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return Response.json({ ok: false, error: "Supabase is not configured" }, { status: 500 });

  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  // invite_tree_name() is open to signed-out visitors; an unknown code just returns null.
  const { error } = await db.rpc("invite_tree_name", { code: "keep-alive" });
  if (error) return Response.json({ ok: false, error: error.message }, { status: 502 });
  return Response.json({ ok: true, at: new Date().toISOString() });
}
