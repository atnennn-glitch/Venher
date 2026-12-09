import { phoneKey, emailKey, smartId, contactKeys, sharedContactKey, matchSmartContact, knownName, paymentDealCandidates, matchPaymentDeal } from './contact-matching.js';

const icons = {
  logo:'<path d="M4 17v-5m5 5V7m5 10v-8m5 8V4"/><path d="M3 21h18"/>',
  home:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  telegram:'<path d="M21 3 3.5 10.5a.8.8 0 0 0 .1 1.5l4.4 1.3 2 5.4a.6.6 0 0 0 1 .2l2.6-2.5 4.1 3a.8.8 0 0 0 1.2-.5L22 4a.8.8 0 0 0-1-.9Z"/><path d="m8 13.3 10-6.5-7.1 8.4"/>',
  instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.6h.01"/>',
  booking:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-12 5 2 2 4-4"/>',
  users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/><circle cx="9" cy="7" r="4"/>',
  owners:'<path d="m3 7 4 4 5-6 5 6 4-4-2 12H5L3 7Zm3 9h12"/>',
  solo:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2"/>',
  students:'<path d="m2 10 10-5 10 5-10 5-10-5Zm4 2v5c2 3 10 3 12 0v-5m4-2v6"/>',
  wallet:'<path d="M20 8V6a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h15a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6m19 7h-5a2 2 0 0 0 0 4h5"/>',
  upsell:'<path d="m3 17 6-6 4 4 7-8m-6 0h6v6"/>',
  settings:'<path d="m9 3-.5 2.4-2 .9-2.1-.9-2 3.4 1.7 1.5v2.4l-1.7 1.5 2 3.4 2.2-.9 1.9 1 .5 2.3h4l.5-2.4 2-.9 2.1.9 2-3.4-1.7-1.5v-2.4l1.7-1.5-2-3.4-2.2.9-1.9-1L13 3H9Z"/><circle cx="11" cy="11.5" r="3"/>',
  other:'<circle cx="12" cy="12" r="8"/><path d="M8 12h.01M12 12h.01m4 0h.01"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  plus:'<path d="M12 5v14m-7-7h14"/>',
  chevron:'<path d="m9 6 6 6-6 6"/>',
  x:'<path d="m6 6 12 12M18 6 6 18"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  sale:'<path d="M20 13v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h9m-6 7 4 4 8-10"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  board:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m6-16v16"/>',
  list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
};
const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (icons[name] || icons.other) + '</svg>';
const sources = {telegram:'Telegram',instagram:'Instagram',booking:'Автоброні',base:'База',upsell:'UpSale',topup:'Доплата',other:'Інші'};
const pipelines = {managers:'Менеджери',owners:'Власники',solo:'Соло'};
const stages = {new:'Новий',contact:'Комунікація',meeting:'Зустріч',decision:'Чекаємо рішення',paid:'Оплачено',lost:'Втрачено'};
const training = {active:'Навчається',paused:'На паузі',completed:'Завершено'};
const plans = {'':'Не вибрано',full:'Повна',split:'50/50'};
const methods = {'':'Не вказано',manual:'Вручну',wayforpay:'WayForPay',fop:'ФОП Олі',crypto:'Крипто',bank:'Переказ',cash:'Готівка'};
const saleMethods = {wayforpay:'WayForPay',fop:'ФОП Олі',crypto:'Крипто',cash:'Готівка'};
const vslFunnel = 'VSL 1';
const saleSources = {vsl_1:vslFunnel,autoweb:'Автовеб',minicourse_autoweb:'Мінікурс + автовеб',telegram_review:'Telegram',direct:'Instagram',base:'База',upsell:'UpSale',topup:'Доплата'};
const courses = {
  solo_course:'Курс «Про продажі для соло-підприємців»',
  managers_boost:'Курс продажів для менеджерів — пакет «Прокачка»',
  managers_career:'Курс продажів для менеджерів — пакет «Прокачка + кар’єра»',
  owners_2:'2 зустрічі з власниками',
  owners_4:'4 зустрічі з власниками'
};
const reviewHosts = {'':'Не вказано',boris:'Борис',olya:'Оля',ai:'АІ-асистент'};
const kindNames = {lead:'Лід',booking:'Автобронь',student:'Учень',upsell:'Апсейл'};
const nav = [
  ['', [['home','Огляд','home'],['analytics','Аналітика','list'],['sales','Продажі','sale']]],
  ['Ліди', [['leads','Усі заявки','list'],['telegram','Telegram','telegram'],['instagram','Instagram','instagram'],['ai-direct','AI Direct Manager','instagram'],['mini','Покупці мінікурсів','students'],['booking','Автоброні','booking'],['smart','Контакти Smart Sender','users']]],
  ['Пайплайни', [['managers','Менеджери','users'],['owners','Власники','owners'],['solo','Соло','solo']]],
  ['Робота з клієнтами', [['students','Учні','students'],['payments','Надходження','wallet'],['upsell','Апсейл','upsell'],['topup','Доплати','wallet']]],
  ['', [['settings','Інтеграції','settings']]]
];
const navNames = Object.fromEntries(nav.flatMap(([,links])=>links.map(([id,label])=>[id,label])));
const periods = {booking:'',mini:''};
const miniCourses = ['Міні-курс з заперечень','Міні-курс B2B','Міні-курс 3v1','Міні-курс продажі через переписку'];
const soloWebFunnel = 'Соло / автовеб';
const analyticsFunnels = [...miniCourses,soloWebFunnel,vslFunnel];
const utmFields = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'];
const tagFields = ['funnel_tags','smart_sender_tags'];
const smartLabels = {bot_started:'Зайшов у бот',web0_book:'Запис на ефір · Соло',web1_book:'Запис на ефір · Менеджери',
  m_1:'Мінікурс · Переписка',m_2:'Мінікурс · Заперечення',m_3:'Мінікурс · 3v1',m_4:'Мінікурс · B2B',avto5:'Автовеб · Соло',web_solo_0:'Пряма реклама · Соло',
  web_click_m:'Клік «Долучитися» · Менеджери',web_click_s:'Клік «Долучитися» · Соло',
  web_visit_m:'Відвідав ефір · Менеджери',web_visit_s:'Відвідав ефір · Соло',ig_source:'Instagram',tg_source:'Telegram',
  ...Object.fromEntries(Array.from({length:7},(_,i)=>['vsl_'+(i+1),'VSL '+(i+1)]))};
let smartContacts=[], smartStatus='', smartReady=false, smartRequest;
let salesMonth;
let miniGroups = [], mainPurchases = [], mainError = false, miniLoaded = false, miniError = '';
let miniCourseFilter = '', miniRequest;
const salePackages = Object.values(courses);
const now = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Kyiv'}).format(new Date());
const warsawDate = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw'}).format(new Date());
const dateFor = (date, months, days = 0) => {
  const [year,month,day] = date.split('-').map(Number);
  const d = new Date(Date.UTC(year,month-1+months,1));
  const last = new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();
  d.setUTCDate(Math.min(day,last)+days);
  return d.toISOString().slice(0,10);
};
const monthAt = (month, offset) => dateFor(month+'-01',offset).slice(0,7);
const shortMonth = new Intl.DateTimeFormat('uk-UA',{month:'short',timeZone:'UTC'});
const longMonth = new Intl.DateTimeFormat('uk-UA',{month:'long',year:'numeric',timeZone:'UTC'});
const ukDate = new Intl.DateTimeFormat('uk-UA',{day:'numeric',month:'short',timeZone:'UTC'});
const fmtDate = value => value ? ukDate.format(new Date(value+'T00:00:00Z')) : '—';
const numbers = new Intl.NumberFormat('uk-UA');
const money = (value, cents = false) => new Intl.NumberFormat('uk-UA',{minimumFractionDigits:0,maximumFractionDigits:cents ? 2 : 0}).format(value/100)+' ₴';
const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const getLocal = key => { try { return localStorage.getItem(key); } catch { return null; } };
const setLocal = (key,value) => { try {localStorage.setItem(key,value);} catch {} };
const localMode = ['file:'].includes(location.protocol) || ['127.0.0.1','localhost'].includes(location.hostname);
const currentMonth = now().slice(0,7);
const content = document.getElementById('content');
const dialog = document.getElementById('dialog');
const demoMode = false;
let workspace = {deals:[],payments:[],webhook:false};
let demo = createDemo();
let loaded = false, loadError = '', authRequired = false, toastTimer, dragId;
let month = warsawDate().slice(0,7), chartMetric = 'revenue', queue = Promise.resolve();
let funnelMonth = month, funnelCourse = miniCourses[0];
const funnelMonths = new Map(), funnelErrors = new Map(), funnelRequests = new Map();
const adReports = new Map(), adErrors = new Map(), adRequests = new Map();
let page = Object.hasOwn(navNames,location.hash.slice(1)) ? location.hash.slice(1) : 'home';
let filters = {query:'',stage:'',pipeline:'',debts:'',view:'board'};
let contacts = new Map(), income = new Map(), paidOn = new Map(), firstPaymentOn = new Map();

function createDemo() {
  const firsts = ['Софія','Анастасія','Вікторія','Марія','Діана','Олександр','Наталія','Євгенія','Катерина','Валентин','Ірина','Анна','Олена','Юлія','Андрій','Вероніка','Дарина','Тетяна'];
  const lasts = ['Коваль','Мельник','Гончар','Савчук','Бондар','Петренко','Кравчук','Лисенко','Ткаченко','Романюк','Шевченко','Демчук','Ковальчук','Павлюк','Сидоренко','Климчук'];
  const deals = [], payments = [];
  const counts = [65,82,74,98,112,128];
  const wins = [14,18,16,23,24,28];
  const add = (id,data) => deals.push({id,kind:'lead',source:'telegram',pipeline:'managers',stage:'new',plan:'full',name:'',contact:'',package:'',manager:'',price:0,created:now(),closed:'',start:'',end:'',training:'active',due:'',note:'',parent:'',revision:1,...data});
  for(let m=0;m<6;m++){
    const key = monthAt(currentMonth,m-5);
    const last = m === 5 ? Number(now().slice(8,10)) : Number(dateFor(key+'-01',1,-1).slice(8,10));
    for(let i=0;i<counts[m];i++){
      const cur = i<5 && m===5;
      const source = Object.keys(sources)[i%14<6?0:i%14<10?1:i%14<13?2:3];
      const group = Object.keys(pipelines)[i%5<3?0:i%5<4?1:2];
      const sold = i>=5 && i<wins[m]+5;
      const name = firsts[(i+2*m)%firsts.length]+' '+lasts[(i+i*m+3*m)%lasts.length];
      const created = key+'-'+String(cur?Math.max(1,last-1-Math.floor(i/2)):1+(i*7)%Math.max(1,last-3)).padStart(2,'0');
      const id = 'demo-'+m+'-'+i;
      const price = (i%5===0?14900:i%5===1?18900:i%5===2?9900:12900)*100;
      const plan = i%3===0?'split':'full';
      const stage = sold?'won':i%11===0?'lost':Object.keys(stages)[i%4];
      const closed = sold ? dateFor(created,0,Math.min(2,last-Number(created.slice(8,10)))) : '';
      const start = sold && i%4===0 ? closed : '';
      add(id,{name,created,closed,start,end:start?dateFor(start,2):'',stage,source,plan,pipeline:source==='booking'&&group==='owners'?'solo':group,
        kind:source==='booking'?'booking':'lead',price,contact:'@'+['sonia','nastia','vika','maria','diana','olex','natalia','jane'][i%8]+'.demo'+(i+1),
        package:['Преміум','Профі','Старт','Практика'][i%4],manager:['Оля','Аліна','Марія'][i%3],
        due:plan==='split'&&sold?dateFor(closed,0,30):''});
      if(sold){
        payments.push({id:'p-'+id,deal_id:id,description:'Оплата за навчання',amount:plan==='split'?price/2:price,date:closed,method:i%3?'wayforpay':'bank',revision:1});
        if(plan==='split'&&i%2===0&&m<5) payments.push({id:'p2-'+id,deal_id:id,description:'Другий платіж',amount:price/2,date:dateFor(closed,0,21),method:'bank',revision:1});
      }
    }
  }
  add('demo-up-1',{kind:'upsell',name:'Софія Коваль',parent:'demo-5-0',price:490000,package:'Додаткові консультації',stage:'decision',manager:'Оля'});
  add('demo-up-2',{kind:'upsell',name:'Дарина Шевченко',price:590000,package:'Місяць супроводу',stage:'contact',manager:'Марія'});
  return {deals,payments,webhook:false};
}
let cardReceipts = [], linkedSheetReceipts = [], unmatchedSheetReceipts = [];
let sheetSaleByDeal = new Map(), sheetMatchedByPayment = new Map();
const rawData = () => demoMode ? demo : workspace;
const reconciledPayments = payments => [...payments.map(payment=>sheetMatchedByPayment.get(payment.id)||payment),...linkedSheetReceipts];
const data = () => {
  const current = rawData();
  return cardReceipts.length||linkedSheetReceipts.length||sheetMatchedByPayment.size?
    {...current,payments:[...reconciledPayments(current.payments),...cardReceipts]}:current;
};
function confirmedCardReceipts({deals,payments}) {
  const amounts = new Map();
  for (const payment of payments) amounts.set(payment.deal_id,(amounts.get(payment.deal_id)||0)+payment.amount);
  return deals.flatMap(deal=>{
    if (deal.stage!=='won'||deal.plan!=='full'||!deal.closed||deal.price<=0) return [];
    const actual = amounts.get(deal.id)||0;
    const legacy = !deal.confirmed_full_payment&&['lead','upsell'].includes(deal.kind)&&actual===0;
    if (deal.confirmed_full_payment!=='1'&&!legacy) return [];
    const amount = deal.price-actual;
    return amount>0?[{id:'card:'+deal.id,deal_id:deal.id,amount,date:deal.closed,method:deal.payment_method||'',
      description:'Повна оплата за карткою',card_confirmation:true}]:[];
  });
}
const dealById = id => contacts.get(id);
const paid = deal => income.get(deal.id) || 0;
const salePrice = deal => deal.price||(deal.plan!=='split'&&sheetSaleByDeal.get(deal.id)?.amount)||0;
const saleCourse = deal => sheetSaleByDeal.get(deal.id)?.course||deal.package;
const debt = deal => Math.max(0,salePrice(deal)-paid(deal));
const isPaid = deal => salePrice(deal)>0&&debt(deal)===0;
const soloBookingStages = {new:'Новий',contact:'В обробці',paid:'Оплачено',lost:'Відмова',refunded:'Повернення коштів'};
const soloStages = {...stages,contact:'В обробці',lost:'Відмова',refunded:'Повернення коштів'};
const effectiveStage = deal => deal.stage==='refunded'||(deal.pipeline==='solo'&&deal.stage==='lost') ? deal.stage : isPaid(deal) ? 'paid' : deal.stage==='won'||sheetSaleByDeal.has(deal.id) ? 'decision' : deal.stage;
const paymentStatus = deal => isPaid(deal) ? ['paid','Оплачено'] : paid(deal)>0 ? ['partial','Частково'] : ['new','Очікує оплати'];
const saleDate = deal => deal.closed || paidOn.get(deal.id) || '';
const isLead = deal => deal.kind==='booking'||deal.kind==='lead';
const initials = name => name.trim().split(/\s+/).slice(0,2).map(x=>x[0]?.toUpperCase()).join('');
const hash = name => [...name].reduce((n,c)=>n+c.charCodeAt(0),0)%5;
const avatar = name => '<span class="avatar a'+hash(name)+'">'+esc(initials(name))+'</span>';
const pill = (key,label) => '<span class="badge '+esc(key)+'"><i></i>'+esc(label)+'</span>';
const statusPill = deal => pill(effectiveStage(deal),(deal.pipeline==='solo'?soloStages:stages)[effectiveStage(deal)]);
const bookingStatus = deal => deal.pipeline==='solo'&&['paid','lost','refunded'].includes(effectiveStage(deal))
  ? statusPill(deal) : paid(deal)>0?pill(...paymentStatus(deal)):deal.stage==='new'
  ? pill('new','Новий')+button('Взяти в обробку','process-booking',{style:'ghost',extra:'data-id="'+esc(deal.id)+'"'})
  : pill('contact','В обробці');
