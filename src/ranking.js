export function score(row){
 if(row.challenge==='winter') return row.visits.length;
 if(row.challenge==='run') return row.runners;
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
   ordered.push({row,place:row.challenge!=='run'&&(score(row)>0||row.challenge==='bike'&&score(row)===0)?position:'—'});
  });
 }
 return ordered;
}
export function progress(row){
 switch(row.challenge){
  case 'winter': return row.visits.length+' visitas'+(row.visits.length>=11?' · Meta cumplida':'');
  case 'run': return row.runners===1?'12 km validados':'Validación pendiente';
  case 'team': return (row.burpees??'—')+'/1200 burpees'+(row.burpees===1200?' · Meta cumplida':'');
  case 'bike': return row.calories===null?'Pendiente':row.calories+' cal';
 }
}
