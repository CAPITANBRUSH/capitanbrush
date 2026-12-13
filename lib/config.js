// Valores no secretos (ids de Brevo, remitente). Se pueden sobrescribir con
// variables de entorno del mismo nombre. BREVO_API_KEY solo llega por entorno.
const DEFAULTS = {
  BREVO_LIST_ES: "3",
  BREVO_LIST_EN: "5",
  BREVO_LIST_ENGINEERS: "4",
  BREVO_DOI_TEMPLATE_ES: "1",
  BREVO_DOI_TEMPLATE_EN: "2",
  SENDER_EMAIL: "hugo@capitanbrush.com",
  CV_NOTIFY_EMAIL: "capitanbrush@gmail.com",
};

export function loadEnv(source = {}) {
  const env = { ...DEFAULTS };
  for (const key of [...Object.keys(DEFAULTS), "BREVO_API_KEY"]) {
    if (source[key]) env[key] = source[key];
  }
  return env;
}
