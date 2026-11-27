import {rowMotion} from './motion.js';

export const positionsScript=rowMotion+String.raw`
const challenge=document.querySelector('#standing-challenge');
const standings=document.querySelector('#standing-tables');
const status=document.querySelector('#standing-status');
let pending;
let lastView='';
const sync=typeof BroadcastChannel==='function'?new BroadcastChannel('parabellum-resultados'):null;
function portrait(row){
 const team=challenge.value==='team';
 const card=document.createElement('div');
 card.className='standing-portrait'+(team?' standing-portrait-team':'');
 const photos=document.createElement('div');
 photos.className='standing-photos';
 const initials=document.createElement('span');
 initials.className='standing-initials';
 initials.textContent=row.name.trim().split(/\s+/).slice(0,2).map(word=>Array.from(word)[0]).join('').toUpperCase();
 initials.setAttribute('aria-hidden','true');
 for(const slot of team?['captain','two','three']:['captain']){
  const img=document.createElement('img');
  img.alt='';
  img.loading='lazy';
  img.decoding='async';
  img.addEventListener('error',()=>img.remove());
  img.addEventListener('load',()=>img.classList.add('is-loaded'));
  img.src='/api/positions?photo='+encodeURIComponent(row.id)+'&slot='+slot;
  photos.append(img);
 }
 const name=document.createElement('span');
 name.className='standing-name';
 name.textContent=row.name;
 card.append(initials,photos,name);
 return card;
}

function section(rows,category){
 const section=document.createElement('section');
 const heading=document.createElement('h2');
 heading.textContent=category;
 const table=document.createElement('table');
 table.innerHTML='<thead><tr><th scope="col">Lugar</th><th scope="col"></th><th scope="col">Resultado</th></tr></thead><tbody></tbody>';
 table.tHead.rows[0].cells[1].textContent=challenge.value==='team'?'Tercia':'Atleta';
 section.append(heading,table);
 for(const row of rows){
  const tr=table.tBodies[0].insertRow();
  tr.dataset.entry=row.id;
  const place=document.createElement('span');
  place.className='standing-place'+(row.place===1?' standing-leader':'');
  place.textContent=typeof row.place==='number'?'#'+row.place:'—';
  tr.insertCell().append(place);
  tr.insertCell().append(portrait(row));
  tr.insertCell().textContent=row.result;
 }
 if(!rows.length){
  table.hidden=true;
  const empty=document.createElement('p');
  empty.textContent='Todavía no hay inscripciones.';
  section.append(empty);
 }
 return section;
}
async function refresh(){
 pending?.abort();
 const current=new AbortController();
 pending=current;
 try{
  const response=await fetch('/api/positions?challenge='+challenge.value,{signal:current.signal});
  if(!response.ok) throw Error('No se pudieron cargar las posiciones.');
  const rows=await response.json();
  if(current.signal.aborted) return;
  const snapshot=challenge.value+JSON.stringify(rows);
  if(snapshot!==lastView){
   const previous=rowPositions(standings);
   lastView=snapshot;
   standings.replaceChildren(...(challenge.value==='bike'?
   ['Masculina','Femenina'].map(category=>section(rows.filter(row=>row.category===category),category)):
   [section(rows,challenge.selectedOptions[0].textContent)]));
   animateRows(standings,previous);
  }
  status.textContent='';
 }catch(error){
  if(!current.signal.aborted) status.textContent=error.message;
 }finally{if(pending===current) pending=null;}
}
challenge.addEventListener('change',()=>{
 lastView='';
 standings.replaceChildren();
 status.textContent='Cargando posiciones…';
 refresh();
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden) refresh();});
sync?.addEventListener('message',event=>{if(event.data===challenge.value) refresh();});
setInterval(()=>{if(!document.hidden&&(!pending||pending.signal.aborted)) refresh();},3000);
refresh();
`;
