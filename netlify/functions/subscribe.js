// POST /api/subscribe  (Netlify Function)  ->  alta en el newsletter con doble opt-in (Brevo).
import { json, clean, isEmail, subscribe } from "../../lib/brevo.js";
import { loadEnv } from "../../lib/config.js";

export default async function handler(request) {
  if (request.method !== "POST") return json({ ok: false, error: "method" }, 405);
  const env = loadEnv(process.env);
  let form;
  try {
    form = await request.formData();
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  if (clean(form.get("website"))) return json({ ok: true }); // trampa anti-spam

  const email = clean(form.get("email"), 200).toLowerCase();
  const name = clean(form.get("name"), 80);
  const lang = clean(form.get("lang"), 2) === "en" ? "en" : "es";
  const department = clean(form.get("department"), 40);

  if (!isEmail(email) || !name || form.get("consent") !== "yes") {
    return json({ ok: false, error: "invalid" }, 422);
  }

  try {
    await subscribe(env, request, { email, name, lang, department, source: "web-guia" });
    return json({ ok: true });
  } catch (err) {
    console.error(err);
    return json({ ok: false, error: "upstream" }, 502);
  }
}

export const config = { path: "/api/subscribe" };
