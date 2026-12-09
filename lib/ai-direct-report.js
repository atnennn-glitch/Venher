import { parse } from 'csv-parse/sync';
import { googleSheetsAccessToken } from './smart-sender.js';

const sheetId = '1nCKY8aBQ0B-AfoZjWD5-nqeB6PWKo8JfVAs7GxH4lA8';
const headers = [
  'Тиждень','Написали в Direct, людей','Агент написав, людей','Отримали відео від SendPulse, людей',
  'Кодові слова, людей','Кваліфіковано, людей','Власники','Керівники ВП','Менеджери','Соло','Інше',
  'Записано на розбір чи дзвінок','Покупці з питанням доступу','Передано тобі, сповіщень'
];

const headerKey = text=>String(text??'').trim().toLocaleLowerCase('uk').replace(/\s+/g,' ');

export function parseAiDirectReport(values) {
  const [header=[],...rows] = values;
  const indexes = headers.map(name=>header.findIndex(value=>headerKey(value)===headerKey(name)));
  if (indexes[0]<0) throw new Error('Missing week column');
  return rows.flatMap(row=>{
    const week=String(row[indexes[0]]??'').trim();
    if (!week) return [];
    const counts = indexes.slice(1).map(index=>{
      const value=String(row[index]??'').trim().replace(/\s/g,'');
      const count=Number(value);
      return /^\d+$/.test(value)&&Number.isSafeInteger(count)?count:null;
    });
    return [{week,counts}];
  });
}

export async function aiDirectReport() {
  if (process.env.SMART_SENDER_GOOGLE_CREDENTIALS) {
    try {
      const range=encodeURIComponent("'Звіт по тижнях'!A:N");
      const response=await fetch('https://sheets.googleapis.com/v4/spreadsheets/'+sheetId+'/values/'+range,{
        headers:{Authorization:'Bearer '+await googleSheetsAccessToken()},
        signal:AbortSignal.timeout(5000)
      });
      if (response.ok) return parseAiDirectReport((await response.json()).values||[]);
    } catch {}
  }
  const response=await fetch('https://docs.google.com/spreadsheets/d/'+sheetId+'/export?format=csv&gid=0',{
    signal:AbortSignal.timeout(7000)
  });
  if (!response.ok || response.headers.get('content-type')?.includes('text/html')) throw new Error('Sheet unavailable');
  return parseAiDirectReport(parse(await response.text(),{bom:true,relax_column_count:true,skip_empty_lines:true}));
}
