/* EDP 3.14.4 — política de progresso e controle de sessão; esquema 1 preservado. */
(function(root){'use strict';
const KEYS=['eap_sim_3_sargento_qpbm_v2','edp_3_sargento_meta_v1','edp_full_sim_draft_v1','edp_grouped_sim_draft_v1',...['subject-legislation','subject-legal','subject-professional','random40','year-2023','year-2024','year-2025','year-2026'].map(m=>'edp_sim_draft_v1_'+m)];
const empty=()=>Object.fromEntries(KEYS.map(k=>[k,null]));
function valid(d){return !!d&&typeof d==='object'&&!Array.isArray(d)&&Object.keys(d).length===KEYS.length&&KEYS.every(k=>{if(d[k]===null)return true;try{const x=JSON.parse(d[k]);return typeof d[k]==='string'&&x&&typeof x==='object'&&!Array.isArray(x)}catch{return false}})}
function canonical(x){if(Array.isArray(x))return x.map(canonical);if(x&&typeof x==='object')return Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])]));return x}
function sameValue(k,a,b){if(a===b)return true;if(a===null||b===null)return false;try{const x=JSON.parse(a),y=JSON.parse(b);if(k!==KEYS[0]&&k!==KEYS[1]){delete x.savedAt;delete y.savedAt;}return JSON.stringify(canonical(x))===JSON.stringify(canonical(y))}catch{return false}}
const same=(a,b)=>KEYS.every(k=>sameValue(k,a[k],b[k]));
function hasData(a){return KEYS.some(k=>{if(a[k]===null)return false;const x=JSON.parse(a[k]);return k===KEYS[0]?Object.keys(x).length>0:k===KEYS[1]?Object.keys(x).some(p=>p!=='simulations'||(Array.isArray(x[p])&&x[p].length>0)):true})}
function unpack(remote){if(!remote)return {rev:0,data:empty(),control:null};if(remote.schema!==1||!Number.isInteger(remote.rev)||remote.rev<1||!valid(remote.data))throw Error('Progresso incompatível');const data={...remote.data};const m=JSON.parse(data[KEYS[1]]||'{}');const control=m._edpControl144||null;delete m._edpControl144;data[KEYS[1]]=Object.keys(m).length?JSON.stringify(m):null;return {rev:remote.rev,data,control}}
function pack(data,control){const d={...data};const m=JSON.parse(d[KEYS[1]]||'{}');if(control)m._edpControl144=control;d[KEYS[1]]=Object.keys(m).length?JSON.stringify(m):null;return d}
function decide(local,remote,session,now,intent='normal'){
 const foreign=!!(remote.control&&remote.control.owner!==session&&remote.control.until>now);
 const dirty=!same(local.data,local.base), divergent=!same(remote.data,local.base), equal=same(local.data,remote.data);
 if(remote.rev<local.rev)throw Error('Revisão remota anterior à conhecida');
 if(intent==='claim'&&foreign)return {action:'held',data:remote.data,control:remote.control,rev:remote.rev};
 // Nunca envia uma cópia divergente ou dados de outro proprietário; preserva o ramo local antes de aplicar a nuvem.
 let action=equal?'equal':dirty&&!divergent&&!foreign?'push':dirty?'recover':'pull';
 if(intent==='recover'&&remote.rev>0){action=equal?'equal':dirty?'recover':'pull';}
 if(intent==='takeover'&&foreign&&dirty&&!equal)action='recover';
 const data=action==='push'?local.data:remote.data;
 let control=remote.control;
 if(intent==='claim'||intent==='takeover')control={owner:session,until:now+45000};
 else if(control?.owner===session){if(intent==='release'||intent==='recover')control=null;else control={owner:session,until:now+45000};}
 const write=action==='push'||JSON.stringify(control)!==JSON.stringify(remote.control);
 return {action,data,control,rev:remote.rev+(write?1:0),write,foreign};
}
const fresh=()=>({rev:0,base:empty(),data:empty()});
const api={KEYS,empty,valid,same,sameValue,hasData,unpack,pack,decide,fresh};if(typeof module==='object'&&module.exports)module.exports=api;else root.EDPCloudCore=api;
})(typeof window!=='undefined'?window:globalThis);
