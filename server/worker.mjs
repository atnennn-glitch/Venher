import { matchPaymentDeal, paymentDealCandidates } from '../public/contact-matching.js';

const utmFields = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'];
const tagFields = ['funnel_tags','smart_sender_tags'];
const contactFields = ['smart_sender_user_id','telegram_username','instagram_username'];
const optionalFields = [...utmFields,...tagFields,...contactFields,'fbclid','payment_method','confirmed_full_payment','booking_plan_explicit'];
const fields = ['kind','name','contact','pipeline','source','stage','package','manager','price','plan','created','closed','start','end','training','due','note','parent','email','booking_time','sale_source','keyword','lead_origin','review_host','audience_type','request_text',...optionalFields];
const readUtm = input => Object.fromEntries(utmFields.map(key=>[key,str(input[key],500)]));
const readTags = input => Object.fromEntries(tagFields.map(key=>[key,str(input[key],1500)]));
const readContactFields = input => ({
  smart_sender_user_id:str(String(input.smart_sender_user_id||input.user_id||input.smart_sender_id||''),64),
  telegram_username:str(input.telegram_username||input.system_telegram_username),
  instagram_username:str(input.instagram_username||input.system_instagram_username),
});
const pipelines = ['managers','owners','solo'];
const sources = ['telegram','instagram','booking','base','upsell','topup','other'];
const stages = ['new','contact','meeting','decision','won','lost'];
const kinds = ['lead','booking','student','upsell'];
const methods = ['manual','wayforpay','fop','crypto','bank','cash'];
const saleSources = ['','vsl_1','autoweb','minicourse_autoweb','telegram_review','direct','base','upsell','topup'];
const miniCourses = ['Міні-курс з заперечень','Міні-курс B2B','Міні-курс 3v1','Міні-курс продажі через переписку'];
const vslFunnel = 'VSL 1';
const soloWebFunnel = 'Соло / автовеб';
const analyticsInputs = ['budget','clicks','soloSignups','managerSignups','soloAttendees','managerAttendees'];
const analyticsTargets = [...analyticsInputs,'purchases','leads','miniRevenue','bookings','payments','mainRevenue'];

async function funnelInputs(db, url) {
  const month = url.searchParams.get('month') || '';
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new RequestError('Виберіть місяць.');
  const rows = await db.prepare('SELECT course, period, metrics FROM funnel_analytics WHERE month=?').bind(month).all();
  const days = rows.results.map(row=>({...row,metrics:JSON.parse(row.metrics)}));
  if (month==='2026-12') {
    // Counts checked against Smart Sender or confirmed by the workspace owner.
    const verifiedDays = [
      {course:soloWebFunnel,period:'2026-12-05',reference:{botEntries:51}},
      {course:soloWebFunnel,period:'2026-12-06',reference:{botEntries:53,soloAttendees:18}},
      {course:soloWebFunnel,period:'2026-12-07',reference:{botEntries:57}},
      {course:miniCourses[0],period:'2026-12-07',reference:{botEntries:16}},
    ];
    for (const {course,period,reference} of verifiedDays) {
      const existing = days.find(row=>row.course===course&&row.period===period);
      if (existing) existing.reference=reference;
      else days.push({course,period,metrics:{},reference});
    }
  }
  return days;
}

async function saveFunnelInputs(db, input) {
  const course = choice(input.course,[...miniCourses,soloWebFunnel,vslFunnel],'');
  const period = str(input.period);
  const plan = /^\d{4}-(0[1-9]|1[0-2])$/.test(period);
  if (!course || (!plan && !date(period))) throw new RequestError('Виберіть воронку і дату.');
  const fields = [...analyticsTargets,'budgetUsd','botEntries','soloJoinClicks','managerJoinClicks'];
  const metrics = {};
  for (const key of fields) {
    const value = input.metrics?.[key];
    if (value == null || value === '') continue;
    if (!Number.isSafeInteger(value) || value < 0 || value > 100000000000)
      throw new RequestError('Перевірте значення показників.');
    metrics[key] = value;
  }
  const time = input.metrics?.adTime;
  if(time){
    if(typeof time!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw new RequestError('Перевірте час звіту.');
    metrics.adTime=time;
  }
  for(const index of [2,3,6,7,8,12,13,14,17,21,23,25,26,27]){
    const key='override_'+index;
    const value=input.metrics?.[key];
    if(value==null||value==='')continue;
    if(typeof value!=='number'||!Number.isFinite(value)||Math.abs(value)>100000000000||([7,27].includes(index)?false:value<0))
      throw new RequestError('Перевірте значення показників.');
    metrics[key]=value;
  }
  await db.prepare('INSERT INTO funnel_analytics (course, period, month, metrics) VALUES (?, ?, ?, ?) ON CONFLICT(course, period) DO UPDATE SET metrics=excluded.metrics')
    .bind(course,period,period.slice(0,7),JSON.stringify(metrics)).run();
  return {course,period,metrics};
}

function csvRows(csv) {
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < csv.length; i++) {
    const ch = csv[i];
    if (ch === '"' && quoted && csv[i+1] === '"') { field += '"'; i++; }
    else if (ch === '"') quoted = !quoted;
    else if (!quoted && ch === ',') { row.push(field); field = ''; }
    else if (!quoted && ch === '\n') { rows.push([...row,field]); row = []; field = ''; }
    else if (ch !== '\r') field += ch;
  }
  if (field || row.length) rows.push([...row,field]);
  return rows;
}

