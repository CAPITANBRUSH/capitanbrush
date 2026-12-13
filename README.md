# capitanbrush.com

Web sencilla ES/EN para ayudar a trabajar en superyates. Objetivos:

1. Captar emails regalando la **Guía Básica** (doble opt-in en Brevo).
2. Convertir el newsletter en suscripciones a la **mentoría en grupo** (59 €/mes, Stripe).
3. Recibir **CVs de ingenieros** cualificados (adjunto por email + lista en Brevo).

## Estructura

| Carpeta | Qué es |
|---|---|
| `site/` | Web estática (HTML + CSS + JS, sin build). `/` español, `/en/` inglés. |
| `netlify/functions/` | Funciones serverless de Netlify: `subscribe.js` (`/api/subscribe`, guía/newsletter) y `cv.js` (`/api/cv`, CVs). |
| `lib/brevo.js`, `lib/config.js` | Código compartido para la API de Brevo y valores no secretos (IDs de listas y plantillas, remitente, email de avisos de CV). |
| `newsletter/` | Textos de la secuencia de bienvenida (ES/EN) para montar en Brevo. |

## Despliegue en Netlify

Se movió desde Cloudflare Pages en diciembre de 2026 porque los bloqueos de LaLiga a IPs de Cloudflare dejaban la web inaccesible desde España los días de partido.

- Sitio conectado a este repo, rama de producción `main`. Configuración en `netlify.toml` (sin build, publica `site/`).
- Secreto `BREVO_API_KEY`: en Netlify → Site configuration → Environment variables (marcado como secreto, scope Functions).
- Los IDs de Brevo y los emails están en `lib/config.js`; una variable de entorno con el mismo nombre los sobrescribe.
- Dominio principal: `www.capitanbrush.com`. Los DNS siguen en GoDaddy (allí están el correo Zoho, Shopify y los subdominios del servidor): `www` es un CNAME a `capitanbrush.netlify.app` y `capitanbrush.com` es un registro A a 75.2.60.5 (Netlify), que redirige el dominio sin www a `www`.

## Brevo

- Listas: Newsletter ES (#3), Newsletter EN (#5), Ingenieros CV web (#4).
- Atributos de contacto (texto): `NOMBRE`, `APELLIDOS` (ya existían), `DEPARTMENT`, `LANGUAGE`, `SOURCE`, `ROLE`, `EXPERIENCE`, `COUNTRY`.
- Plantillas de doble opt-in ES (#1) y EN (#2), con el enlace `{{ doubleoptin }}`; el HTML está en `newsletter/plantillas/`.
- Plantillas de la secuencia: ES #3–#8 y EN #9–#14 (HTML en `newsletter/plantillas/secuencia-*.html`).
- Automatizaciones activas: «Secuencia bienvenida ES» (#1, lista #3) y «Secuencia bienvenida EN» (#2, lista #5). Email inmediato y luego esperas de 2, 2, 3, 3 y 4 días (días 2, 4, 7, 10 y 14).
- Dominio remitente `capitanbrush.com` autenticado (registros brevo-code, DKIM y DMARC en GoDaddy).

## Probar en local

```sh
npx netlify-cli dev   # sirve la web y las funciones en http://localhost:8888
```

La web antigua (Astro + Starlight) sigue en el historial de git, commit `5ff5fb6`.
