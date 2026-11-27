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
 const challenges=input?.challenges;
 if(!Array.isArray(challenges)||!challenges.length||challenges.length>4||new Set(challenges).size!==challenges.length||
    !challenges.every(value=>['winter','run','team','bike'].includes(value))){
  return json({error:'Elige al menos un reto.'},400);
 }
 const hasTeam=challenges.includes('team');
 const phone=raw=>/^\+?[0-9(). -]+$/.test(raw)?raw.replace(/\D/g,'').replace(/^52(?=\d{10}$)/,''):'';
 const profile=(slot,name,contact,email)=>({slot,existing:hasTeam&&field('existing_'+slot)==='on',name,phone:phone(contact),email:email.toLowerCase()});
 const athletes=[profile('captain',field('captain'),field('contact'),field('email'))];
 if(hasTeam){
  for(const slot of ['two','three']) athletes.push(profile(slot,field('member_'+slot),field('contact_'+slot),field('email_'+slot)));
  if(field('team').length<2||field('team').length>100||field('deposit')!=='on') return json({error:'Escribe el nombre de la tercia y confirma el depósito.'},400);
  if(new Set(athletes.map(person=>person.email)).size!==3) return json({error:'Usa un correo diferente para cada integrante.'},400);
 }
 if(athletes.some(a=>(!a.existing&&(a.name.length<2||a.name.length>100||!/^\d{10,15}$/.test(a.phone)))||
    a.email.length>254||!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(a.email))){
  return json({error:'Revisa el nombre, el teléfono y el correo de cada participante.'},400);
 }
 const category=field('category');
 if(challenges.includes('bike')&&!['Masculina','Femenina'].includes(category)) return json({error:'Selecciona una categoría para Bike of Hell.'},400);
 const slots=athletes.map(person=>person.slot);
 if(!input.photos||typeof input.photos!=='object'||Array.isArray(input.photos)||
    athletes.some(a=>!a.existing&&!validPhoto(input.photos[a.slot]))){
  return json({error:hasTeam?'Adjunta una foto válida de cada integrante.':'Adjunta una foto válida del atleta.'},400);
 }
 const [captain,two,three]=athletes;
 const entries=challenges.map(challenge=>({
  id:'PB-'+crypto.randomUUID().slice(0,8).toUpperCase(),challenge,captain:captain.name,contact:captain.phone,email:captain.email,
  team:challenge==='team'?field('team'):null,member_two:challenge==='team'?two.name:null,member_three:challenge==='team'?three.name:null,
  category:challenge==='bike'?category:null,
  photos:Object.fromEntries((challenge==='team'?slots:['captain']).filter(slot=>!athletes.find(person=>person.slot===slot).existing).map(slot=>[slot,input.photos[slot]]))
 }));
 const response=await database('',{method:'POST',body:JSON.stringify({entries,athletes})},'rpc/parabellum_register_many');
 if(!response.ok) {
  const problem=await response.json().catch(()=>null);
  if(problem?.code==='P0002') return json({error:'Revisa los correos de los perfiles existentes. Cada integrante necesita un registro previo con foto para usar esta opción.'},409);
  return json({error:'Algún reto ya tiene inscripción o los datos no coinciden con un registro existente. Revisa los retos seleccionados y usa los mismos datos del registro anterior.'},409);
 }
 return json({participations:await response.json()},201);
}
async function deleteAthlete(request){
 let input;
 try{input=await request.json();}catch{return json({error:'Solicitud inválida.'},400);}
 if(typeof input?.id!=='string'||!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(input.id)){
  return json({error:'El atleta no está vinculado a un perfil.'},400);
 }
 const response=await database('',{method:'POST',body:JSON.stringify({target:input.id})},'rpc/parabellum_delete_athlete');
 const data=await response.json();
 return data.deleted?json({deleted:true}):json({error:'El atleta ya no existe.'},404);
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
   if(['GET','PATCH','DELETE'].includes(request.method)&&!adminAuthorized(request)) return json({error:'Acceso restringido.'},401);
   if(request.method==='DELETE') return sameOrigin(request)?await deleteAthlete(request):json({error:'Solicitud no autorizada.'},403);
   if(request.method==='PATCH'){
    if(!sameOrigin(request)) return json({error:'Solicitud no autorizada.'},403);
    return new URL(request.url).searchParams.has('photos')?await replacePhoto(request):await saveResult(request);
   }
   if(request.method==='GET') {
    const params=new URL(request.url).searchParams;
    if(params.has('athletes')) return json(await listRegistrations('id,name,email',{},'parabellum_athletes'));
    const photoId=params.get('photos');
    if(photoId!==null){
     if(!/^PB-[0-9A-F]{8}$/.test(photoId)) return json({error:'Folio inválido.'},400);
     const [row]=await listRegistrations('photos',{id:'eq.'+photoId});
     return row?json(row.photos):json({error:'Inscripción no encontrada.'},404);
    }
    return json(await listRegistrations('id,challenge,captain,contact,email,team,member_two,member_three,category,visits,calories,burpees,runners,result_revision,athlete_id,athlete_two_id,athlete_three_id'));
   }
   return json({error:'Método no permitido.'},405);
  }catch(error){
   const code=databaseIssue(error);
   return json({code,error:'Ocurrió un error al consultar o guardar la inscripción.'},500);
  }
 }
};