function sheetDay(value) {
  const raw = str(value);
  const parts = /^(\d{1,2})\.(\d{1,2})\.(\d{2}|\d{4})$/.exec(raw);
  const day = parts ? (parts[3].length===2?'20':'')+parts[3]+'-'+parts[2].padStart(2,'0')+'-'+parts[1].padStart(2,'0') : raw;
  try { return date(day); } catch { return ''; }
}

function miniDirection(label) {
  const normalized=label.toLowerCase().normalize('NFKC').replace(/\p{Dash_Punctuation}/gu,' ');
  return miniCourses[[/запереч/,/b\s*2\s*b|в\s*2\s*в/,/3\s*(?:v|в|у|in)\s*1/,/перепис|листуван/].findIndex(pattern=>pattern.test(normalized))];
}

async function adReport(month, currency) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new RequestError('Виберіть місяць.');
  const base='https://docs.google.com/spreadsheets/d/1heNem66BvYZe0SnjQqWZzMi0AMXZeIlNs6FFYV23d2g';
  async function read(path) {
    const response=await fetch(base+path,{signal:AbortSignal.timeout(8000),cache:'no-store'});
    if(!response.ok) throw new Error('Sheet unavailable');
    return response.text();
  }
  let rows;
  try {
    rows=csvRows(await read('/export?format=csv&gid=0'));
  } catch {
    throw new RequestError('Не вдалося прочитати аркуш реклами «Загальна».',502);
  }
  const latest = new Map();
  const unmatched = new Set();
  let skipped=0;
  const header = rows[0]||[];
  const leadIndex = header.findIndex(value=>/лід|лид|заяв|\bleads?\b/i.test(value));
  for (const row of rows) {
    const [rawDate,rawTime,rawClicks,rawSpend,rawDirection] = row;
    const leadText = str(row[leadIndex]).replace(/\s/g,'');
    const leads = /^\d+$/.test(leadText)&&Number.isSafeInteger(Number(leadText))?Number(leadText):null;
    const receivedDay=sheetDay(rawDate);
    if (!receivedDay) continue;
    const reportDate=new Date(receivedDay+'T00:00:00Z');
    reportDate.setUTCDate(reportDate.getUTCDate()-1);
    const day=reportDate.toISOString().slice(0,10);
    if (!day.startsWith(month)) continue;
    const direction=str(rawDirection,500);
    const course=(/\bvsl[\s_-]*1\b/i.test(direction)?vslFunnel:undefined)||miniDirection(direction)||(/соло|автовеб|\bsolo\b|\bavto5\b/i.test(direction)?soloWebFunnel:undefined)||
      (/^(telegram|телеграм|tg)$/i.test(direction)?'Telegram':
        /^(instagram|інстаграм|insta|ig)$/i.test(direction)?'Instagram':
        /^(?:upsale|upsell)$/i.test(direction)?'UpSale':
        /^доплат[аи]$/i.test(direction)?'Доплата':
        /^база$/i.test(direction)?'База':
        /^база\s*\/\s*upsale\s*\/\s*доплата$/i.test(direction)?'База / UpSale / Доплата':undefined);
    if (!course) { unmatched.add(direction||'Без напрямку'); continue; }
    const time=/^([01]?\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/.exec(str(rawTime));
    const clicksText=str(rawClicks).replace(/[\s\u00a0]/g,'');
    const spendText=str(rawSpend).replace(/[\s\u00a0₴$€]/g,'').replace(',','.');
    const clicks=Number(clicksText), budget=Math.round(Number(spendText)*100);
    if(!time||!/^\d+$/.test(clicksText)||!/^\d+(?:\.\d{1,2})?$/.test(spendText)||
      !Number.isSafeInteger(clicks)||!Number.isSafeInteger(budget)) { skipped++;continue; }
    const stamp=time[1].padStart(2,'0')+':'+time[2]+':'+(time[3]||'00');
    const key=day+'\0'+direction.toLowerCase().replace(/\s+/g,' ');
    if (!latest.has(key)||latest.get(key).time<=stamp) latest.set(key,{day,time:stamp,course,clicks,budget,leads});
  }
  const grouped=new Map();
  for (const row of latest.values()) {
    const key=row.day+'\0'+row.course;
    const day=grouped.get(key)||{...row,clicks:0,budget:0,leads:0};
    day.clicks+=row.clicks;
    day.budget+=row.budget;
    day.leads=day.leads==null||row.leads==null?null:day.leads+row.leads;
    if(row.time>day.time)day.time=row.time;
    grouped.set(key,day);
  }
  return {currency:['UAH','USD','EUR'].includes(currency)?currency:'USD',rows:[...grouped.values()],unmatched:[...unmatched],skipped};
}

