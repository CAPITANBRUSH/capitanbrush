// POST /api/cv  (Netlify Function)  ->  recibe el CV de un ingeniero, lo envía por email con el
// archivo adjunto y guarda el contacto en la lista "Ingenieros" de Brevo.
import { brevo, json, clean, isEmail, escapeHtml, subscribe } from "../../lib/brevo.js";
import { loadEnv } from "../../lib/config.js";

const MAX_BYTES = 4 * 1024 * 1024; // Netlify limita el cuerpo de la petición a 6 MB
const ALLOWED = /\.(pdf|docx?)$/i;

function toBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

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

  const f = (k, max) => clean(form.get(k), max);
  const data = {
    name: f("name", 120),
    email: f("email", 200).toLowerCase(),
    phone: f("phone", 40),
    country: f("country", 80),
    degree: f("degree", 120),
    role: f("role", 80),
    experience: f("experience", 20),
    english: f("english", 40),
    certificates: f("certificates", 300),
    message: f("message", 2000),
  };
  const lang = f("lang", 2) === "en" ? "en" : "es";
  const file = form.get("cv");

  if (!data.name || !isEmail(data.email) || form.get("consent") !== "yes") {
    return json({ ok: false, error: "invalid" }, 422);
  }
  if (!file || typeof file === "string" || !ALLOWED.test(file.name) || file.size > MAX_BYTES) {
    return json({ ok: false, error: "file" }, 422);
  }

  const rows = [
    ["Nombre", data.name], ["Email", data.email], ["Teléfono", data.phone],
    ["País", data.country], ["Titulación", data.degree], ["Puesto", data.role],
    ["Experiencia", data.experience], ["Inglés", data.english],
    ["Certificados", data.certificates], ["Mensaje", data.message], ["Idioma web", lang],
  ]
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0"><b>${k}</b></td><td>${escapeHtml(v || "-")}</td></tr>`)
    .join("");

  try {
    const safeName = data.name.replace(/[^\p{L}\p{N} _-]/gu, "").trim().replace(/\s+/g, "_") || "candidato";
    const ext = file.name.split(".").pop().toLowerCase();

    await brevo(env, "/smtp/email", {
      sender: { name: "Web Capitan Brush", email: env.SENDER_EMAIL },
      to: [{ email: env.CV_NOTIFY_EMAIL }],
      replyTo: { email: data.email, name: data.name },
      subject: `Nuevo CV ingeniero: ${data.name} (${data.role || "sin puesto"})`,
      htmlContent: `<h2>Nuevo CV desde capitanbrush.com</h2><table>${rows}</table>`,
      attachment: [{ name: `CV_${safeName}.${ext}`, content: toBase64(await file.arrayBuffer()) }],
    });

    // Primero el doble opt-in (si lo pidió) y luego el alta en la lista de ingenieros.
    // Si falla el alta en el newsletter, el CV ya se ha enviado: no lo damos por error.
    if (form.get("newsletter") === "yes") {
      try {
        await subscribe(env, request, {
          email: data.email, name: data.name.split(" ")[0], lang, department: "engineering", source: "web-cv",
        });
      } catch (err) {
        console.error(err);
      }
    }

    await brevo(env, "/contacts", {
      email: data.email,
      attributes: {
        NOMBRE: data.name.split(" ")[0],
        APELLIDOS: data.name.split(" ").slice(1).join(" "),
        LANGUAGE: lang,
        DEPARTMENT: "engineering",
        ROLE: data.role,
        EXPERIENCE: data.experience,
        COUNTRY: data.country,
        SOURCE: "web-cv",
      },
      listIds: [Number(env.BREVO_LIST_ENGINEERS)],
      updateEnabled: true,
    });

    return json({ ok: true });
  } catch (err) {
    console.error(err);
    return json({ ok: false, error: "upstream" }, 502);
  }
}

export const config = { path: "/api/cv" };
