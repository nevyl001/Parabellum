import {rowMotion} from './motion.js';
import {score,ranked,progress} from './ranking.js';

export const adminScript=rowMotion+String.raw`
const labels={winter:'Winter Challenge',team:'24/12 Challenge',bike:'Bike of Hell'};
const filter=document.querySelector('#filter');
const listStatus=document.querySelector('#list-status');
const resultStatus=document.querySelector('#result-status');
const table=document.querySelector('table');
const csv=document.querySelector('#csv');
const editor=document.querySelector('#result-editor');
const resultForm=editor.querySelector('form');
const password=document.querySelector('#admin-password');
const passwordToggle=document.querySelector('#coach-password-toggle');
let credential='';
const unlock=document.querySelector('#unlock');
const toolbar=document.querySelector('#coach-toolbar');
let entries=[];
let editing;

`+score.toString()+ranked.toString()+progress.toString()+String.raw`
function rowValues({row,place}){
 const members=row.team?[row.team,row.member_two,row.member_three].join(' / '):'';
 return [String(place),labels[row.challenge],row.captain,row.category||'',progress(row),row.id,row.contact,row.email||'',members];
}
function render(){
 const previous=rowPositions(table);
 const filtered=ranked(entries,filter.value);
 table.hidden=!filtered.length;
 csv.hidden=!filtered.length;
 listStatus.textContent=filtered.length?filtered.length+' inscripciones':'Todavía no hay inscripciones para esta selección.';
 table.tBodies[0].replaceChildren(...filtered.map(entry=>{
  const tr=document.createElement('tr');
  tr.dataset.entry=entry.row.id;
  rowValues(entry).forEach(value=>tr.insertCell().textContent=value);
  const button=document.createElement('button');
  button.type='button';
  button.className='secondary';
  button.textContent=entry.row.result_revision>0?'Editar resultado':'Capturar resultado';
  button.addEventListener('click',()=>openResult(entry.row));
  tr.insertCell().append(button);
  return tr;
 }));
 animateRows(table,previous);
}
function headers(){
 return {Authorization:'Bearer '+credential};
}
async function load(){
 unlock.disabled=true;
 listStatus.textContent='Cargando inscripciones…';
 try{
  const response=await fetch('/api/registrations',{headers:headers()});
  if(response.status===401) throw Error('Verifica la clave de administración.');
  if(!response.ok){const data=await response.json();throw Error('No se pudo cargar la lista.'+(data.code?' Referencia: '+data.code:''));}
  entries=await response.json();
  password.value='';
  toolbar.hidden=false;
  render();
 }catch(error){
  credential='';
  entries=[];
  toolbar.hidden=true;
  table.hidden=true;
  csv.hidden=true;
  listStatus.textContent=error.message;
 }finally{unlock.disabled=false;}
}
function openResult(row){
 editing=row;
 editor.querySelector('h2').textContent=(row.result_revision>0?'Editar · ':'Capturar · ')+(row.team||row.captain);
 const fields=editor.querySelector('#result-fields');
 if(row.challenge==='winter'){
  fields.innerHTML='<fieldset><legend>Visitas en Parabellum · diciembre</legend><div class="visit-grid">'+Array.from({length:18},(_,i)=>{
   const day=i+7;
   const date='2026-12-'+String(day).padStart(2,'0');
   return '<label><input name="visits" type="checkbox" value="'+date+'" '+(row.visits.includes(date)?'checked':'')+'> '+day+' dic.</label>';
  }).join('')+'</div></fieldset>';
 }else if(row.challenge==='bike'){
  fields.innerHTML='<label>Calorías en 60 segundos<input name="calories" type="number" min="0" max="2147483647" step="1"></label>';
  resultForm.elements.calories.value=row.calories??'';
 }else{
  fields.innerHTML='<label>Burpees completados en una hora<input name="burpees" type="number" min="0" max="1200" step="1"></label><label>Integrantes que validaron los 12 km a 7:00 min/km o mejor<select name="runners"><option>0</option><option>1</option><option>2</option><option>3</option></select></label>';
  resultForm.elements.burpees.value=row.burpees??'';
  resultForm.elements.runners.value=row.runners;
 }
 editor.querySelector('[role=status]').textContent='';
 editor.showModal();
 loadPhotos(row);
}
async function loadPhotos(row){
 const container=document.querySelector('#athlete-photos');
 container.textContent='Cargando fotos…';
 try{
  const response=await fetch('/api/registrations?photos='+encodeURIComponent(row.id),{headers:headers()});
  if(!response.ok) throw Error();
  const photos=await response.json();
  if(editing!==row||!editor.open) return;
  container.replaceChildren();
  const names={captain:row.captain,two:row.member_two,three:row.member_three};
  for(const [slot,source] of Object.entries(photos)){
   if(typeof source!=='string'||!source.startsWith('data:image/jpeg;base64,')) continue;
   const figure=document.createElement('figure');
   const image=document.createElement('img');
   image.src=source;
   image.alt=names[slot]||'Foto del atleta';
   const caption=document.createElement('figcaption');
   caption.textContent=image.alt;
   figure.append(image,caption);
   container.append(figure);
  }
 }catch{
  if(editing===row&&editor.open) container.textContent='No se pudieron cargar las fotos.';
 }
}
resultForm.addEventListener('submit',async event=>{
 event.preventDefault();
 const button=resultForm.querySelector('[type=submit]');
 const status=editor.querySelector('[role=status]');
 const formData=new FormData(resultForm);
 const number=name=>formData.get(name)===''?null:Number(formData.get(name));
 const {id,challenge,result_revision:revision}=editing;
 const result={id,challenge,revision};
 if(challenge==='winter') result.visits=formData.getAll('visits');
 if(challenge==='bike') result.calories=number('calories');
 if(challenge==='team') Object.assign(result,{burpees:number('burpees'),runners:number('runners')});
 button.disabled=true;
 status.textContent='Guardando…';
 try{
  const response=await fetch('/api/registrations',{method:'PATCH',headers:{...headers(),'Content-Type':'application/json'},body:JSON.stringify(result)});
  const data=await response.json();
  if(!response.ok) throw Error(data.error);
  const row=entries.find(entry=>entry.id===id);
  if(row) Object.assign(row,data);
  render();
  editor.close();
  resultStatus.textContent=revision>0?'Resultado corregido. Clasificación actualizada.':'Resultado guardado. Clasificación actualizada.';
 }catch(error){status.textContent=error.message;}
 finally{button.disabled=false;}
});
editor.querySelector('[data-cancel]').addEventListener('click',()=>editor.close());
filter.addEventListener('change',render);
function showPassword(show){
 password.type=show?'text':'password';
 passwordToggle.textContent=show?'Ocultar contraseña':'Mostrar contraseña';
}
passwordToggle.addEventListener('click',()=>showPassword(password.type==='password'));
document.querySelector('#coach-login').addEventListener('submit',event=>{
 event.preventDefault();
 showPassword(false);
 credential=password.value;
 load();
});
csv.addEventListener('click',()=>{
 const lines=[['Lugar','Reto','Atleta o capitán','Categoría','Resultado','Folio','Teléfono','Correo','Tercia e integrantes'],...ranked(entries,filter.value).map(rowValues)];
 const quote=value=>'"'+(/^[=+@-]/.test(value)?"'":"")+value.replaceAll('"','""')+'"';
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob(['\ufeff'+lines.map(line=>line.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
 link.download='parabellum-clasificacion.csv';
 link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),1000);
});
`;
