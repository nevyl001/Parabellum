const challenges = [
  {id:'winter', title:'Winter Challenge', label:'11 VISITAS', name:'No Days Off!', format:'Individual', rules:'Completa al menos 11 visitas del 7 al 24 de diciembre. Solo cuenta una sesión por día y todas deben ser en Parabellum.', prize:'Playera No Days Off! 2026', icon:'calendar'},
  {id:'team', title:'24/12 Challenge', label:'12 KM + 1,200 BURPEES', name:'Keep Going', format:'Individual + tercia', rules:'Corre 12 km de forma individual a un ritmo máximo de 7:00 min/km, sin tiempo de captura. Puedes correr por tu cuenta o sumarte a una de las dos salidas grupales por confirmar (Alameda Oriente y Reforma, tentativas). En tercia, completen 1,200 burpees en una hora.', prize:'Calcetas KEEP (izq.) / GOING (der.)', icon:'people'},
  {id:'bike', title:'Bike of Hell', label:'60 SEGUNDOS', name:'Air Bike', format:'Individual', rules:'Registra la mayor cantidad de calorías en un minuto sobre la Air Bike. Categorías masculina y femenina. Según la convocatoria de Parabellum, los therian no participan.' , prize:'Sudadera edición especial', icon:'bolt'}
];
const icons = {
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-13 5 2 2 4-4"/>',
 people:'<circle cx="12" cy="7" r="3"/><path d="M6 21v-2a6 6 0 0 1 12 0v2M4 5a3 3 0 0 0 0 6m16-6a3 3 0 0 1 0 6M2 20v-2a4 4 0 0 1 3-4m17 6v-2a4 4 0 0 0-3-4"/>',
 bolt:'<path d="m13 2-9 12h7l-1 8 10-12h-7l1-8z"/>',
 mark:'<path d="M2 20 12 3l10 17h-6l-4-7-4 7z" fill="currentColor" stroke="none"/>'
};
function icon(name) {
 return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
}
const styles = `
@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Manrope:wght@400;500;600;700;800&display=swap');
:root{color-scheme:dark;--bg:#11110f;--panel:#1a1a17;--line:#38382e;--white:#f7f5eb;--muted:#c0bfb2;--accent:#ecfa65;--heading:"Barlow Condensed","Arial Narrow",Impact,sans-serif}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--white);font:16px/1.55 Manrope,system-ui,sans-serif}a{color:inherit;text-decoration:none}button,input,select{font:inherit}button,a,input,select{outline-offset:4px}button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--accent)}.wrap{width:min(1140px,calc(100% - 64px));margin:auto}header{border-bottom:1px solid var(--line)}nav{min-height:70px;display:flex;align-items:center;justify-content:space-between;gap:16px}.brand{display:flex;align-items:center;gap:10px;font-weight:800;letter-spacing:.15em;font-size:.9rem}.brand svg{color:var(--accent)}.navlink{font-size:.88rem;font-weight:800;color:var(--muted)}.navlink:hover{color:var(--accent)}.hero{background:radial-gradient(ellipse at 82% 48%,#30351a 0%,transparent 55%),var(--bg);border-bottom:1px solid var(--line);overflow:hidden}.hero-inner{position:relative;isolation:isolate;min-height:386px;display:flex;align-items:center;padding:48px 0}.hero-art{position:absolute;z-index:-1;right:0;top:0;width:55%;height:100%;color:var(--accent);opacity:.36;background:repeating-linear-gradient(120deg,transparent 0 24px,currentColor 25px 26px,transparent 27px 46px);mask-image:linear-gradient(90deg,transparent,#000)}.hero-art:after{content:"";position:absolute;inset:16% 9% 15% 24%;background:currentColor;clip-path:polygon(0 100%,56% 0,70% 0,15% 100%,28% 100%,77% 11%,90% 11%,42% 100%,57% 100%,100% 22%,100% 47%,71% 100%)}.eyebrow{color:var(--accent);letter-spacing:.16em;font-weight:800;font-size:.875rem;text-transform:uppercase}.hero h1{font:800 clamp(4.2rem,9vw,8rem)/.79 var(--heading);margin:18px 0 23px;text-transform:uppercase;letter-spacing:-.025em}.hero h1 span{color:var(--accent)}.hero p{margin:0 0 24px;color:var(--muted)}.primary{display:inline-flex;justify-content:center;align-items:center;background:var(--accent);color:#17180f;border:1px solid var(--accent);padding:11px 20px;font-weight:800;cursor:pointer;border-radius:5px}.primary:hover{background:#f7ff9e}.primary:disabled{opacity:.55;cursor:wait}main section{padding:42px 0;scroll-margin-top:16px}h2{font:800 clamp(2.5rem,5vw,3.6rem)/.95 var(--heading);text-transform:uppercase;margin:0 0 22px}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.card{display:flex;flex-direction:column;align-items:flex-start;padding:22px;background:var(--panel);border:1px solid var(--line);border-top:2px solid var(--accent);border-radius:7px}.card-top{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;color:var(--accent)}.metric{font:700 1.25rem var(--heading);letter-spacing:.035em}.card h3{font:800 2.15rem/.95 var(--heading);text-transform:uppercase;margin:19px 0 5px}.format{color:var(--muted);font-size:.88rem;font-weight:700}.card p{color:var(--muted);margin:12px 0;flex:1}.prize{border-top:1px solid var(--line);padding:12px 0;width:100%;font-size:.9rem;font-weight:800}.card button,.secondary{background:transparent;color:var(--accent);border:1px solid #69703d;padding:8px 13px;border-radius:5px;font-weight:800;cursor:pointer}.card button:hover,.secondary:hover{background:#30351a}.registration{border-top:1px solid var(--line);background:#171714}.form-layout{display:grid;grid-template-columns:1fr 1.65fr;gap:40px}.form-layout aside p{color:var(--muted)}form{display:grid;gap:15px}.fields,.specific{display:grid;grid-template-columns:1fr 1fr;gap:12px}.specific[hidden]{display:none}.wide{grid-column:1/-1}label{display:grid;gap:5px;font-size:.9rem;font-weight:800}input,select{width:100%;background:#11110f;border:1px solid #515146;color:var(--white);border-radius:5px;padding:11px 12px;min-height:46px}select{appearance:none;background-image:linear-gradient(45deg,transparent 50%,var(--muted) 50%),linear-gradient(135deg,var(--muted) 50%,transparent 50%);background-position:calc(100% - 19px) 20px,calc(100% - 14px) 20px;background-size:5px 5px;background-repeat:no-repeat;padding-right:34px}.fee{margin:0;background:#282b15;padding:10px 13px;border-left:3px solid var(--accent);color:var(--white);font-size:.9rem}.agree{display:flex;align-items:flex-start;gap:9px}.agree input{width:17px;min-height:17px;accent-color:var(--accent)}#message{margin:0}#message:empty{display:none}.error{color:#ffaaa1}.success{color:var(--accent)}details{border-top:1px solid var(--line);padding:24px 0}summary{cursor:pointer;font-weight:800}.list-controls{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:15px 0}.list-controls label{min-width:220px}.table-scroll{overflow:auto}table{width:100%;border-collapse:collapse;text-align:left}th,td{padding:10px;border-bottom:1px solid var(--line);font-size:.88rem;min-width:115px}footer{color:var(--muted);border-top:1px solid var(--line);padding:20px 0;font-size:.88rem}
@media(max-width:850px){.grid{grid-template-columns:1fr}.form-layout{grid-template-columns:1fr;gap:15px}.hero-art{width:70%}}@media(max-width:520px){.wrap{width:calc(100% - 32px)}.hero-inner{min-height:345px}.hero-art{opacity:.21}.fields,.specific{grid-template-columns:1fr}main section{padding:32px 0}.brand{letter-spacing:.08em}}
`;

