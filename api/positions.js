import {createHmac} from 'node:crypto';
import {listRegistrations,databaseIssue} from '../src/database.js';
import {ranked,progress} from '../src/ranking.js';

function publicAlias(row,key){
 const code=createHmac('sha256',key).update('parabellum-posiciones:'+row.id).digest('hex').slice(0,10).toUpperCase();
 return {id:code,name:(row.challenge==='team'?'Tercia ':'Atleta ')+code};
}

export default {
 async fetch(request) {
  const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
  if(request.method!=='GET') return json({error:'Método no permitido.'},405);
  const params=new URL(request.url).searchParams;
  if(params.has('photo')) return new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});
  const challenge=params.get('challenge');
  if(!['winter','team','bike'].includes(challenge)) return json({error:'Selecciona un reto.'},400);
  try{
   const key=process.env.SUPABASE_SECRET_KEY?.trim();
   const rows=await listRegistrations('id,challenge,category,visits,calories,burpees,runners',{challenge:'eq.'+challenge});
   const anonymous=rows.map(row=>{
    const entry={...row,...publicAlias(row,key)};
    if(challenge==='winter') entry.visits=[...new Set(row.visits.filter(day=>/^2026-12-(0[7-9]|1[0-9]|2[0-4])$/.test(day)))].sort();
    return entry;
   });
   return json(ranked(anonymous,challenge).map(({row,place})=>({
    id:row.id,name:row.name,place,category:row.category,result:progress(row),
    ...(challenge==='winter'?{visitDays:row.visits}:{ })
   })));
  }catch(error){
   databaseIssue(error);
   return json({error:'No se pudieron cargar las posiciones.'},500);
  }
 }
};
