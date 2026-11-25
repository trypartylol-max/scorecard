// Event Scorecard — API sobre la hoja "Event Scorecard · Datos" (columnas: id, data, updated_at, deleted_at).
// El front-end (trypartylol-max.github.io/scorecard/) llama por POST con el JWT de la sesión de Google (Supabase).
const SHEET_ID = '1facnImuAx-3u5HPOMAUugvzQ5Eg1wuQ8z59UMhvC0g0';
const APP_URL = 'https://trypartylol-max.github.io/scorecard/';
const SB_URL = 'https://llpyxktcfubhmthqujpa.supabase.co';
const SB_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxscHl4a3RjZnViaG10aHF1anBhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk4MTQyMzEsImV4cCI6MjA5NTM5MDIzMX0.4dutcaJzjhuR9IQRlpBetGgLalaSZCiEDdl3oSI_f2A';
const OWNER = '40ad6da8-c25d-4e28-8667-08e7c96ce555';

function doGet() {
  return HtmlService.createHtmlOutput('<base target="_top"><p style="font:16px system-ui;padding:24px">API de Event Scorecard. <a href="' + APP_URL + '">Abrir Event Scorecard</a></p>').setTitle('Event Scorecard');
}

function doPost(e) {
  let out;
  try {
    const b = JSON.parse(e.postData.contents);
    const API = { list, upsertMany };
    if (!authOk_(b.jwt)) out = { ok: false, error: 'auth' };
    else if (!Object.prototype.hasOwnProperty.call(API, b.fn)) out = { ok: false, error: 'función no permitida' };
    else out = { ok: true, data: API[b.fn].apply(null, b.args || []) };
  } catch (err) { out = { ok: false, error: String(err && err.message || err) }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function authOk_(jwt) {
  if (!jwt) return false;
  const cache = CacheService.getScriptCache();
  const k = 'jwt_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, jwt));
  if (cache.get(k)) return true;
  const r = UrlFetchApp.fetch(SB_URL + '/auth/v1/user', { headers: { apikey: SB_ANON, Authorization: 'Bearer ' + jwt }, muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) return false;
  if (JSON.parse(r.getContentText()).id !== OWNER) return false;
  cache.put(k, '1', 300);
  return true;
}

function sh_() {
  const sh = SpreadsheetApp.openById(SHEET_ID).getSheets()[0];
  if (sh.getLastRow() === 0) sh.appendRow(['id', 'data', 'updated_at', 'deleted_at']);
  // Todo como texto: si no, Sheets convierte las fechas ISO en fechas y cambia su forma.
  if (sh.getRange('C1').getNumberFormat() !== '@') sh.getRange('A:D').setNumberFormat('@');
  return sh;
}

// Todas las filas: [{id, data, updated_at, deleted_at}] ordenadas por updated_at.
function list() {
  const v = sh_().getDataRange().getValues(); v.shift();
  return v.filter(r => r[0] !== '').map(r => ({ id: String(r[0]), data: r[1] ? JSON.parse(r[1]) : {}, updated_at: String(r[2] || ''), deleted_at: r[3] ? String(r[3]) : null }))
    .sort((a, b) => a.updated_at < b.updated_at ? -1 : 1);
}

// Guarda varias filas [{id, data, deleted}] y devuelve {id: updated_at}.
function upsertMany(rows) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const sh = sh_(), ids = sh.getRange(1, 1, Math.max(1, sh.getLastRow()), 1).getValues().map(r => String(r[0])), out = {};
    (rows || []).forEach((o, k) => {
      const ts = new Date(Date.now() + k).toISOString(), vals = [String(o.id), JSON.stringify(o.data || {}), ts, o.deleted ? ts : ''];
      const i = ids.indexOf(String(o.id));
      if (i > 0) sh.getRange(i + 1, 1, 1, 4).setValues([vals]);
      else { sh.appendRow(vals); ids.push(String(o.id)); }
      out[o.id] = ts;
    });
    return out;
  } finally { lock.releaseLock(); }
}

// Ejecuta esta una vez desde el editor para dar los permisos (hoja + conexión a Supabase).
function autorizar() { sh_(); UrlFetchApp.fetch(SB_URL + '/auth/v1/health', { headers: { apikey: SB_ANON }, muteHttpExceptions: true }); }
