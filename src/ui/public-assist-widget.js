import { statusFor, assist, sharedModelsFor } from '../core/public-assist.js';
const enc=new TextEncoder();
let loader;
function turnstile(){
 if(window.turnstile)return Promise.resolve(window.turnstile);
 if(!loader)loader=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.defer=true;
  script.onload=()=>window.turnstile?resolve(window.turnstile):reject(Error('Comprobación no cargada.'));script.onerror=()=>reject(Error('Comprobación no disponible.'));document.head.append(script);
 }).catch(e=>{loader=undefined;throw e;});
 return loader;
}
export function mountPublicAssist(root,{app,task='assist',getText,onResult,onBusy,sharedEligible=false,label='Consultar IA pública Free'}){
 const el=(name,value)=>{const a=document.createElement(name);if(value)a.textContent=value;return a;};
 root.replaceChildren();
 const gateway=el('input'),gatewayLabel=el('label');gateway.type='checkbox';gateway.checked=true;gatewayLabel.hidden=true;gatewayLabel.className='public-assist-consent';gatewayLabel.append(gateway,document.createTextNode(' Gateway compartido Free (cloud o local; sólo texto actual, no datos privados, archivos ni historial).'));
 const check=el('button','Activar IA pública Free'),notice=el('p','Servicio gratuito opcional, sin clave propia. No se envía texto hasta que lo autorices.'),consent=el('input'),consentLabel=el('label'),host=el('div'),send=el('button',label),result=el('p'),output=el('pre');
 check.type=send.type='button';check.className=send.className='public-assist-button';notice.className='public-assist-note';consent.type='checkbox';consentLabel.className='public-assist-consent';consentLabel.append(consent,document.createTextNode(' Autorizo enviar esta consulta al servicio público y no contiene datos sensibles.'));result.setAttribute('role','status');result.setAttribute('aria-live','polite');output.className='public-assist-output';output.hidden=true;
 send.disabled=true;consentLabel.hidden=true;host.hidden=true;send.hidden=true;root.append(check,notice,gatewayLabel,consentLabel,host,send,result,output);
 let widget,token='',api,config,ready=false,busy=false,disposed=false;
 function update(){send.disabled=!ready||!token||!consent.checked||busy;}
 consent.onchange=update;gateway.onchange=()=>{consent.checked=false;update();};
 check.onclick=async()=>{if(disposed||busy)return;check.disabled=true;result.textContent='Verificando acceso…';try{
  const s=await statusFor(app);config=s;gatewayLabel.hidden=!(sharedEligible&&sharedModelsFor(s,app).length);gateway.checked=true;
  api=await turnstile();if(disposed)return;host.hidden=false;consentLabel.hidden=false;send.hidden=false;
  widget=api.render(host,{sitekey:s.siteKey,action:s.action,appearance:'interaction-only',callback:t=>{token=t;update();},'expired-callback':()=>{token='';update();},'error-callback':()=>{token='';result.textContent='Verificación no disponible. Usa la opción local o BYOK.';update();}});
  ready=true;result.textContent='Completa la verificación y autoriza solo esta consulta.';check.hidden=true;update();
 }catch(e){if(!disposed){result.textContent=e.message+' Puedes seguir usando la opción local o BYOK.';check.disabled=false;}}};
 send.onclick=async()=>{if(disposed||busy||!ready||!token||!consent.checked)return;
 let text;try{text=getText();if(typeof text!=='string'||!text.trim()||enc.encode(text).length>6000)throw Error('Consulta vacía o demasiado extensa (máximo 6000 bytes). Usa BYOK para textos largos.');}catch(e){result.textContent=e.message;return;}
 busy=true;if(onBusy)onBusy(true);update();result.textContent='Esperando respuesta real…';output.hidden=true;
 try{const response=await assist({app,task,text,consent:true,turnstileToken:token,status:config,sharedConsent:sharedEligible&&!gatewayLabel.hidden&&gateway.checked});if(disposed)return;result.textContent='Respuesta de '+response.model;output.textContent=response.text;output.hidden=false;if(onResult)onResult(response);}
 catch(e){if(!disposed)result.textContent=e.message+' Sin fallback automático.';}
 finally{token='';busy=false;if(onBusy)onBusy(false);consent.checked=false;if(!disposed){try{api.reset(widget);}catch{}update();}}
 };
 return ()=>{disposed=true;if(widget!==undefined)try{api.remove(widget);}catch{}root.replaceChildren();};
}
