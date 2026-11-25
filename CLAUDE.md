# CLAUDE.md — Event Scorecard

Proyecto **independiente** (no usa la Bitácora ni los tests de SHAAH). Historial en `CHANGELOG.md`.

- Una sola página: `index.html` (HTML, CSS y script). `vendor/supabase-2.118.0.js` para el login.
- Datos: `localStorage` (`music-scorecard-events`) + sincronización con la tabla `scorecard_events` del proyecto Supabase `llpyxktcfubhmthqujpa` (el de SHAAH). Si algún día se separa también la base de datos, hay que migrar esa tabla.
- Login: Google vía Supabase, `redirectTo` = la propia página (`/scorecard/**` está permitido en Supabase).
- Publicar: GitHub Pages sirve `main`. El propietario revisa antes: no hagas merge de un cambio visible sin su "publica".
