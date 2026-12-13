# capitanbrush.com

Web sencilla ES/EN para ayudar a trabajar en superyates. Objetivos:

1. Captar emails regalando la **Guía Básica** (doble opt-in en Brevo).
2. Convertir el newsletter en suscripciones a la **mentoría en grupo** (59 €/mes, Stripe).
3. Recibir **CVs de ingenieros** cualificados (adjunto por email + lista en Brevo).

## Estructura

| Carpeta | Qué es |
|---|---|
| `site/` | Web estática (HTML + CSS + JS, sin build). `/` español, `/en/` inglés. |
| `functions/api/` | Funciones serverless de Cloudflare Pages: `subscribe.js` (guía/newsletter) y `cv.js` (CVs). |
| `lib/brevo.js` | Código compartido para la API de Brevo. |
| `newsletter/` | Textos de la secuencia de bienvenida (ES/EN) para montar en Brevo. |

## Despliegue en Cloudflare Pages

- Proyecto conectado a este repo, rama de producción `main`.
- Framework preset: *None*. Build command: vacío. Build output directory: `site`.
- Variables de entorno (Settings → Environment variables), ver `lib/brevo.js`:
  `BREVO_API_KEY` (secreta), `BREVO_LIST_ES`, `BREVO_LIST_EN`, `BREVO_LIST_ENGINEERS`,
  `BREVO_DOI_TEMPLATE_ES`, `BREVO_DOI_TEMPLATE_EN`, `SENDER_EMAIL`, `CV_NOTIFY_EMAIL`.
- Dominio: `capitanbrush.com` y `www.capitanbrush.com` en Custom domains (DNS en Cloudflare).

## Brevo

- Listas: Newsletter ES, Newsletter EN, Ingenieros (CV).
- Atributos de contacto (texto): `NOMBRE`, `APELLIDOS` (ya existían), `DEPARTMENT`, `LANGUAGE`, `SOURCE`, `ROLE`, `EXPERIENCE`, `COUNTRY`.
- Plantillas de doble opt-in ES/EN (con el enlace `{{ doubleoptin }}`).
- Automatizaciones: "contacto añadido a lista Newsletter ES/EN" → secuencia de `newsletter/`.
- Dominio remitente `capitanbrush.com` autenticado (registros DKIM/DMARC en Cloudflare DNS).

## Probar en local

```sh
npx wrangler pages dev site   # sirve la web y las funciones en http://localhost:8788
```

La web antigua (Astro + Starlight) sigue en el historial de git, commit `5ff5fb6`.
