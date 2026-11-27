export const positionsScript=String.raw`
const challenge=document.querySelector('#standing-challenge');
const standings=document.querySelector('#standing-tables');
const status=document.querySelector('#standing-status');
let pending;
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
  [row.place,row.name,row.result].forEach(value=>tr.insertCell().textContent=value);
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
  standings.replaceChildren(...(challenge.value==='bike'?
   ['Masculina','Femenina'].map(category=>section(rows.filter(row=>row.category===category),category)):
   [section(rows,challenge.selectedOptions[0].textContent)]));
  status.textContent='';
 }catch(error){
  if(!current.signal.aborted) status.textContent=error.message;
 }
}
challenge.addEventListener('change',()=>{
 standings.replaceChildren();
 status.textContent='Cargando posiciones…';
 refresh();
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden) refresh();});
setInterval(()=>{if(!document.hidden) refresh();},15000);
refresh();
`;