const browser = String.raw`
const form=document.querySelector('form');
const challenge=form.elements.challenge;
const message=document.querySelector('#message');
function showFields(){
 document.querySelectorAll('.specific').forEach(group=>{
  const visible=group.dataset.challenge===challenge.value;
  group.hidden=!visible;
  group.querySelectorAll('input,select').forEach(field=>field.disabled=!visible);
 });
}
challenge.addEventListener('change',showFields);
document.querySelectorAll('[data-pick]').forEach(button=>button.addEventListener('click',()=>{
 challenge.value=button.dataset.pick;
 showFields();
 document.querySelector('#inscripcion').scrollIntoView({behavior:'smooth'});
 challenge.focus({preventScroll:true});
}));
form.addEventListener('submit',async event=>{
 event.preventDefault();
 const submit=form.querySelector('button[type=submit]');
 submit.disabled=true;
 message.className='';
 message.textContent='Guardando inscripción…';
 try{
  const response=await fetch('/api/registrations',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))});
  const data=await response.json();
  if(!response.ok)throw Error(data.error);
  form.reset();
  showFields();
  message.className='success';
  message.textContent='Inscripción guardada. Folio '+data.id+'.';
  if(document.querySelector('details')?.open)load();
 }catch(error){
  message.className='error';
  message.textContent=error.message||'No se pudo guardar. Intenta de nuevo.';
 }finally{submit.disabled=false;}
});
showFields();
if(document.querySelector('details')){
const labels={winter:'Winter Challenge',team:'24/12 Challenge',bike:'Bike of Hell'};
const filter=document.querySelector('#filter');
const listStatus=document.querySelector('#list-status');
const table=document.querySelector('table');
const csv=document.querySelector('#csv');
function rowValues(row){
 return [row.id,labels[row.challenge],row.captain,row.contact,[row.team,row.member_two,row.member_three].filter(Boolean).join(' / '),row.category||''];
}
let entries=[];
function render(){
 const filtered=entries.filter(row=>!filter.value||row.challenge===filter.value);
 table.hidden=!filtered.length;
 csv.hidden=!filtered.length;
 listStatus.textContent=filtered.length?filtered.length+' inscripciones':'Todavía no hay inscripciones para esta selección.';
 table.tBodies[0].replaceChildren(...filtered.map(row=>{
  const tr=document.createElement('tr');
  rowValues(row).forEach(value=>tr.insertCell().textContent=value);
  return tr;
 }));
}
async function load(){
 listStatus.textContent='Cargando inscripciones…';
 try{
  const password=document.querySelector('#admin-password').value;
  const response=await fetch('/api/registrations',{headers:{Authorization:'Bearer '+password}});
  if(response.status===401)throw Error('Verifica la clave de administración.');
  if(!response.ok)throw Error('No se pudo cargar la lista.');
  entries=await response.json();
  render();
 }catch(error){listStatus.textContent=error.message;}
}
filter.addEventListener('change',render);
document.querySelector('#unlock').addEventListener('click',load);
csv.addEventListener('click',()=>{
 const filtered=entries.filter(row=>!filter.value||row.challenge===filter.value);
 const lines=[['Folio','Reto','Atleta o capitán','Contacto','Tercia','Categoría'],...filtered.map(rowValues)];
 const quote=value=>'"'+(/^[=+@\-]/.test(value)?"'":"")+value.replaceAll('"','""')+'"';
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob(['\ufeff'+lines.map(line=>line.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
 link.download='inscripciones-parabellum.csv';
 link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),1000);
});
}
`;

