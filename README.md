# Ethos Speedtyping v7.0

Test de mecanografía modular, con diseño *liquid glass* propio de Ethos Labs. Sin frameworks, sin build step: HTML + CSS + JS puro, listo para desplegar en Vercel o GitHub Pages.

## Qué incluye esta v7.0

- **Motor de escritura** con métricas en vivo (WPM, precisión, tiempo).
- **Modos**: por tiempo (15/30/60/120s) o por número de palabras.
- **11 categorías** de frases en `data/*.json` (español, inglés, programación, gaming, ciencia, cine, motivación, historia, deportes, memes, citas) — 20-40 frases cada una, pensadas como semilla ampliable a 100+.
- **Dashboard** con resumen agregado, gráfico de progreso e historial de sesiones.
- **Perfil** con sistema de nivel/XP calculado a partir de tests completados y caracteres escritos.
- **6 temas visuales** (Midnight, Aurora, Ember, Orchid, Glacier, Mono).
- **Ajustes** persistentes (sonido, difuminado de texto, posición del timer, reinicio de stats).
- Todo el estado persiste en `localStorage` — no hay backend todavía (eso es v7.3).

## Qué falta para v7.1 / v7.2 (según el roadmap que planteaste)

- Heatmap de teclado interactivo.
- Gráficos más avanzados (Chart.js) en vez de barras CSS simples.
- Sistema de logros/achievements.
- Sonidos reales de teclado + animaciones adicionales.
- Exportar datos (JSON/CSV).

## Cómo probarlo en local

Los `fetch()` a los JSON de `data/` necesitan servirse por HTTP (no `file://`). Desde la carpeta del proyecto:

```bash
python3 -m http.server 8000
# abre http://localhost:8000
```

## Subir a GitHub y desplegar

```bash
cd ethos-speedtyping
git init
git add .
git commit -m "Ethos Speedtyping v7.0"
git branch -M main
git remote add origin TU_REPOSITORIO
git push -u origin main
```

- **GitHub Pages**: activa Pages en Settings → Pages → rama `main` → carpeta raíz. Quedará en `https://tuusuario.github.io/ethos-speedtyping/`.
- **Vercel**: importa el repo desde el dashboard de Vercel, framework preset "Other" (sitio estático), sin build command. Deploy directo.

## Estructura

```
ethos-speedtyping/
├── index.html
├── manifest.json
├── robots.txt
├── sitemap.xml
├── LICENSE (MIT)
├── .gitignore
├── css/        (main, themes, animations, dashboard, profile, responsive)
├── js/
│   ├── core/       (app.js — bootstrap y navegación)
│   ├── services/   (typing, timer, stats, history, profile, themes, settings)
│   ├── storage/    (utils.js — wrapper de localStorage)
│   ├── components/ (vacío, para futuros widgets reutilizables)
│   └── charts/     (vacío, para cuando se migre a Chart.js en v7.1)
├── data/       (11 categorías de frases en JSON)
├── icons/      (favicon.svg, favicon-32.png, icon-192.png, icon-512.png)
├── assets/     (logo.svg)
├── sounds/     (vacío, para v7.2)
└── fonts/      (vacío, usa Google Fonts CDN por ahora)
```
