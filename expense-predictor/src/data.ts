import {createClient} from '@supabase/supabase-js'
export const CATS=['Food','Transportation','Education','Shopping','Entertainment','Bills'] as const
export type Cat=typeof CATS[number]
export interface Expense{id:string;name:string;amount:number;category:Cat;date:string}
export type Budgets=Record<Cat,number>
export const COLORS:Record<Cat,string>={Food:'#10b981',Transportation:'#0b1f3a',Education:'#3b82f6',Shopping:'#f59e0b',Entertainment:'#8b5cf6',Bills:'#64748b'}
export const DEF_BUDGETS:Budgets={Food:350,Transportation:120,Education:150,Shopping:150,Entertainment:80,Bills:220}
const url=import.meta.env.VITE_SUPABASE_URL,key=import.meta.env.VITE_SUPABASE_ANON_KEY
export const sb=url&&key?createClient(url,key):null
export const ML_URL:string|undefined=import.meta.env.VITE_ML_API_URL||undefined
export const fmt=(n:number)=>'$'+n.toLocaleString(undefined,{maximumFractionDigits:0})
export const iso=(d:Date)=>d.toLocaleDateString('en-CA')
export const sum=(l:Expense[])=>l.reduce((a,e)=>a+e.amount,0)
export const byCat=(l:Expense[])=>CATS.map(c=>({name:c,value:+sum(l.filter(e=>e.category===c)).toFixed(2)}))
export const monthKey=(d:string)=>d.slice(0,7)
// Sample data: deterministic pseudo-random generator, 6 months of realistic student-style spending
export function seed():Expense[]{let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647
const T:[string,Cat,number,number][]=[['Groceries','Food',15,60],['Campus lunch','Food',3,12],['Bus fare','Transportation',2,10],['Ride share','Transportation',8,25],['Textbook','Education',20,80],['Online course','Education',10,40],['Clothes','Shopping',20,90],['Cinema','Entertainment',8,20],['Streaming','Entertainment',5,15],['Electricity','Bills',30,70],['Internet','Bills',25,45]]
const out:Expense[]=[],now=new Date()
for(let m=5;m>=0;m--)for(let i=0;i<32;i++){const t=T[Math.floor(r()*T.length)],d=new Date(now.getFullYear(),now.getMonth()-m,1+Math.floor(r()*27));if(d>now)continue
out.push({id:`s${m}-${i}`,name:t[0],category:t[1],amount:+(t[2]+r()*(t[3]-t[2])).toFixed(2),date:iso(d)})}
return out}
