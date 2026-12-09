const api = 'https://api.smartsender.com/v1';

export async function inspectSmartSenderContact(id,token) {
  const endpoints = ['tags','funnels'];
  const sections = await Promise.all(endpoints.map(async section=>{
    try {
      const response = await fetch(api+'/contacts/'+id+'/'+section+'?page=1&limitation=20',{
        headers:{Authorization:'Bearer '+token,Accept:'application/json'},
        redirect:'error',
        signal:AbortSignal.timeout(6500)
      });
      if (!response.ok) return {section,status:response.status};
      const body = await response.json();
      if (!Array.isArray(body.collection)) return {section,status:502};
      const fields = [...new Set(body.collection.flatMap(item=>Object.keys(item)))].sort();
      const rows = body.collection.map(item=>{
        const dates = Object.entries(item).flatMap(([key,value])=>{
          const entries = value&&typeof value==='object'&&!Array.isArray(value)
            ? Object.entries(value).map(([field,date])=>[key+'.'+field,date]) : [[key,value]];
          return entries.filter(([,date])=>typeof date==='string'&&
            /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/.test(date));
        });
        return {name:String(item.name||item.title||item.id||'').slice(0,160),dates};
      });
      return {section,status:200,fields,rows,limited:body.collection.length===20};
    } catch {
      return {section,status:502};
    }
  }));
  return {sections};
}