async function miniPurchases() {
  const base = 'https://docs.google.com/spreadsheets/d/1jq59NraIa8HdB1e0RpE02VN4otvUbUIXI6YoKkos2eg';
  const read = async path => {
    const response = await fetch(base+path,{signal:AbortSignal.timeout(8000),cache:'no-store'});
    if (!response.ok) throw new Error('Sheet unavailable');
    return response.text();
  };
  let sheets;
  try {
    const html = await read('/htmlview');
    sheets = new Map([...html.matchAll(/items\.push\(\{name: ("(?:\\.|[^"\\])*"), pageUrl: .*?, gid: "(\d+)"/g)]
      .map(match=>[JSON.parse(match[1]),match[2]]));
    if (!sheets.size) throw new Error('Missing sheet list');
  } catch {
    throw new RequestError('Не вдалося прочитати список аркушів Google Таблиці.',502);
  }
  const parsePurchases = csv => {
    if (/^\s*</.test(csv)) throw new Error('Expected Google Sheets CSV');
    const lines = csvRows(csv.replace(/^\uFEFF/,''));
    const headerAt = lines.findIndex(row=>row.some(cell=>cell.trim()));
    if (headerAt<0) return [];
    const [headers,...rows] = lines.slice(headerAt);
    const index = (...alternatives) => headers.findIndex(header=>alternatives.includes(header.normalize('NFKC').trim().toLowerCase()));
    const dateIndex=index('дата'), amountIndex=index('сума'), courseIndex=index('курс');
    const emailIndex=index('почта','пошта','email'), phoneIndex=index('телефон','номер телефону');
    const paymentTypeIndex=index('тип оплати','payment_type');
    const externalIdIndex=index('external_id','orderreference','order_reference','номер замовлення');
    const timeIndex=index('час'), nameIndex=index('ім’я','ім\'я','клієнт','піб');
    const contactColumns = {
      smart_sender_user_id:index('smart_sender_user_id','user_id','user id','smart_sender_id','id користувача'),
      telegram_username:index('telegram_username','system_telegram_username'),
      instagram_username:index('instagram_username','system_instagram_username'),
    };
    const metadataIndexes=[...utmFields,...tagFields].map(key=>[key,index(key)]).concat(Object.entries(contactColumns));
    if (dateIndex<0 || amountIndex<0 || (emailIndex<0&&phoneIndex<0&&contactColumns.smart_sender_user_id<0)) throw new Error('Missing sheet headers');
    return rows.flatMap(row=>{
      const email=str(row[emailIndex],254), contact=str(row[phoneIndex]);
      const amount=Math.round(Number((row[amountIndex]||'').replace(/\s/g,'').replace(',','.'))*100);
      const day=sheetDay(row[dateIndex]);
      if (!Number.isSafeInteger(amount)||amount<=0) return [];
      try { if (!date(day)) return []; } catch { return []; }
      const metadata=Object.fromEntries(metadataIndexes.map(([key,column])=>[key,row[column]]));
      return [{email,contact,amount,date:day,time:str(row[timeIndex]),name:str(row[nameIndex]),course:str(row[courseIndex]),payment_type:str(row[paymentTypeIndex]),external_id:str(row[externalIdIndex]),
        ...readUtm(metadata),...readTags(metadata),...readContactFields(metadata)}];
    });
  };
  const mainTitle = 'Оплата основного курсу';
  const readPurchases = async title => {
    const gid = sheets.get(title)||(title===mainTitle?'1237428873':'');
    if (!gid) return [];
    try {
      return parsePurchases(await read('/export?format=csv&gid='+gid));
    } catch {
      const parameters = new URLSearchParams({tqx:'out:csv',sheet:title,headers:'1'});
      return parsePurchases(await read('/gviz/tq?'+parameters));
    }
  };
  const legacy = miniCourses;
  const groups = legacy.map(title=>({title,purchases:[]}));
  const unified=sheets.has('Міні-курси');
  const reads=await Promise.allSettled((unified?['Міні-курси']:legacy).map(readPurchases));
  const combinedError=unified&&reads[0].status==='rejected';
  if (combinedError) throw new RequestError('Перевірте заголовки аркуша «Міні-курси».',502);
  reads.forEach((result,i)=>{
    if(result.status==='rejected'){groups[i].error=true;return;}
    for (const row of result.value) {
      const title=(unified?miniDirection(row.course):legacy[i])||row.course||'Курс не вказано';
      let group=groups.find(g=>g.title===title);
      if(!group){group={title,purchases:[]};groups.push(group);}
      group.purchases.push({...row,topic:title});
    }
  });
  let main=[], mainError=false;
  try { main=await readPurchases(mainTitle); }
  catch { mainError=true; }
  return {groups,main,mainError};
}
const types = {'/contact-matching.js':'text/javascript; charset=utf-8','/index.html':'text/html; charset=utf-8','/styles.css':'text/css; charset=utf-8','/app.js':'text/javascript; charset=utf-8'};

class RequestError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

const json = (payload, status = 200) => Response.json(payload, {
  status, headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
});
const today = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Kyiv'}).format(new Date());
const str = (value, max = 160) => typeof value === 'string' ? value.trim().slice(0,max) : '';
const choice = (value, options, fallback) => {
  if (value === undefined || value === '') return fallback;
  if (!options.includes(value)) throw new RequestError('Виберіть значення зі списку.');
  return value;
};
function date(value, fallback = '') {
  if (!value) return fallback;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new RequestError('Вкажіть дату у форматі РРРР-ММ-ДД.');
  const parsed = new Date(value + 'T00:00:00Z');
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0,10) !== value) throw new RequestError('Перевірте дату.');
  return value;
}
function bookingTime(value) {
  if (!value) return '';
  if (typeof value !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) throw new RequestError('Вкажіть час бронювання у форматі ГГ:ХХ.');
  return value;
}
function addMonths(value) {
  const [year,month,day] = value.split('-').map(Number);
  const first = new Date(Date.UTC(year,month+1,1));
  const last = new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();
  first.setUTCDate(Math.min(day,last));
  return first.toISOString().slice(0,10);
}
function cents(value, required = false) {
  const number = typeof value === 'string' ? Number(value.trim().replace(/[\s\u00a0]/g,'').replace(',','.')) : value;
  if (!Number.isSafeInteger(number) || number < (required ? 1 : 0) || number > 100000000000) throw new RequestError('Перевірте суму в гривнях.');
  return number;
}
function normalizeDeal(input) {
  const name = str(input.name);
  if (!name) throw new RequestError('Вкажіть ім’я.');
  const kind = choice(input.kind,kinds,'lead');
  const pipeline = choice(input.pipeline,kind === 'booking' ? ['managers','solo'] : pipelines,'managers');
  const allowedStages = pipeline==='solo' ? [...stages,'refunded',...(kind==='booking'?['paid']:[])] : stages;
  const stage = choice(input.stage,allowedStages,'new');
  const start = date(input.start);
  if (kind === 'student' && !start) throw new RequestError('Вкажіть дату початку навчання.');
  const end = start ? date(input.end,addMonths(start)) : '';
  if (end && end < start) throw new RequestError('Дата завершення має бути після початку навчання.');
  const created = date(input.created,today());
  const closed = stage === 'won' ? date(input.closed,today()) : '';
  if (closed && closed < created) throw new RequestError('Дата угоди має бути після дати заявки.');
  return {
    kind,name,contact:str(input.contact),pipeline,
    source: kind === 'booking' ? 'booking' : choice(input.source,sources,'other'),
    stage, package:str(input.package), manager:str(input.manager), price:cents(input.price ?? 0),
    plan:choice(input.plan,['','full','split'],''),created,closed,start,end,
    training:choice(input.training,['active','paused','completed'],'active'),
    due:date(input.due),note:str(input.note,3000),parent:str(input.parent),
    email:str(input.email,254),booking_time:kind === 'booking' ? bookingTime(input.booking_time) : '',
    sale_source:choice(input.sale_source,saleSources,''),keyword:str(input.keyword),lead_origin:str(input.lead_origin),
    review_host:str(input.review_host),audience_type:str(input.audience_type),request_text:str(input.request_text,3000),
    ...readUtm(input),...readTags(input),
    ...readContactFields(input),fbclid:str(input.fbclid,500),
    payment_method:choice(input.payment_method,methods,''),confirmed_full_payment:choice(input.confirmed_full_payment,['','0','1'],''),
    booking_plan_explicit:choice(input.booking_plan_explicit,['','1'],''),
  };
}
const dealInsert = 'INSERT INTO deals (id,' + fields.join(',') + ',external_id) VALUES (' + Array(fields.length+2).fill('?').join(',') + ')';
const values = deal => fields.map(field => deal[field]);

async function readBody(request) {
  const length = Number(request.headers.get('content-length') || 0);
  if (length > 160000) throw new RequestError('Запит завеликий.',413);
  const raw = await request.text();
  if (raw.length > 160000) throw new RequestError('Запит завеликий.',413);
  try {
    const data = JSON.parse(raw);
    if (data && typeof data === 'object' && !Array.isArray(data)) return data;
  } catch {}
  throw new RequestError('Очікується об’єкт JSON.');
}

async function putDeal(db, input) {
  const deal = normalizeDeal(input);
  const id = str(input.id);
  if (deal.parent && (deal.kind !== 'upsell' || deal.parent === id || !(await db.prepare('SELECT id FROM deals WHERE id=?').bind(deal.parent).first()))) {
    throw new RequestError('Виберіть дійсного клієнта для допродажу.');
  }
  if (!id) {
    return db.prepare(dealInsert + ' RETURNING *').bind(crypto.randomUUID(),...values(deal),null).first();
  }
  const assignments = fields.map(field=>optionalFields.includes(field)?field+'=COALESCE(?, '+field+')':field+'=?');
  const changes = fields.map(field=>optionalFields.includes(field)&&!Object.hasOwn(input,field)?null:deal[field]);
  const saved = await db.prepare('UPDATE deals SET ' + assignments.join(',') +
    ', revision=revision+1 WHERE id=? AND revision=? RETURNING *').bind(...changes,id,input.revision ?? 0).first();
  if (!saved) throw new RequestError('Запис змінився. Оновіть сторінку та повторіть дію.',409);
  return saved;
}

async function putPayment(db, input) {
  const id = str(input.id);
  const prior = id ? await db.prepare(paymentRead + ' WHERE p.id=?').bind(id).first() : null;
  const deal = str(input.deal_id) || null;
  const bookingRef = prior && prior.deal_id === deal ? prior.booking_ref : null;
  if (deal && !(await db.prepare('SELECT id FROM deals WHERE id=?').bind(deal).first())) throw new RequestError('Клієнта не знайдено.');
  const description = str(input.description) || (deal || bookingRef ? 'Оплата за угодою' : '');
  if (!description) throw new RequestError('Додайте призначення надходження.');
  const values = [deal,bookingRef,description,cents(input.amount,true),date(input.date,today()),choice(input.method,methods,'manual')];
  if (!id) {
    return db.prepare('INSERT INTO payments (id,deal_id,booking_ref,description,amount,date,method) VALUES (?,?,?,?,?,?,?) RETURNING *')
      .bind(crypto.randomUUID(),...values).first();
  }
  const saved = await db.prepare('UPDATE payments SET deal_id=?,booking_ref=?,description=?,amount=?,date=?,method=?,revision=revision+1 WHERE id=? AND revision=? RETURNING *')
    .bind(...values,id,input.revision ?? 0).first();
  if (!saved) throw new RequestError('Запис змінився. Оновіть сторінку та повторіть дію.',409);
  return saved;
}

const paymentRead = 'SELECT p.id, COALESCE(p.deal_id,d.id) AS deal_id, p.booking_ref, p.description, p.amount, p.date, p.method, p.external_id, p.revision FROM payments p LEFT JOIN deals d ON d.external_id=p.booking_ref';

async function createSale(db, input) {
  const previous = input.id ? await db.prepare('SELECT * FROM deals WHERE id=?').bind(str(input.id)).first() : null;
  if (input.id && !previous) throw new RequestError('Картку клієнта не знайдено.',404);
  const paidOn = date(input.date,today());
  const deal = normalizeDeal({...previous,...input,kind:previous?.kind||'lead',
    pipeline:previous?.pipeline||input.pipeline,source:previous?.source||'other',
    created:previous?.created||paidOn,stage:'won',closed:previous?.closed||paidOn});
  if (!deal.package) throw new RequestError('Вкажіть курс або пакет.');
  const id = previous?.id || crypto.randomUUID();
  const amount = cents(input.amount,true);
  const method = choice(input.method,methods,'manual');
  const paymentId = crypto.randomUUID();
  const description = 'Оплата за '+deal.package;
  if (!previous) {
    await db.batch([
      db.prepare(dealInsert).bind(id,...values(deal),null),
      db.prepare('INSERT INTO payments (id,deal_id,description,amount,date,method) VALUES (?,?,?,?,?,?)')
        .bind(paymentId,id,description,amount,paidOn,method)
    ]);
  } else {
    const [payment] = await db.batch([
      db.prepare('INSERT INTO payments (id,deal_id,description,amount,date,method) SELECT ?,id,?,?,?,? FROM deals WHERE id=? AND revision=?')
        .bind(paymentId,description,amount,paidOn,method,id,previous.revision),
      db.prepare('UPDATE deals SET '+fields.map(field=>field+'=?').join(',')+',revision=revision+1 WHERE id=? AND revision=?')
        .bind(...values(deal),id,previous.revision)
    ]);
    if (!payment.meta.changes) throw new RequestError('Картка змінилася. Оновіть дані й повторіть дію.',409);
  }
  return {id};
}

function bookingPipeline(input) {
  if (input.pipeline !== undefined && input.pipeline !== '') {
    return choice(input.pipeline,['managers','solo']);
  }
  const course = str(input.package).toLocaleLowerCase('uk');
  if (course.includes('соло-підприємц')) return 'solo';
  if (course.includes('для менеджерів')) return 'managers';
  throw new RequestError('Для автоброні вкажіть відомий курс або напрям managers чи solo.');
}

const uniqueDealInsert = dealInsert + ' ON CONFLICT(external_id) DO NOTHING RETURNING id';

// A repeated import can add identifiers or attribution from newly populated columns.
const bookingImportFields = ['name',...optionalFields];
const bookingBackfill = key => key==='name'
  ? "deals.name IN ('','Без імені') AND EXCLUDED.name NOT IN ('','Без імені')"
  : "deals."+key+"='' AND EXCLUDED."+key+"<>''";
const bookingImport = dealInsert + ' ON CONFLICT(external_id) DO UPDATE SET '+
  bookingImportFields.map(key=>key+'=CASE WHEN '+bookingBackfill(key)+' THEN EXCLUDED.'+key+' ELSE deals.'+key+' END').join(',')+
  ",revision=deals.revision+1 WHERE deals.kind='booking' AND ("+bookingImportFields.map(bookingBackfill).join(' OR ')+') RETURNING id';

async function importBookings(db, input) {
  if (!Array.isArray(input.rows) || !input.rows.length || input.rows.length > 100) throw new RequestError('Передайте від 1 до 100 броней.');
  const prepared = input.rows.map(row => {
    if (!row || typeof row !== 'object') throw new RequestError('Перевірте рядок бронювання.');
    const externalId = str(row.external_id);
    if (!externalId || !row.created) throw new RequestError('Для імпорту потрібні дата й зовнішній ідентифікатор.');
    const deal = normalizeDeal({
      kind:'booking',name:str(row.name)||'Без імені',contact:row.contact,email:row.email,package:row.package,
      pipeline:bookingPipeline({package:row.package}),created:row.created,booking_time:row.booking_time,
      ...Object.fromEntries(optionalFields.map(field=>[field,row[field]])),user_id:row.user_id,
    });
    const id = crypto.randomUUID();
    return {deal,id,statement:db.prepare(bookingImport).bind(id,...values(deal),externalId)};
  });
  const results = await db.batch(prepared.map(row=>row.statement));
  const added = {solo:0,managers:0};
  for (const [index, result] of results.entries()) {
    if (result.results[0]?.id===prepared[index].id) added[prepared[index].deal.pipeline]++;
  }
  return {added, skipped:prepared.length-added.solo-added.managers};
}

async function importStudents(db, input) {
  if (!Array.isArray(input.rows) || !input.rows.length || input.rows.length > 200) throw new RequestError('Передайте від 1 до 200 учнів.');
  const prepared = input.rows.map(row => {
    if (!row || typeof row !== 'object') throw new RequestError('Перевірте рядок учня.');
    const externalId = str(row.external_id);
    if (!externalId || !row.start) throw new RequestError('Для імпорту учня потрібні дата початку й зовнішній ідентифікатор.');
    const deal = normalizeDeal({
      kind:'student',name:row.name,contact:row.contact,email:row.email,package:row.package,
      pipeline:row.pipeline,source:'other',stage:'won',created:row.start,closed:row.start,
      start:row.start,end:row.end,training:row.training || 'active',note:row.note,
    });
    return {deal, statement:db.prepare(uniqueDealInsert).bind(crypto.randomUUID(),...values(deal),externalId)};
  });
  const results = await db.batch(prepared.map(row=>row.statement));
  const added = {solo:0,managers:0,owners:0};
  for (const [index, result] of results.entries()) {
    if (result.results.length) added[prepared[index].deal.pipeline]++;
  }
  return {added, skipped:prepared.length-added.solo-added.managers-added.owners};
}

async function receive(db, input, reconcileBooking) {
  const external = str(input.external_id);
  if (!external) throw new RequestError('Вкажіть унікальний зовнішній ідентифікатор external_id.');
  const type = choice(input.event,['booking','payment','lead'],'booking');
  if (type === 'payment') {
    if (String(input.currency || 'UAH').toUpperCase() !== 'UAH') throw new RequestError('Підтримується валюта UAH.');
    if (!['approved','paid'].includes(String(input.status || '').toLowerCase())) throw new RequestError('Передавайте тільки підтверджені оплати.');
    const bookingRef = str(input.booking_ref) || null;
    let deal = str(input.deal_id) || null;
    const paymentDate = date(input.date,today());
    if (!deal && bookingRef) deal = (await db.prepare('SELECT id FROM deals WHERE external_id=?').bind(bookingRef).first())?.id || null;
    if (!deal && !bookingRef) {
      const payer = {...readContactFields(input),email:str(input.email,254),contact:str(input.contact||input.phone),date:paymentDate};
      if (payer.email||payer.contact||payer.smart_sender_user_id) {
        const {results} = await db.prepare("SELECT * FROM deals WHERE created<=? AND kind IN ('booking','lead')").bind(paymentDate).all();
        deal = matchPaymentDeal(paymentDealCandidates(results,payer),str(input.course||input.package))?.id || null;
      }
    }
    if (deal && !(await db.prepare('SELECT id FROM deals WHERE id=?').bind(deal).first())) throw new RequestError('Клієнта не знайдено.');
    const amount = Math.round(Number(String(input.amount ?? '').replace(/[\s\u00a0]/g,'').replace(',','.')) * 100);
    const paymentId = crypto.randomUUID();
    const insert = db.prepare('INSERT INTO payments (id,deal_id,booking_ref,description,amount,date,method,external_id) VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(external_id) DO NOTHING RETURNING id')
      .bind(paymentId,deal,bookingRef,str(input.description) || 'Підтверджена оплата',cents(amount,true),paymentDate,choice(input.method,methods,'wayforpay'),external);
    let data;
    if (deal) {
      const update = db.prepare("UPDATE deals SET stage='won', closed=CASE WHEN closed='' OR closed>? THEN ? ELSE closed END, sale_source=CASE WHEN sale_source='' THEN ? ELSE sale_source END, revision=revision+1 WHERE id=? AND EXISTS (SELECT 1 FROM payments WHERE id=?)")
        .bind(paymentDate,paymentDate,choice(input.sale_source,saleSources,''),deal,paymentId);
      const [result] = await db.batch([insert,update]);
      data = result.results[0];
    } else {
      data = await insert.first();
    }
    return { id:data?.id ?? (await db.prepare('SELECT id FROM payments WHERE external_id=?').bind(external).first()).id, duplicate:!data };
  }
  const price = Math.round(Number(String(input.price ?? 0).replace(/[\s\u00a0]/g,'').replace(',','.')) * 100);
  const pipeline = type === 'booking' ? bookingPipeline(input) : input.pipeline;
  const bookingName = str(input.name).toLowerCase().replace(/[^a-z]/g,'')==='noclientname'?'':str(input.name);
  const deal = normalizeDeal({...input,booking_plan_explicit:type==='booking'&&['full','split'].includes(input.plan)?'1':'',name:type==='booking'?bookingName||'Без імені':input.name,kind:type,pipeline,stage:'new',price,closed:'',parent:'',start:'',end:''});
  const id = crypto.randomUUID();
  const data = await db.prepare(type==='booking'?bookingImport:uniqueDealInsert)
    .bind(id,...values(deal),external).first();
  const savedId = data?.id ?? (await db.prepare('SELECT id FROM deals WHERE external_id=?').bind(external).first()).id;
  if (type==='booking') await reconcileBooking?.(savedId);
  return {id:savedId,duplicate:data?.id!==id};
}

async function secureEqual(actual, expected) {
  const bytes = new TextEncoder();
  const [a,b] = await Promise.all([actual,expected].map(value=>crypto.subtle.digest('SHA-256',bytes.encode(value))));
  const left = new Uint8Array(a);
  const right = new Uint8Array(b);
  let mismatch = 0;
  for (let i=0;i<left.length;i++) mismatch |= left[i] ^ right[i];
  return mismatch === 0;
}

export default {
  async fetch(request,env) {
    const url = new URL(request.url);
    const path = url.pathname;
    try {
      if (path.startsWith('/api/')) {
        if (path === '/api/bookings/import' && request.method === 'POST') {
          const [expires,secret] = (env.CRM_BOOKING_IMPORT_AUTH || '').split(':',2);
          if (!secret || !(Number(expires) > Date.now())) throw new RequestError('Вікно імпорту закрите.',403);
          if (!(await secureEqual(request.headers.get('X-CRM-Import-Key') || '',secret))) throw new RequestError('Доступ обмежено.',401);
          return json(await importBookings(env.DB,await readBody(request)));
        }
        if (path === '/api/webhooks/apix' && request.method === 'POST') {
          if (!env.CRM_WEBHOOK_SECRET) throw new RequestError('Інтеграція очікує на налаштування ключа.',503);
          if (!(await secureEqual(request.headers.get('X-CRM-Key') || '',env.CRM_WEBHOOK_SECRET))) throw new RequestError('Доступ обмежено.',401);
          const result = await receive(env.DB,await readBody(request),env.reconcileBooking);
          return json(result,result.duplicate ? 200 : 201);
        }
        if (!request.headers.get('oai-authenticated-user-id')) throw new RequestError('Увійдіть, щоб відкрити CRM.',401);
        if (path === '/api/mini-purchases' && request.method === 'GET') return json(await miniPurchases());
        if (path === '/api/funnel-analytics' && request.method === 'GET') {
          if (url.searchParams.get('feed')==='ads') return json(await adReport(url.searchParams.get('month')||'',env.CRM_ADS_CURRENCY));
          return json(await funnelInputs(env.DB,url));
        }
        if (path === '/api/workspace' && request.method === 'GET') {
          const [deals,payments] = await env.DB.batch([
            env.DB.prepare('SELECT * FROM deals ORDER BY created DESC, name'),
            env.DB.prepare(paymentRead + ' ORDER BY p.date DESC, p.id')
          ]);
          return json({deals:deals.results,payments:payments.results,webhook:!!env.CRM_WEBHOOK_SECRET});
        }
        if (request.method === 'POST') {
          if (request.headers.get('Origin') !== url.origin) throw new RequestError('Неприпустиме джерело запиту.',403);
          if (path === '/api/deals') {
            const deal = await putDeal(env.DB,await readBody(request));
            if (deal.kind==='booking') await env.reconcileBooking?.(deal.id);
            return json(deal);
          }
          if (path === '/api/sales') return json(await createSale(env.DB,await readBody(request)),201);
          if (path === '/api/payments') return json(await putPayment(env.DB,await readBody(request)));
          if (path === '/api/funnel-analytics') return json(await saveFunnelInputs(env.DB,await readBody(request)));
        }
        return json({error:'Сторінку не знайдено.'},404);
      }
      const file = path === '/' ? '/index.html' : path;
      if (!types[file]) return new Response('Сторінку не знайдено.',{status:404});
      return new Response(request.method === 'HEAD' ? null : assets[file],{headers:{
        'Content-Type':types[file], 'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff',
        'Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'"
      }});
    } catch (error) {
      if (error instanceof RequestError) return json({error:error.message},error.status);
      console.error(error.message);
      return json({error:'Операція тимчасово недоступна. Спробуйте ще раз.'},500);
    }
  }
};

export { importBookings, importStudents };
