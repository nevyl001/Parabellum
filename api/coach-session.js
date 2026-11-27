import {clearCoachCookie, createCoachCookie, sameOrigin, validCoachPassword} from '../src/coach-session.js';

const headers={'Cache-Control':'no-store'};

export default {
 async fetch(request){
  if(!['POST','DELETE'].includes(request.method)) return new Response(null,{status:405,headers});
  if(!sameOrigin(request)) return Response.json({error:'Solicitud no autorizada.'},{status:403,headers});
  if(request.method==='DELETE') return new Response(null,{status:204,headers:{...headers,'Set-Cookie':clearCoachCookie()}});
  let body;
  try{body=await request.json();}catch{return Response.json({error:'Solicitud inválida.'},{status:400,headers});}
  if(!validCoachPassword(body?.password)) return Response.json({error:'Verifica la clave del coach.'},{status:401,headers});
  const cookie=createCoachCookie();
  if(!cookie) return Response.json({error:'El servidor no pudo iniciar la sesión.'},{status:503,headers});
  return new Response(null,{status:204,headers:{...headers,'Set-Cookie':cookie}});
 }
};