const button = (label,action,{glyph='',style='',extra=''}={}) => '<button type="button" class="button '+style+'" data-action="'+action+'" '+extra+'>'+ (glyph ? icon(glyph) : '')+esc(label)+'</button>';
const head = (title,sub,actions='') => '<div class="pagehead"><div><h1>'+esc(title)+'</h1><p>'+esc(sub)+'</p></div>'+ (actions?'<div class="actions">'+actions+'</div>':'')+'</div>';
const options = (items, selected) => Object.entries(items).map(([value,label])=>'<option value="'+esc(value)+'"'+(value===selected?' selected':'')+'>'+esc(label)+'</option>').join('');
const empty = (title,sub='',action='') => '<div class="empty"><strong>'+esc(title)+'</strong>'+esc(sub)+action+'</div>';
const client = deal => {
  const booking = deal.kind==='booking'?bookingProfile(deal):null;
  const profile = booking?.display||deal;
  const link = page==='booking'&&booking&&!booking.smart&&!knownName(profile.name)?
    '<button type="button" class="client-name" data-action="link-booking-contact" data-id="'+esc(deal.id)+'">Прив’язати контакт</button>':'';
  const name = knownName(profile.name)||profile.telegram_username||profile.instagram_username||profile.name;
  return '<div class="client">'+avatar(name)+'<div><button class="client-name" data-action="edit-deal" data-id="'+esc(deal.id)+'">'+esc(name)+'</button>'+
    (profile.contact||profile.email?'<small>'+esc(profile.contact||profile.email)+'</small>':'')+link+'</div></div>';
};
const table = (columns,rows) => '<div class="tablewrap"><table><thead><tr>'+columns.map(c=>'<th scope="col">'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(cell=>'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const panel = (title,sub,body,action='') => '<section class="panel listpanel">'+(title?'<div class="panelhead"><div><h2>'+esc(title)+'</h2>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div>'+action+'</div>':'')+body+'</section>';
const metric = (name,value,sub,glyph,color='',trend='') => '<article class="metric '+color+'"><div class="metric-top"><span class="metric-icon">'+icon(glyph)+'</span>'+esc(name)+'</div><div class="value">'+esc(value)+'</div><p class="sub '+trend+'">'+esc(sub)+'</p></article>';
const sourceTag = id => '<span class="nowrap dim">'+esc(sources[id]||'Інші')+'</span>';
const rankByDate = (a,b) => b.created.localeCompare(a.created) || a.name.localeCompare(b.name,'uk');

function renderChrome() {
  const deals = data().deals;
  const waiting = new Map(['telegram','instagram','booking'].map(source=>[source,deals.filter(d=>d.source===source&&isLead(d)&&d.stage==='new'&&!isPaid(d)).length]));
  document.getElementById('sidebar').innerHTML = '<a href="#home" class="brand"><span class="brandmark">'+icon('logo')+'</span>Venher CRM</a><nav aria-label="Розділи CRM">'+nav.map(([group,links])=>'<div class="navgroup">'+(group?'<div class="navtitle">'+esc(group)+'</div>':'')+
    links.map(([id,label,glyph])=>'<a href="#'+id+'" class="navlink '+(page===id?'active':'')+'" '+(page===id?'aria-current="page"':'')+'>'+icon(glyph)+esc(label)+(waiting.get(id)?'<span class="navcount">'+waiting.get(id)+'</span>':'')+'</a>').join('')+'</div>').join('')+
    '</nav><div class="sidefoot"><div class="workspace">'+avatar('Venher edu')+'<span><b>Venher edu</b><small class="'+(demoMode?'workspace-demo':'')+'">'+(demoMode?'Демонстраційний режим':localMode?'Дані в цьому браузері':'Робочий простір')+'</small></span></div></div>';
  document.getElementById('topbar').innerHTML = '<div class="crumbs"><button class="iconbutton mobile-menu" data-action="open-menu" aria-label="Меню">'+icon('menu')+'</button><span>Робочий простір</span>'+icon('chevron')+'<b>'+esc(navNames[page])+'</b></div><div class="top-actions"><button class="search-btn" data-action="search" aria-label="Пошук">'+icon('search')+'<span class="search-text">Пошук</span><kbd class="kbd">⌘ K</kbd></button><span class="mini-avatar" aria-hidden="true">О</span></div>';
}
function rebuildIndex() {
  const current = rawData();
  contacts = new Map(current.deals.map(deal=>[deal.id,deal]));
  reconcileSheetReceipts(current);
  cardReceipts = confirmedCardReceipts({...current,payments:reconciledPayments(current.payments)});
  income = new Map();
  paidOn = new Map();
  firstPaymentOn = new Map();
  const payments = [...data().payments].sort((a,b)=>a.date.localeCompare(b.date));
  for(const payment of payments) {
    const deal = contacts.get(payment.deal_id);
    if (!deal) continue;
    if(payment.amount>0&&!firstPaymentOn.has(deal.id))firstPaymentOn.set(deal.id,payment.date);
    const cumulative = (income.get(deal.id)||0)+payment.amount;
    income.set(deal.id,cumulative);
    if(salePrice(deal)>0&&cumulative>=salePrice(deal)&&!paidOn.has(deal.id)) paidOn.set(deal.id,payment.date);
  }
}
function render() {
  rebuildIndex();
  renderChrome();
  document.title = navNames[page]+' · Venher CRM';
  const issue = loadError && !demoMode ? '<div class="notice error" role="alert">'+esc(loadError)+button(authRequired?'Увійти':'Повторити',authRequired?'sign-in':'reload',{style:'ghost'})+'</div>' : '';
  const loading = !loaded && !demoMode ? '<p class="notice" role="status">Завантажуємо робочі дані…</p>' : '';
  const current = page==='home'?dashboard():page==='analytics'?funnelPage():page==='settings'?settings():page==='mini'?miniPage():page==='sales'?salesPage():page==='smart'?smartPage():page==='ai-direct'?aiDirectPage():listPage();
  content.innerHTML = issue+loading+current;
  updateCount();
}
let aiDirectRows, aiDirectError='', aiDirectPending;
function aiDirectPage() {
  const columns = ['Тиждень','Написали в Direct','Агент написав','Отримали відео від SendPulse','Кодові слова',
    'Кваліфіковано','Власники','Керівники відділу продажу','Менеджери','Соло','Інше',
    'Записано на розбір чи дзвінок','Покупці з питанням доступу','Передано тобі, сповіщень'];
  return head('AI Direct Manager','Звіт по тижнях',button('Оновити','refresh-ai-direct',{style:'ghost'}))+
    (aiDirectError?'<p class="notice error" role="alert">'+esc(aiDirectError)+'</p>':'')+
    (demoMode||localMode?empty('Звіт доступний у робочому режимі'):
      aiDirectRows?.length?panel('','Кодові слова · 5, продажі, знижки, дорого · Direct і коментарі',table(columns,aiDirectRows.map(row=>[
        esc(row.week),...row.counts.map(count=>count==null?'—':numbers.format(count))
      ]))):
      aiDirectPending?'<p class="notice" role="status">Завантажуємо звіт…</p>':
      aiDirectRows?empty('У таблиці поки немає тижневих звітів'):'');
}

function loadAiDirect() {
  if (localMode||demoMode||authRequired||aiDirectPending) return aiDirectPending;
  aiDirectError='';
  aiDirectPending=request('ai-direct').then(({rows})=>{aiDirectRows=rows;})
    .catch(error=>{aiDirectError=error.message;})
    .finally(()=>{aiDirectPending=null;if(page==='ai-direct')render();});
  if(page==='ai-direct')render();
  return aiDirectPending;
}

function statsFor(key) {
  const deals = data().deals;
  const imported = reportSheetPayments().filter(p=>p.date.startsWith(key));
  return { leads:deals.filter(d=>isLead(d)&&d.created.startsWith(key)).length,
    bookings:deals.filter(d=>d.kind==='booking'&&d.created.startsWith(key)).length,
    sales:deals.filter(d=>firstPaymentOn.get(d.id)?.startsWith(key)&&['main','extra'].includes(salesReceiptType(d))).length+imported.length,
    revenue:[...data().payments.filter(p=>p.date.startsWith(key)),...imported].reduce((total,p)=>total+p.amount,0) };
}
function dashboard() {
  const total = statsFor(month);
  const overdue = data().deals.filter(d=>(d.stage==='won'||d.start||paid(d)>0)&&debt(d)>0);
  const urgent = overdue.filter(d=>d.due&&d.due<now()).length;
  const due = overdue.reduce((sum,d)=>sum+debt(d),0);
  const mini = miniRows().filter(p=>p.date.startsWith(month));
  const miniState = demoMode ? 'Демо' : miniError ? 'Таблиця недоступна' : !miniLoaded ? 'Завантажуємо…' :
    miniGroups.some(group=>group.error) ? 'Доступні аркуші' : 'За вибраний місяць';
  const miniAvailable = demoMode || (miniLoaded&&!miniError);
  const recent = data().deals.filter(d=>isLead(d)&&d.created.startsWith(month)).sort(rankByDate).slice(0,5);
  return head('Огляд','Ліди, продажі та надходження Venher edu.',
    '<input type="month" aria-label="Період огляду" id="month" value="'+esc(month)+'" min="2000-01" max="2100-12">'+button('Додати лід','new-deal',{glyph:'plus',style:'primary'}))+
    '<div class="stats">'+metric('Авто-броні',numbers.format(total.bookings),'','users')+metric('Продажі',numbers.format(total.sales),'','sale','purple')+metric('Надходження',money(total.revenue,true),'','wallet','green')+metric('Залишок до сплати',money(due,true),urgent?'Прострочених оплат: '+urgent:'За всіма відкритими оплатами','clock','orange')+'</div>'+
    monthlyAdOverview(mini)+
    '<div class="stats mini-stats">'+metric('Продано мінікурсів',miniAvailable?numbers.format(mini.length):'—',miniState,'sale','purple')+
    metric('Сума продажів мінікурсів',miniAvailable?money(mini.reduce((sum,p)=>sum+p.amount,0),true):'—',miniState,'wallet','green')+'</div>'+
    saleFunnelAnalytics(mini)+
    '<div class="analytics">'+chart()+sourceChart(total.leads)+'</div>'+
    panel('Останні заявки','За вибраний місяць',recent.length?table(['Клієнт','Джерело','Пайплайн','Статус','Дата'],recent.map(d=>[client(d),sourceTag(d.source),esc(pipelines[d.pipeline]),statusPill(d),'<span class="nowrap dim">'+fmtDate(d.created)+'</span>'])):empty('Заявок за цей місяць немає','Додайте лід або змініть період.'),button('Усі заявки','all-leads',{style:'ghost'}));
}
function monthlyAdOverview(mini) {
  const report = demoMode ? null : adReports.get(month);
  const supportedCurrency = report && ['USD','UAH'].includes(report.currency);
  const spend = supportedCurrency && report.rows.length ?
    adBudgetUsd(report.rows.reduce((sum,row)=>sum+row.budget,0),report.currency) : null;
  const miniRevenue = demoMode || (miniLoaded&&!miniError&&!miniGroups.some(group=>group.error)) ?
    mini.reduce((sum,row)=>sum+row.amount,0)/funnelUsdRate : null;
  const mainReady = demoMode || (miniLoaded&&!miniError&&!mainError);
  const crmPayments = data().payments.filter(payment=>payment.date.startsWith(month));
  const sumUsd = payments => payments.reduce((sum,payment)=>sum+payment.amount,0)/funnelUsdRate;
  const mainRevenue = mainReady ? sumUsd([
    ...reportSheetPayments().filter(payment=>payment.date.startsWith(month)),
    ...crmPayments.filter(payment=>salesReceiptType(dealById(payment.deal_id))==='main')
  ]) : null;
  const revenueFor = type => sumUsd(crmPayments.filter(payment=>salesReceiptType(dealById(payment.deal_id))===type));
  const upsellRevenue = revenueFor('extra'), topupRevenue = revenueFor('topup');
  const revenue = miniRevenue==null||mainRevenue==null ? null : miniRevenue+mainRevenue+upsellRevenue+topupRevenue;
  const profit = revenue==null||spend==null ? null : revenue-spend;
  const metrics = [
    ['Рекламні витрати',formatUsd(spend)],['Продажі мінікурсів',formatUsd(miniRevenue)],
    ['Оплати основних курсів',formatUsd(mainRevenue)],['UpSale',formatUsd(upsellRevenue)],['Доплати',formatUsd(topupRevenue)],
    ['Загальні надходження від продажів',formatUsd(revenue)],
    ['Профіт після реклами',formatUsd(profit)],['Результат відносно витрат',profit!=null&&spend ? funnelPercent.format(profit/spend) : '—'],['ROAS',revenue!=null&&spend ? funnelPercent.format(revenue/spend) : '—']
  ];
  const status = !demoMode && (adErrors.get(month)||(!report?'Рекламні дані ще не завантажено.':
    !supportedCurrency?'Для конвертації рекламного бюджету підтримуються USD і UAH.':
    report.unmatched.length||report.skipped?'Підсумок реклами враховує рядки з розпізнаним напрямком і коректними даними.':''));
  return panel('Реклама і продажі за місяць','За вибраний місяць · 45 ₴ за 1 USD · ROAS = продажі ÷ витрати',
    (status?'<p class="notice">'+esc(status)+'</p>':'')+
    table(['Показник','Значення'],metrics.map(([label,value])=>[esc(label),esc(value)])));
}
function isMainCourseDeal(deal) {
  if (deal&&sheetSaleByDeal.has(deal.id)) return true;
  return deal?.package && deal.kind!=='upsell' && (saleDate(deal)||paid(deal)>0) && !miniCourses.includes(deal.package) && !/^бронюван/i.test(deal.package);
}
function salesReceiptType(deal) {
  if (!deal) return '';
  const channels = [deal.sale_source,deal.source];
  if (channels.includes('topup')) return 'topup';
  if (deal.kind==='upsell'||channels.includes('upsell')) return 'extra';
  return isMainCourseDeal(deal)?'main':'';
}
function saleFunnelAnalytics(mini) {
  const groups = new Map([...analyticsFunnels,saleSources.telegram_review,saleSources.direct,
    saleSources.base,saleSources.upsell,saleSources.topup]
    .map(label=>[label,{miniSales:0,miniRevenue:0,mainSales:0,mainRevenue:0,extraSales:0,extraRevenue:0,topupRevenue:0,spend:null}]));
  const origin = funnelOrigin(miniRows());
  const groupFor = (record,date,time) => {
    const type = salesReceiptType(record);
    if (type==='topup'||type==='extra') return groups.get(type==='topup'?saleSources.topup:saleSources.upsell);
    if ([record.sale_source,record.source].includes('base')) return groups.get(saleSources.base);
    const channel = {telegram_review:saleSources.telegram_review,direct:saleSources.direct}[record.sale_source];
    if (channel) return groups.get(channel);
    const funnel = paymentFunnelOrigin(origin,record,date,time);
    if (groups.has(funnel)) return groups.get(funnel);
    if (record.sale_source==='minicourse_autoweb') return null;
    const source = {telegram:saleSources.telegram_review,instagram:saleSources.direct}[record.source];
    return groups.get(source);
  };
  for (const purchase of mini) {
    const group = groups.get(purchase.topic);
    if (!group) continue;
    group.miniSales++;
    group.miniRevenue+=purchase.amount;
  }
  for (const deal of data().deals) {
    const date = firstPaymentOn.get(deal.id);
    if (!date?.startsWith(month)) continue;
    const group = groupFor(deal,date,sheetSaleByDeal.get(deal.id)?.time);
    const type = salesReceiptType(deal);
    if (group&&['main','extra'].includes(type)) group[type+'Sales']++;
  }
  for (const payment of data().payments) {
    if (!payment.date.startsWith(month)) continue;
    const deal = dealById(payment.deal_id);
    const type = salesReceiptType(deal);
    if (!type) continue;
    const group = groupFor(deal,firstPaymentOn.get(deal.id)||payment.date,sheetSaleByDeal.get(deal.id)?.time);
    if (group) group[type+'Revenue']+=payment.amount;
  }
  for (const payment of reportSheetPayments()) {
    if (!payment.date.startsWith(month)) continue;
    const group = groupFor(payment,payment.date,payment.time);
    if (!group) continue;
    group.mainSales++;
    group.mainRevenue+=payment.amount;
  }
  const report = demoMode?null:adReports.get(month);
  if (report && ['USD','UAH'].includes(report.currency)) {
    for (const row of report.rows) {
      if (row.course==='База / UpSale / Доплата'&&!groups.has('Спільна реклама Бази, UpSale і доплат'))
        groups.set('Спільна реклама Бази, UpSale і доплат',{miniSales:0,miniRevenue:0,mainSales:0,mainRevenue:0,extraSales:0,extraRevenue:0,topupRevenue:0,spend:null});
      const group = groups.get(row.course==='База / UpSale / Доплата'?'Спільна реклама Бази, UpSale і доплат':row.course);
      if (group) group.spend=(group.spend??0)+adBudgetUsd(row.budget,report.currency);
    }
  }
  const revenueReady = demoMode || (miniLoaded&&!miniError&&!mainError&&!miniGroups.some(group=>group.error));
  const rows = [...groups].map(([label,group])=>{
    const revenue = (group.miniRevenue+group.mainRevenue+group.extraRevenue+group.topupRevenue)/funnelUsdRate;
    const extras = group.extraSales||group.extraRevenue ?
      numbers.format(group.extraSales)+' · '+money(group.extraRevenue,true) : '—';
    return [esc(label),numbers.format(group.miniSales),money(group.miniRevenue,true),
      numbers.format(group.mainSales),money(group.mainRevenue,true),extras,group.topupRevenue?money(group.topupRevenue,true):'—',
      revenueReady&&group.spend>0?funnelPercent.format(revenue/group.spend):'—',
      formatUsd(revenueReady&&group.spend!=null?revenue-group.spend:null)];
  });
  return panel('Продажі за воронками','За вибраний місяць · ROAS % і ROAS$ враховують усі надходження воронки',
    table(['Воронка','Продажі мінікурсів','Надходження мінікурсів','Продажі основних курсів','Надходження основних курсів',
      'UpSale','Доплати','ROAS %','ROAS$'],rows),button('Усі продажі','open-sales',{style:'ghost'}));
}
function chart() {
  const choices = {revenue:'Сума',leads:'Ліди',sales:'Продажі'};
  const rows = Array.from({length:6},(_,i)=>{const id=monthAt(month,i-5);return {id,value:statsFor(id)[chartMetric]};});
  const max = Math.max(...rows.map(row=>row.value),chartMetric==='revenue'?40000:4);
  const unit = 10**Math.floor(Math.log10(max/4));
  const cap = Math.ceil(max/4/unit)*unit*4;
  const axis = n => chartMetric==='revenue' ? (n>=100000?(n/100000).toLocaleString('uk-UA',{maximumFractionDigits:1})+' тис.':numbers.format(n/100)) : numbers.format(n);
  const metricLabel = row => chartMetric==='revenue'?money(row.value,true):numbers.format(row.value);
  return '<section class="panel"><div class="panelhead"><div><h2>Динаміка по місяцях</h2><p>Останні 6 місяців вибраного періоду</p></div><div class="switches" aria-label="Показник графіка">'+Object.entries(choices).map(([value,label])=>'<button class="switch" data-action="chart" data-value="'+value+'" aria-pressed="'+(chartMetric===value)+'">'+label+'</button>').join('')+'</div></div>'+
    '<div class="chart"><div class="chart-scale" aria-hidden="true">'+[1,.75,.5,.25,0].map(v=>'<span>'+axis(v*cap)+'</span>').join('')+'</div><div class="chart-area">'+rows.map(row=>{
      const date = new Date(row.id+'-01T00:00:00Z');
      const desc = longMonth.format(date)+' · '+metricLabel(row);
      return '<button class="bar '+(row.id===month?'current':'')+'" data-action="bar-month" data-value="'+row.id+'" style="--bar:'+row.value/cap*100+'%" aria-label="'+esc(desc)+'" title="'+esc(desc)+'"><i></i><span>'+esc(shortMonth.format(date))+'</span></button>';
    }).join('')+'</div></div></section>';
}
function sourceChart(count) {
  const deals = data().deals.filter(d=>isLead(d)&&d.created.startsWith(month));
  const colors = {telegram:'var(--blue)',instagram:'var(--purple)',booking:'var(--lime)',base:'var(--blue)',upsell:'var(--purple)',topup:'var(--orange)',other:'#b4aab8'};
  return '<section class="panel"><div class="panelhead"><div><h2>Джерела лідів</h2><p>За вибраний місяць</p></div></div><div class="source-list">'+Object.entries(sources).map(([id,name])=>{
    const n = deals.filter(d=>d.source===id).length;
    const pct = count?Math.round(100*n/count):0;
    return '<div class="source-row"><span class="source-icon '+id+'">'+icon(id)+'</span><div class="source-data"><span class="source-label">'+name+'</span><span class="track"><i style="width:'+pct+'%;--bar-color:'+colors[id]+'"></i></span></div><span class="source-num">'+n+'<small>'+pct+'%</small></span></div>';
  }).join('')+'</div></section>';
}
const definitions = {
  sales:['Продажі','Продані курси, платники та фактичні оплати.','Створити продаж'],
  leads:['Усі заявки','Заявки з Telegram, Instagram, автоброней та інших джерел.','Додати лід'],
  telegram:['Ліди з Telegram','Заявки, контактні дані та етапи комунікації.','Додати лід'],
  instagram:['Ліди з Instagram','Заявки, контактні дані та етапи комунікації.','Додати лід'],
  booking:['Автоброні','Резерви за напрямами «Менеджери» та «Соло».','Додати автобронь'],
  managers:['Менеджери','Ведіть заявки від першого контакту до оплати.','Додати угоду'],
  owners:['Власники','Угоди з власниками, пакети та оплати.','Додати власника'],
  solo:['Соло','Угоди й автоброні напряму «Соло».','Додати угоду'],
  students:['Учні','Терміни навчання, статуси і залишки до сплати.','Додати учня'],
  payments:['Надходження','Фактичні платежі та їх зв’язок з угодами.','Додати надходження'],
  upsell:['Апсейл','Додаткові пропозиції та платежі за ними.','Додати апсейл'],
  topup:['Доплати','Доплати за наявними угодами.','Додати доплату'],
};
function trainingState(deal) {
  if(deal.training!=='active') return deal.training;
  if(deal.start>now()) return 'planned';
  if(deal.end<now()) return 'overdue';
  return 'active';
}
const trainingLabel = {...training,planned:'Заплановано',overdue:'Термін минув'};
const dateLabel = date => date ? '<span class="nowrap">'+fmtDate(date)+'</span>' : '—';
function listPage() {
  const [title,sub,cta] = definitions[page];
  const action = page==='payments'?'new-payment':page==='sales'?'new-sale':'new-deal';
  const board = Object.hasOwn(pipelines,page);
  const viewControl = board ? button(filters.view==='board'?'Таблиця':'Дошка','toggle-view',{glyph:filters.view==='board'?'list':'board'}) : '';
  const selector = (name,context,choices) => '<select data-filter="'+name+'" aria-label="'+esc(context)+'">'+options(choices,filters[name])+'</select>';
  return head(title,sub,viewControl+button(cta,action,{glyph:'plus',style:'primary'}))+
    (page==='students'?studentMetrics():page==='payments'?paymentMetrics():'')+
    '<div class="filters"><input type="search" data-filter="query" aria-label="Фільтр за іменем або контактом" placeholder="'+(page==='payments'?'Пошук платежу…':'Ім’я, телефон, пошта або пакет…')+'" value="'+esc(filters.query)+'">'+
    (page==='booking'?bookingPeriodPicker():'')+
    (page==='payments'?selector('stage','Спосіб оплати',{...methods,'':'Усі способи'}):page==='students'?selector('stage','Статус навчання',{'':'Усі статуси',...trainingLabel}):selector('stage','Етап угоди',{'':'Усі етапи',...(page==='solo'?soloStages:{...stages,refunded:soloStages.refunded})}))+
    (page==='booking'?selector('pipeline','Напрям автоброні',{'':'Усі напрями',managers:'Менеджери',solo:'Соло'}):page==='students'?selector('debts','Стан оплати',{'':'Усі оплати',open:'Є залишок',late:'Прострочено',paid:'Повністю оплачено'}):page==='payments'?selector('debts','Тип надходження',{'':'Усі платежі',extra:'UpSale',topup:'Доплати',linked:'Прив’язані',unlinked:'Без угоди'}):'')+
    '<span class="count-label" id="result-count" aria-live="polite"></span></div><div id="list-results">'+listResults()+'</div>';
}
function rowsForPage() {
  const all = data().deals;
  if(page==='sales')return all.filter(d=>saleDate(d));
  if(Object.hasOwn(pipelines,page))return all.filter(d=>d.pipeline===page&&d.kind!=='student'&&d.kind!=='upsell'&&(d.kind!=='booking'||d.stage!=='new'||paid(d)>0));
  if(page==='students')return all.filter(d=>d.kind!=='upsell'&&d.start);
  if(page==='upsell'||page==='topup')return all.filter(d=>salesReceiptType(d)===(page==='topup'?'topup':'extra'));
  if(page==='booking')return all.filter(d=>d.kind===page&&(page!=='booking'||inPeriod(d.created,periods.booking)));
  if(page==='leads')return all.filter(isLead);
  return all.filter(d=>isLead(d)&&d.source===page);
}
const matches = (needle,...fields) => !needle || fields.some(field=>String(field??'').toLocaleLowerCase('uk').includes(needle));
const identityMatch = (a,b) => {
  const id = smartId(a), otherId = smartId(b);
  if (id&&otherId) return id===otherId;
  const phone = phoneKey(a.contact), email = emailKey(a.email);
  return (phone.length>=7&&phone===phoneKey(b.contact)) || (!!email&&email===emailKey(b.email));
};
const contactSearch = (query,row) => matches(query,row.name,row.contact,row.email,row.package,row.topic,row.external_id)
  || (phoneKey(query).length>=3 && phoneKey(row.contact).includes(phoneKey(query)));
const activeSmartContacts = () => demoMode?[]:smartContacts;
function bookingRelations(row) {
  const keys = contactKeys(row), id = smartId(row);
  if (!keys.size&&!id) return [];
  return [...data().deals,...miniRows(),...(demoMode?[]:mainPurchases)].filter(other=>{
    if (other===row||row.id&&row.id===other.id) return false;
    const otherId = smartId(other);
    if (id&&otherId) return id===otherId;
    return sharedContactKey(keys,contactKeys(other));
  });
}
function smartMatch(row, related) {
  const contacts = activeSmartContacts();
  const direct = matchSmartContact(row,contacts);
  if (direct?.contact||direct?.ambiguous) return direct.contact;
  if (row.kind!=='booking') return null;
  if ((!smartReady||smartStatus)&&row.smart_booking_profile) {
    try {
      const cached = JSON.parse(row.smart_booking_profile);
      if (cached.user_id&&(!smartId(row)||smartId(row)===cached.user_id)) return cached;
    } catch {}
  }
  if (smartId(row)) return null;
  const records = related??bookingRelations(row);
  const linkedIds = new Set(records.map(smartId).filter(Boolean));
  const linkedKeys = new Set(records.flatMap(record=>[...contactKeys(record)]));
  const bridged = contacts.filter(contact=>linkedIds.has(contact.user_id)||sharedContactKey(linkedKeys,contactKeys(contact)));
  return bridged.length===1?bridged[0]:null;
}
function bookingProfile(record) {
  const related = bookingRelations(record);
  const smart = smartMatch(record,related);
  const linked = smart ? related.filter(row=>{
    const id = smartId(row)||smartMatch(row,[])?.user_id;
    return !id||id===smart.user_id;
  }) : related;
  const sharedValue = getter => {
    const values = new Set(linked.map(getter).filter(Boolean));
    return values.size===1?[...values][0]:'';
  };
  const display = {...record};
  display.name = knownName(record.name)||knownName(smart?.name)||sharedValue(row=>knownName(row.name))||record.name;
  for (const key of ['contact','email','telegram_username','instagram_username',...utmFields]) {
    display[key] = record[key]||smart?.[key]||sharedValue(row=>row[key]);
  }
  display.telegram_username ||= smart?.username||'';
  return {display,related:linked,smart};
}
function matchesBookingQuery(query,record) {
  const {display,smart} = bookingProfile(record);
  return contactSearch(query,display)||matches(query,smart?.name,smart?.contact,smart?.email,smart?.user_id,
    display.telegram_username,display.instagram_username);
}
const smartWarsawDate = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw'});
const smartKyivOffset = new Intl.DateTimeFormat('en',{timeZone:'Europe/Kyiv',timeZoneName:'longOffset'});
function smartDay(value='') {
  const input=String(value).trim();
  const local=/^(\d{1,2})\.(\d{1,2})\.(\d{4})(?=\s|$)/.exec(input);
  const us=/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?=\s|$)/.exec(input);
  const normalized=local ? local[3]+'-'+local[2].padStart(2,'0')+'-'+local[1].padStart(2,'0')+input.slice(local[0].length) :
    us ? us[3]+'-'+us[1].padStart(2,'0')+'-'+us[2].padStart(2,'0')+input.slice(us[0].length) : input;
  if (/^\d{4}-\d{2}-\d{2}$/.test(normalized)) return normalized;
  const match=/^(\d{4}-\d{2}-\d{2})[T\s]+(\d{1,2}:\d{2}(?::\d{2}(?:\.\d+)?)?)\s*(Z|[+-]\d{2}:?\d{2})?$/i.exec(normalized);
  if (!match) return '';
  const timestamp=match[1]+'T'+(match[2].indexOf(':')===1?'0':'')+match[2];
  const utc=Date.parse(timestamp+'Z');
  if (!Number.isFinite(utc)) return '';
  const offset=match[3]||smartKyivOffset.formatToParts(utc).find(part=>part.type==='timeZoneName')?.value.slice(3)||'Z';
  const instant=Date.parse(timestamp+offset);
  return Number.isFinite(instant)?smartWarsawDate.format(instant):'';
}
const miniFunnelCodes=['m_2','m_4','m_3','m_1'];
const originFlags=[...miniFunnelCodes,'vsl_1'];
const webinarSources=[...miniCourses,vslFunnel];
const webinarBookingTag = value => /^m_?([1-4])\s*\/\s*([sm])\s*\/\s*web\s*\/\s*b$/i.exec(value.trim());
function smartSourceLabel(name='') {
  const normalized=name.trim().toLowerCase().replace(/\p{Dash_Punctuation}/gu,' ');
  const code=normalized.replace(/^vsl[_ ]?([1-7])$/,'vsl_$1');
  const bookingTag=webinarBookingTag(normalized);
  const declared=miniFunnelCodes.indexOf(bookingTag?'m_'+bookingTag[1]:normalized);
  const named=[/запереч/,/b\s*2\s*b|в\s*2\s*в/,/3\s*(?:v|в|у|in)\s*1/,/перепис|листуван/].findIndex(test=>test.test(normalized));
  if (/\bvsl[\s_]*1\b/.test(normalized)) return vslFunnel;
  if(declared>=0||named>=0)return miniCourses[declared>=0?declared:named];
  if (code==='avto5'||code==='web_solo_0'||/^(?:соло|автовеб|solo)(?:\s*[/·]\s*(?:автовеб|соло))?$/.test(code)) return soloWebFunnel;
  return smartLabels[code]||name;
}
function smartFunnel(contact) {
  if(!contact)return '';
  const first=smartSourceLabel(contact.first_funnel);
  if(first&&first!==soloWebFunnel)return first;
  if(soloCampaign(contact.first_funnel)||soloCampaign(contact.utm_campaign))return soloWebFunnel;
  const campaign=smartSourceLabel(contact.utm_campaign);
  if(webinarSources.includes(campaign))return campaign;
  const flagged=originFlags.filter(key=>contact.flags[key]);
  return flagged.length===1?smartSourceLabel(flagged[0]):!flagged.length&&contact.flags.web_solo_0?soloWebFunnel:'';
}
function smartPage() {
  return head('Контакти Smart Sender','Контакти, джерела та події з аркуша Google Таблиць.',button('Оновити','refresh-smart',{style:'ghost'}))+
    '<div class="filters"><input type="search" data-filter="query" aria-label="Пошук Smart Sender" placeholder="Ім’я, телефон, пошта або user_id…" value="'+esc(filters.query)+'"></div>'+
    '<div id="smart-results">'+smartResults()+'</div>';
}
function smartResults() {
  if(demoMode) return empty('Контакти доступні в робочому режимі');
  if(smartStatus)return '<p class="notice">'+esc(smartStatus)+'</p>';
  if(!smartReady)return '<p class="notice">Завантажуємо контакти…</p>';
  const query=searchTerm();
  const rows=activeSmartContacts().filter(row=>contactSearch(query,row)||matches(query,row.username,row.user_id,smartFunnel(row)));
  return rows.length?panel('Контакти',numbers.format(rows.length),table(['Контакт','User ID','Початкова воронка','Дії'],rows.map(row=>[
    button(row.name||row.username||row.email||row.contact||row.user_id,'smart-profile',{style:'ghost',extra:'data-id="'+esc(row.user_id)+'"'}),
    esc(row.user_id),esc(smartFunnel(row)||'—'),esc(Object.keys(row.flags).map(key=>smartLabels[key]).filter(Boolean).join(' · ')||'—')
  ]))):empty('Контактів не знайдено');
}
function smartHistory(record) {
  if (!record) return '';
  const contact=record.flags?record:smartMatch(record);
  if(!contact)return '';
  const journal=contact.journal||[];
  const history=journal.map(event=>[esc(smartLabels[event.key]||event.key),esc(event.at),esc(event.session||'—'),esc(smartSourceLabel(event.source)||'—')]);
  for(const key of Object.keys(contact.flags))if(!journal.some(event=>event.key===key))history.push([esc(smartLabels[key]||key),'—','—','—']);
  if(contact.created_at&&!contact.flags.bot_started)history.unshift(['Додано контакт',esc(contact.created_at),'—','—']);
  return '<details class="form-section"><summary>Smart Sender · події</summary><div>'+
    '<p class="dim">Перша воронка · '+esc(smartFunnel(contact)||'Не визначено')+' · ID '+esc(contact.user_id)+'</p>'+
    (history.length?table(['Подія','Час','Сесія ефіру','Джерело події'],history):'<p class="dim">Подій поки немає.</p>')+
    button('Перевірити дати через API','inspect-smart-contact',{extra:'data-id="'+esc(contact.user_id)+'"'})+
    '<div data-smart-inspection role="status"></div></div></details>';
}
function loadSmart(){
  if(demoMode||localMode||authRequired)return;
  if(smartRequest)return smartRequest;
  const token=getLocal('olia-access-token');
  const previous=JSON.stringify([smartContacts,smartStatus,smartReady]);
  smartRequest=request('smart-sender').then(result=>{
    if(token!==getLocal('olia-access-token'))return;
    smartContacts=result.contacts;
    smartReady=true;
    smartStatus=result.configured?'':'Додайте посилання на аркуш New у змінну SMART_SENDER_SHEET_ID у Vercel.';
  }).catch(error=>{
    if(token===getLocal('olia-access-token'))smartStatus=error.message;
  }).finally(()=>{
    smartRequest=undefined;
    if(previous!==JSON.stringify([smartContacts,smartStatus,smartReady])){
      if(['home','smart','analytics','booking','solo','managers'].includes(page))render();
      refreshBookingEditor();
      const sale=dialog.querySelector('[data-form="sale"]');
      if (sale) suggestSaleClient(sale);
    }
  });
  return smartRequest;
}
function inPeriod(day, period, today = now()) {
  if (period==='today') return day===today;
  if (period==='yesterday') return day===dateFor(today,0,-1);
  return !period||day.startsWith(period);
}
function periodPicker(section, dates) {
  const months = [...new Set([section==='mini'?warsawDate():now(),...dates].map(day=>day.slice(0,7)))].filter(Boolean).sort().reverse();
  const choices = {'':'За весь час',today:'Сьогодні',yesterday:'Вчора'};
  if (/^\d{4}-\d{2}$/.test(periods[section])&&!months.includes(periods[section])) {
    months.push(periods[section]);
    months.sort().reverse();
  }
  for (const month of months) choices[month]=longMonth.format(new Date(month+'-01T00:00:00Z'));
  return '<select aria-label="Період" data-period="'+section+'">'+options(choices,periods[section])+'</select>';
}

function monthNavigation(section, month, picker) {
  return '<div class="period-nav" role="group" aria-label="Вибір місяця">'+
    [-1,0,1].map(offset=>{
      if (!offset) return picker;
      const direction = offset<0?'prev':'next';
      const label = offset<0?'Попередній місяць':'Наступний місяць';
      const value = monthAt(month,offset);
      return '<button type="button" class="button period-arrow" data-action="change-month" data-section="'+section+
        '" data-direction="'+direction+'" data-value="'+esc(value)+'" aria-label="'+label+'" title="'+label+'"'+
        (value<'2000-01'||value>'2100-12'?' disabled':'')+'>'+icon('chevron')+'</button>';
    }).join('')+'</div>';
}

function bookingPeriodPicker() {
  const period = periods.booking;
  const month = (/^\d{4}-\d{2}$/.test(period)?period:period==='yesterday'?dateFor(now(),0,-1):now()).slice(0,7);
  return monthNavigation('booking',month,periodPicker('booking',data().deals.filter(deal=>deal.kind==='booking').map(deal=>deal.created)));
}
const miniRows = () => demoMode ? [] : miniGroups.flatMap(group=>group.purchases);
function miniResults() {
  if (miniError) return '<p class="notice error">'+esc(miniError)+'</p>';
  if (!miniLoaded && !demoMode) return '<p class="notice">Завантажуємо покупки…</p>';
  if (demoMode) return empty('Демонстраційний режим','Відкрийте робочий простір, щоб побачити покупки.');
  const today = warsawDate(), purchases = miniRows();
  return miniGroups.filter(group=>!miniCourseFilter||group.title===miniCourseFilter).map(group=>{
    const rows = group.purchases.filter(p=>inPeriod(p.date,periods.mini,today)&&contactSearch(searchTerm(),p))
      .sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time));
    const summary = rows.length+' покупок · '+money(rows.reduce((sum,p)=>sum+p.amount,0),true);
    return panel(group.title,summary,group.error?empty('Таблиця недоступна','Спробуйте оновити дані.'):rows.length?
      table(['Клієнт','Мінікурс','Дата','Сума'],rows.map(p=>[
        button(p.name||p.email||p.contact||'Без контакту','buyer-profile',{style:'ghost',extra:'data-id="'+purchases.indexOf(p)+'"'})+
          (p.email&&p.contact?'<small class="row-meta">'+esc(p.contact)+'</small>':''),
        esc(p.topic),dateLabel(p.date),money(p.amount,true)
      ])):empty('Покупок за цими умовами немає'));
  }).join('');
}
function miniPage() {
  const courseOptions = {'':'Усі мінікурси',...Object.fromEntries([...new Set([...miniCourses,...miniGroups.map(g=>g.title)])].map(title=>[title,title]))};
  return head('Покупці мінікурсів','Покупки з Google Таблиць за темами.',button('Оновити','refresh-mini',{style:'ghost'}))+
    '<div class="filters"><input type="search" data-filter="query" aria-label="Телефон або пошта" placeholder="Телефон або пошта…" value="'+esc(filters.query)+'">'+
    periodPicker('mini',miniRows().map(p=>p.date))+'<select id="mini-course-filter" aria-label="Мінікурс">'+options(courseOptions,miniCourseFilter)+'</select></div><div id="mini-results">'+miniResults()+'</div>';
}

