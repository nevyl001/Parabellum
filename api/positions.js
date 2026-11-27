import {createCipheriv,createDecipheriv,createHmac,randomBytes} from 'node:crypto';
import {listRegistrations,databaseIssue} from '../src/database.js';
import {ranked,progress} from '../src/ranking.js';

function publicAlias(row,key){
 const code=createHmac('sha256',key).update('parabellum-posiciones:'+row.id).digest('hex').slice(0,10).toUpperCase();
 if(row.challenge==='team') return {id:code,name:row.team||'Tercia'};
 const [first,...rest]=(row.captain||'').trim().split(/\s+/u);
 const last=rest.at(-1);
 return {id:code,name:first?(last?first+' '+Array.from(last)[0]+'.':first):'Atleta'};
}

function photoKey(secret){
 return createHmac('sha256',secret).update('parabellum-public-photo-v1').digest();
}
function photoToken(id,key){
 const iv=randomBytes(12);
 const cipher=createCipheriv('aes-256-gcm',key,iv);
 const encrypted=Buffer.concat([cipher.update(id,'utf8'),cipher.final()]);
 return Buffer.concat([iv,cipher.getAuthTag(),encrypted]).toString('base64url');
}
async function publicPhoto(params,secret){
 const token=params.get('photo');
 const slot=params.get('slot');
 if(!secret||!/^[A-Za-z0-9_-]{52}$/.test(token)||!['captain','two','three'].includes(slot)) return new Response(null,{status:404});
 let id;
 try{
  const value=Buffer.from(token,'base64url');
  const decipher=createDecipheriv('aes-256-gcm',photoKey(secret),value.subarray(0,12));
  decipher.setAuthTag(value.subarray(12,28));
  id=Buffer.concat([decipher.update(value.subarray(28)),decipher.final()]).toString('utf8');
 }catch{return new Response(null,{status:404});}
 if(!/^PB-[0-9A-F]{8}$/.test(id)) return new Response(null,{status:404});
 const [row]=await listRegistrations('challenge,image:photos->>'+slot,{id:'eq.'+id});
 if(!row||(!row.image)||(!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(row.image))||(row.challenge!=='team'&&slot!=='captain')){
  return new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});
 }
 const image=Buffer.from(row.image.slice('data:image/jpeg;base64,'.length),'base64');
 return new Response(image,{headers:{'Content-Type':'image/jpeg','Cache-Control':'public, max-age=60','X-Content-Type-Options':'nosniff'}});
}

export default {
 async fetch(request) {
  const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
  if(request.method!=='GET') return json({error:'Método no permitido.'},405);
  const params=new URL(request.url).searchParams;
  const key=process.env.SUPABASE_SECRET_KEY?.trim();
  if(params.has('photo')){
   try{return await publicPhoto(params,key);}
   catch(error){databaseIssue(error);return new Response(null,{status:500,headers:{'Cache-Control':'no-store'}});}
  }
  const challenge=params.get('challenge');
  if(!['winter','run','team','bike'].includes(challenge)) return json({error:'Selecciona un reto.'},400);
  try{
   const imagesKey=key?photoKey(key):null;
   const rows=await listRegistrations('id,challenge,captain,team,category,visits,calories,burpees,runners,result_revision',{challenge:'eq.'+challenge});
   const anonymous=rows.map(row=>{
    const {captain,team,...fields}=row;
    const entry={...fields,...publicAlias(row,key),photo:photoToken(row.id,imagesKey)};
    if(challenge==='winter') entry.visits=[...new Set(row.visits.filter(day=>/^2026-12-(0[7-9]|1[0-9]|2[0-4])$/.test(day)))].sort();
    return entry;
   });
   return json(ranked(anonymous,challenge).map(({row,place})=>({
    id:row.id,name:row.name,photo:row.photo,photoRevision:row.result_revision,place,category:row.category,result:progress(row),
    score:challenge==='run'?row.runners:challenge==='team'?row.burpees:challenge==='bike'?row.calories:row.visits.length,
    ...(challenge==='winter'?{visitDays:row.visits}:{ })
   })));
  }catch(error){
   databaseIssue(error);
   return json({error:'No se pudieron cargar las posiciones.'},500);
  }
 }
};
