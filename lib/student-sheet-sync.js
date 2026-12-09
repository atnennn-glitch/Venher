import { parse } from 'csv-parse/sync';
import { importStudents } from '../server/worker.mjs';

const SYNC_INTERVAL_MS = 5 * 60 * 1000;
const encoder = new TextEncoder();

function isoDate(value) {
  const match = String(value || '').trim().match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
  if (!match) throw new Error(`Невідома дата учня: ${value}`);
  return `${match[3]}-${match[2]}-${match[1]}`;
}

function pipelineFor(role) {
  const value = String(role || '').toLocaleLowerCase('uk');
  if (value.includes('власник')) return 'owners';
  if (value.includes('менеджер')) return 'managers';
  return 'solo';
}

async function rowId(row) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(JSON.stringify([
    row.email.toLowerCase(), row.start, row.pipeline,
  ])));
  return 'student-sheet:' + [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

async function parseStudents(csv) {
  const records = parse(csv, { columns: true, skip_empty_lines: true, bom: true, trim: true });
  const expected = ['Контакт', "Ім'я та роль", 'Email для доступу', 'Роль доступу', 'Дата відкриття (Антон)', 'Діє до'];
  if (!expected.every(column => records.length && Object.hasOwn(records[0], column))) {
    throw new Error('У таблиці учнів змінилися назви колонок.');
  }
  return Promise.all(records.filter(record => record['Контакт'] && record['Email для доступу']).map(async record => {
    const start = isoDate(record['Дата відкриття (Антон)']);
    const end = isoDate(record['Діє до']);
    const pipeline = pipelineFor(record['Роль доступу']);
    const row = {
      name:record['Контакт'], email:record['Email для доступу'], contact:'',
      package:record["Ім'я та роль"], pipeline, start, end,
      training:end < new Date().toISOString().slice(0,10) ? 'completed' : 'active',
      note:`Роль доступу: ${record['Роль доступу']}. Термін: ${record['Термін доступу'] || 'не вказано'}`,
    };
    return {...row,external_id:await rowId(row)};
  }));
}

export async function syncStudentSheets(database, { force = false } = {}) {
  const sheetId = process.env.GOOGLE_STUDENTS_SHEET_ID || '';
  const gids = [process.env.GOOGLE_STUDENTS_SOLO_GID,process.env.GOOGLE_STUDENTS_MANAGERS_GID].filter(Boolean);
  if (!sheetId || !gids.length) return {disabled:true};

  const key='student_sheets_synced_at';
  const state=await database.prepare('SELECT value FROM crm_meta WHERE key=?').bind(key).first();
  if (!force && Date.now()-Number(state?.value||0)<SYNC_INTERVAL_MS)return {skipped:true};

  const batches=[];
  for(const gid of gids){
    const url=`https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/export?format=csv&gid=${encodeURIComponent(gid)}`;
    const response=await fetch(url,{headers:{'User-Agent':'OliaCRM/1.0'}});
    if(!response.ok)throw new Error(`Google Sheets учнів повернув ${response.status}`);
    batches.push(...await parseStudents(await response.text()));
  }
  if(!batches.length)return {total:0};
  const result=await importStudents(database,{rows:batches});
  await database.prepare(`INSERT INTO crm_meta (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value`).bind(key,String(Date.now())).first();
  return {...result,total:batches.length};
}
