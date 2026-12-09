import { parse } from 'csv-parse/sync';
import { createSign } from 'node:crypto';

const endpoint='https://oauth2.googleapis.com/token';
const flags=['bot_started','web0_book','web1_book','m_1','m_2','m_3','m_4','avto5','web_solo_0','web_click_m','web_click_s','web_visit_m','web_visit_s','ig_source','tg_source',
  ...Array.from({length:7},(_,i)=>'vsl_'+(i+1))];
const fields=['created_at','user_id','phone','mail','name','username','first_funnel','webinar_session_id','utm_source','utm_medium',
  'utm_campaign','utm_content','utm_term','campaign_id','adset_id','ad_id','placement','fbclid','funnel_tags','smart_sender_tags',
  'telegram_username','instagram_username','system_city','system_country','system_continent','system_timezone','system_language',
  'system_os','system_browser','system_gender','system_date_of_birth','system_device_type','system_device_mcc','system_device_mnc'];
const aliases={
  created_at:['create_date','created_date'],
  phone:['system_phone','номер_телефону','телефон'],
  mail:['email','system_email','system_mail','пошта','почта'],
  name:['full_name','fullname','ім’я',"ім'я"],
  telegram_username:['system_telegram_username','tg_username'],
  instagram_username:['system_instagram_username','ig_username'],
  funnel_tags:['funnels'],
  smart_sender_tags:['tags'],
};
const eventAliases={
  m_2:['практикум_з_заперечень','практикум_із_заперечень'],
  web0_book:['бронь_на_автовеб_для_соло'],
  web1_book:['бронь_на_автовеб_/_менеджери'],
  avto5:['solo_funnel_subscribed','solo_funnel_subscription'],
  web_visit_s:['долучився_до_автовебу'],
};
const identityFields=['phone','mail','telegram_username','instagram_username','username'];
const tagFields=new Set(['funnel_tags','smart_sender_tags']);
const cell=value=>String(value??'').trim().slice(0,500);
const columnName=value=>cell(value).toLowerCase().replace(/[\s-]+/g,'_').replace(/^userid$/,'user_id').replace(/^vsl_?([1-7])(?=_|$)/,'vsl_$1');
const firstTouch=new Set(['created_at','first_funnel','campaign_id','adset_id','ad_id','placement','fbclid',...fields.filter(key=>key.startsWith('utm_'))]);
let access, snapshot, pending;

export async function googleSheetsAccessToken() {
  if(access?.until>Date.now()) return access.value;
  const account=JSON.parse(process.env.SMART_SENDER_GOOGLE_CREDENTIALS);
  const now=Math.floor(Date.now()/1000);
  const encode=value=>Buffer.from(JSON.stringify(value)).toString('base64url');
  const claims={iss:account.client_email,scope:'https://www.googleapis.com/auth/spreadsheets.readonly',aud:endpoint,iat:now,exp:now+3600};
  const unsigned=encode({alg:'RS256',typ:'JWT'})+'.'+encode(claims);
  const signature=createSign('RSA-SHA256').update(unsigned).sign(account.private_key).toString('base64url');
  const response=await fetch(endpoint,{method:'POST',body:new URLSearchParams({
    grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:unsigned+'.'+signature
  }),signal:AbortSignal.timeout(8000)});
  if(!response.ok) throw new Error('Google OAuth failed');
  const result=await response.json();
  access={value:result.access_token,until:Date.now()+Math.max(0,result.expires_in-60)*1000};
  return access.value;
}

