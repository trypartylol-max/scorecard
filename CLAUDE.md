# CLAUDE.md — Event Scorecard

Proyecto **independiente** (no usa la Bitácora ni los tests de SHAAH). Historial en `CHANGELOG.md`.

- Una sola página: `index.html` (HTML, CSS y script). `vendor/supabase-2.118.0.js` para el login.
- Datos: `localStorage` (`music-scorecard-events`) + sincronización con la hoja de Google **"Event Scorecard · Datos"** (id `1facnImuAx-3u5HPOMAUugvzQ5Eg1wuQ8z59UMhvC0g0`; columnas id, data JSON, updated_at, deleted_at) a través del Apps Script **"Event Scorecard API"** (id `1fm1GA_8CZHDyrSDr2hAGpYsUD-YNfeNN4OxzWw07lcPsv3lPT9ZBGiVV`; copia en `backend/`). URL /exec en `SC_API` de `index.html`.
- La API valida el JWT de la sesión de Supabase contra `/auth/v1/user` y exige el usuario dueño (`OWNER`). Funciones: `list`, `upsertMany`. Para publicar cambios del backend: editar en Apps Script → Implementar → Gestionar implementaciones → editar → Nueva versión.
- Supabase solo se usa para el login (nada de tablas).
- Login: Google vía Supabase, `redirectTo` = la propia página (`/scorecard/**` está permitido en Supabase).
- Publicar: GitHub Pages sirve `main`. El propietario revisa antes: no hagas merge de un cambio visible sin su "publica".
