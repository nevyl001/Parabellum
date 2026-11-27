import {photoScript} from './photo.js';
import {positionsScript} from './positions.js';
import {adminScript} from './admin.js';

const challenges = [
  {id:'winter', title:'Winter Challenge', label:'11 VISITAS', name:'No Days Off!', format:'Individual', rules:'Completa al menos 11 visitas del 7 al 24 de diciembre. Solo cuenta una sesión por día y todas deben ser en Parabellum.', prize:'Playera No Days Off! 2026', icon:'calendar'},
  {id:'team', title:'24/12 Challenge', label:'12 KM / 1,200 BURPEES', name:'Keep Going', format:'Individual o tercia', rules:'Corre 12 km de forma individual a un ritmo máximo de 7:00 min/km, sin tiempo de captura. Puedes correr por tu cuenta o sumarte a una de las dos salidas grupales por confirmar (Alameda Oriente y Reforma, tentativas). En tercia, completen 1,200 burpees en una hora.', prize:'Calcetas KEEP (izq.) / GOING (der.)', icon:'people'},
  {id:'bike', title:'Bike of Hell', label:'60 SEGUNDOS', name:'Air Bike', format:'Individual', rules:'Tienes 60 segundos en la Air Bike para sumar la mayor cantidad de calorías. Gana la mejor marca de cada categoría: masculina y femenina. Los therian esta vez animan desde la grada.' , prize:'Sudadera edición especial', icon:'bolt'}
];
const icons = {
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-13 5 2 2 4-4"/>',
 people:'<circle cx="12" cy="7" r="3"/><path d="M6 21v-2a6 6 0 0 1 12 0v2M4 5a3 3 0 0 0 0 6m16-6a3 3 0 0 1 0 6M2 20v-2a4 4 0 0 1 3-4m17 6v-2a4 4 0 0 0-3-4"/>',
 bolt:'<path d="m13 2-9 12h7l-1 8 10-12h-7l1-8z"/>'
};
function icon(name) {
 return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
}
const adminStyles=`
.coach-hero{display:grid;grid-template-columns:minmax(0,1fr);align-items:center;gap:24px;padding:26px clamp(18px,4vw,42px);margin-bottom:18px;border:1px solid var(--line);border-radius:10px;background:radial-gradient(ellipse at 86% 45%,#38171d,transparent 57%),var(--panel);animation:enter .45s ease-out}
.coach-hero h1{font:900 clamp(3rem,7vw,6rem)/.88 var(--heading);text-transform:uppercase;margin:12px 0}
.coach-hero p{margin:0;color:var(--muted)}

.coach-credential{display:grid;gap:8px}
.coach-password-field{display:grid;grid-template-columns:minmax(0,1fr) max-content max-content;gap:8px;align-items:stretch}
.coach-password-field :is(input,button){min-height:46px}
.coach-password-field button{white-space:nowrap;font-size:.85rem}
.coach-password-hint{margin:0;color:var(--muted);font-size:.875rem}
@media(max-width:620px){
 .coach-password-field{grid-template-columns:minmax(0,1fr) max-content}
 .coach-password-field #unlock{grid-column:1/-1}
 .coach-hero .eyebrow{font-size:.72rem;letter-spacing:.08em}
}

.coach-panel{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:clamp(12px,2.5vw,24px);min-width:0}
#inscritos{max-width:960px;padding-block:30px}
.coach-access{max-width:640px;margin-inline:auto}
.coach-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:15px}
.coach-heading h2{font-size:clamp(1.85rem,4vw,2.5rem);margin:0}
.coach-heading button{font-size:.83rem}
#coach-toolbar{margin-top:0}.coach-panel p:empty{display:none}
.coach-list{table-layout:fixed;border:1px solid var(--line);border-radius:7px}
.coach-list :is(th,td){min-width:0;overflow-wrap:anywhere;padding:10px}
.coach-list :is(th,td):nth-child(2){width:62px;text-align:center}
.coach-list :is(th,td):nth-child(3){width:29%}
.coach-list :is(th,td):last-child{width:100px;text-align:right}
.coach-list strong,.coach-list small{display:block}.coach-list small{color:var(--muted);margin-top:4px}
.coach-list button{padding:5px 9px;font-size:.82rem}
#athlete-details{color:var(--muted);margin:0;overflow-wrap:anywhere}
#clear-confirm{border:1px solid #89424c;background:#331b21;padding:12px;border-radius:6px}
#clear-confirm p{margin:0 0 10px}.danger{color:#ffb3b9;border-color:#89424c}
@media(max-width:620px){
 #inscritos{padding-block:16px 28px}
 .coach-hero{padding:17px;margin-bottom:12px;border-radius:13px}
 .coach-hero h1{font-size:clamp(2.05rem,8.7vw,3.1rem);margin-block:7px 0}
 .coach-hero p{display:none}
 .coach-panel{padding:13px;border-radius:13px}
 .coach-heading{margin-bottom:13px}
 .coach-heading h2{font-size:1.9rem}
 .coach-heading button{white-space:nowrap;padding-inline:9px}
 #coach-toolbar{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}
 #coach-toolbar label{grid-column:1/-1;min-width:0}
 #coach-toolbar button{white-space:nowrap;padding-inline:6px;font-size:.82rem}
 #coach-toolbar #coach-refresh:only-of-type{grid-column:1/-1}
 .coach-panel #list-status,.coach-panel #result-status{font-size:.875rem;margin:9px 0}
 .coach-list,.coach-list tbody{display:block;background:none;border:0}
 .coach-list thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
 .coach-list tr{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"athlete place" "result action";gap:8px;align-items:center;padding:11px;margin-top:8px;background:#19181d;border:1px solid var(--line);border-radius:9px}
 .coach-list tr :is(th,td):nth-child(n){width:auto;min-width:0;padding:0;border:0;text-align:left}
 .coach-list td:nth-child(1){grid-area:athlete}
 .coach-list tr td:nth-child(2){grid-area:place;padding:3px 8px;text-align:center;background:#302129;border-radius:4px;font-weight:800}
 .coach-list td:nth-child(3){grid-area:result;color:var(--muted)}
 .coach-list td:nth-child(4){grid-area:action}
 .coach-list button{white-space:nowrap;padding-inline:11px}
 .coach-list strong{font-size:.95rem}.coach-list small{font-size:.79rem;margin-top:2px}
 .coach-password-field button{padding-inline:10px}
 #result-editor{max-height:calc(100dvh - 24px);overflow:auto;padding:16px}
 #result-editor h2{font-size:2rem;margin-bottom:0;overflow-wrap:anywhere}
 #result-editor .dialog-actions button{flex:1}
}

dialog{width:min(530px,calc(100% - 30px));border:1px solid var(--line);border-radius:8px;background:var(--panel);color:var(--white);padding:22px}dialog::backdrop{background:#000a}
.visit-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:8px}.visit-grid label{display:flex;align-items:center;gap:5px}.visit-grid input{width:16px;min-height:16px;accent-color:var(--accent)}
#athlete-photos{display:flex;flex-wrap:wrap;gap:10px}#athlete-photos figure{margin:0;width:110px;display:grid;gap:5px;align-content:start}#athlete-photos button{min-height:38px;padding:5px;font-size:.78rem}#athlete-photos figcaption{font-size:.8rem;overflow-wrap:anywhere}#athlete-photos img{width:100px;height:120px;object-fit:cover;border-radius:5px}#result-fields{display:grid;gap:12px}.dialog-actions{display:flex;flex-wrap:wrap;gap:10px}fieldset{border:1px solid var(--line);border-radius:5px;padding:12px}
`;
const browser = photoScript+String.raw`
const form=document.querySelector('form');
const challengeInputs=Array.from(form.querySelectorAll('[name="challenges"]'));
const selectedChallenges=()=>challengeInputs.filter(input=>input.checked).map(input=>input.value);
const message=document.querySelector('#message');
const receiptToggle=document.querySelector('#receipt-toggle');
let receiptTimer;
let receipt=[];
receiptToggle.addEventListener('click',()=>{
 clearTimeout(receiptTimer);
 const open=receiptToggle.getAttribute('aria-expanded')==='true';
 message.className=open?'':'registration-receipt';
 message.replaceChildren(...(open?[]:receipt));
 receiptToggle.setAttribute('aria-expanded',String(!open));
 receiptToggle.textContent=open?'Ver folios':'Ocultar folios';
});
function showFields(){
 const selected=selectedChallenges();
 const team=selected.includes('team');
 document.querySelector('#principal-legend').textContent=team?'Capitán · Integrante 1':'Atleta';
 document.querySelectorAll('.specific').forEach(group=>{
  const visible=selected.includes(group.dataset.challenge);
  group.hidden=!visible;
  group.querySelectorAll('input,select').forEach(field=>field.disabled=!visible);
 });
 form.querySelectorAll('[data-existing]').forEach(toggle=>{
  const active=team&&toggle.checked;
  toggle.disabled=!team;
  toggle.closest('label').hidden=!team;
  const slot=toggle.dataset.existing;
  form.querySelectorAll('[data-new="'+slot+'"]').forEach(group=>{
   group.hidden=active;
   group.querySelectorAll('input').forEach(input=>input.disabled=active||(!team&&slot!=='captain'));
  });
  form.querySelector('[data-email="'+slot+'"]').textContent=active?'Correo con el que te registraste':'Correo electrónico';
 });
}
form.querySelectorAll('[data-existing]').forEach(toggle=>toggle.addEventListener('change',showFields));
challengeInputs.forEach(input=>input.addEventListener('change',showFields));
const photoInputs=form.querySelectorAll('.signup-photo input');
function syncPhotoLabel(input){
 const file=input.files[0];
 input.closest('.signup-photo').querySelector('[data-photo-label]').textContent=file?file.name:'Añadir foto';
}
photoInputs.forEach(input=>input.addEventListener('change',()=>syncPhotoLabel(input)));
document.querySelectorAll('[data-pick]').forEach(button=>button.addEventListener('click',()=>{
 const choice=challengeInputs.find(input=>input.value===button.dataset.pick);
 choice.checked=true;
 showFields();
 document.querySelector('#inscripcion').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 choice.focus({preventScroll:true});
}));
form.addEventListener('submit',async event=>{
 event.preventDefault();
 clearTimeout(receiptTimer);
 receiptToggle.hidden=true;
 receiptToggle.setAttribute('aria-expanded','false');
 receiptToggle.textContent='Ver folios';
 const submit=form.querySelector('button[type=submit]');
 const challenges=selectedChallenges();
 if(!challenges.length){message.className='error';message.textContent='Elige al menos un reto.';challengeInputs[0].focus();return;}
 submit.disabled=true;
 message.className='';
 message.textContent='Guardando inscripción…';
 try{
  const fields=new FormData(form);
  fields.delete('challenges');
  const photos={};
  for(const slot of ['captain','two','three']){
   const field='photo_'+slot;
   const file=fields.get(field);
   fields.delete(field);
   if(file?.size) photos[slot]=await compressPhoto(file);
  }
  const response=await fetch('/api/registrations',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...Object.fromEntries(fields),challenges,photos})});
  const data=await response.json();
  if(!response.ok)throw Error(data.error+(data.code?' Referencia: '+data.code:''));
  form.reset();
  photoInputs.forEach(syncPhotoLabel);
  showFields();
  message.className='registration-receipt';
  const title=document.createElement('strong');
  title.className='receipt-title';
  title.textContent='Inscripción confirmada';
  const detail=document.createElement('p');
  detail.textContent='Guarda el folio de cada reto.';
  const list=document.createElement('ul');
  const labels=new Map(challengeInputs.map(input=>[input.value,input.parentElement.textContent.trim()]));
  for(const entry of data.participations){
   const row=document.createElement('li');
   const name=document.createElement('span');
   name.textContent=labels.get(entry.challenge)||'Reto inscrito';
   const folio=document.createElement('code');
   folio.textContent=entry.id;
   row.append(name,folio);
   list.append(row);
  }
  receipt=[title,detail,list];
  message.replaceChildren(...receipt);
  receiptTimer=setTimeout(()=>{
   message.replaceChildren();
   message.className='';
   receiptToggle.hidden=false;
  },8000);
 }catch(error){
  message.className='error';
  message.textContent=error.message||'No se pudo guardar. Intenta de nuevo.';
 }finally{submit.disabled=false;}
});
showFields();

`;

