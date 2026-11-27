export async function database(query, options={}) {
 const endpoint=process.env.SUPABASE_URL;
 const key=process.env.SUPABASE_SECRET_KEY;
 if (!endpoint||!key) throw Error('Missing Supabase configuration');
 const headers={apikey:key,'Content-Type':'application/json',...options.headers};
 if (!key.startsWith('sb_secret_')) headers.Authorization='Bearer '+key;
 return fetch(endpoint.replace(/\/$/,'')+'/rest/v1/parabellum_registrations'+query,{
  ...options,headers,signal:AbortSignal.timeout(8000)
 });
}
export async function listRegistrations(fields, filters={}) {
 const rows=[];
 const pageSize=500;
 for(let offset=0;;offset+=pageSize){
  const query=new URLSearchParams({...filters,select:fields,order:'id.asc',limit:pageSize,offset});
  const response=await database('?'+query);
  if(!response.ok) throw Error('Supabase list failed: '+response.status+' ('+((await response.json()).code||'no code')+')');
  const page=await response.json();
  rows.push(...page);
  if(page.length<pageSize) return rows;
 }
}
