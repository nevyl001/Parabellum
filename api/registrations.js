import {adminAuthorized,sameOrigin} from '../src/coach-session.js';
import {database,listRegistrations,databaseIssue} from '../src/database.js';

function json(data,status=200) {
 return Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
}
function validPhoto(photo) {
 return typeof photo==='string'&&photo.length<=200000&&/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(photo);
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
 const rawContact=field('contact');
 const contact=rawContact.replace(/\D/g,'');
 const email=field('email');
 const team=challenge==='team'?field('team'):null;
 const two=challenge==='team'?field('member_two'):null;
 const three=challenge==='team'?field('member_three'):null;
 const category=challenge==='bike'?field('category'):null;
 const validName=name=>name.length>=2&&name.length<=100;
 if (!['winter','run','team','bike'].includes(challenge)||!validName(captain)||!/^\+?[0-9(). -]+$/.test(rawContact)||!/^\d{10,15}$/.test(contact)) return json({error:'Revisa el reto, el nombre completo y el teléfono (10 a 15 dígitos).'},400);
 if (challenge==='team'&&(![team,two,three].every(validName)||new Set([captain,two,three].map(x=>x.toLocaleLowerCase('es-MX'))).size!==3||field('deposit')!=='on')) return json({error:'Escribe el nombre de la tercia, tres integrantes distintos y confirma el depósito.'},400);
 if (challenge==='bike'&&!['Masculina','Femenina'].includes(category)) return json({error:'Selecciona una categoría.'},400);
 if(email.length>254||!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)) return json({error:'Escribe un correo electrónico válido.'},400);
 const photos={};
 const slots=challenge==='team'?['captain','two','three']:['captain'];
 const requiredPhotos=challenge==='team'?'Adjunta una foto de cada uno de los tres integrantes.':'Adjunta la foto del atleta.';
 if(!input.photos||typeof input.photos!=='object'||Array.isArray(input.photos)||slots.some(slot=>!Object.hasOwn(input.photos,slot)||!input.photos[slot])){
  return json({error:requiredPhotos},400);
 }
 for(const [slot,photo] of Object.entries(input.photos)){
  if(!slots.includes(slot)||!validPhoto(photo)) return json({error:'Revisa las fotos del registro.'},400);
  photos[slot]=photo;
 }
 const id='PB-'+crypto.randomUUID().slice(0,8).toUpperCase();
 const saved=await database('',{method:'POST',body:JSON.stringify({
  id,challenge,captain,contact,email,team,member_two:two,member_three:three,category,photos
 })});
 if (!saved.ok) {
  const error=await saved.json();
  if(error.code==='23505') return json({error:'Este atleta o capitán ya está inscrito en este reto con ese teléfono.'},409);
  throw Error('Supabase insert failed: '+saved.status+' ('+(error.code||'no code')+')');
 }
 return json({id},201);
}
async function replacePhoto(request) {
 let body;
 try{body=await request.json();}catch{return json({error:'Datos inválidos.'},400);}
 const {id,slot,photo,revision}=body||{};
 if(!/^PB-[0-9A-F]{8}$/.test(id)||!Number.isInteger(revision)||revision<0||revision>=2147483647||
    !['captain','two','three'].includes(slot)||!validPhoto(photo)){
  return json({error:'Revisa la foto y el integrante.'},400);
 }
 const [row]=await listRegistrations('challenge,photos,result_revision',{id:'eq.'+id});
 if(!row) return json({error:'Inscripción no encontrada.'},404);
 if(row.challenge!=='team'&&slot!=='captain') return json({error:'El atleta ya tiene asignado su espacio de foto.'},400);
 if(row.result_revision!==revision) return json({error:'Este registro cambió. Actualiza la lista y vuelve a intentar.'},409);
 const filters=new URLSearchParams({id:'eq.'+id,result_revision:'eq.'+revision,select:'result_revision'});
 const response=await database('?'+filters,{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify({
  photos:{...row.photos,[slot]:photo},result_revision:revision+1
 })});
 const [updated]=await response.json();
 if(!updated) return json({error:'Este registro cambió. Actualiza la lista y vuelve a intentar.'},409);
 return json(updated);
}
async function saveResult(request) {
 let body;
 try { body=await request.json(); } catch { return json({error:'Datos inválidos.'},400); }
 const {id,challenge,revision,visits,burpees,runners,calories}=body||{};
 if (!/^PB-[0-9A-F]{8}$/.test(id)||!Number.isSafeInteger(revision)||revision<0||revision>=2147483647) {
  return json({error:'Folio o versión inválidos.'},400);
 }
 const within=(value,max)=>Number.isInteger(value)&&value>=0&&value<=max;
 let result;
 switch(challenge){
  case 'winter':
   if(Array.isArray(visits)&&visits.length<=18&&new Set(visits).size===visits.length&&visits.every(date=>typeof date==='string'&&/^2026-12-(0[7-9]|1[0-9]|2[0-4])$/.test(date))) result={visits:visits.slice().sort()};
   break;
  case 'bike':
   if(calories===null||within(calories,2147483647)) result={calories};
   break;
  case 'run':
   if(within(runners,1)) result={runners};
   break;
  case 'team':
   if((burpees===null||within(burpees,1200))&&within(runners,3)) result={burpees,runners};
   break;
 }
 if(!result) return json({error:'Revisa los datos del resultado.'},400);
 const query=new URLSearchParams({id:'eq.'+id,challenge:'eq.'+challenge,result_revision:'eq.'+revision});
 const response=await database('?'+query,{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify({...result,result_revision:revision+1})});
 if(!response.ok) throw Error('Supabase update failed: '+response.status+' ('+((await response.json()).code||'no code')+')');
 const [updated]=await response.json();
 if(!updated) return json({error:'Este registro cambió. Actualiza la lista y vuelve a intentar.'},409);
 return json({id,...result,result_revision:updated.result_revision});
}
export default {
 async fetch(request) {
  try {
   if(request.method==='POST') return await register(request);
   if(['GET','PATCH'].includes(request.method)&&!adminAuthorized(request)) return json({error:'Acceso restringido.'},401);
   if(request.method==='PATCH'){
    if(!sameOrigin(request)) return json({error:'Solicitud no autorizada.'},403);
    return new URL(request.url).searchParams.has('photos')?await replacePhoto(request):await saveResult(request);
   }
   if(request.method==='GET') {
    const photoId=new URL(request.url).searchParams.get('photos');
    if(photoId!==null){
     if(!/^PB-[0-9A-F]{8}$/.test(photoId)) return json({error:'Folio inválido.'},400);
     const [row]=await listRegistrations('photos',{id:'eq.'+photoId});
     return row?json(row.photos):json({error:'Inscripción no encontrada.'},404);
    }
    return json(await listRegistrations('id,challenge,captain,contact,email,team,member_two,member_three,category,visits,calories,burpees,runners,result_revision'));
   }
   return json({error:'Método no permitido.'},405);
  }catch(error){
   const code=databaseIssue(error);
   return json({code,error:'Ocurrió un error al consultar o guardar la inscripción.'},500);
  }
 }
};