const funnelManualFields = {
  budget:'Рекламний бюджет, ₴', clicks:'Переходи', soloSignups:'Записались на автовеб · Соло',
  managerSignups:'Записались на автовеб · Менеджери', soloAttendees:'Відвідали автовеб · Соло',
  managerAttendees:'Відвідали автовеб · Менеджери'
};
const funnelPlanFields = {
  ...funnelManualFields, purchases:'Покупки мінікурсу', miniRevenue:'Сума продажів мінікурсу, ₴',
  bookings:'Автоброні', payments:'Оплати основного курсу', mainRevenue:'Сума оплат основного курсу, ₴'
};
const funnelMoneyFields = new Set(['budget','miniRevenue','mainRevenue']);

function attributedPurchases(purchases) {
  const byContact = new Map();
  const purchaseKeys = row => {
    const keys = [...contactKeys(row)];
    const id = smartId(row);
    return id ? ['smart:'+id,...keys] : keys;
  };
  for (const purchase of purchases) {
    if (!miniCourses.includes(purchase.topic)) continue;
    for (const key of purchaseKeys(purchase)) {
      if (!byContact.has(key)) byContact.set(key,[]);
      byContact.get(key).push(purchase);
    }
  }
  return (row, day, time='', related=[]) => {
    let earliest = '', course = '';
    const keys = new Set([row,...related].flatMap(purchaseKeys));
    for (const key of keys) {
      for (const purchase of byContact.get(key)||[]) {
        if (purchase.date>day || (smartId(row)&&smartId(purchase)&&smartId(row)!==smartId(purchase))) continue;
        if (purchase.date===day && time && purchase.time && purchase.time.slice(0,5)>time.slice(0,5)) continue;
        const stamp = purchase.date+(purchase.time||'');
        if (!earliest||stamp<earliest) { earliest=stamp; course=purchase.topic; }
        else if (stamp===earliest && course!==purchase.topic) course='';
      }
    }
    return course;
  };
}

function funnelOrigin(purchases) {
  const attribution = attributedPurchases(purchases);
  const aliasesByUser = new Map();
  for (const [dealId,payment] of sheetSaleByDeal) {
    const deal = dealById(dealId);
    const user = smartMatch(deal);
    if (!user) continue;
    if (!aliasesByUser.has(user.user_id)) aliasesByUser.set(user.user_id,[]);
    aliasesByUser.get(user.user_id).push(deal,payment);
  }
  return (row,day,time)=>{
    const contact=row.flags?row:smartMatch(row);
    const firstVsl=smartSourceLabel(contact?.first_funnel)===vslFunnel;
    const started=smartDay(contact?.first_funnel_at||(firstVsl?contact?.events?.vsl_1:'')||contact?.events?.bot_started||contact?.created_at);
    const firstCode = !started||started<=day ? contact?.first_funnel : '';
    const first = smartSourceLabel(firstCode);
    if (first&&first!==soloWebFunnel) return first;
    const campaign = row.utm_campaign || (!started||started<=day ? contact?.utm_campaign : '');
    const sheetSale = sheetSaleByDeal.get(row.id);
    const related = [contact,sheetSale,...(aliasesByUser.get(contact?.user_id)||[])].filter(Boolean);
    const purchase = attribution(row,day,time||(sheetSale?.date===day?sheetSale.time:''),related);
    const coldAt = smartDay(contact?.events?.web_solo_0);
    const adSource = soloCampaign(firstCode)||soloCampaign(campaign);
    if (adSource||(coldAt&&coldAt<=day)) {
      const cutoff = coldAt||started;
      const earlier = cutoff&&cutoff<=day&&attribution(row,dateFor(cutoff,0,-1),'',related);
      return earlier||soloWebFunnel;
    }
    if (purchase) return purchase;
    if (started&&started>day) return '';
    const mini = originFlags.filter(key=>contact?.flags[key]&&
      (!smartDay(contact.events?.[key])||smartDay(contact.events[key])<=day));
    if (mini.length===1) return smartSourceLabel(mini[0]);
    const named = smartSourceLabel(campaign);
    if (named===vslFunnel && smartDay(contact?.events?.vsl_1)>day) return '';
    if (webinarSources.includes(named)) return named;
    if (!mini.length&&contact?.flags.web_solo_0&&!coldAt) return soloWebFunnel;
    return '';
  };
}

function paymentFunnelOrigin(origin,record,date,time) {
  if (record.sale_source==='vsl_1') return vslFunnel;
  return origin(record,date,time)||(record.sale_source==='autoweb'?soloWebFunnel:'');
}

function soloCampaign(value = '') {
  const code = value.trim();
  return /^web_solo_0$/i.test(code)||/^web\s*[/·]\s*solo(?:\s+\d+)?(?:\s*[/·]|$)/i.test(code);
}

