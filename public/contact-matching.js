export const phoneKey = value => {
  const text = String(value || '').trim();
  if (!/^[+\d() .-]+$/.test(text)) return '';
  const digits = text.replace(/\D/g,'').replace(/^00/,'');
  return /^0\d{9}$/.test(digits) ? '38'+digits : digits;
};
export const emailKey = value => String(value||'').trim().toLowerCase();
const handleKey = value => String(value||'').trim().toLowerCase().replace(/^@|^(?:https?:\/\/)?(?:www\.)?(?:t\.me|telegram\.me|instagram\.com)\//g,'').replace(/[/?#].*$/,'');
export const smartId = row => String(row.smart_sender_user_id||row.user_id||row.smart_sender_id||'').trim();
export function contactKeys(row) {
  const aliases = row.identifiers||{};
  const contact = row.contact||'';
  const tgContact = /^@|^(?:https?:\/\/)?(?:t\.me|telegram\.me)\//i.test(contact) ? contact : '';
  const igContact = /^(?:https?:\/\/)?(?:www\.)?instagram\.com\//i.test(contact) ? contact : '';
  const clickId = String(row.fbclid||'').trim();
  return new Set([
    ...(/^[a-zA-Z0-9_-]{12,}$/.test(clickId)?['fbclid:'+clickId]:[]),
    ...[contact,row.phone,...(aliases.phone||[])].map(phoneKey).filter(key=>key.length>=7).map(key=>'tel:'+key),
    ...[row.email,row.mail,...(aliases.mail||[])].map(emailKey).filter(key=>key.includes('@')).map(key=>'mail:'+key),
    ...[tgContact,row.telegram_username,row.system_telegram_username,row.username,...(aliases.telegram_username||[]),...(aliases.username||[])]
      .map(handleKey).filter(key=>/^[a-z0-9_]+$/.test(key)&&/[a-z_]/.test(key)).map(key=>'tg:'+key),
    ...[igContact,row.instagram_username,row.system_instagram_username,...(aliases.instagram_username||[])]
      .map(handleKey).filter(key=>/^[a-z0-9_.]+$/.test(key)).map(key=>'ig:'+key),
  ]);
}
export function sharedContactKey(left,right) {
  return [...left].some(key=>right.has(key));
}
export const knownName = value => {
  const name = String(value||'').trim();
  return /^(?:без імені|no[ _-]*client[ _-]*name)$/i.test(name)?'':name;
};

export function paymentDealCandidates(deals, payment) {
  const id = smartId(payment);
  const email = emailKey(payment.email);
  const phone = phoneKey(payment.contact);
  const eligible = deals.filter(deal=>deal.created<=payment.date&&
    !['student','upsell'].includes(deal.kind)&&
    ![deal.sale_source,deal.source].some(source=>source==='topup'||source==='upsell'));
  const identities = eligible.map(deal=>{
    let profile;
    if (deal.smart_booking_profile) {
      try { profile = JSON.parse(deal.smart_booking_profile); } catch {}
    }
    return {deal,id:smartId(deal)||(profile&&smartId(profile)),
      emails:[deal.email,profile?.email].map(emailKey),
      phones:[deal.contact,profile?.contact].map(phoneKey)};
  });
  const byId = id ? identities.filter(record=>record.id===id) : [];
  if (byId.length) return byId.map(record=>record.deal);
  const compatible = identities.filter(record=>!id||!record.id);
  const byEmail = email.includes('@') ? compatible.filter(record=>record.emails.includes(email)) : [];
  const byPhone = phone.length>=7 ? compatible.filter(record=>record.phones.includes(phone)) : [];
  return (byEmail.length&&byPhone.length ?
    byEmail.filter(record=>byPhone.includes(record)) : byEmail.length ? byEmail : byPhone).map(record=>record.deal);
}

export function matchPaymentDeal(candidates, course) {
  const sameCourse = course ? candidates.filter(deal=>deal.package===course) : [];
  const bookings = candidates.filter(deal=>deal.kind==='booking');
  const best = sameCourse.length ? sameCourse : bookings.length ? bookings : candidates;
  return best.length===1 ? best[0] : null;
}

const contactIndexes = new WeakMap();

export function matchSmartContact(row, contacts) {
  let index = contactIndexes.get(contacts);
  if (!index) {
    index = {byId:new Map(),byKey:new Map()};
    for (const contact of contacts) {
      index.byId.set(smartId(contact),contact);
      for (const key of contactKeys(contact)) {
        if (!index.byKey.has(key)) index.byKey.set(key,new Set());
        index.byKey.get(key).add(contact);
      }
    }
    contactIndexes.set(contacts,index);
  }
  const id = smartId(row);
  if (id) return {contact:index.byId.get(id)||null};
  const sets = [...contactKeys(row)].map(key=>index.byKey.get(key)).filter(Boolean);
  if (!sets.length) return null;
  const matches = [...sets[0]].filter(contact=>sets.every(set=>set.has(contact)));
  return matches.length===1?{contact:matches[0]}:{contact:null,ambiguous:true};
}
