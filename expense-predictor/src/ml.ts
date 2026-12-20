import {CATS,Cat,Expense,ML_URL,monthKey,sum} from './data'
export interface Prediction{source:'ml'|'demo';total:number;byCat:Record<Cat,number>;history:{month:string;total:number}[]}
// Least-squares linear trend over completed months -> next-month value
function trend(y:number[]){const n=y.length;if(n<2)return y[0]??0;const xm=(n-1)/2,ym=y.reduce((a,b)=>a+b,0)/n;let nu=0,de=0
y.forEach((v,i)=>{nu+=(i-xm)*(v-ym);de+=(i-xm)**2});return Math.max(0,ym+(nu/de)*(n-xm))}
export function history(ex:Expense[]){const cur=new Date().toLocaleDateString('en-CA').slice(0,7)
const keys=[...new Set(ex.map(e=>monthKey(e.date)))].filter(k=>k<cur).sort()
return keys.map(k=>({month:k,rows:ex.filter(e=>monthKey(e.date)===k)}))}
export async function predict(ex:Expense[]):Promise<Prediction>{
const h=history(ex),hist=h.map(m=>({month:m.month,total:+sum(m.rows).toFixed(2)}))
if(ML_URL){try{const r=await fetch(`${ML_URL}/predict`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({expenses:ex})})
if(r.ok){const j=await r.json();return{source:'ml',total:j.total,byCat:j.by_category,history:hist}}}catch{}}
const byCat={} as Record<Cat,number>
CATS.forEach(c=>byCat[c]=+trend(h.map(m=>sum(m.rows.filter(e=>e.category===c)))).toFixed(2))
return{source:'demo',total:+Object.values(byCat).reduce((a,b)=>a+b,0).toFixed(2),byCat,history:hist}}
