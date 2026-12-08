/* EDP V3.14 - núcleo local e decisão de sincronização, sem dependência de Firebase. */
(function(root){'use strict';
const KEYS=['eap_sim_3_sargento_qpbm_v2','edp_3_sargento_meta_v1','edp_full_sim_draft_v1','edp_grouped_sim_draft_v1',...['subject-legislation','subject-legal','subject-professional','random40','year-2023','year-2024','year-2025','year-2026'].map(m=>'edp_sim_draft_v1_'+m)];
const empty=()=>Object.fromEntries(KEYS.map(k=>[k,null]));
function valid(data){return !!data&&typeof data==='object'&&!Array.isArray(data)&&Object.keys(data).length===KEYS.length&&KEYS.every(k=>{const v=data[k];if(v===null)return true;if(typeof v!=='string')return false;try{const o=JSON.parse(v);return o!==null&&typeof o==='object'&&!Array.isArray(o)}catch{return false}})}
function same(a,b){return KEYS.every(k=>a[k]===b[k])}
function hasData(a){return KEYS.some(k=>{if(a[k]===null)return false;const x=JSON.parse(a[k]);return k===KEYS[0]?Object.keys(x).length>0:k===KEYS[1]?Object.keys(x).some(p=>p!=='simulations'||(Array.isArray(x[p])&&x[p].length>0)):true})}
function decide(local,remote){
 if(!valid(local.data)||!valid(local.base)||!Number.isInteger(local.rev)||local.rev<0)throw Error('Dados locais inválidos');
 if(remote&&(!valid(remote.data)||!Number.isInteger(remote.rev)||remote.rev<1))throw Error('Dados da nuvem incompatíveis');
 const rev=remote?.rev||0,data=remote?.data||empty();
 if(rev<local.rev)return {action:'conflict',rev,data};
 if(same(local.data,data))return {action:'equal',rev,data};
 if(rev===local.rev){if(rev===0&&!hasData(local.data))return {action:'equal',rev,data:local.data};return {action:'push',rev:rev+1,data:local.data};}
 if(same(local.data,local.base))return {action:'pull',rev,data};
 return {action:'conflict',rev,data};
}
function fresh(){return {rev:0,base:empty(),data:empty()}}
function rebase(record,result){return {rev:result.rev,base:result.data,data:record.data}}
const api={KEYS,empty,valid,same,hasData,decide,fresh,rebase};if(typeof module==='object'&&module.exports)module.exports=api;else root.EDPCloudCore=api;
})(typeof window!=='undefined'?window:globalThis);