function webinarSignupSource(contact,event,day) {
  const key = {web0_book:'web0_book',web1_book:'web1_book',web_visit_s:'web0_book',
    web_visit_m:'web1_book',web_click_s:'web0_book',web_click_m:'web1_book'}[event.key];
  if (!key) return '';
  const registrations = datedSmartEvents(contact,key);
  const earlier = registrations.filter(entry=>smartDay(entry.at)<=day);
  const candidates = earlier.filter(entry=>!event.session||entry.session===event.session);
  const sources = new Set(candidates.flatMap(entry=>{
    const source = smartSourceLabel(entry.source);
    if (soloCampaign(entry.source)) return [soloWebFunnel];
    return webinarSources.includes(source)?[source]:[];
  }));
  if (sources.size) return sources.size===1?[...sources][0]:'';
  if (event.session&&!candidates.length&&earlier.some(entry=>entry.session)) return '';
  if (!event.session&&!registrations.length) {
    const declared = smartSourceLabel(contact.eventSources?.[key]);
    if (webinarSources.includes(declared)) return declared;
    if (soloCampaign(contact.eventSources?.[key])) return soloWebFunnel;
  }
  const direction = key==='web0_book'?'s':'m';
  const tags = (contact.smart_sender_tags||'').split(/[,;\n]/).map(webinarBookingTag)
    .filter(tag=>tag?.[2].toLowerCase()===direction);
  const routes = new Set(tags.map(tag=>'m_'+tag[1]));
  return routes.size===1?smartSourceLabel([...routes][0]):'';
}

function funnelEventOrigin(contact,event,day,origin) {
  const source = smartSourceLabel(event.source);
  if (webinarSources.includes(source)) return source;
  if (soloCampaign(event.source)) return soloWebFunnel;
  return webinarSignupSource(contact,event,day)||origin(contact,day);
}

function datedSmartEvents(contact,key) {
  return (contact.journal||[]).filter(event=>event.key===key&&smartDay(event.at));
}

const webinarMetrics = {web0_book:'soloSignups',web1_book:'managerSignups',
  web_visit_s:'soloAttendees',web_visit_m:'managerAttendees'};

function soloBotEntries(contact,origin) {
  const coldAt = smartDay(contact.events?.web_solo_0);
  const coldEntries = datedSmartEvents(contact,'web_solo_0');
  if (coldEntries.length) return coldEntries.map(entry=>({...entry,source:'web_solo_0'}));
  const subscribed = datedSmartEvents(contact,'avto5').flatMap(event=>{
    const day = smartDay(event.at);
    if (!event.source&&contact.flags.web_solo_0&&(!coldAt||coldAt===day)) return [{...event,source:'web_solo_0'}];
    return funnelEventOrigin(contact,event,day,origin)===soloWebFunnel?[event]:[];
  });
  if (subscribed.length) return subscribed;
  if (soloCampaign(contact.first_funnel)&&smartDay(contact.first_funnel_at)) {
    return [{key:'bot_started',at:contact.first_funnel_at}];
  }
  return datedSmartEvents(contact,'bot_started');
}

function funnelDailyRows() {
  const last = dateFor(funnelMonth+'-01',1,-1);
  const today = warsawDate();
  const saved = funnelMonths.get(funnelMonth)||[];
  const ads = (demoMode?[]:adReports.get(funnelMonth)?.rows||[]).filter(row=>row.course===funnelCourse);
  const adsByDay = new Map(ads.map(row=>[row.day,row]));
  const rows = new Map(Array.from({length:Number(last.slice(-2))},(_,index)=>{
    const day = funnelMonth+'-'+String(index+1).padStart(2,'0');
    const manual = saved.find(row=>row.course===funnelCourse&&row.period===day)?.metrics;
    const row={...manual,purchases:0,miniRevenue:0,bookings:0,payments:0,mainRevenue:0};
    if(ads.length){
      delete row.budget;
      delete row.clicks;
      const imported=adsByDay.get(day);
      if(imported) Object.assign(row,{budget:imported.budget,clicks:imported.clicks,adTime:imported.time,...([soloWebFunnel,vslFunnel].includes(funnelCourse)?{leads:imported.leads}:{})});
    }
    return [day,row];
  }));
  const purchases = miniRows();
  const origin = funnelOrigin(purchases);
  const solo = funnelCourse===soloWebFunnel;
  const eventMetrics={...webinarMetrics,bot_started:'botEntries',web_click_s:'soloJoinClicks',web_click_m:'managerJoinClicks'};
  for(const contact of activeSmartContacts()){
    const counted=new Set();
    for(const [event,key] of Object.entries(eventMetrics)){
      if(solo&&event==='web_visit_m')continue;
      let events = datedSmartEvents(contact,event);
      if (event==='bot_started') {
        if (solo) events=soloBotEntries(contact,origin);
        else {
          const entryKey=funnelCourse===vslFunnel?'vsl_1':miniFunnelCodes[miniCourses.indexOf(funnelCourse)];
          const subscriptions=datedSmartEvents(contact,entryKey);
          if (subscriptions.length) events=subscriptions.map(entry=>({...entry,source:funnelCourse}));
          else if (funnelCourse===vslFunnel) events=events.filter(entry=>smartSourceLabel(entry.source)===vslFunnel);
        }
      }
      for(const entry of events){
        const day=smartDay(entry.at);
        const daily=rows.get(day);
        if(!daily||day>today)continue;
        const source = funnelEventOrigin(contact,entry,day,origin);
        const counter=day+' '+key;
        if(counted.has(counter)||source!==funnelCourse)continue;
        counted.add(counter);
        daily[key]=(daily[key]||0)+1;

      }
    }
  }
  for (const purchase of purchases) {
    const day = rows.get(purchase.date);
    if (day && purchase.topic===funnelCourse) {
      day.purchases++;
      day.miniRevenue+=purchase.amount;
    }
  }
  for (const booking of data().deals.filter(d=>d.kind==='booking')) {
    const day = rows.get(booking.created);
    if (day && origin(booking,booking.created,booking.booking_time)===funnelCourse) day.bookings++;
  }
  const payments = reportSheetPayments().map(payment=>({payment,record:payment}));
  for (const payment of data().payments) {
    const deal = dealById(payment.deal_id);
    if (salesReceiptType(deal)==='main') {
      payments.push({payment,record:deal});
    }
  }
  for (const {payment,record} of payments) {
    const day = rows.get(payment.date);
    const date = firstPaymentOn.get(record.id)||payment.date;
    const time = sheetSaleByDeal.get(record.id)?.time||payment.time;
    if (day && paymentFunnelOrigin(origin,record,date,time)===funnelCourse) {
      day.payments++;
      day.mainRevenue+=payment.amount;
    }
  }
  for (const item of saved) {
    const row=rows.get(item.period);
    if(!row||item.course!==funnelCourse)continue;
    for (const [key,value] of Object.entries(item.reference||{})) {
      row[key]=value;
      row.sources ||= {};
      row.sources[key]='verified';
    }
    for (const [key,value] of Object.entries(item.metrics)) {
      if(key.startsWith('override_')||key==='budgetUsd')continue;
      row[key]=value;
      if(row.sources)delete row.sources[key];
    }
    if(item.metrics.budgetUsd!=null) row.budget=item.metrics.budgetUsd*(ads.length&&adReports.get(funnelMonth)?.currency==='USD'?1:funnelUsdRate);
  }
  return rows;
}

const funnelUsdRate = 45;
const funnelUsd = new Intl.NumberFormat('uk-UA',{style:'currency',currency:'USD'});
const funnelPercent = new Intl.NumberFormat('uk-UA',{style:'percent',maximumFractionDigits:2});
const formatUsd = cents => cents==null?'—':funnelUsd.format(cents/100);
const adBudgetUsd = (cents,code) => cents==null?null:code==='USD'?cents:code==='UAH'?cents/funnelUsdRate:null;
const twoAudiences = (a,b) => a==null&&b==null ? null : (a||0)+(b||0);
const webinarSignups = (row,solo) => solo?row.botEntries:twoAudiences(row.soloSignups,row.managerSignups);
const webinarAttendees = (row,solo) => solo?row.soloAttendees:twoAudiences(row.soloAttendees,row.managerAttendees);

function funnelCells(values,{currencyCode='UAH',incomplete=false,clickPurchases=values.purchases,spendPurchases=values.purchases,clickBudget=values.budget,coveredMini=values.miniRevenue,coveredMain=values.mainRevenue,solo=false,attendance}={}) {
  const number = value => value==null?'—':numbers.format(value);
  const dollars = value => formatUsd(value==null?null:value/funnelUsdRate);
  const cost = value => formatUsd(adBudgetUsd(value,currencyCode));
  const ratio = (top,bottom) => top==null||!bottom?null:top/bottom;
  const percent = (top,bottom) => {
    const value = ratio(top,bottom);
    return value==null?'—':funnelPercent.format(value);
  };
  const combined = (a,b) => a==null||b==null ? null : a+b;
  const signups = webinarSignups(values,solo);
  const attendees = webinarAttendees(values,solo);
  const coverage = attendance||{rate:[attendees,signups],cost:[incomplete?null:values.budget,attendees],booking:[values.bookings,attendees]};
  const budgetUsd = adBudgetUsd(values.budget,currencyCode);
  const margin = coveredMini==null||budgetUsd==null?null:coveredMini/funnelUsdRate-budgetUsd;
  const totalRevenue = combined(values.miniRevenue,values.mainRevenue);
  const result = totalRevenue==null||budgetUsd==null?null:totalRevenue/funnelUsdRate-budgetUsd;
  const coveredRevenue = combined(coveredMini,coveredMain);
  const spend = incomplete?null:values.budget;
  return [cost(values.budget),number(values.clicks),percent(clickPurchases,values.clicks),
    cost(ratio(clickBudget,values.clicks)),number(values.purchases),dollars(values.miniRevenue),
    cost(ratio(values.budget,spendPurchases)),formatUsd(margin),solo?percent(values.botEntries,values.leads):values.adTime?.slice(0,5)||'—',
    number(values.botEntries),number(values.soloSignups),number(values.managerSignups),cost(ratio(spend,signups)),
    percent(signups,values.purchases),percent(...coverage.rate),
    number(values.soloAttendees),number(values.managerAttendees),cost(ratio(...coverage.cost)),
    number(values.soloJoinClicks),number(values.managerJoinClicks),
    number(values.bookings),percent(...coverage.booking),
    number(values.payments),percent(values.payments,values.bookings),dollars(values.mainRevenue),
    cost(ratio(spend,values.payments)),percent(coveredRevenue==null?null:coveredRevenue/funnelUsdRate,budgetUsd),formatUsd(result)];
}

function webinarFlagCoverage(origin, today) {
  const audiences = [['Соло','web0_book','web_visit_s','web_click_s'],['Менеджери','web1_book','web_visit_m','web_click_m']];
  const undated = {};
  const belongs = (contact,key) => {
    if (!contact.flags[key]) return false;
    const dates = datedSmartEvents(contact,key);
    return dates.length ? dates.some(event=>funnelEventOrigin(contact,event,smartDay(event.at),origin)===funnelCourse) :
      funnelEventOrigin(contact,{key,source:contact.eventSources?.[key]},today,origin)===funnelCourse;
  };
  const rows = audiences.flatMap(([label,signup,visit,click])=>{
    const tagged = key => activeSmartContacts().filter(contact=>belongs(contact,key));
    const registered = new Set(tagged(signup));
    const visited = tagged(visit);
    const countUndated = (key,contacts) => [...contacts].filter(contact=>
      !datedSmartEvents(contact,key).length).length;
    undated[webinarMetrics[signup]]=countUndated(signup,registered)||undefined;
    undated[webinarMetrics[visit]]=countUndated(visit,visited)||undefined;
    undated[click==='web_click_s'?'soloJoinClicks':'managerJoinClicks']=countUndated(click,tagged(click))||undefined;
    if (!registered.size&&!visited.length) return [];
    const attendedAfterSignup = visited.filter(contact=>registered.has(contact)).length;
    return [[esc(label),numbers.format(registered.size),numbers.format(visited.length),
      numbers.format(visited.filter(contact=>!datedSmartEvents(contact,visit).length).length),
      registered.size&&visited.length?funnelPercent.format(attendedAfterSignup/registered.size):'—']];
  });
  if (funnelCourse===vslFunnel) {
    undated.botEntries=activeSmartContacts().filter(contact=>contact.flags.vsl_1&&
      !datedSmartEvents(contact,'vsl_1').length&&
      !datedSmartEvents(contact,'bot_started').some(event=>smartSourceLabel(event.source)===vslFunnel)).length||undefined;
  }
  return {undated,rows};
}

function smartActivityReport() {
  const groups=new Map();
  for(const contact of activeSmartContacts()){
    for(const event of contact.journal||[]){
      if(!smartDay(event.at).startsWith(funnelMonth+'-'))continue;
      const labels=[smartLabels[event.key]||event.key,smartFunnel(contact)||'Не визначено',smartSourceLabel(event.source)||'—'];
      const key=JSON.stringify(labels);
      if(!groups.has(key))groups.set(key,{labels,contacts:new Set()});
      groups.get(key).contacts.add(contact.user_id);
    }
  }
  if(!groups.size)return '';
  const rows=[...groups.values()].sort((a,b)=>a.labels[0].localeCompare(b.labels[0],'uk')||b.contacts.size-a.contacts.size);
  return panel('Події Smart Sender за місяць','Унікальні контакти за подією, першою воронкою та джерелом переходу.',
    table(['Подія','Перша воронка','Джерело події','Контактів'],rows.map(row=>[...row.labels.map(esc),numbers.format(row.contacts.size)])));
}

const funnelColumns = ['Витрати / бюджет','Переходи','Конверсія сайту','CPC','Покупки','Сума продажів, USD','Ціна покупки (CPA)','Дохід мінікурсу мінус реклама, USD','Час звіту',
    'Зайшли в бот','Записались · Соло','Записались · Менеджери','Ціна запису','У запис, %','Доходимість, %','Відвідали · Соло','Відвідали · Менеджери',
    'Ціна відвідувача','Клік «Долучитися» · Соло','Клік «Долучитися» · Менеджери','Автоброні','У бронь, %','Оплати','З броні в оплату, %','Сума оплат, USD','CAC','ROAS, %','ROAS$'];
const soloColumnOrder = [0,1,2,3,4,6,8,9,15,14,17,20,21,22,23,24,25,26,27];
const soloColumns = (cells,replacements) => soloColumnOrder.map(index=>replacements?.[index]??cells[index]);
const vslColumnOrder = funnelColumns.map((_,index)=>index).filter(index=>index!==5&&index!==7);
const vslColumns = cells => vslColumnOrder.map(index=>cells[index]);
const funnelColumnOrder = solo => solo?soloColumnOrder:funnelCourse===vslFunnel?vslColumnOrder:funnelColumns.map((_,index)=>index);
const funnelReportColumns = solo => funnelColumnOrder(solo).map(index=>{
  if ((solo||funnelCourse===vslFunnel)&&index===4) return 'Ліди';
  if ((solo||funnelCourse===vslFunnel)&&index===6) return 'Ціна ліда (CPL)';
  if (solo&&index===8) return 'З ліда в бот, %';
  if (solo&&index===15) return 'Долучилися до ефіру';
  return funnelColumns[index];
});
const funnelBaseColumns = {0:'budget',1:'clicks',4:'purchases',5:'miniRevenue',8:'adTime',9:'botEntries',
  10:'soloSignups',11:'managerSignups',15:'soloAttendees',16:'managerAttendees',18:'soloJoinClicks',
  19:'managerJoinClicks',20:'bookings',22:'payments',24:'mainRevenue'};
const funnelPercentColumns = new Set([2,13,14,21,23,26]);
function funnelColumnKey(index,solo) {
  if((solo||funnelCourse===vslFunnel)&&index===4)return 'leads';
  if(solo&&index===8)return 'override_8';
  return funnelBaseColumns[index]||'override_'+index;
}
function editedFunnelCells(cells,metrics,solo) {
  return cells.map((cell,position)=>{
    const index=funnelColumnOrder(solo)[position];
    const key=funnelColumnKey(index,solo);
    const value=metrics?.[key];
    if(!key.startsWith('override_')||value==null)return cell;
    return index===8||funnelPercentColumns.has(index)?funnelPercent.format(value/100):formatUsd(value*100);
  });
}

