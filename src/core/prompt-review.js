// The model returns text-only proposals. Validate shape and append explicitly; never execute.
const parse=text=>{
 if(typeof text!=='string'||text.length>16000)throw new Error('Respuesta inválida.');
 const raw=text.trim().match(/^```json\s*([\s\S]+?)\s*```$/i)?.[1]??text.trim();
 const v=JSON.parse(raw);if(!v||typeof v!=='object'||Array.isArray(v))throw new Error('La respuesta no contiene un objeto JSON.');
 return v;
};
const string=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
const list=(v,max=5)=>Array.isArray(v)&&v.length>0&&v.length<=max&&v.every(s=>string(s,240));
export function parseGoalDraft(text){
 const v=parse(text),keys=['goal','constraints','acceptance'];
 if(Object.keys(v).length!==keys.length||keys.some(k=>!Object.hasOwn(v,k))||!string(v.goal,1000)||!list(v.constraints)||!list(v.acceptance))throw new Error('El borrador no cumple su contrato.');
 return {goal:v.goal.trim(),constraints:v.constraints.map(s=>s.trim()),acceptance:v.acceptance.map(s=>s.trim())};
}
export function goalText(v){
 return [v.goal,'Restricciones: '+v.constraints.join('; '),'Criterios de aceptación: '+v.acceptance.join('; ')].join('\n\n');
}
export function parsePromptReview(text){
 const v=parse(text),keys=['summary','constraints','acceptance'];
 if(Object.keys(v).length!==keys.length||keys.some(k=>!Object.hasOwn(v,k))||!string(v.summary,800)||!list(v.constraints)||!list(v.acceptance))throw new Error('La revisión no cumple su contrato.');
 return {summary:v.summary.trim(),constraints:v.constraints.map(s=>s.trim()),acceptance:v.acceptance.map(s=>s.trim())};
}
export function reviewMarkdown(v){
 return ['## Mejora propuesta por IA (revisable)','',v.summary,'','### Restricciones adicionales',...v.constraints.map(s=>'- '+s),'','### Criterios de aceptación',...v.acceptance.map(s=>'- '+s)].join('\n');
}
export function appendReview(original,review){
 if(typeof original!=='string'||!original.trim())throw new Error('Selecciona el prompt original.');
 // Keep the original text byte for byte. New content is a clearly marked append-only proposal.
 return original+'\n\n'+reviewMarkdown(review)+'\n';
}
