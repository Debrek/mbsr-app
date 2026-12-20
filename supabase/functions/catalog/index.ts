// Edge Function „catalog“
//
// Teilnehmende schicken ihren Kurs-Code (POST {"code": "..."}).
// Stimmt er, bekommen sie Kategorien, sichtbare Übungen mit zeitlich begrenzten
// Audio-Adressen (24 h), den Kursinfo-Text und das gewählte Design. Stimmt er nicht: 401.
//
// Aufruf nur mit dem öffentlichen „publishable“ Schlüssel der App (apikey-Header).
// Ohne gültigen Code gibt es keine Daten und keine Audio-Adressen.

import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

const URL_TTL_SEC = 60 * 60 * 24;

/** „kurs 3fa-21b“ → „KURS3FA21B“: Groß/klein, Leerzeichen und Bindestriche egal */
function normalize(code: string): string {
  return code.normalize("NFKC").toUpperCase().replace(/[\s\-–]/g, "");
}

/** Vergleich in konstanter Zeit (verrät nicht, wie viele Zeichen stimmen) */
function sameCode(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function json(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

async function deny(): Promise<Response> {
  // Kleine Pause bremst automatisches Durchprobieren von Codes
  await new Promise((r) => setTimeout(r, 600));
  return json({ error: "invalid_code" }, 401);
}

export default {
  fetch: withSupabase({ auth: "publishable" }, async (req, ctx) => {
    if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

    let code = "";
    try {
      const body = await req.json();
      if (typeof body?.code === "string") code = normalize(body.code);
    } catch {
      // kein gültiges JSON → wie falscher Code
    }
    if (code.length < 4 || code.length > 40) return deny();

    const db = ctx.supabaseAdmin;
    const { data: settings, error: settingsError } = await db
      .from("settings")
      .select("course_code, course_info, theme")
      .eq("id", 1)
      .single();
    if (settingsError || !settings) return json({ error: "server" }, 500);
    if (!sameCode(code, normalize(settings.course_code))) return deny();

    const [cats, recs] = await Promise.all([
      db.from("categories").select("id, name, sort").order("sort"),
      db
        .from("recordings")
        .select("id, title, category_id, description, duration_sec, size_bytes, storage_path, sort")
        .eq("visible", true)
        .order("sort"),
    ]);
    if (cats.error || recs.error) return json({ error: "server" }, 500);

    const paths = recs.data.map((r) => r.storage_path);
    let urlByPath = new Map<string, string>();
    if (paths.length) {
      const signed = await db.storage.from("audio").createSignedUrls(paths, URL_TTL_SEC);
      if (signed.error) return json({ error: "server" }, 500);
      urlByPath = new Map(
        signed.data.filter((s) => s.signedUrl && s.path).map((s) => [s.path as string, s.signedUrl]),
      );
    }

    return json({
      categories: cats.data,
      recordings: recs.data
        .map((r) => ({
          id: r.id,
          title: r.title,
          categoryId: r.category_id,
          description: r.description ?? undefined,
          durationSec: r.duration_sec,
          sizeBytes: r.size_bytes ?? undefined,
          sort: r.sort,
          visible: true,
          audioUrl: urlByPath.get(r.storage_path),
        }))
        .filter((r) => r.audioUrl),
      courseInfo: settings.course_info,
      theme: settings.theme,
      expiresAt: Date.now() + URL_TTL_SEC * 1000,
    });
  }),
};
