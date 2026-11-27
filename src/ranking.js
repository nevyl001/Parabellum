export function score(row){
 if(row.challenge==='winter') return row.visits.length;
 return row.challenge==='bike'?row.calories:row.burpees;
}
export function ranked(entries, challenge){
 const groups=new Map();
 for(const row of entries){
  if(challenge&&row.challenge!==challenge) continue;
  const group=row.challenge==='bike'?'bike:'+row.category:row.challenge;
  if(!groups.has(group)) groups.set(group,[]);
  groups.get(group).push(row);
 }
 const ordered=[];
 for(const rows of [...groups.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([,rows])=>rows)){
  rows.sort((a,b)=>(score(b)??-1)-(score(a)??-1)||(a.team||a.captain||a.name).localeCompare(b.team||b.captain||b.name,'es-MX')||a.id.localeCompare(b.id));
  let position=0;
  rows.forEach((row,index)=>{
   if(!index||score(row)!==score(rows[index-1])) position=index+1;
   ordered.push({row,place:score(row)>0||row.challenge==='bike'&&score(row)===0?position:'—'});
  });
 }
 return ordered;
}
export function progress(row){
 switch(row.challenge){
  case 'winter': return row.visits.length+' visitas'+(row.visits.length>=11?' · Meta cumplida':'');
  case 'team': return (row.burpees??'—')+'/1200 burpees · '+row.runners+'/3 carreras válidas'+(row.burpees===1200&&row.runners===3?' · Reto completado':'');
  case 'bike': return row.calories===null?'Pendiente':row.calories+' cal';
 }
}