function options() {
 return challenges.map(challenge=>'<option value="'+challenge.id+'">'+challenge.title+'</option>').join('');
}
export function page(admin=false) {
 return `<!doctype html><html lang="es-MX"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${admin?'<meta name="robots" content="noindex">':''}<meta name="description" content="Registro oficial de los retos de diciembre en Parabellum."><title>Retos de diciembre | Parabellum</title><style>${styles}</style></head><body>${admin?'<style>.hero,#retos,#inscripcion{display:none}</style>':''}
<header><nav class="wrap"><a class="brand" href="/">${icon('mark')} PARABELLUM</a>${admin?'<a class="navlink" href="/">Formulario público</a>':'<a class="navlink" href="#inscripcion">Inscripción</a>'}</nav></header>
<div class="hero"><div class="wrap hero-inner"><div class="hero-art" aria-hidden="true"></div><div><div class="eyebrow">Diciembre 2026</div><h1>Retos de<br><span>diciembre</span></h1><p>Tres retos para cerrar el año en Parabellum.</p><a class="primary" href="#retos">Elegir un reto</a></div></div></div>
<main><section id="retos" class="wrap"><h2>Los retos</h2><div class="grid">${challenges.map(c=>`
<article class="card"><div class="card-top">${icon(c.icon)}<span class="metric">${c.label}</span></div><h3>${c.title}</h3><span class="format">${c.name} · ${c.format}</span><p>${c.rules}</p><div class="prize">Premio · ${c.prize}</div><button type="button" data-pick="${c.id}">${c.id==='team'?'Registrar tercia':'Registrar atleta'}</button></article>`).join('')}</div></section>
<section id="inscripcion" class="registration"><div class="wrap form-layout"><aside><h2>Inscripción</h2><p>Captura los datos del atleta o de los tres integrantes del equipo.</p></aside><form>
<label>Reto<select name="challenge" required><option value="">Selecciona un reto</option>${options()}</select></label>
<div class="fields"><label>Nombre completo del atleta o capitán<input name="captain" maxlength="100" required></label><label>Teléfono de contacto<input name="contact" type="tel" inputmode="tel" maxlength="24" required></label></div>
<div class="specific" data-challenge="team" hidden><label class="wide">Nombre de la tercia<input name="team" maxlength="100" required disabled></label><label>Nombre completo del integrante 2<input name="member_two" maxlength="100" required disabled></label><label>Nombre completo del integrante 3<input name="member_three" maxlength="100" required disabled></label><p class="fee wide">$100 MXN por persona ($300 por tercia). El depósito se devuelve al completar el reto y cada integrante recibe sus calcetas.</p><label class="agree wide"><input type="checkbox" name="deposit" required disabled> La tercia acepta las condiciones del depósito.</label></div>
<div class="specific" data-challenge="bike" hidden><label class="wide">Categoría<select name="category" required disabled><option value="">Selecciona una categoría</option><option>Masculina</option><option>Femenina</option></select></label></div>
<div><button class="primary" type="submit">Guardar inscripción</button></div><p id="message" role="status" aria-live="polite"></p></form></div></section>
${admin?`<div class="wrap" id="inscritos"><details open><summary>Inscripciones guardadas</summary><div class="list-controls"><label>Clave de administración<input id="admin-password" type="password" autocomplete="current-password" maxlength="128"></label><button type="button" class="secondary" id="unlock">Ver inscritos</button></div><div class="list-controls"><label>Filtrar por reto<select id="filter"><option value="">Todos los retos</option>${options()}</select></label><button type="button" class="secondary" id="csv" hidden>Descargar CSV</button></div><p id="list-status" role="status"></p><div class="table-scroll"><table hidden><thead><tr><th>Folio</th><th>Reto</th><th>Atleta o capitán</th><th>Contacto</th><th>Tercia</th><th>Categoría</th></tr></thead><tbody></tbody></table></div></details></div>`:''}</main>
<footer><div class="wrap">Parabellum · Retos de diciembre 2026</div></footer><script>${browser}</script></body></html>`;
}
