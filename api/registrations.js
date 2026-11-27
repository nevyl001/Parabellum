import {createHash, timingSafeEqual} from 'node:crypto';

async function database(query, options={}) {
 const endpoint=process.env.SUPABASE_URL;
 const key=process.env.SUPABASE_SECRET_KEY;
 if (!endpoint||!key) throw Error('Missing Supabase configuration');
 const headers={apikey:key,'Content-Type':'application/json'};
 if (!key.startsWith('sb_secret_')) headers.Authorization='Bearer '+key;
 return fetch(endpoint.replace(/\/$/,'')+'/rest/v1/parabellum_registrations'+query,{
  ...options,headers,signal:AbortSignal.timeout(8000)
 });
}
function adminAuthorized(request) {
 const secret=process.env.ADMIN_PASSWORD;
 const password=request.headers.get('Authorization')?.slice(7);
 if (!secret||secret.length<24||!password||password.length>128||!request.headers.get('Authorization').startsWith('Bearer ')) return false;
 const digest=value=>createHash('sha256').update(value).digest();
 return timingSafeEqual(digest(password),digest(secret));
}
function json(data,status=200) {
 return Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
}
async function register(request) {
 const url=new URL(request.url);
 const origin=request.headers.get('Origin');
 if (!origin||new URL(origin).host!==(request.headers.get('host')||url.host)) return json({error:'Solicitud no autorizada.'},403);
 let input;
 try { input=await request.json(); } catch { return json({error:'Datos inválidos.'},400); }
 const field=name=>typeof input?.[name]==='string'?input[name].trim().replace(/\s+/g,' '):'';
 const challenge=field('challenge');
 const captain=field('captain');
 const contact=field('contact').replace(/\D/g,'');
 const team=challenge==='team'?field('team'):null;
 const two=challenge==='team'?field('member_two'):null;
 const three=challenge==='team'?field('member_three'):null;
 const category=challenge==='bike'?field('category'):null;
 const validName=name=>name.length>=2&&name.length<=100;
 if (!['winter','team','bike'].includes(challenge)||!validName(captain)||!/^\d{10,15}$/.test(contact)) return json({error:'Revisa el reto, el nombre completo y el teléfono (10 a 15 dígitos).'},400);
 if (challenge==='team'&&(![team,two,three].every(validName)||new Set([captain,two,three].map(x=>x.toLocaleLowerCase('es-MX'))).size!==3||field('deposit')!=='on')) return json({error:'Escribe el nombre de la tercia, tres integrantes distintos y confirma el depósito.'},400);
 if (challenge==='bike'&&!['Masculina','Femenina'].includes(category)) return json({error:'Selecciona una categoría.'},400);
 const id='PB-'+crypto.randomUUID().slice(0,8).toUpperCase();
 const saved=await database('',{method:'POST',body:JSON.stringify({
  id,challenge,captain,contact,team,member_two:two,member_three:three,category
 })});
 if (!saved.ok) {
  const error=await saved.json();
  if(error.code==='23505') return json({error:'Este atleta o capitán ya está inscrito en este reto con ese teléfono.'},409);
  throw Error('Supabase insert failed: '+saved.status);
 }
 return json({id},201);
}
export default {
 async fetch(request) {
  try {
   if(request.method==='POST') return await register(request);
   if(request.method==='GET') {
    if(!adminAuthorized(request)) return json({error:'Acceso restringido.'},401);
    const rows=[];
    const fields='id,challenge,captain,contact,team,member_two,member_three,category';
    const pageSize=500;
    for(let offset=0;;offset+=pageSize){
     const response=await database('?select='+fields+'&order=id.asc&limit='+pageSize+'&offset='+offset);
     if(!response.ok) throw Error('Supabase list failed: '+response.status);
     const page=await response.json();
     rows.push(...page);
     if(page.length<pageSize) break;
    }
    return json(rows);
   }
   return json({error:'Método no permitido.'},405);
  }catch(error){
   console.error(error.message);
   return json({error:'Ocurrió un error al consultar o guardar la inscripción.'},500);
  }
 }
};