function funnelPage() {
  const today = warsawDate();
  const monthsRows = funnelMonths.get(funnelMonth);
  const plan = monthsRows?.find(row=>row.course===funnelCourse&&row.period===funnelMonth)?.metrics||{};
  const rows = funnelDailyRows();
  const report = demoMode?null:adReports.get(funnelMonth);
  const imported = report?.rows.some(row=>row.course===funnelCourse);
  const currencyCode = imported?report.currency:'UAH';
  const total = {};
  for (const row of rows.values()) {
    for (const [key,value] of Object.entries(row)) if(typeof value==='number'&&!key.startsWith('override_')&&key!=='budgetUsd') total[key]=(total[key]||0)+value;
  }
  const solo = funnelCourse===soloWebFunnel;
  const flagCoverage = webinarFlagCoverage(funnelOrigin(miniRows()),today);
  const vsl = funnelCourse===vslFunnel;
  const conversionKey = solo||vsl?'leads':'purchases';
  const autoFields = ['purchases','miniRevenue','bookings','payments','mainRevenue'];
  const sheetAvailable = vsl ? true : solo ? smartReady&&!smartStatus : demoMode || (miniLoaded&&!miniError&&!miniGroups.find(group=>group.title===funnelCourse)?.error);
  if (!sheetAvailable) for (const key of autoFields) {
    if (key==='bookings'&&total.bookings>0) continue;
    const manual = (monthsRows||[]).filter(item=>item.course===funnelCourse&&item.period!==funnelMonth&&item.metrics[key]!=null);
    if(manual.length)total[key]=manual.reduce((sum,item)=>sum+item.metrics[key],0);
    else delete total[key];
  }
  const groups = [[solo?'Реклама безкоштовного ефіру':vsl?'Реклама VSL 1':'Реклама мінікурсу',solo||vsl?7:9],['Воронка автовебінару',solo?6:13],['Продажі основного курсу',6]];
  const reportColumns = funnelReportColumns(solo);
  const reportCells = (values,options) => solo
    ? soloColumns(funnelCells({...values,purchases:values.leads,miniRevenue:0},{...options,solo:true}))
    : vsl ? vslColumns(funnelCells({...values,purchases:values.leads,miniRevenue:0},options)) : funnelCells(values,options);
  const rowHtml = (label,cells,kind='',metrics,sources) => '<tr class="'+kind+'"><th scope="row">'+label+'</th>'+
    cells.map((cell,position)=>{
      const key=funnelColumnKey(funnelColumnOrder(solo)[position],solo);
      const tracked = ['botEntries',...Object.values(webinarMetrics)].includes(key);
      const label = (tracked||sources?.[key])&&metrics?.[key]!=null?'вручну':
        {verified:'звірено',partial:'за наявні дні'}[sources?.[key]];
      const title = label==='звірено'?'Підтверджено за фільтром у Smart Sender':label;
      return '<td>'+esc(cell)+(label&&cell!=='—'?' <small class="dim" title="'+esc(title)+'">'+esc(label)+'</small>':'')+'</td>';
    }).join('')+'</tr>';
  const edit = (label,day) => monthsRows && !demoMode ?
    '<button type="button" class="client-name" data-action="edit-funnel" data-value="'+esc(day)+'">'+esc(label)+'</button>':esc(label);
  const daily = [...rows.values()];
  const partialBudget = daily.some(row=>(row[conversionKey]||row.bookings||row.payments||row.clicks)&&row.budget==null);
  const covered = daily.filter(row=>row.budget!=null);
  const visits = daily.filter(row=>webinarAttendees(row,solo)!=null);
  const withSignups = visits.filter(row=>webinarSignups(row,solo)>0);
  const withBudget = visits.filter(row=>row.budget!=null);
  const sum = (items,get) => items.length ? items.reduce((total,row)=>total+get(row),0) : null;
  const attendeeCount = row => webinarAttendees(row,solo);
  const totalSources = {};
  if (daily.some(row=>webinarSignups(row,solo)>0&&attendeeCount(row)==null)) totalSources.override_14='partial';
  if (covered.some(row=>row.budget>0&&attendeeCount(row)==null)) totalSources.override_17='partial';
  if (daily.some(row=>row.bookings>0&&attendeeCount(row)==null)) totalSources.override_21='partial';
  const totalOptions = {currencyCode,incomplete:partialBudget,
    attendance:{
      rate:[sum(withSignups,attendeeCount),sum(withSignups,row=>webinarSignups(row,solo))],
      cost:[sum(withBudget,row=>row.budget),sum(withBudget,attendeeCount)],
      booking:[sum(visits,row=>row.bookings),sum(visits,attendeeCount)]
    },
    coveredMini:sheetAvailable?covered.reduce((sum,row)=>sum+row.miniRevenue,0):null,
    coveredMain:sheetAvailable?covered.reduce((sum,row)=>sum+row.mainRevenue,0):null,
    clickPurchases:(solo||vsl?daily.every(row=>row.clicks==null||row.leads!=null):sheetAvailable)?daily.filter(row=>row.clicks!=null).reduce((sum,row)=>sum+(row[conversionKey]??0),0):null,
    spendPurchases:(solo||vsl?covered.every(row=>row.leads!=null):sheetAvailable)?covered.reduce((sum,row)=>sum+(row[conversionKey]??0),0):null,
    clickBudget:daily.every(row=>row.clicks==null||row.budget!=null)?daily.filter(row=>row.clicks!=null&&row.budget!=null).reduce((sum,row)=>sum+row.budget,0):null};
  const savedMetrics = day => monthsRows?.find(item=>item.course===funnelCourse&&item.period===day)?.metrics;
  const undatedCells = reportColumns.map((_,position)=>{
    const key = funnelColumnKey(funnelColumnOrder(solo)[position],solo);
    return flagCoverage.undated[key]==null?'—':numbers.format(flagCoverage.undated[key]);
  });
  const tableHtml = '<div class="tablewrap funnel-table" tabindex="0" role="region" aria-label="Щоденна аналітика">'+
    '<table><thead><tr><th rowspan="2" scope="col">Дата</th>'+groups.map(([label,span])=>'<th scope="colgroup" colspan="'+span+'">'+esc(label)+'</th>').join('')+'</tr><tr>'+
    reportColumns.map(label=>'<th scope="col">'+esc(label)+'</th>').join('')+'</tr></thead><tbody>'+
    rowHtml('Факт',reportCells(total,totalOptions),'funnel-fact',null,totalSources)+
    (undatedCells.some(cell=>cell!=='—')?rowHtml('Без дати',undatedCells,'funnel-undated'):'')+
    rowHtml(edit('План',funnelMonth),editedFunnelCells(reportCells({...plan,budget:plan.budgetUsd!=null?plan.budgetUsd*funnelUsdRate:plan.budget}),plan,solo),'funnel-plan')+
    [...rows].map(([day,values])=>{
      const shown={...values};
      if (!sheetAvailable || day>today) for (const key of autoFields) if (shown[key]==null || (day>today&&!shown[key]) || (!sheetAvailable&&savedMetrics(day)?.[key]==null&&!(key==='bookings'&&shown.bookings>0))) delete shown[key];
      const sources = {...shown.sources};
      return rowHtml(edit(fmtDate(day),day),editedFunnelCells(reportCells(shown,{currencyCode}),savedMetrics(day),solo),day===today?'funnel-today':'',savedMetrics(day),sources);
    }).join('')+'</tbody></table></div>';
  const visitSummary = [['Соло','web_visit_s'],['Менеджери','web_visit_m']].map(([label,key])=>{
    const visitors = activeSmartContacts().filter(contact=>contact.flags[key]);
    const undated = visitors.filter(contact=>!datedSmartEvents(contact,key).length).length;
    return {label,total:visitors.length,undated};
  });
  const error = funnelErrors.get(funnelMonth);
  const switcher = '<div class="switches" aria-label="Воронки">'+analyticsFunnels.map(course=>
    '<button type="button" class="switch" data-action="funnel-course" data-value="'+esc(course)+'" aria-pressed="'+(course===funnelCourse)+'">'+esc(course)+'</button>').join('')+'</div>';
  return head('Аналітика','План, факт і показники за днями · Варшава',
    monthNavigation('analytics',funnelMonth,'<input type="month" id="funnel-month" aria-label="Місяць аналітики" value="'+esc(funnelMonth)+'" min="2000-01" max="2100-12">')+
    button('Оновити дані','refresh-funnel',{style:'ghost'}))+
    '<div class="filters funnel-filters">'+switcher+'</div>'+
    (!sheetAvailable?'<p class="notice" role="status">'+esc(solo?(smartStatus||'Завантажуємо події Smart Sender…'):miniError||(!miniLoaded?'Завантажуємо оплати з таблиці…':'Аркуш мінікурсу недоступний.'))+'</p>':'')+
    (!demoMode&&adErrors.has(funnelMonth)?'<p class="notice error">'+esc(adErrors.get(funnelMonth))+'</p>':'')+
    (!demoMode&&report&&!imported?'<p class="notice">CRM не знайшла збігів за воронкою й місяцем у рекламному аркуші «Загальна». Дані про конверсії завантажуються окремо.</p>':'')+
    (report?.unmatched.length?'<p class="notice">Невідомі напрямки у звіті реклами: '+esc(report.unmatched.join(', '))+'</p>':'')+
    (report?.skipped?'<p class="notice">Рядків реклами з некоректним часом, кліками або витратами: '+report.skipped+'</p>':'')+
    (error?'<p class="notice error" role="alert">'+esc(error)+'</p>':'')+
    (visitSummary.some(row=>row.total)?'<p class="notice">Smart Sender · контакти з позначкою відвідування за весь час · '+
      visitSummary.map(row=>esc(row.label)+' '+numbers.format(row.total)+(row.undated?' (без дати '+numbers.format(row.undated)+')':'')).join(' · ')+
      '. У рядку «Без дати» показані теги, зіставлені з вибраною воронкою за весь час.</p>':'')+
    (solo&&imported&&!report.rows.some(row=>row.course===funnelCourse&&row.leads!=null)?'<p class="notice">У рекламних рядках «Соло / автовеб» немає чисел у стовпці «Ліди».</p>':'')+
    panel(funnelCourse,monthsRows&&!demoMode?'Натисніть дату або «План», щоб внести показники.':'',tableHtml)+
    '<p class="funnel-note dim">Для сум продажів і оплат у доларах діє курс '+funnelUsdRate+' ₴ за 1 USD. За місяць конверсія та CPA враховують дні з даними про переходи та витрати відповідно. Для броней та оплат CRM шукає контакт за User ID, телефоном, поштою або ніком і враховує його першу воронку чи попередню покупку мінікурсу.'+
    ' У рядку «Факт» доходимість, ціна відвідувача та конверсія в бронь враховують дні з доступними показниками. Загальний результат враховує всі оплати за місяць і відомі витрати.</p>'+
    (flagCoverage.rows.length?panel('Доходимість за тегами · за весь час','Частка зареєстрованих контактів із тегом відвідування того самого напряму.',
      table(['Ефір','Зареєстровані','Відвідали','Відвідали без дати','Доходимість'],flagCoverage.rows)):'')+
    smartActivityReport();
}

function funnelEditor(period) {
  const plan = period===funnelMonth;
  const solo = funnelCourse===soloWebFunnel;
  const report = adReports.get(funnelMonth);
  const currencyCode = !plan&&report?.rows.some(row=>row.course===funnelCourse)?report.currency:'UAH';
  const row = (funnelMonths.get(funnelMonth)||[]).find(item=>item.period===period&&item.course===funnelCourse);
  const metrics = row?.metrics||{};
  const values = plan?{...metrics,budget:metrics.budgetUsd!=null?metrics.budgetUsd*funnelUsdRate:metrics.budget}:funnelDailyRows().get(period)||{};
  const computed = funnelCells(solo||funnelCourse===vslFunnel?{...values,purchases:values.leads,miniRevenue:0}:values,{solo,currencyCode});
  const controls = funnelReportColumns(solo).map((label,position)=>{
    const index=funnelColumnOrder(solo)[position];
    const key=funnelColumnKey(index,solo);
    const time=key==='adTime';
    const money=funnelMoneyFields.has(key);
    const fractional=money||key.startsWith('override_');
    let value=metrics[key]??'';
    if(value!==''&&money) value=key==='budget'?adBudgetUsd(value,currencyCode)/100:value/100/funnelUsdRate;
    if(time&&value)value=value.slice(0,5);
    if(key==='budget'&&metrics.budgetUsd!=null)value=metrics.budgetUsd/100;
    return input(index===0?label+', USD':label,key,value,
      time?'type="time"':'type="number" step="'+(fractional?'0.01':'1')+'" '+([7,27].includes(index)?'':'min="0" ')+
      'placeholder="'+esc(computed[index])+'"');
  });
  showDialog(dialogHead(plan?'План на місяць':'Показники за '+fmtDate(period),funnelCourse)+
    '<form data-form="funnel" data-budget-currency="'+esc(currencyCode)+'" data-period="'+esc(period)+'" data-course="'+esc(funnelCourse)+'"><div class="formbody">'+
    '<p class="dim">Порожнє поле використовує автоматичне значення. Ручна правка розрахункової колонки діє лише в цьому рядку.</p>'+
    (solo&&!plan?'<p class="dim">Для «Зайшли в бот» пріоритет має дата підписки на воронку «Соло». «Долучилися до ефіру» рахує датовані відвідування ефіру «Соло».</p>':'')+'<div class="formrow funnel-inputs">'+controls.join('')+'</div></div>'+formFoot()+'</form>','input');
}

function loadAds(reportMonth) {
  if (demoMode || localMode || authRequired) return;
  if (adRequests.has(reportMonth)) return adRequests.get(reportMonth);
  const token=getLocal('olia-access-token');
  const previous=JSON.stringify([adReports.get(reportMonth),adErrors.get(reportMonth)]);
  const task=request('funnel-analytics?feed=ads&month='+encodeURIComponent(reportMonth)).then(report=>{
    if(getLocal('olia-access-token')!==token)return;
    adReports.set(reportMonth,report);
    adErrors.delete(reportMonth);
  }).catch(error=>{
    if(getLocal('olia-access-token')===token)adErrors.set(reportMonth,error.message);
  }).finally(()=>{
    adRequests.delete(reportMonth);
    if(((page==='analytics'&&funnelMonth===reportMonth)||(page==='home'&&month===reportMonth))&&previous!==JSON.stringify([adReports.get(reportMonth),adErrors.get(reportMonth)]))render();
  });
  adRequests.set(reportMonth,task);
  return task;
}

function loadFunnel(month, refresh=false) {
  void loadAds(month);
  if (demoMode || localMode || authRequired || (!refresh && funnelMonths.has(month))) return;
  if (funnelRequests.has(month)) return funnelRequests.get(month);
  const token = getLocal('olia-access-token');
  const task = request('funnel-analytics?month='+encodeURIComponent(month))
    .then(rows=>{
      if (getLocal('olia-access-token')!==token) return;
      funnelMonths.set(month,rows);
      funnelErrors.delete(month);
    })
    .catch(error=>{funnelErrors.set(month,error.message);})
    .finally(()=>{
      funnelRequests.delete(month);
      if (page==='analytics'&&funnelMonth===month) render();
    });
  funnelRequests.set(month,task);
  return task;
}

function acquisitionSource(record, date = record.date||record.created, related = [], resolve = funnelOrigin(miniRows())) {
  const channel = row => saleSources[row.sale_source]||sources[row.source];
  const explicit = channel(record);
  const first = date ? resolve(record,date,record.time) : '';
  const smart = record.flags?record:smartMatch(record);
  const known = related.filter(row=>!date||!row.created||row.created<=date)
    .map(row=>row.kind==='booking'&&row.created?resolve(row,row.created,row.booking_time)||channel(row):channel(row))
    .find(value=>value&&value!==sources.other&&value!==sources.booking);
  return first||(explicit!==sources.other&&explicit!==sources.booking?explicit:'')||
    smartFunnel(smart)||known||record.utm_source||smart?.utm_source||'—';
}

function bookingSource(record, resolve = funnelOrigin(miniRows())) {
  return resolve(record,record.created,record.booking_time)||saleSources[record.sale_source]||record.utm_source||'—';
}

