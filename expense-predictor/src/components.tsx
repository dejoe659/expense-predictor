import {ReactNode,useState} from 'react'
import {CATS,Cat,Expense,iso} from './data'
export const Card=({title,children,className=''}:{title?:string;children:ReactNode;className?:string})=>
<section className={`rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 ${className}`}>{title&&<h3 className="mb-4 font-bold">{title}</h3>}{children}</section>
export const Stat=({label,value,hint,dark}:{label:string;value:string;hint?:string;dark?:boolean})=>
<div className={`rounded-2xl p-5 ${dark?'bg-[#0b1f3a] text-white':'bg-white ring-1 ring-slate-200'}`}><p className={`text-sm ${dark?'text-emerald-300':'text-slate-500'}`}>{label}</p><p className="mt-1 text-2xl font-extrabold">{value}</p>{hint&&<p className="mt-1 text-xs opacity-70">{hint}</p>}</div>
export const Progress=({spent,limit}:{spent:number;limit:number})=>{const p=limit?spent/limit:0,c=p>1?'bg-red-500':p>=.8?'bg-amber-500':'bg-emerald-500'
return<div><div className="h-2.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full ${c}`} style={{width:`${Math.min(p,1)*100}%`}}/></div>
<p className={`mt-1 text-xs font-medium ${p>1?'text-red-600':p>=.8?'text-amber-600':'text-slate-500'}`}>{p>1?`Over budget by $${(spent-limit).toFixed(0)}`:p>=.8?`Warning: ${(p*100).toFixed(0)}% used`:`${(p*100).toFixed(0)}% used`}</p></div>}
export const Badge=({children,tone='green'}:{children:ReactNode;tone?:'green'|'amber'})=><span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${tone==='green'?'bg-emerald-50 text-emerald-700':'bg-amber-50 text-amber-700'}`}>{children}</span>
export const btn='rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600 focus:outline-2 focus:outline-offset-2 focus:outline-emerald-500'
export const inp='w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-2 focus:outline-emerald-500'
export const Field=({label,error,children}:{label:string;error?:string;children:ReactNode})=><label className="block text-sm font-medium">{label}<div className="mt-1">{children}</div>{error&&<span className="text-xs text-red-600">{error}</span>}</label>
export function ExpenseForm({initial,onSave,onCancel}:{initial?:Expense;onSave:(e:Expense)=>void;onCancel?:()=>void}){
const [f,setF]=useState({name:initial?.name??'',amount:initial?String(initial.amount):'',category:(initial?.category??'Food') as Cat,date:initial?.date??iso(new Date())}),[err,setErr]=useState<Record<string,string>>({})
function submit(ev:React.FormEvent){ev.preventDefault();const e:Record<string,string>={},a=Number(f.amount)
if(f.name.trim().length<2)e.name='Enter a name of at least 2 characters.'
if(!f.amount||isNaN(a)||a<=0)e.amount='Enter an amount greater than 0.'
if(!f.date)e.date='Choose a date.';else if(f.date>iso(new Date()))e.date='Date cannot be in the future.'
setErr(e);if(Object.keys(e).length)return
onSave({id:initial?.id??crypto.randomUUID(),name:f.name.trim(),amount:+a.toFixed(2),category:f.category,date:f.date});if(!initial)setF({...f,name:'',amount:''})}
return<form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
<Field label="Expense name" error={err.name}><input className={inp} value={f.name} onChange={e=>setF({...f,name:e.target.value})} placeholder="e.g. Groceries"/></Field>
<Field label="Amount ($)" error={err.amount}><input className={inp} inputMode="decimal" value={f.amount} onChange={e=>setF({...f,amount:e.target.value})} placeholder="0.00"/></Field>
<Field label="Category"><select className={inp} value={f.category} onChange={e=>setF({...f,category:e.target.value as Cat})}>{CATS.map(c=><option key={c}>{c}</option>)}</select></Field>
<Field label="Date" error={err.date}><input type="date" className={inp} value={f.date} max={iso(new Date())} onChange={e=>setF({...f,date:e.target.value})}/></Field>
<div className="flex gap-2 sm:col-span-2"><button className={btn}>{initial?'Save changes':'Add expense'}</button>{onCancel&&<button type="button" onClick={onCancel} className="rounded-xl px-4 py-2.5 text-sm font-semibold ring-1 ring-slate-300">Cancel</button>}</div></form>}
