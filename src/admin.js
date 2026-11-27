import {photoScript} from './photo.js';
import {rowMotion} from './motion.js';
import {score,ranked,progress} from './ranking.js';

export const adminScript=rowMotion+photoScript+String.raw`
const labels={winter:'Winter Challenge',run:'24/12 · Carrera individual',team:'24/12 · Burpees en tercia',bike:'Bike of Hell'};
const filter=document.querySelector('#filter');
const listStatus=document.querySelector('#list-status');
const resultStatus=document.querySelector('#result-status');
const table=document.querySelector('table');
const csv=document.querySelector('#csv');
const editor=document.querySelector('#result-editor');
const resultForm=editor.querySelector('form');
const password=document.querySelector('#admin-password');
const passwordToggle=document.querySelector('#coach-password-toggle');
let authGeneration=0;
const unlock=document.querySelector('#unlock');
const access=document.querySelector('#coach-access');
const workspace=document.querySelector('#coach-workspace');
const accessStatus=document.querySelector('#coach-access-status');
const login=document.querySelector('#coach-login');
const clearButton=editor.querySelector('[data-clear]');
const confirmClear=editor.querySelector('#clear-confirm');
const sync=typeof BroadcastChannel==='function'?new BroadcastChannel('parabellum-resultados'):null;
let saving=false;
let entries=[];
let editing;

`+score.toString()+ranked.toString()+progress.toString()+String.raw`
function rowValues({row,place}){
 const members=row.team?[row.team,row.member_two,row.member_three].join(' / '):'';
 return [String(place),labels[row.challenge],row.captain,row.category||'',progress(row),row.id,row.contact,row.email||'',members];
}
function hasResult(row){
 if(row.challenge==='winter') return row.visits.length>0;
 if(row.challenge==='bike') return row.calories!==null;
 if(row.challenge==='run') return row.runners===1;
 return row.burpees!==null;
}
function render(){
 const previous=rowPositions(table);
 const filtered=ranked(entries,filter.value);
 table.hidden=!filtered.length;
 csv.hidden=!filtered.length;
 listStatus.textContent=filtered.length?filtered.length+(filtered.length===1?' inscripción':' inscripciones'):'Todavía no hay inscripciones para esta selección.';
 table.tBodies[0].replaceChildren(...filtered.map(entry=>{
  const tr=document.createElement('tr');
  tr.dataset.entry=entry.row.id;
  tr.setAttribute('role','row');
  const {row,place}=entry;
  const athlete=tr.insertCell();
  const name=document.createElement('strong');
  name.textContent=row.team||row.captain;
  const meta=document.createElement('small');
  meta.textContent=[labels[row.challenge],row.category].filter(Boolean).join(' · ');
  athlete.append(name,meta);
  tr.insertCell().textContent=place==='—'?'—':'#'+place;
  tr.insertCell().textContent=progress(row);
  const button=document.createElement('button');
  button.type='button';
  button.className='secondary';
  button.textContent=hasResult(row)?'Editar':'Capturar';
  button.setAttribute('aria-label',button.textContent+' resultado de '+name.textContent);
  button.addEventListener('click',()=>openResult(entry.row));
  tr.insertCell().append(button);
  for(const cell of tr.cells) cell.setAttribute('role','cell');
  return tr;
 }));
 animateRows(table,previous);
}
function showAccess(message=''){
 authGeneration++;
 entries=[];
 workspace.hidden=true;
 access.hidden=false;
 table.tBodies[0].replaceChildren();
 table.hidden=true;
 csv.hidden=true;
 accessStatus.textContent=message;
 listStatus.textContent='';
 resultStatus.textContent='';
 if(editor.open) editor.close();
 editing=null;
}
async function load({restore=false}={}){
 if(unlock.disabled) return;
 const generation=authGeneration;
 unlock.disabled=true;
 const wasSignedIn=!workspace.hidden;
 const status=wasSignedIn?listStatus:accessStatus;
 status.textContent=restore?'Comprobando sesión…':'Cargando inscripciones…';
 try{
  const response=await fetch('/api/registrations');
  if(generation!==authGeneration) return;
  if(response.status===401){
   showAccess(restore?'':'Tu sesión terminó. Ingresa la clave del coach.');
   return;
  }
  const data=await response.json();
  if(!response.ok) throw Error('No se pudo cargar la lista.'+(data.code?' Referencia: '+data.code:''));
  if(generation!==authGeneration) return;
  entries=data;
  password.value='';
  accessStatus.textContent='';
  access.hidden=true;
  workspace.hidden=false;
  render();
  if(!wasSignedIn&&!restore) document.querySelector('#coach-workspace-title').focus();
 }catch(error){
  if(generation===authGeneration) status.textContent=error.message;
 }finally{unlock.disabled=false;}
}
function openResult(row){
 editing=row;
 for(const selector of ['#athlete-details','#result-fields','#athlete-photos','#result-actions'])editor.querySelector(selector).hidden=false;
 editor.querySelector('#close-athlete-directory').hidden=true;
 const recorded=hasResult(row);
 editor.querySelector('h2').textContent=(recorded?'Editar · ':'Capturar · ')+(row.team||row.captain);
 clearButton.hidden=!recorded;
 confirmClear.hidden=true;
 const deletion=editor.querySelector('.coach-delete');
 const targets=editor.querySelector('#delete-athlete-target');
 const candidates=[[row.athlete_id,row.captain],[row.athlete_two_id,row.member_two],[row.athlete_three_id,row.member_three]];
 targets.replaceChildren(...candidates.filter(([id])=>id).map(([id,name])=>new Option(name,id)));
 deletion.hidden=!targets.options.length;
 deletion.open=false;
 editor.querySelector('#delete-athlete-confirm').value='';
 const details=editor.querySelector('#athlete-details');
 details.textContent=[row.id,row.team&&[row.captain,row.member_two,row.member_three].join(' / '),row.contact,row.email].filter(Boolean).join(' · ');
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
 }else if(row.challenge==='run'){
  fields.innerHTML='<label>Validación de los 12 km a 7:00 min/km o mejor<select name="runners"><option value="0">Pendiente</option><option value="1">Carrera validada</option></select></label>';
  resultForm.elements.runners.value=row.runners;
 }else{
  fields.innerHTML='<label>Burpees completados en una hora<input name="burpees" type="number" min="0" max="1200" step="1"></label>';
  resultForm.elements.burpees.value=row.burpees??'';
 }
 editor.querySelector('[role=status]').textContent='';
 editor.showModal();
 loadPhotos(row);
}
async function loadPhotos(row){
 const container=document.querySelector('#athlete-photos');
 container.textContent='Cargando fotos…';
 try{
  const response=await fetch('/api/registrations?photos='+encodeURIComponent(row.id));
  if(response.status===401&&editing===row){showAccess('Tu sesión terminó. Ingresa la clave del coach.');return;}
  if(!response.ok) throw Error();
  const photos=await response.json();
  if(editing!==row||!editor.open) return;
  container.replaceChildren();
  const names={captain:row.captain,two:row.member_two,three:row.member_three};
  for(const slot of row.challenge==='team'?['captain','two','three']:['captain']){
   const source=photos[slot];
   const figure=document.createElement('figure');
   const caption=document.createElement('figcaption');
   caption.textContent=names[slot];
   if(typeof source==='string'&&source.startsWith('data:image/jpeg;base64,')){
    const image=document.createElement('img');
    image.src=source;
    image.alt=names[slot]||'Foto del atleta';
    figure.append(image);
   }
   const input=document.createElement('input');
   input.type='file';
   input.accept='image/jpeg,image/png,image/webp';
   input.hidden=true;
   const button=document.createElement('button');
   button.type='button';
   button.className='secondary';
   button.textContent=source?'Cambiar foto':'Agregar foto';
   button.setAttribute('aria-label',button.textContent+' de '+names[slot]);
   button.addEventListener('click',()=>input.click());
   input.addEventListener('change',()=>{
    const file=input.files[0];
    input.value='';
    if(file) changePhoto(row,slot,file);
   });
   figure.append(caption,button,input);
   container.append(figure);
  }
 }catch{
  if(editing===row&&editor.open) container.textContent='No se pudieron cargar las fotos.';
 }
}
async function changePhoto(row,slot,file){
 if(saving) return;
 saving=true;
 const status=editor.querySelector('[role=status]');
 const actions=Array.from(editor.querySelectorAll('button'));
 actions.forEach(button=>button.disabled=true);
 status.textContent='Guardando foto…';
 try{
  const photo=await compressPhoto(file);
  const response=await fetch('/api/registrations?photos',{method:'PATCH',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({id:row.id,slot,photo,revision:row.result_revision})});
  if(response.status===401){showAccess('Tu sesión terminó. Ingresa la clave del coach.');return;}
  const data=await response.json();
  if(!response.ok) throw Error(data.error);
  row.result_revision=data.result_revision;
  await loadPhotos(row);
  sync?.postMessage(row.challenge);
  if(editor.open) status.textContent='Foto actualizada.';
 }catch(error){status.textContent=error.message;}
 finally{
  saving=false;
  actions.forEach(button=>button.disabled=false);
 }
}
async function saveResult(clear){
 if(saving) return;
 const button=resultForm.querySelector('[type=submit]');
 const cancel=editor.querySelector('[data-cancel]');
 const confirmButton=editor.querySelector('[data-confirm-clear]');
 const status=editor.querySelector('[role=status]');
 const formData=new FormData(resultForm);
 const number=name=>formData.get(name)===''?null:Number(formData.get(name));
 const {id,challenge,result_revision:revision}=editing;
 const result={id,challenge,revision};
 if(challenge==='winter') result.visits=clear?[]:formData.getAll('visits');
 if(challenge==='bike') result.calories=clear?null:number('calories');
 if(challenge==='run') result.runners=clear?0:number('runners');
 if(challenge==='team') Object.assign(result,{burpees:clear?null:number('burpees'),runners:clear?0:editing.runners});
 saving=true;
 for(const action of [button,clearButton,confirmButton,cancel]) action.disabled=true;
 status.textContent=clear?'Borrando resultado…':'Guardando…';
 try{
  const response=await fetch('/api/registrations',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(result)});
  if(response.status===401){showAccess('Tu sesión terminó. Ingresa la clave del coach.');return;}
  const data=await response.json();
  if(!response.ok) throw Error(data.error);
  const row=entries.find(entry=>entry.id===id);
  if(row) Object.assign(row,data);
  render();
  sync?.postMessage(challenge);
  editor.close();
  resultStatus.textContent=clear?'Resultado borrado. Clasificación actualizada.':'Resultado guardado. Clasificación actualizada.';
 }catch(error){status.textContent=error.message;}
 finally{
  saving=false;
  for(const action of [button,clearButton,confirmButton,cancel]) action.disabled=false;
 }
}
resultForm.addEventListener('submit',event=>{event.preventDefault();if(editing) saveResult(false);});
clearButton.addEventListener('click',()=>{confirmClear.hidden=false;editor.querySelector('[data-confirm-clear]').focus();});
editor.querySelector('[data-confirm-clear]').addEventListener('click',()=>saveResult(true));
editor.querySelector('[data-keep]').addEventListener('click',()=>{confirmClear.hidden=true;clearButton.focus();});
editor.querySelector('[data-cancel]').addEventListener('click',()=>editor.close());
editor.addEventListener('cancel',event=>{if(saving) event.preventDefault();});
const directoryButton=document.querySelector('#coach-athletes');
directoryButton.addEventListener('click',async()=>{
 directoryButton.disabled=true;
 try{
  const response=await fetch('/api/registrations?athletes');
  if(response.status===401){showAccess('Tu sesión terminó. Ingresa la clave del coach.');return;}
  if(!response.ok) throw Error('No se pudo cargar el directorio de atletas.');
  const athletes=await response.json();
  const targets=editor.querySelector('#delete-athlete-target');
  athletes.sort((a,b)=>a.name.localeCompare(b.name,'es-MX'));
  targets.replaceChildren(new Option('Selecciona un atleta',''),...athletes.map(person=>new Option(person.name+(person.email?' · '+person.email:''),person.id)));
  editing=null;
  editor.querySelector('h2').textContent='Gestionar atletas';
  for(const selector of ['#athlete-details','#result-fields','#athlete-photos','#result-actions','#clear-confirm'])editor.querySelector(selector).hidden=true;
  const deletion=editor.querySelector('.coach-delete');
  deletion.hidden=false;
  deletion.open=true;
  editor.querySelector('#delete-athlete-confirm').value='';
  editor.querySelector('#close-athlete-directory').hidden=false;
  editor.querySelector('[role=status]').textContent='';
  editor.showModal();
 }catch(error){listStatus.textContent=error.message;}
 finally{directoryButton.disabled=false;}
});
editor.querySelector('#close-athlete-directory').addEventListener('click',()=>editor.close());
const deleteButton=document.querySelector('#delete-athlete-submit');
deleteButton.addEventListener('click',async()=>{
 if(saving) return;
 const status=editor.querySelector('[role=status]');
 const target=document.querySelector('#delete-athlete-target').value;
 if(!target||document.querySelector('#delete-athlete-confirm').value.trim()!=='ELIMINAR'){
  status.textContent='Selecciona un atleta y escribe ELIMINAR para confirmar.';
  return;
 }
 saving=true;
 const actions=Array.from(editor.querySelectorAll('button'));
 actions.forEach(button=>button.disabled=true);
 status.textContent='Eliminando atleta…';
 try{
  const response=await fetch('/api/registrations',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:target})});
  if(response.status===401){showAccess('Tu sesión terminó. Ingresa la clave del coach.');return;}
  if(!response.ok) throw Error((await response.json()).error);
  const affected=new Set();
  entries=entries.filter(row=>{
   if(![row.athlete_id,row.athlete_two_id,row.athlete_three_id].includes(target))return true;
   affected.add(row.challenge);
   return false;
  });
  render();
  for(const challenge of affected) sync?.postMessage(challenge);
  editor.close();
  resultStatus.textContent='Atleta y participaciones eliminados.';
 }catch(error){status.textContent=error.message;}
 finally{saving=false;actions.forEach(button=>button.disabled=false);}
});
const logout=document.querySelector('#coach-logout');
logout.addEventListener('click',async()=>{
 logout.disabled=true;
 try{
  const response=await fetch('/api/coach-session',{method:'DELETE'});
  if(!response.ok) throw Error();
  showAccess();
  password.focus();
 }catch{listStatus.textContent='No se pudo cerrar sesión. Intenta nuevamente.';}
 finally{logout.disabled=false;}
});
document.querySelector('#coach-refresh').addEventListener('click',()=>load());
filter.addEventListener('change',render);
function showPassword(show){
 password.type=show?'text':'password';
 passwordToggle.textContent=show?'Ocultar contraseña':'Mostrar contraseña';
}
passwordToggle.addEventListener('click',()=>showPassword(password.type==='password'));
login.addEventListener('submit',async event=>{
 event.preventDefault();
 if(unlock.disabled) return;
 showPassword(false);
 unlock.disabled=true;
 accessStatus.textContent='Iniciando sesión…';
 try{
  const response=await fetch('/api/coach-session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:password.value})});
  if(!response.ok) throw Error((await response.json()).error);
  authGeneration++;
  password.value='';
 }catch(error){
  accessStatus.textContent=error.message;
  return;
 }finally{unlock.disabled=false;}
 load();
});
load({restore:true});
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
