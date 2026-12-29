/** Explicit public, zero-key Cloudflare assist. No private session, no fallback, no automatic inference. */
const BASE='https://msb-public-ai.manuelalvarezdianez.workers.dev';
const SITE_KEY='0x4AAAAAAHHTDVjQOA4a_Drl';
const ACTION='msb_assist';
const enc=new TextEncoder();
export async function statusFor(app,request=fetch){
 const r=await request(BASE+'/v1/status',{cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)});
 if(!r.ok)throw Error('IA pública no disponible.');
 const s=await r.json();if(s.enabled!==true||s.siteKey!==SITE_KEY||s.action!==ACTION||!Array.isArray(s.apps)||!s.apps.includes(app)||s.limits?.inputBytes!==6000)throw Error('IA pública no habilitada para esta aplicación.');
 return s;
}
export async function assist({app,task='assist',text,consent,turnstileToken},request=fetch){
 if(consent!==true||typeof turnstileToken!=='string'||!turnstileToken||typeof text!=='string'||!text.trim()||enc.encode(text).length>6000)throw Error('Autoriza la consulta, completa la comprobación y usa un texto de hasta 6000 bytes.');
 const r=await request(BASE+'/v1/assist',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(60000),body:JSON.stringify({app,task,text,consent:true,turnstileToken})});
 if(!r.ok)throw Error(r.status===429?'Cuota gratuita agotada.':r.status===403?'Verificación no válida; inténtalo de nuevo.':r.status===503?'IA pública no disponible.':'No se obtuvo una respuesta ('+r.status+').');
 const v=await r.json();if(v?.ok!==true||v.app!==app||v.task!==task||typeof v.text!=='string'||!v.text.trim()||typeof v.model!=='string')throw Error('Respuesta inválida del servicio.');
 return {text:v.text,model:v.model};
}
