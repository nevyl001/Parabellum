import {createHash, createHmac, randomBytes, timingSafeEqual} from 'node:crypto';

const name='__Host-parabellum-coach';
const duration=8*60*60;

function equal(a,b){
 const digest=value=>createHash('sha256').update(value).digest();
 return timingSafeEqual(digest(a),digest(b));
}
function signingKey(){
 const password=process.env.ADMIN_PASSWORD;
 const secret=process.env.SUPABASE_SECRET_KEY?.trim();
 if(!password||!secret) return null;
 return createHmac('sha256',secret).update('parabellum-coach:'+password).digest();
}
export function validCoachPassword(password){
 const expected=process.env.ADMIN_PASSWORD;
 return typeof password==='string'&&password.length<=128&&Boolean(expected)&&equal(password,expected);
}
function cookie(value,maxAge){
 return name+'='+value+'; Path=/; Max-Age='+maxAge+'; Secure; HttpOnly; SameSite=Strict';
}
export function createCoachCookie(){
 const key=signingKey();
 if(!key) return null;
 const token=(Math.floor(Date.now()/1000)+duration)+'.'+randomBytes(18).toString('base64url');
 return cookie(token+'.'+createHmac('sha256',key).update(token).digest('base64url'),duration);
}
export function clearCoachCookie(){
 return cookie('',0);
}
export function adminAuthorized(request){
 const key=signingKey();
 const token=request.headers.get('Cookie')?.split(';').map(part=>part.trim()).find(part=>part.startsWith(name+'='))?.slice(name.length+1);
 if(!key||!token||!/^\d{10,12}\.[A-Za-z0-9_-]{24}\.[A-Za-z0-9_-]{43}$/.test(token)) return false;
 const [expires,nonce,signature]=token.split('.');
 if(Number(expires)<=Date.now()/1000) return false;
 const expected=createHmac('sha256',key).update(expires+'.'+nonce).digest('base64url');
 return equal(signature,expected);
}
export function sameOrigin(request){
 const origin=request.headers.get('Origin');
 try {
  return Boolean(origin)&&new URL(origin).origin===new URL(request.url).origin;
 }catch{return false;}
}