function buyerProfile(buyer) {
  const profile = buyer.kind==='booking'?bookingProfile(buyer):null;
  const smart = profile?profile.smart:buyer.flags?buyer:smartMatch(buyer);
  const related = new Set(profile?.related||bookingRelations(buyer));
  const knownKeys = contactKeys(smart||buyer);
  const linksContact = row => {
    const id = smartId(row);
    if (smart&&id) return id===smart.user_id;
    return related.has(row)||sharedContactKey(knownKeys,contactKeys(row));
  };
  const purchases=miniRows().filter(p=>p===buyer||linksContact(p));
  const linked = row => linksContact(row)||purchases.some(p=>identityMatch(row,p));
  const sales=data().deals.filter(d=>isMainCourseDeal(d)&&firstPaymentOn.has(d.id)&&(d===buyer||linked(d)));
  const imported=demoMode?[]:mainPurchases.filter(p=>p===buyer||linked(p));
  const largeCourses=[
    ...sales.map(d=>[esc(saleCourse(d)||'Основний курс'),dateLabel(firstPaymentOn.get(d.id)),money(paid(d),true)]),
    ...imported.filter(p=>reportSheetPayments().includes(p)).map(p=>[esc(p.course||'Курс не вказано'),dateLabel(p.date),money(p.amount,true)])
  ];
  const display = profile?.display||buyer;
  const dealRecords=data().deals.filter(d=>d===buyer||linked(d));
  const contact = [...new Set([display.contact,display.email,smart?.contact,smart?.email].filter(Boolean))].join(' · ');
  const name = knownName(display.name)||knownName(smart?.name)||dealRecords.map(d=>knownName(d.name)).find(Boolean)||display.email||display.contact||'Картка клієнта';
  const origin = acquisitionSource(buyer,buyer.date||firstPaymentOn.get(buyer.id)||buyer.created,dealRecords);
  const dealIds = new Set(dealRecords.map(d=>d.id));
  const history = data().payments.filter(payment=>dealIds.has(payment.deal_id));
  const sheetReceipts = new Set(reportSheetPayments());
  const receipts = [
    ...history.map(p=>[dateLabel(p.date),esc(p.description),esc(p.payment_type||methods[p.method]||'—'),money(p.amount,true)]),
    ...imported.filter(p=>sheetReceipts.has(p)).map(p=>[dateLabel(p.date),esc(p.course||'Основний курс'),esc(p.payment_type||'—'),money(p.amount,true)])
  ];
  const taggedRecords=[...new Set([...dealRecords,...purchases,...imported,smart].filter(Boolean))]
    .filter(row=>utmFields.some(key=>row[key]));
  showDialog(dialogHead(name,contact)+'<div class="formbody">'+
    '<p class="client-origin"><span class="dim">Звідки прийшов</span> <strong>'+esc(origin)+'</strong></p>'+
    (dealRecords.length?panel('Картки в CRM','',table(['Запис','Курс / пакет','Дата'],dealRecords.map(d=>[
      button(kindNames[d.kind]||'Картка','edit-deal',{style:'ghost',extra:'data-id="'+esc(d.id)+'"'}),esc(d.package||'—'),dateLabel(d.created)
    ]))):'')+
    (receipts.length?panel('Надходження','',table(['Дата','Платіж','Спосіб','Сума'],receipts)):'')+
    (smart?'<details class="form-section"><summary>Контакт Smart Sender</summary><div>'+smartContactDetails(smart)+'</div></details>':'')+
    panel('Мінікурси','',purchases.length?table(['Мінікурс','Дата','Сума'],purchases.map(p=>[esc(p.topic),dateLabel(p.date),money(p.amount,true)])):empty('Покупок мінікурсів не знайдено'))+
    panel('Основні курси','',largeCourses.length?table(['Курс / пакет','Дата','Надійшло'],largeCourses):
      empty(mainError?'Аркуш основних курсів недоступний':'Збігів із продажами не знайдено'))+
    '<details class="form-section"><summary>UTM-мітки</summary><div>'+
    (taggedRecords.length?table(['Запис','Дата',...utmFields],taggedRecords.map(row=>[
      esc(row.topic||row.course||row.package||kindNames[row.kind]||(row.flags?'Smart Sender':'Картка клієнта')),dateLabel(row.date||row.created||smartDay(row.created_at)),
      ...utmFields.map(key=>esc(row[key]||'—'))
    ])):'<p class="dim">UTM-міток поки немає.</p>')+'</div></details>'+
    '<details class="form-section"><summary>Воронки й теги</summary><div>'+tagSummary(buyer)+'</div></details>'+smartHistory(buyer)+'</div>','[data-action="close-dialog"]');
}
const searchTerm = () => filters.query.trim().toLocaleLowerCase('uk');
function listResults() {
  const query = searchTerm();
  const board = Object.hasOwn(pipelines,page)&&filters.view==='board';
  if(page==='payments') {
    const payments = paymentsForList().filter(p=>matches(query,p.description,dealById(p.deal_id)?.name,dealById(p.deal_id)?.contact,dealById(p.deal_id)?.email,p.email,p.contact,p.external_id,p.booking_ref)
      && (!filters.stage||p.method===filters.stage)&&(!filters.debts||(['extra','topup'].includes(filters.debts)?salesReceiptType(dealById(p.deal_id))===filters.debts:(filters.debts==='linked')===!!p.deal_id))).sort((a,b)=>b.date.localeCompare(a.date));
    return '<div data-count="'+payments.length+'">'+panel('', '',payments.length?table(['Надходження','Клієнт','Тип','Дата','Спосіб','Сума'],payments.map(p=>[
      '<button class="client-name" data-action="'+(p.sheet_unmatched?'main-profile':'edit-payment')+'" data-id="'+esc(p.id)+'">'+esc(p.description)+'</button>'+(p.external_id?'<small class="row-meta">'+esc(p.external_id)+'</small>':''),
      dealById(p.deal_id)?client(dealById(p.deal_id)):esc(p.email||p.contact||'Без угоди'),esc(p.sheet_unmatched?'Основний курс':{main:'Основний курс',extra:'UpSale',topup:'Доплата'}[salesReceiptType(dealById(p.deal_id))]||'—'),dateLabel(p.date),esc(p.payment_type||methods[p.method]),'<span class="amount">'+money(p.amount,true)+'</span>'
    ])):empty('Надходжень немає','Додайте платіж або змініть фільтри.'))+'</div>';
  }
  const deals = rowsForPage().filter(d=>(contactSearch(query,d)||
    (query&&d.kind==='booking'&&matchesBookingQuery(query,d))||matches(query,d.keyword,d.lead_origin,d.audience_type,d.request_text))
    &&(!filters.stage||(page==='students'?trainingState(d):effectiveStage(d))===filters.stage)&&(!filters.pipeline||d.pipeline===filters.pipeline)
    &&(!filters.debts||(filters.debts==='paid'?isPaid(d):debt(d)>0&&(filters.debts!=='late'||d.due&&d.due<now())))).sort(rankByDate);
  const paymentCell = d => '<span class="nowrap">'+esc(plans[d.plan])+'</span><span class="row-meta">'+money(paid(d),true)+' з '+money(salePrice(d),true)+'</span>';
  const debtCell = d => '<span class="amount '+(debt(d)?'debt':'')+'">'+money(debt(d),true)+'</span>'+(debt(d)&&d.due?'<span class="row-meta '+(d.due<now()?'negative':'')+'">до '+fmtDate(d.due)+'</span>':'');
  let headers, make;
  if(page==='telegram'){
    headers=['Клієнт','Кодове слово','Джерело збору','Хто вивів на розбір','Етап','Дата'];
    make=d=>[client(d),esc(d.keyword||'—'),esc(d.lead_origin||'—'),esc(reviewHosts[d.review_host]||'—'),statusPill(d),dateLabel(d.created)];
  }else if(page==='instagram'){
    headers=['Клієнт','Хто звертається','Запит','Етап','Дата'];
    make=d=>[client(d),esc(d.audience_type||'—'),esc(d.request_text||'—'),statusPill(d),dateLabel(d.created)];
  }else if(page==='students'){
    headers=['Учень','Пакет','Навчання','Початок','Завершення','Оплата','Залишок'];
    make=d=>[client(d),esc(d.package||'—'),pill(trainingState(d),trainingLabel[trainingState(d)]),dateLabel(d.start),'<span class="'+(d.training==='active'&&d.end<now()?'debt':'')+'">'+fmtDate(d.end)+'</span>',paymentCell(d),debtCell(d)];
  }else if(page==='owners'||page==='upsell'||page==='topup'){
    headers=['Клієнт','Пакет','Етап','Оплата','Залишок'];
    make=d=>[client(d),esc(d.package||'—'),statusPill(d),paymentCell(d),debtCell(d)];
  }else if(page==='booking'){
    const resolve = funnelOrigin(miniRows());
    headers=['Клієнт','Напрям','Звідки прийшов','Курс','Етап','Дата і час'];
    make=d=>[client(d),esc(pipelines[d.pipeline]),esc(bookingSource(d,resolve)),'<span class="booking-course">'+esc(d.package||'—')+'</span>',bookingStatus(d),dateLabel(d.created)+(d.booking_time?'<small class="row-meta">'+esc(d.booking_time)+'</small>':'')];
  }else{
    headers=['Клієнт','Джерело','Пакет','Етап','Дата'];
    make=d=>[client(d),sourceTag(d.source),esc(d.package||'—'),statusPill(d),dateLabel(d.created)];
  }
  return '<div data-count="'+deals.length+'">'+(board ? kanban(deals) : panel('', '',deals.length?table(headers,deals.map(make)):empty('Записів немає','Додайте запис або змініть фільтри.')))+'</div>';
}
function refreshResults() {
  const list = document.getElementById('list-results');
  if(!list)return;
  list.innerHTML = listResults();
  updateCount();
}
function updateCount(){
  const count = document.getElementById('result-count');
  if(count)count.textContent='Записів: '+document.querySelector('#list-results [data-count]').dataset.count;
}
function kanban(deals) {
  return '<div class="kanban" aria-label="Дошка угод">'+Object.entries(page==='solo'?soloStages:stages).map(([stage,label])=>{
    const lane = deals.filter(d=>effectiveStage(d)===stage);
    return '<section class="lane" data-stage="'+stage+'"><div class="lanehead"><b>'+label+'</b><span>'+lane.length+'</span></div>'+lane.map(d=>'<article class="dealcard" draggable="'+(stage!=='paid')+'" data-drag="'+esc(d.id)+'"><button class="client-name" data-action="edit-deal" data-id="'+esc(d.id)+'">'+esc(d.kind==='booking'?bookingProfile(d).display.name:d.name)+'</button><p>'+esc(saleCourse(d)||sources[d.source])+'</p><div class="amount">'+(salePrice(d)?money(salePrice(d),true):'—')+'</div><p>'+esc(d.contact)+'</p></article>').join('')+
      (!['paid','refunded'].includes(stage)?button('Додати','new-deal',{glyph:'plus',style:'ghost',extra:'data-stage="'+stage+'"'}):'')+'</section>';
  }).join('')+'</div>';
}
function studentMetrics(){
  const rows = rowsForPage();
  const active = rows.filter(d=>trainingState(d)==='active').length;
  const soon = rows.filter(d=>trainingState(d)==='active'&&d.end>=now()&&d.end<=dateFor(now(),0,14)).length;
  return '<div class="stats secondary-stats">'+metric('Навчаються',numbers.format(active),'Активні учні','students')+metric('Скоро завершують',numbers.format(soon),'Протягом 14 днів','booking','purple')+
    metric('До сплати',money(rows.reduce((sum,d)=>sum+debt(d),0),true),'За всіма учнями','clock','orange')+'</div>';
}
function paymentsForList() {
  return [...data().payments,...reportSheetPayments().map(row=>({...row,id:mainPurchases.indexOf(row),sheet_unmatched:true,
    method:'wayforpay',description:row.course||'Оплата основного курсу'}))];
}
function paymentMetrics(){
  const list = paymentsForList();
  const monthly = list.filter(p=>p.date.startsWith(currentMonth));
  return '<div class="stats secondary-stats">'+metric('Цього місяця',money(monthly.reduce((sum,p)=>sum+p.amount,0),true),longMonth.format(new Date(currentMonth+'-01T00:00:00Z')),'wallet','green')+
    metric('Кількість платежів',numbers.format(monthly.length),'Цього місяця','sale','purple')+
    metric('Без угоди',numbers.format(list.filter(p=>!p.deal_id).length),'Можна прив’язати вручну','clock','orange')+'</div>';
}
function settings() {
  const url = localMode ? 'https://адреса-вашої-crm/api/webhooks/apix' : location.origin+'/api/webhooks/apix';
  const sample = JSON.stringify({event:'booking',external_id:'booking-001',name:'Ім’я клієнта',contact:'@username',smart_sender_user_id:'123456789',pipeline:'solo',package:'Старт',price:12000,plan:'split',created:now()},null,2);
  const samplePay = JSON.stringify({event:'payment',external_id:'transaction-001',booking_ref:'booking-001',status:'approved',currency:'UAH',amount:6000,date:now()},null,2);
  return head('Інтеграції','Автоброні, ліди й оплати через ApiX-Drive.')+
    '<div class="settings-grid"><section class="panel"><h2>ApiX-Drive</h2><p>'+ (workspace.webhook?pill('paid','Ключ налаштовано'):pill('decision','Очікує на підключення'))+'</p>'+
    '<div class="settingcode"><code id="webhook-url">'+esc(url)+'</code>'+button('Копіювати','copy-url',{glyph:'copy'})+'</div>'+
    '<ol><li>У сценарії ApiX-Drive додайте призначення <b>Webhooks → Send DATA (Custom)</b> і виберіть <b>POST JSON</b>.</li><li>Додайте заголовок <code>X-CRM-Key</code> із ключем <code>CRM_WEBHOOK_SECRET</code>.</li><li>Зіставте поля, надішліть тест і перевірте вкладку «Автоброні». Для «Менеджерів» передайте <code>managers</code>, для «Соло» — <code>solo</code>.</li></ol>'+
    '<pre>'+esc(sample)+'</pre><p>Для Telegram та Instagram передавайте <code>event: lead</code> і <code>source: telegram</code> або <code>instagram</code>. Історичні рядки з таблиці можна передати з оригінальними датами й унікальними <code>external_id</code>.</p><p><a href="https://apix-drive.com/en/help/how-to-connect-webhooks-as-destination" target="_blank" rel="noopener">Інструкція ApiX-Drive</a></p></section>'+
    '<section class="panel"><h2>WayForPay</h2><p>Передавайте підтверджені оплати з ApiX-Drive. <code>amount</code> — фактична сума платежу у гривнях. Для оплати 50/50 кожна частина має власний <code>external_id</code>, а <code>booking_ref</code> має збігатися з ідентифікатором автоброні.</p>'+
    '<pre>'+esc(samplePay)+'</pre><p>Якщо номера броні немає, передайте <code>email</code>, <code>phone</code> або <code>smart_sender_user_id</code>. За однозначного збігу CRM прив’яже платіж до наявної картки.</p><p><a href="https://wiki.wayforpay.com/uk/view/852102" target="_blank" rel="noopener">Документація WayForPay</a></p></section></div>';
}
function notify(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>toast.classList.remove('show'),2900);
}
const input = (label,name,value='',extra='') => '<label>'+esc(label)+'<input name="'+name+'" value="'+esc(value)+'" '+extra+'></label>';
const select = (label,name,value,choices) => '<label>'+esc(label)+'<select name="'+name+'">'+options(choices,value)+'</select></label>';
const closeButton = '<button type="button" class="iconbutton" data-action="close-dialog" aria-label="Закрити">'+icon('x')+'</button>';
const dialogHead = (title,sub='') => '<div class="dialog-head"><div><h2 id="dialog-title">'+esc(title)+'</h2>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div>'+closeButton+'</div>';
const formFoot = (extra='') => '<p class="form-error" role="alert"></p><div class="dialog-foot">'+extra+button('Скасувати','close-dialog')+'<button type="submit" class="button primary">Зберегти</button></div>';
const modeText = () => demoMode?'Демо-режим · зміни залишаться в демонстрації.':'';
const uah = value => (value||0)/100 || '';
const toCents = value => Math.round(Number(value||0)*100);
function showDialog(html, focus) {
  dialog.innerHTML=html;
  dialog.setAttribute('aria-labelledby','dialog-title');
  if (!dialog.open) dialog.showModal();
  dialog.querySelector(focus)?.focus();
}
function defaultDeal(stage) {
  const p = Object.hasOwn(pipelines,page)?page:'managers';
  const kind = page==='topup'?'upsell':page==='booking'||page==='upsell'?page:page==='students'?'student':'lead';
  const source = ['telegram','instagram','booking','topup','upsell'].includes(page)?page:'other';
  return {kind,source,pipeline:p,stage:stage||'new',name:'',contact:'',package:'',manager:'',price:0,plan:'',
    created:now(),closed:'',start:kind==='student'?now():'',end:kind==='student'?dateFor(now(),2):'',training:'active',due:'',note:'',parent:'',keyword:'',lead_origin:'',review_host:'',audience_type:'',request_text:''};
}
function utmEditor(record = {}) {
  return '<details class="form-section"><summary>UTM-мітки</summary><div><div class="formrow">'+
    utmFields.map(key=>input(key,key,record[key],'maxlength="500" autocomplete="off"')).join('')+
    '</div></div></details>';
}
function tagGroups(record, booking) {
  const smart = booking?booking.smart:record.flags?record:smartMatch(record);
  const related = booking?[record,...booking.related]:[record,...bookingRelations(record)];
  const purchases = miniRows().filter(row=>!/^бронюван/i.test(row.topic||'')&&
    (related.includes(row)||(smart&&sharedContactKey(contactKeys(smart),contactKeys(row)))));
  const tags = key => [...related,smart].filter(Boolean).flatMap(row=>String(row[key]||'').split(/[,;\n]+/).map(tag=>tag.trim()).filter(Boolean));
  const affiliations = smart?Object.keys(smart.flags).filter(key=>originFlags.includes(key)||['avto5','web_solo_0'].includes(key))
    .map(smartSourceLabel):[];
  return [
    ['Куплені мінікурси',purchases.map(row=>row.topic).filter(Boolean)],
    ['Воронки',[...related.map(row=>saleSources[row.sale_source]).filter(Boolean),...tags('funnel_tags'),...purchases.map(row=>row.topic),smartFunnel(smart),...affiliations].filter(Boolean)],
    ['Smart Sender',[...tags('smart_sender_tags'),...(smart?Object.keys(smart.flags).map(key=>smartLabels[key]).filter(Boolean):[])]]
  ].map(([label,items])=>[label,[...new Map(items.map(tag=>[tag.toLowerCase(),tag])).values()]]);
}
function tagSummary(record, booking) {
  return tagGroups(record, booking).map(([label,tags])=>'<div class="tag-group"><small class="dim">'+esc(label)+'</small><div class="tag-chips">'+
    (tags.length?tags.map(tag=>'<span class="tag-chip">'+esc(tag)+'</span>').join(''):'<span class="dim">—</span>')+'</div></div>').join('');
}
function tagEditor(record = {}, booking) {
  return '<details class="form-section"><summary>Воронки й теги</summary><div>'+
    '<div data-tag-summary>'+tagSummary(record,booking)+'</div>'+
    input('Теги воронок','funnel_tags',record.funnel_tags,'maxlength="1500" placeholder="Окремі теги через кому"')+
    input('Теги Smart Sender','smart_sender_tags',record.smart_sender_tags,'maxlength="1500" placeholder="Окремі теги через кому"')+
    '</div></details><div data-smart-history>'+smartHistory(booking?booking.smart:record)+'</div>';
}
function smartContactDetails(contact) {
  if (!contact) return '';
  const fields = [
    ['Smart Sender User ID',contact.user_id],['Ім’я',knownName(contact.name)],
    ['Телефон',contact.contact],['Пошта',contact.email],
    ['Telegram',contact.telegram_username||contact.username],['Instagram',contact.instagram_username],
    ['Перша воронка',smartFunnel(contact)],['Додано',contact.created_at],['Сесія ефіру',contact.webinar_session_id],
    ...utmFields.map(key=>[key,contact[key]]),
    ...['campaign_id','adset_id','ad_id','placement','fbclid'].map(key=>[key,contact[key]]),
    ...[
      ['Місто','city'],['Країна','country'],['Континент','continent'],['Часовий пояс','timezone'],['Мова','language'],
      ['ОС','os'],['Браузер','browser'],['Стать','gender'],['Дата народження','date_of_birth'],
      ['Пристрій','device_type'],['MCC','device_mcc'],['MNC','device_mnc'],
    ].map(([label,key])=>[label,contact['system_'+key]]),
  ].filter(([,value])=>value);
  return table(['Поле','Значення'],fields.map(([label,value])=>[esc(label),esc(value)]));
}

function bookingContactDetails(record,profile) {
  const smart = profile.smart;
  if (smart) return '<p class="dim" role="status">Контакт Smart Sender знайдено.</p>'+smartContactDetails(smart);
  if (demoMode||localMode) return '';
  const message = smartStatus ? smartStatus : !smartReady ? 'Завантажуємо контакти Smart Sender…' :
    smartId(record) ? 'Контакт за цим User ID не знайдено.' : 'Однозначного збігу немає. Можна вказати Smart Sender User ID.';
  return '<p class="dim" role="status">'+esc(message)+'</p>';
}

function bookingContactResults(form) {
  const query = form.elements.smart_contact_query.value.trim().toLocaleLowerCase('uk');
  const results = form.querySelector('[data-booking-contact-results]');
  if (!query) {
    results.innerHTML = '';
    return;
  }
  if (!smartReady||smartStatus) {
    results.innerHTML = '<p class="dim">'+esc(smartStatus||'Завантажуємо контакти Smart Sender…')+'</p>';
    return;
  }
  const matches = activeSmartContacts().filter(contact=>contactSearch(query,contact)||
    [query,query.replace(/^@/,'')].some(term=>term&&[
      contact.user_id,contact.username,contact.telegram_username,contact.instagram_username
    ].some(value=>String(value||'').toLowerCase().includes(term)))).slice(0,8);
  results.innerHTML = matches.length ? matches.map(contact=>
    '<button type="button" data-action="select-booking-contact" data-id="'+esc(contact.user_id)+'"><span>'+
    esc(contact.name||contact.username||contact.user_id)+'<small> '+
    esc([contact.username&&'@'+contact.username.replace(/^@/,''),contact.email,contact.contact].filter(Boolean).join(' · '))+
    '</small></span><small>'+esc(contact.user_id)+'</small></button>').join('') :
    '<p class="dim">Контактів за цим запитом не знайдено.</p>';
}

function refreshBookingEditor() {
  const form = dialog.querySelector('form[data-booking-editor]');
  if (!dialog.open||!form||form.dataset.busy) return;
  const original = dealById(form.dataset.id)||defaultDeal();
  const identityFields = ['smart_sender_user_id','contact','email','telegram_username','instagram_username'];
  const changed = Object.fromEntries(identityFields.filter(key=>form.elements[key].value!==form.elements[key].defaultValue)
    .map(key=>[key,form.elements[key].value]));
  const record = {...original,...changed};
  if (Object.keys(changed).length) delete record.smart_booking_profile;
  const profile = bookingProfile(record);
  for (const key of ['name','contact','email','telegram_username','instagram_username',...utmFields]) {
    const field = form.elements[key];
    if (field.value!==field.defaultValue) continue;
    field.defaultValue = profile.display[key]||'';
    field.value = field.defaultValue;
  }
  if (form.dataset.id) dialog.querySelector('#dialog-title').textContent = form.elements.name.value;
  form.querySelector('[data-booking-contact]').innerHTML = bookingContactDetails(record,profile);
  form.elements.booking_origin.value = bookingSource(record);
  form.querySelector('[data-tag-summary]').innerHTML = tagSummary(record,profile);
  form.querySelector('[data-smart-history]').innerHTML = smartHistory(profile.smart);
  bookingContactResults(form);
}