function options() {
 return challenges.map(challenge=>challenge.id==='team'?'<optgroup label="24/12 Challenge"><option value="run">24/12 · Carrera individual</option><option value="team">24/12 · Burpees en tercia</option></optgroup>':'<option value="'+challenge.id+'">'+challenge.title+'</option>').join('');
}
function signupPhoto(slot,label){
 return `<label class="signup-photo"><span class="signup-photo-control"><input name="photo_${slot}" type="file" required accept="image/jpeg,image/png,image/webp" aria-label="${label}" ${slot==='captain'?'':'disabled'}><span class="signup-photo-icon" aria-hidden="true">+</span><span data-photo-label>Añadir foto</span></span><small>Obligatoria</small></label>`;
}
function existingAthlete(slot){
 return `<label class="existing-athlete" hidden><input type="checkbox" name="existing_${slot}" data-existing="${slot}"> ¿Ya estás registrado?</label>`;
}
function teamMember(slot,index){
 return `<fieldset class="signup-block"><legend>Integrante ${index}</legend>${existingAthlete(slot)}<label><span data-email="${slot}">Correo electrónico</span><input name="email_${slot}" type="email" maxlength="254" required disabled></label><div class="new-athlete" data-new="${slot}"><label>Nombre completo<input name="member_${slot}" maxlength="100" required disabled></label><label>Teléfono<input name="contact_${slot}" type="tel" inputmode="tel" maxlength="24" required disabled></label>${signupPhoto(slot,'Foto del integrante '+index)}</div></fieldset>`;
}
export function page(admin=false) {
 return `<!doctype html><html lang="es-MX"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${admin?'<meta name="robots" content="noindex">':''}<meta name="description" content="Registro oficial de los retos de diciembre en Parabellum."><title>${admin?'Panel del coach':'Retos de diciembre'} | Parabellum</title><link rel="stylesheet" href="/theme.css">${admin?'<style>'+adminStyles+'</style>':''}</head><body>
<header><nav class="wrap"><a class="brand" href="/" aria-label="Parabellum Lifting Club · Inicio"><span class="brand-logo" aria-hidden="true"></span></a>${admin?'<a class="navlink" href="/">Formulario público</a>':'<div class="nav-links"><a class="navlink" href="#inscripcion">Inscripción</a><a class="navlink" href="/posiciones">Posiciones</a></div>'}</nav></header>
${admin?'':`<div class="hero"><div class="wrap hero-inner"><div class="hero-content"><div class="eyebrow">Diciembre 2026</div><h1>Retos de<br><span>diciembre</span></h1><p>Tres retos para cerrar el año en Parabellum.</p><div class="hero-actions"><a class="primary" href="#retos">Elegir un reto</a><a class="secondary" href="/posiciones">Ver posiciones</a></div></div><div class="hero-message"><p>Honra el trabajo<br>que nadie ve.</p><span>Cierra el año dando lo mejor de ti.</span></div></div></div>`}
<main>${admin?'':`<section id="retos" class="wrap"><h2>Los retos</h2><div class="grid">${challenges.map(c=>`
<article class="card"><div class="card-top">${icon(c.icon)}<span class="metric">${c.label}</span></div><h3>${c.title}</h3><span class="format">${c.name} · ${c.format}</span><p>${c.rules}</p><div class="prize">Premio · ${c.prize}</div><div class="challenge-actions">${c.id==='team'?'<button type="button" data-pick="run">Carrera individual</button><button type="button" data-pick="team">Burpees en tercia</button>':'<button type="button" data-pick="'+c.id+'">Registrar atleta</button>'}</div></article>`).join('')}</div></section>
<section id="inscripcion" class="registration"><div class="wrap form-layout"><aside><h2>Inscripción</h2><p>Elige tus retos y completa tus datos una sola vez.</p></aside><form>
<fieldset class="signup-block"><legend>¿En qué retos quieres participar?</legend><div class="signup-choices">
 <label><input type="checkbox" name="challenges" value="winter">Winter Challenge</label>
 <label><input type="checkbox" name="challenges" value="run">24/12 · Carrera individual</label>
 <label><input type="checkbox" name="challenges" value="team">24/12 · Burpees en tercia</label>
 <label><input type="checkbox" name="challenges" value="bike">Bike of Hell</label>
</div></fieldset>
<div class="specific signup-context" data-challenge="team" hidden>
 <label class="wide">Nombre de la tercia<input name="team" maxlength="100" required disabled></label>
</div>
<div class="specific signup-context" data-challenge="run" hidden><p class="fee wide">Carrera individual de 12 km a un ritmo de 7:00 min/km o más rápido.</p></div>
<div class="specific signup-context" data-challenge="bike" hidden><label class="wide">Categoría<select name="category" required disabled><option value="">Selecciona una categoría</option><option>Masculina</option><option>Femenina</option></select></label></div>
<fieldset class="signup-block"><legend id="principal-legend">Atleta</legend>${existingAthlete('captain')}<label><span data-email="captain">Correo electrónico</span><input name="email" type="email" autocomplete="email" maxlength="254" required></label><div class="new-athlete" data-new="captain"><label>Nombre completo<input name="captain" autocomplete="name" maxlength="100" required></label><label>Teléfono<input name="contact" type="tel" inputmode="tel" autocomplete="tel" maxlength="24" required></label>${signupPhoto('captain','Foto del atleta o capitán')}</div></fieldset>
<div class="specific signup-members" data-challenge="team" hidden>
 ${teamMember('two',2)}
 ${teamMember('three',3)}
</div>

<div class="specific signup-deposit" data-challenge="team" hidden>
 <div class="wide"><strong>Depósito reembolsable</strong><p>$100 MXN por persona · $300 por tercia. El depósito se devuelve al completar el reto y cada integrante recibe sus calcetas.</p></div>
 <label class="agree wide"><input type="checkbox" name="deposit" required disabled> La tercia acepta las condiciones del depósito.</label>
</div>
<p class="photo-note">En Posiciones aparecerá tu primer nombre y la inicial de tu apellido, o el nombre de tu tercia, junto con las fotos del registro. Los datos de contacto quedan en el panel privado.</p><div><button class="primary" type="submit">Guardar inscripción</button></div><button class="secondary" id="receipt-toggle" type="button" aria-controls="message" aria-expanded="false" hidden>Ver folios</button><div id="message" role="status" aria-live="polite"></div></form></div></section>`}
${admin?`<div class="wrap" id="inscritos"><div class="coach-hero"><div><div class="eyebrow">Retos de diciembre 2026</div><h1>Panel del coach</h1><p>Consulta a tus atletas y captura los resultados de cada reto.</p></div></div><div class="coach-panel coach-access" id="coach-access"><form class="coach-login" id="coach-login"><div class="coach-credential"><label for="admin-password">Clave del coach</label><div class="coach-password-field"><input id="admin-password" type="password" autocomplete="current-password" maxlength="128" aria-describedby="coach-password-hint" required><button class="secondary" type="button" id="coach-password-toggle" aria-controls="admin-password">Mostrar contraseña</button><button type="submit" class="primary" id="unlock">Entrar al panel</button></div><p class="coach-password-hint" id="coach-password-hint">Usa la clave configurada para el coach.</p></div></form><p id="coach-access-status" role="status"></p></div><section class="coach-panel" id="coach-workspace" aria-labelledby="coach-workspace-title" hidden><div class="coach-heading"><h2 id="coach-workspace-title" tabindex="-1">Resultados</h2><button type="button" class="secondary" id="coach-logout">Cerrar sesión</button></div><div class="list-controls" id="coach-toolbar"><label>Filtrar por reto<select id="filter"><option value="">Todos los retos</option>${options()}</select></label><button type="button" class="secondary" id="csv" hidden>Descargar CSV</button><button type="button" class="secondary" id="coach-refresh">Actualizar</button><button type="button" class="secondary" id="coach-athletes">Gestionar atletas</button></div><p id="list-status" role="status"></p><p id="result-status" role="status"></p><table class="coach-list" role="table" aria-label="Resultados por atleta o tercia" hidden><thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">Atleta o tercia</th><th role="columnheader" scope="col">Lugar</th><th role="columnheader" scope="col">Resultado</th><th role="columnheader" scope="col">Acción</th></tr></thead><tbody role="rowgroup"></tbody></table></section><dialog id="result-editor" aria-labelledby="result-title"><form><h2 id="result-title">Capturar resultado</h2><p id="athlete-details"></p><div id="result-fields"></div><div id="athlete-photos"></div><div class="dialog-actions" id="result-actions"><button class="primary" type="submit">Guardar resultado</button><button class="secondary" type="button" data-cancel>Cancelar</button><button class="secondary danger" type="button" data-clear>Borrar resultado</button></div><div id="clear-confirm" hidden><p>¿Borrar el resultado de este reto? La inscripción se conserva.</p><div class="dialog-actions"><button class="secondary danger" type="button" data-confirm-clear>Sí, borrar resultado</button><button class="secondary" type="button" data-keep>Conservar</button></div></div><details class="coach-delete"><summary>Eliminar atleta</summary><label>Selecciona el atleta<select id="delete-athlete-target"></select></label><p>Se eliminarán su perfil y todos sus resultados. Si pertenece a una tercia, se eliminará también la inscripción de esa tercia.</p><label>Escribe ELIMINAR para confirmar<input id="delete-athlete-confirm" autocomplete="off"></label><button class="secondary danger" type="button" id="delete-athlete-submit">Eliminar definitivamente</button><button class="secondary" type="button" id="close-athlete-directory" hidden>Cerrar</button></details><p role="status"></p></form></dialog></div>`:''}</main>
<footer><div class="wrap">Parabellum · Retos de diciembre 2026</div></footer><script>${admin?adminScript:browser}</script></body></html>`;
}

export function positionsPage(){
 return `<!doctype html><html lang="es-MX"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Posiciones | Parabellum</title><link rel="stylesheet" href="/theme.css"></head><body><header><nav class="wrap"><a class="brand" href="/" aria-label="Parabellum Lifting Club · Inicio"><span class="brand-logo" aria-hidden="true"></span></a><a class="navlink" href="/#inscripcion">Inscripción</a></nav></header><main class="wrap standings"><h1>Posiciones</h1><label>Reto<select id="standing-challenge">${options()}</select></label><p id="standing-status" role="status">Cargando posiciones…</p><div id="standing-tables"></div></main><footer><div class="wrap">Parabellum · Retos de diciembre 2026</div></footer><script>${positionsScript}</script></body></html>`;
}
