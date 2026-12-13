// Utilidades compartidas para hablar con la API de Brevo.
// Variables de entorno (Cloudflare Pages > Settings > Environment variables):
//   BREVO_API_KEY            clave API v3 de Brevo (secreta)
//   BREVO_LIST_ES            id de la lista "Newsletter ES"
//   BREVO_LIST_EN            id de la lista "Newsletter EN"
//   BREVO_LIST_ENGINEERS     id de la lista "Ingenieros (CV)"
//   BREVO_DOI_TEMPLATE_ES    id de la plantilla de doble opt-in en español
//   BREVO_DOI_TEMPLATE_EN    id de la plantilla de doble opt-in en inglés
//   SENDER_EMAIL             remitente verificado en Brevo (p. ej. hugo@capitanbrush.com)
//   CV_NOTIFY_EMAIL          dónde llegan los CVs (p. ej. capitanbrush@gmail.com)

export async function brevo(env, path, body) {
  const res = await fetch("https://api.brevo.com/v3" + path, {
    method: "POST",
    headers: {
      "api-key": env.BREVO_API_KEY,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok && res.status !== 204) {
    const text = await res.text();
    // "duplicate_parameter" = el contacto ya existe: no es un error para nosotros.
    if (!text.includes("duplicate_parameter")) {
      throw new Error(`Brevo ${path} ${res.status}: ${text}`);
    }
  }
  return res;
}

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json" },
  });

export const clean = (v, max = 300) => String(v ?? "").trim().slice(0, max);

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

export const escapeHtml = (s) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export function siteUrl(request, lang) {
  const origin = new URL(request.url).origin;
  return lang === "en" ? origin + "/en/" : origin + "/";
}

// Alta con doble opt-in: Brevo envía el email de confirmación y, al confirmar,
// mete el contacto en la lista del newsletter. La automatización de Brevo
// "contacto añadido a la lista" envía la guía y la secuencia de emails.
export async function subscribe(env, request, { email, name, lang, department, source }) {
  const en = lang === "en";
  await brevo(env, "/contacts/doubleOptinConfirmation", {
    email,
    attributes: {
      FIRSTNAME: name,
      DEPARTMENT: department || "",
      LANGUAGE: en ? "en" : "es",
      SOURCE: source,
    },
    includeListIds: [Number(en ? env.BREVO_LIST_EN : env.BREVO_LIST_ES)],
    templateId: Number(en ? env.BREVO_DOI_TEMPLATE_EN : env.BREVO_DOI_TEMPLATE_ES),
    redirectionUrl: siteUrl(request, lang) + (en ? "thanks.html" : "gracias.html"),
  });
}
