import {listRegistrations,databaseIssue} from '../src/database.js';
import {ranked,progress} from '../src/ranking.js';

function displayName(row){
 if(row.challenge==='team') return row.team;
 const [first,...rest]=row.captain.trim().split(/\s+/u);
 return rest.length?first+' '+Array.from(rest.at(-1))[0]+'.':first;
}

export default {
 async fetch(request) {
  const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
  if(request.method!=='GET') return json({error:'Método no permitido.'},405);
  const challenge=new URL(request.url).searchParams.get('challenge');
  if(!['winter','team','bike'].includes(challenge)) return json({error:'Selecciona un reto.'},400);
  try{
   const rows=await listRegistrations('id,challenge,captain,team,category,visits,calories,burpees,runners',{challenge:'eq.'+challenge});
   return json(ranked(rows,challenge).map(({row,place})=>({
    name:displayName(row),place,category:row.category,result:progress(row)
   })));
  }catch(error){
   const code=databaseIssue(error);
   return json({code,error:'No se pudieron cargar las posiciones.'},500);
  }
 }
};
