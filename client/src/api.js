import {demoProfiles,demoRequest} from './demo/data';
const base=(import.meta.env.VITE_API_BASE_URL||'http://localhost:5000/api').replace(/\/$/,'');
export const API_BASE=base;
export async function login(email,password){
 const r=await fetch(base+'/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});
 const data=await r.json().catch(()=>({}));if(!r.ok)throw Error(data.error||data.message||'Unable to sign in.');return {user:data.user,token:data.token,demo:false};
}
export async function registerMember(payload){
 const r=await fetch(base+'/auth/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
 const data=await r.json().catch(()=>({}));if(!r.ok)throw Error([data.error,...(data.details||[]).map(v=>v.field+': '+v.message)].filter(Boolean).join(' · ')||'Unable to register.');return data;
}
export const demoLogin=role=>({user:demoProfiles[role],token:null,demo:true});
export async function request(session,path,method='GET',body){
 if(session?.demo)return demoRequest(path,method,body,session.user);
 if(!session?.token)throw Error('Please sign in.');
 const r=await fetch(base+path,{method,headers:{Authorization:'Bearer '+session.token,...(body!==undefined?{'Content-Type':'application/json'}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});
 if(r.status===401){window.dispatchEvent(new Event('genx:unauthorized'));throw Error('Session expired. Please sign in again.')}
 if(r.ok&&path.endsWith('.csv'))return r.blob();
 const data=await r.json().catch(()=>({}));if(!r.ok)throw Error([data.error,...(data.details||[]).map(v=>v.field+': '+v.message)].filter(Boolean).join(' · ')||'Request failed ('+r.status+')');return data;
}
