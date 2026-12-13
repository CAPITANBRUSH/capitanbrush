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
- Variables no secretas (IDs de listas y plantillas de Brevo, remitente, email de avisos de CV) en `wrangler.toml`.
- Secreto `BREVO_API_KEY`: en Cloudflare → Workers & Pages → capitanbrush → Settings → Variables and Secrets (tipo *Secret*, Production y Preview).
- Dominio: `www.capitanbrush.com` en Custom domains. Los DNS siguen en GoDaddy (allí están el correo Zoho, Shopify y los subdominios del servidor): `www` es un CNAME a `capitanbrush.pages.dev` y `capitanbrush.com` redirige a `www` con el reenvío de GoDaddy.

## Brevo

- Listas: Newsletter ES (#3), Newsletter EN (#5), Ingenieros CV web (#4).
- Atributos de contacto (texto): `NOMBRE`, `APELLIDOS` (ya existían), `DEPARTMENT`, `LANGUAGE`, `SOURCE`, `ROLE`, `EXPERIENCE`, `COUNTRY`.
- Plantillas de doble opt-in ES (#1) y EN (#2), con el enlace `{{ doubleoptin }}`; el HTML está en `newsletter/plantillas/`.
- Plantillas de la secuencia: ES #3–#8 y EN #9–#14 (HTML en `newsletter/plantillas/secuencia-*.html`).
- Automatizaciones activas: «Secuencia bienvenida ES» (#1, lista #3) y «Secuencia bienvenida EN» (#2, lista #5). Email inmediato y luego esperas de 2, 2, 3, 3 y 4 días (días 2, 4, 7, 10 y 14).
- Dominio remitente `capitanbrush.com` autenticado (registros brevo-code, DKIM y DMARC en GoDaddy).

## Probar en local

```sh
npx wrangler pages dev site   # sirve la web y las funciones en http://localhost:8788
```

La web antigua (Astro + Starlight) sigue en el historial de git, commit `5ff5fb6`.