export function parseSmartSender(values) {
  const [headers=[],...rows]=values;
  const columns = new Map();
  headers.forEach((field,index)=>{
    const key=columnName(field);
    if(!columns.has(key))columns.set(key,[]);
    columns.get(key).push(index);
  });
  if(!columns.has('user_id')) throw new Error('Missing user_id');
  const contacts = new Map();
  for(const row of rows){
    const read=key=>(columns.get(key)||[]).map(index=>cell(row[index])).find(Boolean)||'';
    const id=read('user_id');
    if(!id)continue;
    const contact=contacts.get(id)||{user_id:id,flags:{},events:{},journal:new Map(),identifiers:{},eventSources:{}};
    const firstFunnel=read('first_funnel');
    if(!contact.first_funnel_at&&firstFunnel&&(!contact.first_funnel||contact.first_funnel===firstFunnel))
      contact.first_funnel_at=read('first_funnel_at');
    for(const key of fields){
      const names=[key,...(aliases[key]||[])];
      const values=names.flatMap(name=>(columns.get(name)||[]).map(index=>cell(row[index]))).filter(Boolean);
      const value=values[0];
      if(!value)continue;
      if(identityFields.includes(key)){
        const list=contact.identifiers[key]||new Set();
        for(const identifier of values)list.add(identifier);
        contact.identifiers[key]=list;
      }
      if(firstTouch.has(key)&&contact[key])continue;
      contact[key]=tagFields.has(key)?
        [...new Set([contact[key],...values].filter(Boolean).flatMap(tags=>tags.split(/[,;\n]+/).map(tag=>tag.trim()).filter(Boolean)))].join(', '):value;
    }
    const addEvent=(key,at,session,source)=>{
      contact.flags[key]=true;
      if(source&&(!contact.eventSources[key]||at))contact.eventSources[key]=source;
      if(!at)return;
      if(!contact.events[key])contact.events[key]=at;
      const id=JSON.stringify([key,at,session]);
      const event=contact.journal.get(id)||{key,at,session};
      if(source&&!event.source)event.source=source;
      contact.journal.set(id,event);
    };
    const eventType=columnName(read('event_type'));
    const eventKey=flags.includes(eventType)?eventType:flags.find(key=>eventAliases[key]?.includes(eventType));
    if(eventKey)addEvent(eventKey,read('event_at'),read('webinar_session_id'),read('event_source'));
    const tag=columnName(read('tag_name'));
    const tagEvent=/^web[\s_]+solo[\s_]*\/[\s_]*0$/i.test(tag)?'web_solo_0':
      flags.find(key=>eventAliases[key]?.includes(tag));
    if(tagEvent&&tagEvent!=='m_2'&&tagEvent!=='avto5')
      addEvent(tagEvent,read('tag_applied_at')||read('tag_subscription_date'),'',read('event_source'));
    const funnelEvent=eventAliases.m_2.includes(columnName(read('funnel_name')))?'m_2':'';
    if(funnelEvent)addEvent(funnelEvent,read('funnel_subscription_date'),'',read('event_source'));
    for(const key of flags){
      for(const field of [key,...(eventAliases[key]||[])]){
        const value = read(field);
        const at=read(field+'_at')||read(field+'_date')||read(field+'_subscription_date')||
          (/^\d{1,4}[./-]\d{1,2}[./-]\d{2,4}(?:$|[T\s])/.test(value)?value:'');
        if(/^(?:1|true|yes|так)$/i.test(value)||at)addEvent(key,at,read(field+'_session_id'),read(field+'_source'));
      }
    }
    contact.contact=contact.phone||'';
    contact.email=contact.mail||'';
    contacts.set(id,contact);
  }
  return [...contacts.values()].map(({journal,...contact})=>{
    const eventsByTime=new Map();
    for(const event of journal.values()){
      const key=JSON.stringify([event.key,event.at]);
      if(!eventsByTime.has(key))eventsByTime.set(key,[]);
      eventsByTime.get(key).push(event);
    }
    const events=[...eventsByTime.values()].flatMap(group=>{
      const sessions=group.filter(event=>event.session);
      if(!sessions.length)return group;
      const source=group.find(event=>!event.session)?.source;
      if(sessions.length===1&&source&&!sessions[0].source)sessions[0].source=source;
      return sessions;
    });
    return {...contact,journal:events,identifiers:Object.fromEntries(Object.entries(contact.identifiers).map(([key,list])=>[key,[...list]]))};
  });
}

export async function smartSenderSnapshot() {
  const source=process.env.SMART_SENDER_SHEET_ID?.trim();
  if(!source)return {configured:false,contacts:[]};
  const link=source.match(/^https:\/\/docs\.google\.com\/spreadsheets\/d\/([\w-]+)(?:[/?#]|$)/);
  const id=link?.[1]||source;
  if(!/^[\w-]+$/.test(id))throw new Error('Invalid Google Sheet ID');
  if(snapshot?.until>Date.now())return snapshot.data;
  if(pending)return pending;
  pending=(async ()=>{
    const tab=process.env.SMART_SENDER_SHEET_TAB||'New';
    let values;
    if(process.env.SMART_SENDER_GOOGLE_CREDENTIALS){
      const range=encodeURIComponent("'"+tab.replace(/'/g,"''")+"'!A:ZZ");
      const response=await fetch('https://sheets.googleapis.com/v4/spreadsheets/'+id+'/values/'+range,{
        headers:{Authorization:'Bearer '+await googleSheetsAccessToken()},signal:AbortSignal.timeout(12000)
      });
      if(!response.ok)throw new Error('Google Sheets read failed');
      ({values=[]}=await response.json());
    }else{
      const gid=link&&source.match(/[#?&]gid=(\d+)(?:[&#]|$)/)?.[1];
      const base='https://docs.google.com/spreadsheets/d/'+id;
      const readCsv = async url => {
        const response=await fetch(url,{signal:AbortSignal.timeout(12000)});
        if(!response.ok||response.headers.get('content-type')?.includes('text/html'))throw new Error('Google Sheets CSV read failed');
        const rows = parse(await response.text(),{bom:true,relax_column_count:true,skip_empty_lines:true});
        if(!rows[0]?.some(field=>columnName(field)==='user_id'))throw new Error('Missing user_id');
        return rows;
      };
      try {
        values=await readCsv(base+'/gviz/tq?'+new URLSearchParams({tqx:'out:csv',sheet:tab,headers:'1'}));
      } catch (error) {
        if(!gid)throw error;
        values=await readCsv(base+'/export?format=csv&gid='+gid);
      }
    }
    const data={configured:true,contacts:parseSmartSender(values),syncedAt:new Date().toISOString()};
    snapshot={until:Date.now()+45000,data};
    return data;
  })().finally(()=>{pending=undefined;});
  return pending;
}
