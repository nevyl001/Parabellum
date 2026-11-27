export const photoScript=String.raw`
async function compressPhoto(file){
 if(file.size>12*1024*1024) throw Error('Elige fotos de hasta 12 MB.');
 const url=URL.createObjectURL(file);
 try{
  const image=new Image();
  image.src=url;
  await image.decode();
  const scale=Math.min(1,720/Math.max(image.naturalWidth,image.naturalHeight));
  const canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
  canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
  const context=canvas.getContext('2d',{alpha:false});
  context.drawImage(image,0,0,canvas.width,canvas.height);
  for(const quality of [.82,.65,.45,.25]){
   const photo=canvas.toDataURL('image/jpeg',quality);
   if(photo.length<=200000) return photo;
  }
  throw Error('No se pudo comprimir la foto.');
 }catch{
  throw Error('No se pudo procesar la foto. Usa una imagen JPG, PNG o WebP de hasta 12 MB.');
 }finally{URL.revokeObjectURL(url);}
}
`;
