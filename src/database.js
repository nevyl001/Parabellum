class DatabaseError extends Error {
 constructor(code,status) {
  super('Parabellum Supabase: '+code+(status?' (HTTP '+status+')':''));
  this.code=code;
 }
}

export function databaseIssue(error) {
 console.error(error instanceof DatabaseError?error.message:'Parabellum: '+(error?.name||'Error'));
 return error instanceof DatabaseError?error.code:'DATABASE_UNEXPECTED';
}

export async function database(query, options={}, resource='parabellum_registrations') {
 const endpoint=process.env.SUPABASE_URL?.trim();
 const key=process.env.SUPABASE_SECRET_KEY?.trim();
 if(!endpoint||!key) throw new DatabaseError('DATABASE_ENV_MISSING');
 let origin;
 try {
  const url=new URL(endpoint);
  if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash||!['/','/rest/v1','/rest/v1/'].includes(url.pathname)) throw Error();
  origin=url.origin;
 }catch{throw new DatabaseError('DATABASE_URL_INVALID');}
 if(key.startsWith('sb_publishable_')) throw new DatabaseError('DATABASE_KEY_PUBLIC');
 const headers={apikey:key,'Content-Type':'application/json',...options.headers};
 if(!key.startsWith('sb_secret_')) headers.Authorization='Bearer '+key;
 let response;
 try{
  response=await fetch(origin+'/rest/v1/'+resource+query,{
   ...options,headers,signal:AbortSignal.timeout(8000)
  });
 }catch{throw new DatabaseError('DATABASE_UNREACHABLE');}
 if(response.ok) return response;
 const body=await response.clone().json().catch(()=>null);
 if(body?.code==='23505') return response;
 let code='DATABASE_HTTP_'+response.status;
 if(['PGRST204','PGRST205','42703','42P01'].includes(body?.code)) code='DATABASE_SCHEMA';
 if(response.status===401) code='DATABASE_KEY_REJECTED';
 if(response.status===403||body?.code==='42501') code='DATABASE_PERMISSION';
 throw new DatabaseError(code,response.status);
}
export async function listRegistrations(fields, filters={}, resource='parabellum_registrations') {
 const rows=[];
 const pageSize=500;
 for(let offset=0;;offset+=pageSize){
  const query=new URLSearchParams({...filters,select:fields,order:'id.asc',limit:pageSize,offset});
  const response=await database('?'+query,{},resource);
  const page=await response.json();
  rows.push(...page);
  if(page.length<pageSize) return rows;
 }
}