function dealEditor(deal, stage, linkContact = false) {
  const record = deal || defaultDeal(stage);
  const booking = record.kind==='booking'?bookingProfile(record):null;
  const d = booking?.display||record;
  const telegramLead=d.kind==='lead'&&d.source==='telegram';
  const instagramLead=d.kind==='lead'&&d.source==='instagram';
  const simpleLead=telegramLead||instagramLead;
  const status = deal ? stages[effectiveStage(deal)] : '';
  const title = deal ? d.name : (definitions[page]?.[2] || 'Додати лід');
  const links = d.kind==='upsell'?{'':'Без прив’язки',...Object.fromEntries(data().deals.filter(o=>o.kind!=='upsell'&&o.id!==d.id).sort((a,b)=>a.name.localeCompare(b.name,'uk')).map(o=>[o.id,o.name+(o.contact?' · '+o.contact:'')]))}:null;
  const allowedPipelines = d.kind==='booking'?{managers:pipelines.managers,solo:pipelines.solo}:pipelines;
  const [payKey,payLabel] = paymentStatus(d);
  const sheetSale = sheetSaleByDeal.get(d.id);
  const visibleStage = effectiveStage(d);
  const actualPayment = d.kind==='booking'&&isPaid(d);
  const stagesForBooking = d.pipeline==='solo'
    ? {...soloBookingStages,...(d.stage==='won'&&!actualPayment?{won:'В обробці'}:{})}
    : {new:'Новий',contact:'В обробці',...(d.stage==='won'?{won:'В обробці'}:{})};
  const legacyPaidStage = actualPayment&&!['paid','lost','refunded'].includes(d.stage);
  const stageField = d.kind==='booking'&&actualPayment&&d.pipeline!=='solo'
    ? '<label>Статус броні<input value="Оплачено" readonly></label><input type="hidden" name="stage" value="'+esc(d.stage)+'">'
    : d.kind==='booking'
      ? select('Статус броні','stage',legacyPaidStage?visibleStage:d.stage,stagesForBooking)
      : select('Етап угоди','stage',['lost','refunded'].includes(visibleStage)?visibleStage:isPaid(d)?'won':d.stage==='won'?'decision':d.stage,
        {...Object.fromEntries(Object.entries(d.pipeline==='solo'?soloStages:stages).filter(([key])=>key!=='paid')),won:'Оплачено'});
  const history = deal ? data().payments.filter(p=>p.deal_id===d.id) : [];
  const paymentMethod = d.payment_method||history.find(payment=>payment.method)?.method||'';
  const plan = d.kind==='booking'&&d.plan==='full'&&!d.booking_plan_explicit?'':d.plan;
  const half = Math.ceil(d.price/2);
  const firstRemaining = Math.max(0,half-paid(d));
  const remaining = debt(d);
  const ledger = deal ? '<div>'+pill(payKey,payLabel)+' <span class="row-meta">Сплачено '+money(paid(d),true)+' · залишок '+money(remaining,true)+'</span>'+
    (d.plan==='split'&&d.price?'<span class="row-meta">Перший внесок '+money(half,true)+' · '+(firstRemaining?'залишилось '+money(firstRemaining,true):'зібрано')+'<br>Другий внесок '+money(d.price-half,true)+' · '+(remaining-firstRemaining?'залишилось '+money(remaining-firstRemaining,true):'зібрано')+'</span>':'')+
    (history.length?'<div class="payment-list">'+history.map(p=>'<button type="button" data-action="edit-payment" data-id="'+esc(p.id)+'"><span>'+esc(p.description)+' <small class="dim">'+fmtDate(p.date)+'</small></span><strong>'+money(p.amount,true)+'</strong></button>').join('')+'</div>':'')+'</div>':'';
  showDialog(dialogHead(title,[status,modeText()].filter(Boolean).join(' · '))+
    '<form data-form="deal" '+(booking?'data-booking-editor ':'')+'data-id="'+esc(d.id||'')+'"><div class="formbody">'+(links?select('Клієнт у CRM','parent',d.parent,links):'')+
    '<div class="formrow">'+input('Ім’я клієнта','name',d.name,'required maxlength="160" autocomplete="off"')+input('Телефон / TG','contact',d.contact,'maxlength="160"')+'</div>'+
    '<div class="formrow">'+select('Пайплайн','pipeline',d.pipeline,allowedPipelines)+stageField+'</div>'+
    (d.kind==='booking'?input('Звідки прийшов','booking_origin',bookingSource(record),'readonly disabled')+
      '<input type="hidden" name="source" value="booking">':select('Джерело','source',d.source,sources))+
    (d.kind==='booking'?'<div class="formrow">'+input('Електронна пошта','email',d.email,'maxlength="254" inputmode="email"')+input('Час бронювання','booking_time',d.booking_time,'type="time"')+'</div>':'')+
    (telegramLead?input('Кодове слово','keyword',d.keyword,'maxlength="160" placeholder="Довільне кодове слово"')+
      '<div class="formrow">'+input('Джерело збору','lead_origin',d.lead_origin,'maxlength="160" placeholder="Звідки прийшов лід"')+select('Хто вивів на розбір','review_host',d.review_host,reviewHosts)+'</div>':'')+
    (instagramLead?input('Хто звертається','audience_type',d.audience_type,'maxlength="160"')+'<label>Запит<textarea name="request_text" maxlength="3000">'+esc(d.request_text)+'</textarea></label>':'')+
    (!simpleLead?'<div class="formrow">'+input(d.kind==='booking'?'Курс':'Пакет','package',d.package,'maxlength="160"')+input('Вартість, ₴','price',uah(d.price),'type="number" min="0" max="1000000000" step="0.01" inputmode="decimal"')+'</div>'+
    '<div class="formrow">'+select('Схема оплати','plan',plan,plans)+input('Сплатити залишок до','due',d.due,'type="date"')+'</div>'+
    '<div class="formrow">'+select('Куди надійшла оплата','payment_method',paymentMethod,
      {'':'Не вибрано',...saleMethods,...(paymentMethod&&!saleMethods[paymentMethod]?{[paymentMethod]:methods[paymentMethod]}:{})})+
    (!sheetSale&&d.kind!=='booking'?input('Дата оплати','closed',d.closed,'type="date"'):'')+'</div>':'')+
    (sheetSale?'<div class="formrow">'+input('Оплачений курс','sheet_payment_course',sheetSale.course,'readonly')+
      input('Дата оплати','sheet_payment_date',sheetSale.date,'type="date" readonly')+'</div>':'')+
    (!simpleLead||sheetSale?ledger:'')+utmEditor(d)+tagEditor(record,booking)+
    (booking?'<details class="form-section" '+(linkContact?'open':'')+'><summary>Контакт Smart Sender</summary><div>'+
      input('Знайти контакт Smart Sender','smart_contact_query','','type="search" autocomplete="off" placeholder="Ім’я, нік, телефон, пошта або User ID"')+
      '<div data-booking-contact-results class="search-results" aria-live="polite"></div>'+
      input('Smart Sender User ID','smart_sender_user_id',record.smart_sender_user_id,'maxlength="64" autocomplete="off"')+
      '<div class="formrow">'+input('Нік у Telegram','telegram_username',d.telegram_username,'maxlength="160"')+
      input('Нік в Instagram','instagram_username',d.instagram_username,'maxlength="160"')+'</div>'+
      '<div data-booking-contact>'+bookingContactDetails(record,booking)+'</div></div></details>':'')+
    (!simpleLead?'<details class="form-section" '+(d.start?'open':'')+'><summary>Навчання</summary><div><label class="checklabel"><input type="checkbox" name="enrollment" '+(d.start?'checked ':'')+(d.kind==='student'?'disabled':'')+'>Додати до учнів</label>'+
    '<div data-course-fields '+(d.start?'':'hidden')+'><div class="formrow">'+input('Дата початку','start',d.start,'type="date"')+input('Дата завершення','end',d.end,'type="date"')+'</div>'+
    select('Статус навчання','training',d.training,training)+'</div></div></details>':'')+
    '<details class="form-section"><summary>Дати й нотатки</summary><div>'+input('Дата заявки','created',d.created,'type="date" required')+(d.kind==='booking'||simpleLead||sheetSale?'<input type="hidden" name="closed" value="'+esc(d.closed)+'">':'')+'<label>Нотатка<textarea name="note" maxlength="3000">'+esc(d.note)+'</textarea></label>'+
    (d.external_id?'<span class="row-meta">Зовнішній номер '+esc(d.external_id)+'</span>':'')+'</div></details></div>'+
    formFoot(deal?button('Історія покупок','deal-profile',{style:'left',extra:'data-id="'+esc(d.id)+'"'})+
      (!simpleLead?button('Додати оплату','linked-payment',{glyph:'plus',style:'ghost',extra:'data-id="'+esc(d.id)+'"'}):''):'')+'</form>',linkContact?'[name="smart_contact_query"]':'[name="name"]');
}
function paymentEditor(payment, dealId, returnDeal) {
  const p = payment || {description:'',date:now(),method:'manual',amount:0,deal_id:dealId||''};
  const deal = dealById(p.deal_id);
  const customers = {'':'Без прив’язки',...Object.fromEntries([...data().deals].sort((a,b)=>a.name.localeCompare(b.name,'uk')).map(d=>[
    d.id,d.name+(d.package?' · '+d.package:'')+(d.contact?' · '+d.contact:'')]))};
  showDialog(dialogHead(payment?'Редагувати надходження':'Додати надходження',modeText())+
    '<form data-form="payment" data-id="'+esc(p.id||'')+'" data-return="'+esc(returnDeal||'')+'"><div class="formbody">'+
    select('Клієнт або угода','deal_id',p.deal_id||'',customers)+input('Призначення','description',p.description,'maxlength="160"')+
    '<div class="formrow">'+input('Сума, ₴','amount',uah(p.amount),'type="number" min=".01" max="1000000000" step="0.01" inputmode="decimal" required')+input('Дата оплати','date',p.date,'type="date" required')+'</div>'+
    select('Спосіб оплати','method',p.method,methods)+(deal?'<span class="row-meta">Залишок за угодою '+money(debt(deal),true)+'</span>':'')+
    (p.booking_ref?'<span class="row-meta">Номер бронювання '+esc(p.booking_ref)+'</span>':'')+'</div>'+formFoot()+'</form>','[name="amount"]');
}
function editSale(deal) {
  const d=deal||{};
  const payment=deal?data().payments.find(p=>p.deal_id===deal.id):null;
  const course=Object.entries(courses).find(([,label])=>label===d.package)?.[0]||'solo_course';
  showDialog(dialogHead(deal?'Редагування продажу':'Створення нового продажу',modeText())+
    '<form data-form="sale-edit" data-id="'+esc(d.id||'')+'" data-payment="'+esc(payment?.id||'')+'"><div class="formbody">'+
    '<div class="formrow">'+input('Ім’я платника','name',d.name||'','required maxlength="160" autocomplete="name"')+input('Телефон / TG','contact',d.contact||'','maxlength="160" autocomplete="tel"')+'</div>'+
    input('Email','email',d.email||'','type="email" maxlength="254" autocomplete="email"')+
    '<div class="formrow">'+select('Звідки клієнт','sale_source',d.sale_source||'autoweb',saleSources)+select('Курс / пакет','course',course,courses)+'</div>'+
    '<div class="formrow">'+select('Куди надійшла оплата','method',payment?.method||'wayforpay',saleMethods)+select('Оплата','plan',d.plan||'',plans)+'</div>'+
    '<div class="formrow">'+input('Повна вартість курсу, ₴','price',uah(d.price),'type="number" min="0.01" max="1000000000" step="0.01" required inputmode="decimal"')+input('Фактично надійшло, ₴','amount',uah(payment?.amount),'type="number" min="0.01" max="1000000000" step="0.01" required inputmode="decimal"')+'</div>'+
    '<div class="formrow">'+input('Дата оплати','date',payment?.date||saleDate(d)||now(),'type="date" required')+input('Коментар','note',d.note||'','maxlength="3000"')+'</div>'+
    '<small class="dim">Для оплати 50/50 внесіть фактично отриману першу частину. Залишок CRM порахує автоматично.</small>'+utmEditor(d)+tagEditor(d)+'</div>'+formFoot()+'</form>','[name="name"]');
}
function findResults(value) {
  const needle = value.trim().toLocaleLowerCase('uk');
  if(!needle) return '<p class="dim">Введіть ім’я, контакт або назву пакета.</p>';
  const deals = data().deals.filter(d=>contactSearch(needle,d)||(d.kind==='booking'&&matchesBookingQuery(needle,d))).sort(rankByDate).slice(0,12);
  const buyers = miniRows().filter(p=>contactSearch(needle,p)).filter((p,i,rows)=>!rows.slice(0,i).some(other=>identityMatch(p,other))).slice(0,12);
  return deals.map(d=>{
    const profile = d.kind==='booking'?bookingProfile(d).display:d;
    return '<button type="button" data-action="edit-deal" data-id="'+esc(d.id)+'"><span>'+esc(profile.name)+'<small> '+esc(profile.contact||profile.email)+'</small></span><small>'+esc(kindNames[d.kind])+'</small></button>';
  }).join('')+
    buyers.map(p=>button(p.email||p.contact,'buyer-profile',{style:'ghost',extra:'data-id="'+miniRows().indexOf(p)+'"'})).join('')||
    '<p class="dim">За цим запитом нічого не знайдено.</p>';
}
function searchDialog() {
  showDialog(dialogHead('Пошук клієнта')+'<div class="formbody"><input type="search" id="global-query" aria-label="Пошук клієнта" placeholder="Ім’я, телефон, пошта або пакет…"><div class="search-results" id="search-results">'+findResults('')+'</div></div>','#global-query');
}

function reconcileSheetReceipts({deals,payments}) {
  linkedSheetReceipts = [];
  unmatchedSheetReceipts = [];
  sheetSaleByDeal = new Map();
  sheetMatchedByPayment = new Map();
  if (demoMode) return;
  const used = new Set();
  const externalIds = new Set();
  const ordered = mainPurchases.map((row,index)=>({row,index})).sort((a,b)=>
    (a.row.date+a.row.time).localeCompare(b.row.date+b.row.time));
  for (const {row,index} of ordered) {
    if (row.external_id&&externalIds.has(row.external_id)) continue;
    if (row.external_id) externalIds.add(row.external_id);
    const candidates = paymentDealCandidates(deals,row);
    const matched = matchPaymentDeal(candidates,row.course);
    const duplicate = payments.find(payment=>!used.has(payment.id)&&(
      (row.external_id&&payment.external_id===row.external_id)||
      (matched&&matched.id===payment.deal_id&&payment.date===row.date&&payment.amount===row.amount&&
        (!row.external_id||!payment.external_id))));
    const deal = (duplicate&&dealById(duplicate.deal_id))||matched;
    if (duplicate) used.add(duplicate.id);
    if (!deal) {
      if (duplicate) continue;
      unmatchedSheetReceipts.push(row);
      continue;
    }
    if (!sheetSaleByDeal.has(deal.id)) sheetSaleByDeal.set(deal.id,row);
    if (duplicate) {
      if (!duplicate.deal_id) sheetMatchedByPayment.set(duplicate.id,{...row,...duplicate,deal_id:deal.id,sheet_receipt:true});
      continue;
    }
    linkedSheetReceipts.push({...row,id:'sheet-main:'+index,deal_id:deal.id,sheet_receipt:true,method:'wayforpay',
      description:row.course||'Оплата основного курсу'});
  }
}
function reportSheetPayments() {
  return unmatchedSheetReceipts;
}
function salesPage() {
  const origin = funnelOrigin(miniRows());
  const receipts = data().payments.filter(payment=>['main','extra'].includes(salesReceiptType(dealById(payment.deal_id))));
  const imported = reportSheetPayments();
  const latest = [...receipts,...imported].reduce((date,payment)=>payment.date>date?payment.date:date,'');
  const activeMonth = salesMonth ?? (latest||warsawDate()).slice(0,7);
  const inView = row => !activeMonth||row.date.startsWith(activeMonth);
  const byDeal = Map.groupBy(receipts.filter(inView),payment=>payment.deal_id);
  const sales = [...byDeal].map(([id,payments])=>{
    const d = dealById(id);
    const firstInView = payments.reduce((date,payment)=>payment.date<date?payment.date:date,payments[0].date);
    return {
      customer:'<button class="client-name" data-action="deal-profile" data-id="'+esc(d.id)+'">'+esc(knownName(d.name)||smartMatch(d)?.name||d.email||d.contact||'Без імені')+'</button>',
      course:saleCourse(d)||'Курс не вказано',date:firstInView,amount:payments.reduce((sum,payment)=>sum+payment.amount,0),source:sheetSaleByDeal.has(d.id)?'Google Таблиці':'CRM',
      origin:acquisitionSource(d,firstPaymentOn.get(d.id),bookingRelations(d),origin),
      edit:button('Редагувати','edit-sale',{style:'ghost',extra:'data-id="'+esc(d.id)+'"'})
    };
  });
  const entries=[...sales,...imported.filter(inView).map(p=>({
    customer:button(knownName(p.name)||smartMatch(p)?.name||p.email||p.contact||'Без контакту','main-profile',{style:'ghost',extra:'data-id="'+mainPurchases.indexOf(p)+'"'}),
    course:p.course||'Курс не вказано',date:p.date,amount:p.amount,source:'Google Таблиці',origin:acquisitionSource(p,p.date,bookingRelations(p),origin),edit:''
  }))].sort((a,b)=>b.date.localeCompare(a.date));
  const label = activeMonth?longMonth.format(new Date(activeMonth+'-01T00:00:00Z')):'За весь час';
  const start = activeMonth||warsawDate().slice(0,7);
  const navigator = '<div class="filters sales-period" aria-label="Період продажів">'+
    button('Попередній','sales-month',{extra:'data-control="prev" data-value="'+monthAt(start,-1)+'"'})+
    '<strong aria-live="polite">'+esc(label)+'</strong>'+
    button('Наступний','sales-month',{extra:'data-control="next" data-value="'+monthAt(start,1)+'"'})+
    button(activeMonth?'За весь час':'Цей місяць','sales-month',{style:'ghost',extra:'data-control="toggle" data-value="'+(activeMonth?'':warsawDate().slice(0,7))+'"'})+'</div>';
  const groups=Map.groupBy(entries,row=>row.course);
  const summary=[...groups].map(([course,rows])=>[esc(course),String(rows.length),money(rows.reduce((sum,p)=>sum+p.amount,0),true)]);
  return head('Продажі','Курси, пакети та оплати клієнтів.',button('Оновити','refresh-mini',{style:'ghost'})+button('Створити продаж','new-sale',{glyph:'plus',style:'primary'}))+
    navigator+
    (mainError?'<p class="notice error">Аркуш оплат основних курсів недоступний.</p>':'')+
    (entries.length?'<div class="sales-summary">'+panel('Підсумок за курсами','',
      table(['Курс / пакет','Записів','Надійшло'],summary),
      '<strong class="sales-summary-total" aria-label="Усього надійшло">'+money(entries.reduce((sum,p)=>sum+p.amount,0),true)+'</strong>')+'</div>'+
    panel('Учні','',table(['Клієнт','Курс / пакет','Дата','Звідки прийшов','Джерело запису','Надійшло','Дії'],entries.map(row=>[
      row.customer,esc(row.course),dateLabel(row.date),esc(row.origin),esc(row.source),money(row.amount,true),row.edit
    ]))):empty(activeMonth?'Продажів за цей місяць немає':'Продажів ще немає'));
}
function saleEditor() {
  showDialog(dialogHead('Створити продаж')+'<form data-form="sale"><div class="formbody">'+
    '<div class="formrow">'+input('Телефон','contact','','autocomplete="tel"')+input('Електронна пошта','email','','type="email" autocomplete="email"')+'</div>'+
    '<div data-sale-match aria-live="polite"></div>'+
    input('Ім’я клієнта','name','','required maxlength="160"')+
    select('Напрям','pipeline','solo',pipelines)+select('Звідки клієнт','sale_source','',{'':'Не вказано',...saleSources})+
    select('Курс / пакет','package','',{'':'Оберіть курс або пакет',...Object.fromEntries(salePackages.map(name=>[name,name]))})+
    '<div class="formrow">'+input('Вартість, ₴','price','','type="number" min=".01" step=".01" required')+
    input('Надійшло, ₴','amount','','type="number" min=".01" step=".01" required')+'</div>'+
    '<div class="formrow">'+select('Спосіб оплати','method','wayforpay',methods)+select('Оплата','plan','',plans)+'</div>'+
    input('Дата оплати','date',now(),'type="date" required')+utmEditor()+tagEditor()+'</div>'+formFoot()+'</form>','[name="email"]');
  void loadSmart();
}
const confirmedSaleClients = new WeakMap();
const saleClientQuery = fields => ({contact:fields.contact.value,email:fields.email.value});

function suggestSaleClient(form) {
  const fields = form.elements;
  const details = saleClientQuery(fields);
  const status = form.querySelector('[data-sale-match]');
  const confirmed = confirmedSaleClients.get(form);
  if (confirmed && confirmed.query.email===details.email && confirmed.query.contact===details.contact) return confirmed;
  if (confirmed) {
    confirmedSaleClients.delete(form);
    if (fields.name.value===confirmed.profile.name) fields.name.value='';
  }

  const smart = matchSmartContact(details,activeSmartContacts());
  const eligible = data().deals.filter(deal=>salesReceiptType(deal)!=='topup'&&deal.kind!=='upsell');
  const candidates = eligible.filter(deal=>identityMatch(deal,details)||
    (smart?.contact&&smartId(deal)===smart.contact.user_id));
  const deal = candidates.length===1?candidates[0]:null;
  const linked = deal ? smartMatch(deal) : null;
  const conflict = smart?.contact && deal && smartId(deal) && smartId(deal)!==smart.contact.user_id;
  if (candidates.length>1 || smart?.ambiguous || conflict ||
      (linked && smart?.contact && linked.user_id!==smart.contact.user_id)) {
    status.textContent='Є кілька збігів. Уточніть пошту або телефон.';
    return {ambiguous:true};
  }
  const contact = smart?.contact||linked;
  if (deal||contact) {
    const profile = {
      name:knownName(deal?.name)||knownName(contact?.name),
      email:contact?.email||deal?.email,
      contact:phoneKey(contact?.contact)?contact.contact:phoneKey(deal?.contact)?deal.contact:''
    };
    status.innerHTML='<div class="sale-contact-preview">'+
      '<dl><dt>Ім’я</dt><dd>'+esc(profile.name||'—')+'</dd>'+
      '<dt>Пошта</dt><dd>'+esc(profile.email||'—')+'</dd>'+
      '<dt>Телефон</dt><dd>'+esc(profile.contact||'—')+'</dd></dl>'+
      button('Об’єднати','merge-sale-contact',{style:'primary'})+'</div>';
    return {deal,contact,profile};
  }
  status.textContent=!smartReady&&!smartStatus&&!localMode?'Завантажуємо контакти Smart Sender…':
    miniRows().some(row=>identityMatch(row,details))?'Знайдено історію покупок мінікурсів.':'';
  return {};
}

function confirmSaleClient(form) {
  const match = suggestSaleClient(form);
  if (!match.profile || match.confirmed) return;
  const fields = form.elements;
  for (const [key,value] of Object.entries(match.profile)) {
    if (value) fields[key].value=value;
  }
  if (match.deal) fields.pipeline.value=match.deal.pipeline;
  confirmedSaleClients.set(form,{...match,confirmed:true,query:saleClientQuery(fields)});
  form.querySelector('[data-sale-match]').textContent='Контакт вибрано.';
  (fields.name.value?fields.package:fields.name).focus();
}
function loadMini() {
  if (localMode) { miniLoaded=true; return; }
  if (authRequired) return;
  if (miniRequest) return miniRequest;
  const token = getLocal('olia-access-token');
  const previous = JSON.stringify([miniLoaded,miniGroups,mainPurchases,mainError,miniError]);
  miniRequest=request('mini-purchases').then(snapshot=>{
    if (getLocal('olia-access-token')!==token) return;
    miniGroups=snapshot.groups;
    if (!snapshot.mainError) mainPurchases=snapshot.main;
    mainError=snapshot.mainError;
    miniError='';
  }).catch(error=>{miniError=error.message;}).finally(()=>{
    miniRequest=null;
    miniLoaded=true;
    if (previous===JSON.stringify([miniLoaded,miniGroups,mainPurchases,mainError,miniError])) return;
    if (['mini','home','sales','analytics','booking','solo','managers','owners','payments','leads','telegram','instagram','students'].includes(page)) {
      const focused = document.activeElement?.id;
      const isMiniQuery = page==='mini' && document.activeElement?.matches('input[data-filter="query"]');
      const caret = isMiniQuery ? document.activeElement.selectionStart : null;
      render();
      const field = isMiniQuery ? document.querySelector('input[data-filter="query"]') : focused && document.getElementById(focused);
      if (field) field.focus({preventScroll:true});
      if (caret!=null) field?.setSelectionRange(caret,caret);
    }
    refreshBookingEditor();
    const query=document.getElementById('global-query');
    if (query) document.getElementById('search-results').innerHTML=findResults(query.value);
  });
  return miniRequest;
}

function accessDialog() {
  showDialog(dialogHead('Вхід у CRM','Введіть значення CRM_ACCESS_TOKEN з налаштувань Vercel.')+
    '<form data-form="access"><div class="formbody">'+input('Ключ доступу','access_token','','type="password" autocomplete="current-password" required')+
    '<small class="dim">Ключ зберігається лише у цьому браузері.</small></div>'+formFoot()+'</form>','[name="access_token"]');
}

