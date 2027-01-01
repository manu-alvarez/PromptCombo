/** Explicit public, zero-key Cloudflare assist. No private session, no fallback, no automatic inference. */
const BASE='https://msb-public-ai.manuelalvarezdianez.workers.dev';
const SITE_KEY='0x4AAAAAAHHTDVjQOA4a_Drl';
const ACTION='msb_assist';
const enc=new TextEncoder();
export async function statusFor(app,request=fetch){
 const r=await request(BASE+'/v1/status?app='+encodeURIComponent(app),{cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)});
 if(!r.ok)throw Error('IA pública no disponible.');
 const s=await r.json();if(s.enabled!==true||s.siteKey!==SITE_KEY||s.action!==ACTION||!Array.isArray(s.apps)||!s.apps.includes(app)||s.limits?.inputBytes!==6000)throw Error('IA pública no habilitada para esta aplicación.');
 return s;
}
export function sharedModelsFor(status,app){return status?.sharedRoutingConfigured===true&&Array.isArray(status.sharedApps)&&status.sharedApps.includes(app)&&Array.isArray(status.sharedModels)&&status.sharedModels.length>0&&status.sharedModels.length<=100&&status.sharedModels.every(m=>typeof m==='string'&&/^[A-Za-z0-9@._:/-]{1,160}$/.test(m))?[...new Set(status.sharedModels)]:[];}
export async function assist({app,task='assist',text,consent,turnstileToken,status,sharedConsent=false},request=fetch){
 const shared=sharedConsent===true?sharedModelsFor(status,app):[];if(sharedConsent===true&&!shared.length)throw Error('Gateway compartido no disponible para esta consulta.');
 if(consent!==true||typeof turnstileToken!=='string'||!turnstileToken||typeof text!=='string'||!text.trim()||enc.encode(text).length>6000)throw Error('Autoriza la consulta, completa la comprobación y usa un texto de hasta 6000 bytes.');
 const r=await request(BASE+'/v1/assist',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(60000),body:JSON.stringify({app,task,text,consent:true,turnstileToken,...(sharedConsent===true?{sharedConsent:true}:{})})});
 if(!r.ok)throw Error(r.status===429?'Cuota gratuita agotada.':r.status===403?'Verificación no válida; inténtalo de nuevo.':r.status===503?'IA pública no disponible.':'No se obtuvo una respuesta ('+r.status+').');
 const v=await r.json();if(v?.ok!==true||v.app!==app||v.task!==task||typeof v.text!=='string'||!v.text.trim()||typeof v.model!=='string'||(Array.isArray(status?.models)&&![...status.models,...shared].includes(v.model))||(sharedConsent===true&&!Array.isArray(status?.models)&&!shared.includes(v.model)))throw Error('Respuesta inválida del servicio.');
 return {text:v.text,model:v.model};
}
