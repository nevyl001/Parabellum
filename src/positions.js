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
function portrait(row){
 const team=challenge.value==='team';
 const frame=element('div','standing-portrait'+(team?' standing-team-portrait':''));
 const fallback=element('span','standing-portrait-fallback',team?'Tercia':'Atleta');
 fallback.setAttribute('aria-hidden','true');
 const photos=element('div','standing-portrait-photos');
 if(row.photo){
  for(const slot of team?['captain','two','three']:['captain']){
   const img=document.createElement('img');
   img.alt='';
   img.loading='lazy';
   img.decoding='async';
   img.addEventListener('error',()=>img.remove());
   img.src='/api/positions?photo='+encodeURIComponent(row.photo)+'&slot='+slot;
   photos.append(img);
  }
 }
 frame.append(fallback,photos);
 return frame;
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
const challengeMessages={
 winter:['La constancia también se entrena.','Once visitas, una sesión a la vez.','La siguiente sesión cuenta.','Once visitas. Cumpliste contigo.'],
 run:['Tu ritmo. Tu recorrido.','Doce kilómetros para cerrar el año en movimiento.','Encuentra tu ritmo desde el primer kilómetro.','Doce kilómetros validados. Ese cierre es tuyo.'],
 team:['El esfuerzo se reparte. La meta se comparte.','Tres atletas. Mil doscientos burpees.','Cuando uno marque el ritmo, los otros dos lo sostienen.','Mil doscientos burpees. La tercia llegó junta.'],
 bike:['Sesenta segundos para marcar tu ritmo.','Una oportunidad para dejar tu marca en la Air Bike.','Cada pedalada cuenta hasta el último segundo.','Tu marca ya está en la tabla.']
};
function challengeIntro(){
 const [headline,detail]=challengeMessages[challenge.value];
 const panel=element('div','standing-intro');
 panel.append(element('p','standing-intro-title',headline),element('p','standing-intro-detail',detail));
 return panel;
}
function athleteMessage(row){
 const event=challenge.value;
 const [, , encouragement, recognition]=challengeMessages[event];
 if(event==='winter'&&row.score>=11||event==='run'&&row.score===1||
    event==='team'&&row.score===1200||event==='bike'&&Number.isFinite(row.score)){
  return recognition;
 }
 return encouragement;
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
  const content=element('div','standing-card-content');
  const header=element('div','standing-card-head'+(challenge.value==='run'?' standing-unranked':''));
  const place=element('span','standing-place'+(row.place===1?' standing-leader':''),typeof row.place==='number'?'#'+row.place:'—');
  place.setAttribute('aria-label',typeof row.place==='number'?'Lugar '+row.place:'Sin posición');
  if(challenge.value==='run') place.setAttribute('aria-hidden','true');
  header.append(place,element('h3','standing-alias',row.name));
  if(!winter) header.append(element('strong','standing-result',row.result));
  content.append(header);
  if(winter) content.append(winterProgress(Array.isArray(row.visitDays)?row.visitDays:[]));
  content.append(element('p','standing-encouragement',athleteMessage(row)));
  card.append(portrait(row),content);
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
  const snapshot=challenge.value+JSON.stringify(rows, (key,value)=>key==='photo'?undefined:value);
  if(snapshot!==lastView){
   const previous=rowPositions(standings);
   lastView=snapshot;
   standings.replaceChildren(challengeIntro(),...(challenge.value==='bike'?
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
