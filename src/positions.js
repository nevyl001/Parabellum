import {rowMotion} from './motion.js';

export const positionsScript=rowMotion+String.raw`
const challenge=document.querySelector('#standing-challenge');
const standings=document.querySelector('#standing-tables');
const status=document.querySelector('#standing-status');
let pending;
let lastView='';
const sync=typeof BroadcastChannel==='function'?new BroadcastChannel('parabellum-resultados'):null;

function element(tag,className,text){
 const node=document.createElement(tag);
 node.className=className;
 if(text!==undefined) node.textContent=text;
 return node;
}
function winterProgress(days){
 const history=element('div','standing-history');
 const title=element('div','standing-history-title');
 title.append(element('span','',days.length===1?'1 visita registrada':days.length+' visitas registradas'),
  element('span','',days.length>=11?'Meta cumplida':days.length+' de 11'));
 const meter=element('progress','standing-meter');
 meter.max=11;
 meter.value=Math.min(days.length,11);
 meter.setAttribute('aria-label','Avance de visitas');
 history.append(title,meter);
 if(days.length){
  const dates=element('ul','standing-dates');
  dates.setAttribute('aria-label','Días de visita');
  for(const day of days){
   const item=document.createElement('li');
   const date=element('time','',Number(day.slice(-2))+' dic.');
   date.dateTime=day;
   item.append(date);
   dates.append(item);
  }
  history.append(dates);
 }
 return history;
}
function section(rows,category){
 const section=element('section','standing-group');
 const heading=element('h2','',category);
 section.append(heading);
 if(!rows.length){
  section.append(element('p','standing-empty','Todavía no hay inscripciones.'));
  return section;
 }
 const list=element('ul','standing-list');
 const winter=challenge.value==='winter';
 for(const row of rows){
  const card=element('li','standing-card'+(row.place===1?' standing-card-leader':''));
  card.dataset.entry=row.id;
  const header=element('div','standing-card-head');
  const place=element('span','standing-place'+(row.place===1?' standing-leader':''),typeof row.place==='number'?'#'+row.place:'—');
  place.setAttribute('aria-label',typeof row.place==='number'?'Lugar '+row.place:'Sin posición');
  header.append(place,element('h3','standing-alias',row.name));
  if(!winter) header.append(element('strong','standing-result',row.result));
  card.append(header);
  if(winter) card.append(winterProgress(Array.isArray(row.visitDays)?row.visitDays:[]));
  list.append(card);
 }
 section.append(list);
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