async function request(path,body) {
  const headers={Authorization:'Bearer '+(getLocal('olia-access-token')||'')};
  if(body)headers['Content-Type']='application/json';
  const response=await fetch('/api/'+path,body?{method:'POST',headers,body:JSON.stringify(body)}:{headers,cache:'no-store'});
  if(response.status===401){const error=new Error('Введіть ключ доступу до CRM.');error.status=401;throw error;}
  if(!response.ok) {
    let message='Операція тимчасово недоступна. Спробуйте ще раз.';
    try{message=(await response.json()).error||message;}catch{}
    throw new Error(message);
  }
  return response.json();
}
async function loadWorkspace() {
  loadError='';
  authRequired=false;
  try {
    workspace=localMode?(JSON.parse(getLocal('olia-workspace')||'null')||workspace):await request('workspace');
  } catch(error) {
    loadError=error.message;
    authRequired=error.status===401;
  } finally {
    loaded=true;
    render();
  }
}
async function storeRecord(type,payload,mode) {
  if(mode||localMode){
    const holder=mode?demo:workspace;
    const list=holder[type];
    const index=list.findIndex(record=>record.id===payload.id);
    if(type==='payments'&&!payload.description&&!payload.deal_id)throw new Error('Додайте призначення надходження.');
    if(type==='payments'&&!payload.description)payload.description='Оплата за угодою';
    if(type==='deals'&&payload.end&&payload.end<payload.start)throw new Error('Дата завершення має бути після початку навчання.');
    if(type==='deals'&&payload.closed&&payload.closed<payload.created)throw new Error('Дата угоди має бути після дати заявки.');
    let saved;
    if(index<0) { saved={...payload,id:crypto.randomUUID(),revision:1}; list.push(saved); }
    else { saved={...list[index],...payload,revision:list[index].revision+1}; list[index]=saved; }
    if(!mode) setLocal('olia-workspace',JSON.stringify(workspace));
    return saved;
  }
  if(loadError) throw new Error('Робочі дані недоступні. Оновіть сторінку.');
  const saved = await request(type,payload);
  try {
    workspace = await request('workspace');
  } catch {
    loadError='Зміни збережено. Оновіть робочі дані, щоб їх побачити.';
  }
  return saved;
}
function enqueue(type,payload) {
  const mode=demoMode;
  const task=queue.then(()=>storeRecord(type,payload,mode));
  queue=task.catch(()=>{});
  return task;
}
function go(next) {
  if(page===next) return;
  page=next;
  filters={query:'',stage:'',pipeline:'',debts:'',view:'board'};
  document.body.classList.remove('menu-open');
  render();
  if (page==='analytics') void loadFunnel(funnelMonth);
  if (page==='home') void loadAds(month);
  if(page==='sales')void loadMini();
  if(page==='ai-direct')void loadAiDirect();
  if(['home','smart','analytics','sales','leads','booking','students','mini','solo','owners','managers','telegram','instagram','upsell','topup'].includes(page))void loadSmart();
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',()=>go(Object.hasOwn(navNames,location.hash.slice(1))?location.hash.slice(1):'home'));
document.addEventListener('keydown',event=>{
  if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){
    event.preventDefault();
    searchDialog();
  }
});
document.addEventListener('click',async event=>{
  const target=event.target.closest('[data-action]');
  if(!target)return;
  const {action,id,value,stage}=target.dataset;
  if(action==='open-menu')document.body.classList.add('menu-open');
  if(action==='close-menu')document.body.classList.remove('menu-open');
  if(action==='close-dialog')dialog.close();
  if(action==='search')searchDialog();
  if(action==='new-sale')saleEditor();
  if(action==='merge-sale-contact')confirmSaleClient(target.closest('form[data-form="sale"]'));
  if(action==='refresh-ai-direct')await loadAiDirect();
  if(action==='refresh-mini')await loadMini();
  if(action==='refresh-smart')await loadSmart();
  if(action==='inspect-smart-contact'){
    const output=target.parentElement.querySelector('[data-smart-inspection]');
    target.disabled=true;
    output.textContent='Перевіряємо теги й підписки…';
    try {
      const result=await request('smart-sender?inspectContact='+encodeURIComponent(id));
      output.innerHTML=result.sections.map(({section,status,rows,fields,limited})=>{
        const label=section==='tags'?'Теги':'Підписки на воронки';
        if(status!==200)return '<p>'+label+' · API повернув '+esc(status)+'.</p>';
        return '<p>'+label+(limited?' · перші 20':'')+'</p>'+
          (rows.length?table(['Назва','Поля з датами'],rows.map(row=>[
            esc(row.name),esc(row.dates.map(([field,date])=>field+' = '+date).join(' · ')||'—')
          ])):'<p>Записів немає.</p>')+
          (fields.length?'<small class="dim">Поля відповіді · '+esc(fields.join(', '))+'</small>':'');
      }).join('');
    } catch(error) { output.textContent=error.message; }
    finally { target.disabled=false; }
  }
  if(action==='smart-profile'){
    const contact=activeSmartContacts().find(row=>row.user_id===id);
    if(contact)buyerProfile(contact);
  }
  if(action==='funnel-course'&&analyticsFunnels.includes(value)){funnelCourse=value;render();}
  if(action==='change-month'){
    const {section,direction}=target.dataset;
    if (section==='analytics') funnelMonth=value;
    else periods.booking=value;
    render();
    content.querySelector('[data-action="change-month"][data-direction="'+direction+'"]')?.focus({preventScroll:true});
    if (section==='analytics') void loadFunnel(funnelMonth);
  }
  if(action==='refresh-funnel')await Promise.all([loadMini(),loadFunnel(funnelMonth,true),loadWorkspace(),loadSmart()]);
  if(action==='edit-funnel')funnelEditor(value);
  if(action==='buyer-profile'&&miniRows()[Number(id)])buyerProfile(miniRows()[Number(id)]);
  if(action==='main-profile'&&mainPurchases[Number(id)])buyerProfile(mainPurchases[Number(id)]);
  if(action==='deal-profile'&&dealById(id))buyerProfile(dealById(id));
  if(action==='all-leads') location.hash='leads';
  if(action==='open-sales') location.hash='sales';
  if(action==='sales-month'){
    salesMonth=value;
    render();
    content.querySelector('[data-action="sales-month"][data-control="'+target.dataset.control+'"]')?.focus({preventScroll:true});
  }
  if(action==='reload') await loadWorkspace();
  if(action==='sign-in')accessDialog();
  if(action==='sign-out'){
    setLocal('olia-access-token','');
    workspace={deals:[],payments:[],webhook:false};
    miniGroups=[];
    mainPurchases=[];
    miniLoaded=false;
    miniError='';
    mainError=false;
    funnelMonths.clear();
    funnelErrors.clear();
    adReports.clear();
    adErrors.clear();
    smartContacts=[];
    smartReady=false;
    smartStatus='';
    await loadWorkspace();
  }
  if(action==='chart'){chartMetric=value;render();}
  if(action==='bar-month'){month=value;render();void loadAds(month);}
  if(action==='toggle-view'){filters.view=filters.view==='board'?'table':'board';render();}
  if(action==='new-deal')dealEditor(null,stage);
  if(action==='edit-sale'&&dealById(id)){
    if(sheetSaleByDeal.has(id)||cardReceipts.some(payment=>payment.deal_id===id))dealEditor(dealById(id));
    else editSale(dealById(id));
  }
  if(action==='process-booking'&&dealById(id)){
    try{await enqueue('deals',{...dealById(id),stage:'contact'});render();notify('Бронь передано в пайплайн «'+pipelines[dealById(id)?.pipeline]+'»');}
    catch(error){notify(error.message);}
  }
  if(action==='edit-deal'&&dealById(id))dealEditor(dealById(id));
  if(action==='link-booking-contact'&&dealById(id)?.kind==='booking'){
    dealEditor(dealById(id),undefined,true);
    void loadSmart();
  }
  if(action==='select-booking-contact'&&activeSmartContacts().some(row=>row.user_id===id)){
    const form = target.closest('form[data-booking-editor]');
    if(form){
      form.elements.smart_sender_user_id.value=id;
      form.elements.smart_contact_query.value='';
      refreshBookingEditor();
      form.querySelector('[type="submit"]').focus();
    }
  }
  if(action==='new-payment')paymentEditor();
  if(action==='linked-payment')paymentEditor(null,id,id);
  if(action==='edit-payment'){
    const payment=data().payments.find(item=>item.id===id);
    const returnDeal=dialog.querySelector('[data-form="deal"]')?.dataset.id;
    if(payment?.card_confirmation||payment?.sheet_receipt)dealEditor(dealById(payment.deal_id));
    else if(payment)paymentEditor(payment,null,returnDeal);
  }
  if(action==='copy-url'){
    const url=document.getElementById('webhook-url');
    try{await navigator.clipboard.writeText(url.textContent);notify('Адресу скопійовано');}
    catch{const range=document.createRange();range.selectNodeContents(url);getSelection()?.removeAllRanges();getSelection()?.addRange(range);notify('Адресу виділено для копіювання');}
  }
});
document.addEventListener('input',event=>{
  const field=event.target;
  if(field.name==='smart_contact_query')bookingContactResults(field.form);
  const sale=field.closest('[data-form="sale"]');
  if(sale&&['contact','email'].includes(field.name))suggestSaleClient(sale);
  if(field.id==='global-query')document.getElementById('search-results').innerHTML=findResults(field.value);
  if(field.matches('input[data-filter]')){
    filters[field.dataset.filter]=field.value;
    if(page==='mini')document.getElementById('mini-results').innerHTML=miniResults();
    else if(page==='smart')document.getElementById('smart-results').innerHTML=smartResults();
    else refreshResults();
  }
});
document.addEventListener('change',event=>{
  const field=event.target;
  if(field.id==='mini-course-filter'){
    miniCourseFilter=field.value;
    document.getElementById('mini-results').innerHTML=miniResults();
    return;
  }
  if(field.id==='funnel-month'&&field.validity.valid&&field.value){
    funnelMonth=field.value;
    render();
    void loadFunnel(funnelMonth);
    return;
  }
  if(field.dataset.period){periods[field.dataset.period]=field.value;render();return;}
  if(field.id==='month'&&field.validity.valid&&field.value){month=field.value;render();void loadAds(month);}
  if(field.matches('select[data-filter]')){filters[field.dataset.filter]=field.value;refreshResults();}
  const form=field.closest('[data-form="deal"]');
  if(!form)return;
  if(form.hasAttribute('data-booking-editor')&&['smart_sender_user_id','contact','email','telegram_username','instagram_username'].includes(field.name))
    refreshBookingEditor();
  if(field.name==='enrollment'){
    form.querySelector('[data-course-fields]').hidden=!field.checked;
    if(field.checked&&!form.elements.start.value){form.elements.start.value=now();form.elements.end.value=dateFor(now(),2);}
  }
  if(field.name==='start'&&field.value)form.elements.end.value=dateFor(field.value,2);
  if(field.name==='parent'&&dealById(field.value)){
    const linked=dealById(field.value);
    form.elements.name.value=linked.name;
    form.elements.contact.value=linked.contact;
    form.elements.pipeline.value=linked.pipeline;
  }
});
dialog.addEventListener('submit',async event=>{
  event.preventDefault();
  const form=event.target;
  const action=form.dataset.form;
  if(!action||form.dataset.busy)return;
  const raw=Object.fromEntries(new FormData(form));
  const submit=form.querySelector('[type="submit"]');
  const errorEl=form.querySelector('.form-error');
  form.dataset.busy='true';
  errorEl.textContent='';
  submit.disabled=true;
  try {
    if(action==='access'){
      setLocal('olia-access-token',raw.access_token);
      dialog.close();
      await loadWorkspace();
      if(authRequired)throw new Error('Ключ не підійшов. Перевірте CRM_ACCESS_TOKEN у Vercel.');
      void loadMini();
      void loadSmart();
      if(page==='analytics') void loadFunnel(funnelMonth);
      if(page==='ai-direct') void loadAiDirect();
      if(page==='home') void loadAds(month);
      notify('Вхід виконано');
      return;
    }else if(action==='funnel'){
      const effectiveMonth = form.dataset.period.slice(0,7);
      const metrics=Object.fromEntries(Object.entries(raw).filter(([,value])=>value!=='').map(([key,value])=>
        [key==='budget'?'budgetUsd':key,key==='adTime'?value:funnelMoneyFields.has(key)?Math.round(Number(value)*100*(key==='budget'?1:funnelUsdRate)):Number(value)]));
      const prior=(funnelMonths.get(effectiveMonth)||[]).find(row=>row.course===form.dataset.course&&row.period===form.dataset.period);
      for(const key of ['budget','clicks']) if(!form.elements[key]&&prior?.metrics[key]!=null)metrics[key]=prior.metrics[key];
      const saved = await request('funnel-analytics',{metrics,course:form.dataset.course,period:form.dataset.period});
      const days = (funnelMonths.get(effectiveMonth)||[]).filter(row=>row.course!==saved.course||row.period!==saved.period);
      funnelMonths.set(effectiveMonth,[...days,{...saved,reference:prior?.reference}]);
    }else if(action==='sale'){
      const {deal:previous,contact,ambiguous,confirmed}=suggestSaleClient(form);
      if(ambiguous) throw new Error('Уточніть пошту або телефон, щоб знайти один контакт.');
      if((previous||contact)&&!confirmed) throw new Error('Підтвердьте знайдений контакт кнопкою «Об’єднати».');
      const payload={...raw,name:form.elements.name.value,id:previous?.id,
        contact:form.elements.contact.value||previous?.contact||'',email:raw.email||previous?.email||contact?.email||'',
        price:toCents(raw.price),amount:toCents(raw.amount)};
      if(previous) for (const key of [...utmFields,...tagFields,'sale_source']) if (!payload[key]?.trim()) delete payload[key];
      if(contact&&!previous?.smart_sender_user_id) payload.smart_sender_user_id=contact.user_id;
      if(contact&&!previous) for(const key of [...utmFields,...tagFields,'telegram_username','instagram_username','fbclid']) {
        if(!payload[key]&&contact[key]) payload[key]=contact[key];
      }
      if(!raw.package)throw new Error('Оберіть курс або пакет.');
      if(demoMode||localMode){
        const deal=await storeRecord('deals',{...defaultDeal(),...previous,...payload,stage:'won',closed:previous?.closed||raw.date,created:previous?.created||raw.date},demoMode);
        await storeRecord('payments',{deal_id:deal.id,amount:payload.amount,date:raw.date,method:raw.method,description:'Оплата за '+raw.package},demoMode);
      }else{
        await request('sales',payload);
        await loadWorkspace();
      }
    }else if(action==='sale-edit'){
      const packageName=courses[raw.course];
      const normalized=value=>String(value||'').trim().toLocaleLowerCase('uk');
      const contactKey=value=>{const text=normalized(value);const digits=text.replace(/\D/g,'');return digits.length>=7?digits.slice(-10):text.replace(/^@/,'');};
      let previous=dealById(form.dataset.id);
      if(!previous) previous=data().deals.find(d=>(raw.email&&normalized(d.email)===normalized(raw.email))||(raw.contact&&contactKey(d.contact)===contactKey(raw.contact)));
      const pipeline=previous?.pipeline||(raw.course==='solo_course'?'solo':raw.course.startsWith('owners_')?'owners':'managers');
      const deal=await storeRecord('deals',{...previous,...Object.fromEntries([...utmFields,...tagFields].map(key=>[key,raw[key]])),id:previous?.id,kind:previous?.kind||'lead',name:raw.name,contact:raw.contact,email:raw.email,pipeline,source:previous?.source||'other',stage:'won',package:packageName,manager:previous?.manager||'',price:toCents(raw.price),plan:raw.plan,created:previous?.created||raw.date,closed:raw.date,start:previous?.start||'',end:previous?.end||'',training:previous?.training||'active',due:raw.plan==='split'?dateFor(raw.date,0,30):'',note:raw.note,parent:previous?.parent||'',sale_source:raw.sale_source},demoMode);
      const oldPayment=data().payments.find(p=>p.id===form.dataset.payment);
      await storeRecord('payments',{...oldPayment,id:oldPayment?.id,deal_id:deal.id,description:'Оплата за '+packageName,amount:toCents(raw.amount),date:raw.date,method:raw.method},demoMode);
      if(!demoMode&&!localMode)workspace=await request('workspace');
      page='sales'; location.hash='sales';
    }else if(action==='deal'){
      const previous=dealById(form.dataset.id);
      const kind=previous?.kind || defaultDeal().kind;
      if(kind==='booking'){
        if(previous&&raw.stage==='paid'&&isPaid(previous)&&!['lost','refunded'].includes(previous.stage)) raw.stage=previous.stage;
        delete raw.smart_contact_query;
        raw.booking_plan_explicit=raw.plan?'1':'';
      }
      if(previous&&kind==='booking'){
        const explicitId = raw.smart_sender_user_id?.trim();
        if (explicitId&&explicitId!==previous.smart_sender_user_id&&smartReady&&
          !activeSmartContacts().some(contact=>contact.user_id===explicitId))throw new Error('Контакт за цим Smart Sender User ID не знайдено.');
        for(const key of ['name','contact','email','telegram_username','instagram_username',...utmFields]){
          if(raw[key]===form.elements[key].defaultValue)raw[key]=previous[key]||'';
        }
      }
      const enabled=kind==='student'||raw.enrollment;
      if(enabled&&!raw.start)throw new Error('Вкажіть дату початку навчання.');
      if(raw.stage==='won'&&!raw.closed)raw.closed=warsawDate();
      if(kind!=='booking'&&form.elements.plan){
        const fullPayment=raw.stage==='won'&&raw.plan==='full';
        if(fullPayment&&toCents(raw.price)<=0)throw new Error('Вкажіть вартість для підтвердження повної оплати.');
        raw.confirmed_full_payment=fullPayment?'1':'0';
      }
      await enqueue('deals',{...previous,...raw,id:previous?.id,kind,price:toCents(raw.price),
        start:enabled?raw.start:'',end:enabled?raw.end||dateFor(raw.start,2):'',closed:raw.stage==='won'?raw.closed:''});
    }else{
      const previous=data().payments.find(p=>p.id===form.dataset.id);
      const linked=dealById(raw.deal_id);
      await enqueue('payments',{...previous,...raw,deal_id:raw.deal_id||null,amount:toCents(raw.amount)});
      if(linked&&linked.stage!=='won')await enqueue('deals',{...linked,stage:'won',closed:raw.date});
    }
    render();
    const back=dealById(form.dataset.return);
    if(back)dealEditor(back);else dialog.close();
    notify(action==='payment'?'Надходження збережено':'Запис збережено');
  }catch(error){errorEl.textContent=error.message;}
  finally{delete form.dataset.busy;submit.disabled=false;}
});
document.addEventListener('dragstart',event=>{
  const card=event.target.closest('[data-drag]');
  if(!card)return;
  dragId=card.dataset.drag;
  event.dataTransfer.setData('text/plain',dragId);
  event.dataTransfer.effectAllowed='move';
});
document.addEventListener('dragover',event=>{
  const lane=event.target.closest('.lane');
  if(dragId&&lane){event.preventDefault();lane.classList.add('lit');}
});
document.addEventListener('dragleave',event=>{
  const lane=event.target.closest('.lane');
  if(lane&&!lane.contains(event.relatedTarget))lane.classList.remove('lit');
});
document.addEventListener('dragend',()=>{
  dragId=null;
  for(const lane of document.querySelectorAll('.lane.lit'))lane.classList.remove('lit');
});
document.addEventListener('drop',async event=>{
  const lane=event.target.closest('.lane');
  const deal=dealById(dragId);
  if(!lane||!deal)return;
  event.preventDefault();
  lane.classList.remove('lit');
  const stage=lane.dataset.stage;
  if(stage==='paid'&&!(deal.kind==='booking'&&deal.pipeline==='solo')){notify('Додайте оплату, щоб завершити угоду');return;}
  if(stage===effectiveStage(deal))return;
  try{await enqueue('deals',{...deal,stage,closed:stage==='won'?now():''});render();notify('Етап угоди змінено');}
  catch(error){notify(error.message);}
});
render();
await loadWorkspace();
void loadMini();
void loadSmart();
if (page==='analytics') void loadFunnel(funnelMonth);
if (page==='ai-direct') void loadAiDirect();
if (page==='home') void loadAds(month);
setInterval(()=>{
  if (document.visibilityState!=='visible'||demoMode) return;
  if (page!=='settings'&&page!=='smart') void loadMini();
  if (page==='analytics') void loadAds(funnelMonth);
  if (page==='home') void loadAds(month);
  if (['smart','analytics','booking','solo','managers'].includes(page)) void loadSmart();
},60000);
