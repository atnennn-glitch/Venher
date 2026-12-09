import { aiDirectReport } from './ai-direct-report.js';
import crmWorker from '../server/worker.mjs';
import { getDatabase } from './database.js';
import { syncGoogleSheet } from './google-sheet-sync.js';
import { syncStudentSheets } from './student-sheet-sync.js';
import { smartSenderSnapshot } from './smart-sender.js';
import { inspectSmartSenderContact } from './smart-sender-api.js';
import { reconcileBookingContacts } from './booking-enrichment.js';

async function refreshBookingProfiles(database, id, snapshot) {
  try {
    await reconcileBookingContacts(database,id,snapshot);
  } catch (error) {
    console.error('Smart Sender booking sync failed',error.message);
  }
}

const encoder = new TextEncoder();

async function secureEqual(actual, expected) {
  const [leftHash, rightHash] = await Promise.all([actual, expected].map(value =>
    crypto.subtle.digest('SHA-256', encoder.encode(value)),
  ));
  const left = new Uint8Array(leftHash);
  const right = new Uint8Array(rightHash);
  let difference = 0;
  for (let index = 0; index < left.length; index++) difference |= left[index] ^ right[index];
  return difference === 0;
}

function errorResponse(message, status) {
  return Response.json({ error: message }, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const webhook = url.pathname === '/api/webhooks/apix';
    const expectedToken = process.env.CRM_ACCESS_TOKEN || '';

    if (!webhook) {
      const suppliedToken = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
      if (!expectedToken || !(await secureEqual(suppliedToken, expectedToken))) {
        return errorResponse('Введіть ключ доступу до CRM.', 401);
      }
    }

    try {
      if (url.pathname === '/api/ai-direct' && request.method==='GET') {
        try {
          return Response.json({rows:await aiDirectReport()},{headers:{'Cache-Control':'no-store'}});
        } catch {
          return errorResponse('Не вдалося прочитати звіт AI Direct Manager. Перевірте доступ до таблиці.',502);
        }
      }
      if (url.pathname === '/api/smart-sender' && request.method==='GET') {
        if (url.searchParams.has('inspectContact')) {
          const id = url.searchParams.get('inspectContact');
          if (!/^\d{1,20}$/.test(id)) return errorResponse('Вкажіть числовий User ID.',400);
          const token = process.env.SMART_SENDER_API_TOKEN?.trim();
          if (!token) return errorResponse('SMART_SENDER_API_TOKEN недоступний у цьому деплої.',503);
          const result = await inspectSmartSenderContact(id,token);
          return Response.json(result,{headers:{'Cache-Control':'no-store'}});
        }
        try {
          const snapshot = await smartSenderSnapshot();
          if (!snapshot.configured) return Response.json(snapshot,{headers:{'Cache-Control':'no-store'}});
          const database = await getDatabase();
          await refreshBookingProfiles(database,undefined,snapshot);
          return Response.json(snapshot,{headers:{'Cache-Control':'no-store'}});
        }
        catch { return errorResponse('Перевірте назву аркуша New, колонку user_id та доступ сервісного акаунта Google.',502); }
      }
      const headers = new Headers(request.headers);
      if (!webhook) headers.set('oai-authenticated-user-id', 'vercel-owner');
      const authorizedRequest = new Request(request, { headers });
      const database = await getDatabase();
      if (url.pathname === '/api/workspace') {
        try {
          await Promise.all([
            syncGoogleSheet(database).catch(error=>console.error('Booking sheet sync failed',error.message))
              .then(()=>refreshBookingProfiles(database)),
            syncStudentSheets(database),
          ]);
        } catch (error) {
          console.error('Google Sheets sync failed', error);
        }
      }
      return crmWorker.fetch(authorizedRequest, {
        DB: database,
        reconcileBooking: id=>refreshBookingProfiles(database,id),
        CRM_WEBHOOK_SECRET: process.env.CRM_WEBHOOK_SECRET || '',
        CRM_ADS_CURRENCY: (process.env.CRM_ADS_CURRENCY || 'USD').toUpperCase(),
      });
    } catch (error) {
      console.error(error);
      const configurationError = /DATABASE_URL|password authentication|connect/i.test(error.message);
      return errorResponse(configurationError
        ? 'Базу даних ще не підключено. Перевірте DATABASE_URL у Vercel.'
        : 'Операція тимчасово недоступна. Спробуйте ще раз.', 503);
    }
  },
};
