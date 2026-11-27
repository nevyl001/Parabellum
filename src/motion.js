export const rowMotion=String.raw`
function rowPositions(container){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
 return new Map(Array.from(container.querySelectorAll('[data-entry]'),row=>[row.dataset.entry,row.getBoundingClientRect().top]));
}
function animateRows(container,positions){
 if(!positions) return;
 container.querySelectorAll('[data-entry]').forEach((row,index)=>{
  const before=positions.get(row.dataset.entry);
  if(before===undefined){
   if(index<10) row.animate([{opacity:.55,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:320,delay:index*20,easing:'ease-out'});
   return;
  }
  const shift=before-row.getBoundingClientRect().top;
  if(Math.abs(shift)>1) row.animate([{transform:'translateY('+shift+'px)'},{transform:'translateY(0)'}],{duration:430,easing:'cubic-bezier(.2,.75,.25,1)'});
 });
}
`;
