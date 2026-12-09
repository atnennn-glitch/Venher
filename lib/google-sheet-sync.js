import { parse } from 'csv-parse/sync';
import { importBookings } from '../server/worker.mjs';

const DEFAULT_SHEET_ID = '1i6GjBQnhOPX8j71W3I-_5X3mqLxkODYAgmOAzqMfbxs';
const SYNC_INTERVAL_MS = 5 * 60 * 1000;
const encoder = new TextEncoder();

function isoDate(value) {
  const match = String(value || '').trim().match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
  if (!match) throw new Error(`Невідома дата в Google Sheets: ${value}`);
  return `${match[3]}-${match[2]}-${match[1]}`;
}

function cleanName(value) {
  const name = String(value || '').trim();
  return !name || name.toLowerCase().replace(/[^a-z]/g, '') === 'noclientname'
    ? 'Без імені'
    : name;
}

async function externalId(row) {
  const identity = [row.created, row.booking_time, row.contact.replace(/\D/g, '') || row.email.toLowerCase(), row.package];
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(JSON.stringify(identity)));
  return 'sheet-booking:' + [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

async function sheetRows(csv) {
  const records = parse(csv, { columns: true, skip_empty_lines: true, bom: true, trim: true });
  const expected = ['Дата', 'Час', "Ім'я", 'Номер телефону', 'Почта', 'Курс'];
  if (!expected.every(column => records.length && Object.hasOwn(records[0], column))) {
    throw new Error('У Google Sheets змінилися назви колонок.');
  }
  return Promise.all(records.map(async record => {
    const columns = Object.fromEntries(Object.entries(record).map(([header,value])=>[header.trim().toLowerCase().replace(/[\s-]+/g,'_'),value]));
    const row = {
      created: isoDate(record['Дата']),
      booking_time: record['Час'],
      name: cleanName(record["Ім'я"]),
      contact: record['Номер телефону'],
      email: record['Почта'],
      package: record['Курс'],
      smart_sender_user_id: columns.smart_sender_user_id||columns.user_id||columns.smart_sender_id||columns['id_користувача'],
      telegram_username: columns.telegram_username||columns.system_telegram_username||columns.tg_username||columns.username,
      instagram_username: columns.instagram_username||columns.system_instagram_username||columns.ig_username,
      ...Object.fromEntries(['utm_source','utm_medium','utm_campaign','utm_content','utm_term','funnel_tags','smart_sender_tags','fbclid']
        .map(key=>[key,columns[key]])),
    };
    return { ...row, external_id: await externalId(row) };
  }));
}

export async function syncGoogleSheet(database, { force = false } = {}) {
  const sheetId = process.env.GOOGLE_SHEET_ID || DEFAULT_SHEET_ID;
  if (!sheetId) return { disabled: true };

  const state = await database.prepare('SELECT value FROM crm_meta WHERE key=?').bind('google_sheet_synced_at').first();
  const lastSync = Number(state?.value || 0);
  if (!force && Date.now() - lastSync < SYNC_INTERVAL_MS) return { skipped: true };

  const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/export?format=csv&gid=0`;
  const response = await fetch(url, { headers: { 'User-Agent': 'OliaCRM/1.0' } });
  if (!response.ok) throw new Error(`Google Sheets повернув ${response.status}`);
  const rows = await sheetRows(await response.text());
  if (rows.length > 100) throw new Error('У таблиці більше 100 рядків. Розділіть перший імпорт.');

  const result = await importBookings(database, { rows });
  await database.prepare(`
    INSERT INTO crm_meta (key,value) VALUES (?,?)
    ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value
  `).bind('google_sheet_synced_at', String(Date.now())).first();
  return { ...result, total: rows.length };
}
