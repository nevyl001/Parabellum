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
  const params=new URL(request.url).searchParams;
  if(params.has('photo')) return athletePhoto(params);
  const challenge=params.get('challenge');
  if(!['winter','team','bike'].includes(challenge)) return json({error:'Selecciona un reto.'},400);
  try{
   const rows=await listRegistrations('id,challenge,captain,team,category,visits,calories,burpees,runners',{challenge:'eq.'+challenge});
   return json(ranked(rows,challenge).map(({row,place})=>({
    id:row.id,name:displayName(row),place,category:row.category,result:progress(row)
   })));
  }catch(error){
   const code=databaseIssue(error);
   return json({code,error:'No se pudieron cargar las posiciones.'},500);
  }
 }
};

async function athletePhoto(params){
 const id=params.get('photo');
 const slot=params.get('slot');
 if(!/^PB-[0-9A-F]{8}$/.test(id)||!['captain','two','three'].includes(slot)) return new Response(null,{status:404});
 try{
  const [row]=await listRegistrations('challenge,image:photos->>'+slot,{id:'eq.'+id});
  if(!row||(!row.image)||(!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(row.image))||(row.challenge!=='team'&&slot!=='captain')){
   return new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});
  }
  const image=Buffer.from(row.image.slice('data:image/jpeg;base64,'.length),'base64');
  return new Response(image,{headers:{'Content-Type':'image/jpeg','Cache-Control':'public, max-age=60','X-Content-Type-Options':'nosniff'}});
 }catch(error){
  databaseIssue(error);
  return new Response(null,{status:500,headers:{'Cache-Control':'no-store'}});
 }
}
