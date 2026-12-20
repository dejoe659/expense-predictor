import {useEffect,useState} from 'react'
import {Budgets,Cat,DEF_BUDGETS,Expense,sb,seed} from './data'
export function useStore(){
const [ex,setEx]=useState<Expense[]>([]),[bud,setBud]=useState<Budgets>(DEF_BUDGETS),[user,setUser]=useState<string|null>(null),[ready,setReady]=useState(false)
async function load(uid:string|null){setUser(uid)
if(sb&&uid){const [a,b]=await Promise.all([sb.from('expenses').select('*').order('date',{ascending:false}),sb.from('budgets').select('*')])
setEx((a.data??[]).map((r:any)=>({...r,amount:Number(r.amount)})));const m={...DEF_BUDGETS};(b.data??[]).forEach((r:any)=>m[r.category as Cat]=Number(r.amount));setBud(m)}
else{setEx(JSON.parse(localStorage.getItem('ex')||'null')??seed());setBud(JSON.parse(localStorage.getItem('bud')||'null')??DEF_BUDGETS)}
setReady(true)}
useEffect(()=>{if(!sb){load(null);return}
sb.auth.getSession().then(({data})=>load(data.session?.user.id??null))
const {data:l}=sb.auth.onAuthStateChange((_,s)=>{load(s?.user.id??null)});return()=>l.subscription.unsubscribe()},[])
useEffect(()=>{if(ready&&!user){localStorage.setItem('ex',JSON.stringify(ex));localStorage.setItem('bud',JSON.stringify(bud))}},[ex,bud,ready,user])
return{ex,bud,user,ready,
save:async(e:Expense)=>{setEx(p=>p.some(x=>x.id===e.id)?p.map(x=>x.id===e.id?e:x):[e,...p]);if(sb&&user)await sb.from('expenses').upsert(e)},
remove:async(id:string)=>{setEx(p=>p.filter(x=>x.id!==id));if(sb&&user)await sb.from('expenses').delete().eq('id',id)},
saveBudgets:async(b:Budgets)=>{setBud(b);if(sb&&user)await sb.from('budgets').upsert(Object.entries(b).map(([category,amount])=>({user_id:user,category,amount})),{onConflict:'user_id,category'})},
resetDemo:()=>{setEx(seed());setBud(DEF_BUDGETS)}}}
