import {useEffect,useMemo,useState} from 'react'
import {LayoutDashboard,Receipt,PlusCircle,Wallet,Sparkles,BarChart3,Settings as Cog,Menu,Trash2,Pencil} from 'lucide-react'
import {Bar,BarChart,CartesianGrid,Cell,Legend,Line,LineChart,Pie,PieChart,ResponsiveContainer,Tooltip,XAxis,YAxis} from 'recharts'
import {Badge,Card,ExpenseForm,Progress,Stat,btn,inp} from './components'
import {CATS,COLORS,Cat,Expense,ML_URL,byCat,fmt,iso,monthKey,sb,sum} from './data'
import {Prediction,history,predict} from './ml'
import {useStore} from './store'
const NAV=[['Dashboard',LayoutDashboard],['My Expenses',Receipt],['Add Expense',PlusCircle],['Budget',Wallet],['AI Predictions',Sparkles],['Reports',BarChart3],['Settings',Cog]] as const
type S=ReturnType<typeof useStore>
const days=(n:number)=>{const d=new Date();d.setDate(d.getDate()-n);return iso(d)}
const thisMonth=(ex:Expense[])=>ex.filter(e=>monthKey(e.date)===iso(new Date()).slice(0,7))

export default function App(){
const s=useStore(),[page,setPage]=useState<string>('Dashboard'),[open,setOpen]=useState(false),[edit,setEdit]=useState<Expense|undefined>()
const go=(p:string)=>{setPage(p);setOpen(false);if(p!=='Add Expense')setEdit(undefined)}
if(!s.ready)return<p className="p-8">Loading…</p>
return<div className="min-h-screen lg:flex">
<aside className={`fixed inset-y-0 left-0 z-20 w-64 bg-[#0b1f3a] p-5 text-white transition-transform lg:static lg:translate-x-0 ${open?'':'-translate-x-full'}`}>
<h1 className="mb-8 text-lg font-extrabold leading-tight">Expense<span className="text-emerald-400">Predict</span></h1>
<nav className="space-y-1">{NAV.map(([n,I])=><button key={n} onClick={()=>go(n)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${page===n?'bg-emerald-500 text-white':'text-slate-300 hover:bg-white/10'}`}><I size={18}/>{n}</button>)}</nav></aside>
{open&&<div className="fixed inset-0 z-10 bg-black/40 lg:hidden" onClick={()=>setOpen(false)}/>}
<main className="min-w-0 flex-1 p-4 sm:p-8"><header className="mb-6 flex items-center gap-3"><button className="lg:hidden" aria-label="Open menu" onClick={()=>setOpen(true)}><Menu/></button><h2 className="text-2xl font-extrabold">{page}</h2></header>
{page==='Dashboard'&&<Dashboard s={s} go={go}/>}
{page==='My Expenses'&&<Expenses s={s} onEdit={e=>{setEdit(e);setPage('Add Expense')}}/>}
{page==='Add Expense'&&<Card title={edit?'Edit expense':'New expense'} className="max-w-2xl"><ExpenseForm key={edit?.id??'new'} initial={edit} onSave={async e=>{await s.save(e);if(edit)go('My Expenses')}} onCancel={edit?()=>go('My Expenses'):undefined}/></Card>}
{page==='Budget'&&<Budget s={s}/>}
{page==='AI Predictions'&&<Predictions s={s}/>}
{page==='Reports'&&<Reports s={s}/>}
{page==='Settings'&&<Settings s={s}/>}</main></div>}

function Dashboard({s,go}:{s:S;go:(p:string)=>void}){
const m=thisMonth(s.ex),total=sum(m),limit=Object.values(s.bud).reduce((a,b)=>a+b,0),today=sum(s.ex.filter(e=>e.date===iso(new Date()))),week=sum(s.ex.filter(e=>e.date>days(7)))
const daily=useMemo(()=>{const n=new Date().getDate();return Array.from({length:n},(_,i)=>{const d=new Date(new Date().getFullYear(),new Date().getMonth(),i+1);return{day:i+1,amount:+sum(m.filter(e=>e.date===iso(d))).toFixed(2)}})},[s.ex])
return<div className="space-y-6">
{total>limit?<div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">You have exceeded this month's budget by {fmt(total-limit)}.</div>:total>limit*.8&&<div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-700">You have used {(total/limit*100).toFixed(0)}% of this month's budget.</div>}
<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Stat dark label="Spent this month" value={fmt(total)} hint={`${m.length} transactions`}/><Stat label="Today" value={fmt(today)}/><Stat label="Last 7 days" value={fmt(week)}/><Stat label="Budget remaining" value={fmt(limit-total)} hint={`of ${fmt(limit)}`}/></div>
<div className="grid gap-6 xl:grid-cols-3"><Card title="Daily spending this month" className="xl:col-span-2"><div className="h-64"><ResponsiveContainer><BarChart data={daily}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="day"/><YAxis/><Tooltip formatter={(v:number)=>fmt(v)}/><Bar dataKey="amount" fill="#10b981" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div></Card>
<Card title="By category"><div className="h-64"><Pie2 data={byCat(m).filter(d=>d.value>0)}/></div></Card></div>
<Card title="Recent transactions"><List rows={[...s.ex].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6)}/><button className="mt-3 text-sm font-semibold text-emerald-600" onClick={()=>go('My Expenses')}>View all expenses</button></Card></div>}

const Pie2=({data}:{data:{name:string;value:number}[]})=><ResponsiveContainer><PieChart><Pie data={data} dataKey="value" innerRadius="50%" outerRadius="80%">{data.map(d=><Cell key={d.name} fill={COLORS[d.name as Cat]}/>)}</Pie><Tooltip formatter={(v:number)=>fmt(v)}/><Legend/></PieChart></ResponsiveContainer>
const List=({rows,actions}:{rows:Expense[];actions?:(e:Expense)=>React.ReactNode})=>rows.length?<ul className="divide-y divide-slate-100">{rows.map(e=><li key={e.id} className="flex items-center gap-3 py-3"><span className="h-9 w-1.5 rounded-full" style={{background:COLORS[e.category]}}/><div className="min-w-0 flex-1"><p className="truncate font-semibold">{e.name}</p><p className="text-xs text-slate-500">{e.category} · {e.date}</p></div><p className="font-bold">{fmt(e.amount)}</p>{actions?.(e)}</li>)}</ul>:<p className="py-6 text-center text-sm text-slate-500">No expenses match. Add one from the sidebar.</p>

function Expenses({s,onEdit}:{s:S;onEdit:(e:Expense)=>void}){
const [q,setQ]=useState(''),[c,setC]=useState(''),[from,setFrom]=useState(''),[to,setTo]=useState('')
const rows=s.ex.filter(e=>e.name.toLowerCase().includes(q.toLowerCase())&&(!c||e.category===c)&&(!from||e.date>=from)&&(!to||e.date<=to)).sort((a,b)=>b.date.localeCompare(a.date))
return<Card><div className="mb-4 grid gap-3 sm:grid-cols-4"><input className={inp} placeholder="Search by name" value={q} onChange={e=>setQ(e.target.value)}/><select className={inp} value={c} onChange={e=>setC(e.target.value)}><option value="">All categories</option>{CATS.map(x=><option key={x}>{x}</option>)}</select><input type="date" className={inp} value={from} onChange={e=>setFrom(e.target.value)} aria-label="From date"/><input type="date" className={inp} value={to} onChange={e=>setTo(e.target.value)} aria-label="To date"/></div>
<p className="mb-2 text-sm text-slate-500">{rows.length} expenses · total {fmt(sum(rows))}</p>
<List rows={rows.slice(0,100)} actions={e=><><button aria-label="Edit" onClick={()=>onEdit(e)} className="p-1.5 text-slate-500 hover:text-emerald-600"><Pencil size={16}/></button><button aria-label="Delete" onClick={()=>confirm(`Delete "${e.name}"?`)&&s.remove(e.id)} className="p-1.5 text-slate-500 hover:text-red-600"><Trash2 size={16}/></button></>}/></Card>}

function Budget({s}:{s:S}){
const [b,setB]=useState(s.bud),[saved,setSaved]=useState(false),m=thisMonth(s.ex)
const bad=CATS.some(c=>!(b[c]>=0))
return<div className="grid max-w-3xl gap-4"><Card title="Monthly budgets"><div className="space-y-5">{CATS.map(c=>{const sp=sum(m.filter(e=>e.category===c));return<div key={c}><div className="mb-1 flex items-center justify-between gap-3"><span className="font-semibold">{c}</span><span className="text-sm text-slate-500">{fmt(sp)} /<input type="number" min={0} className="ml-2 w-24 rounded-lg border border-slate-300 px-2 py-1 text-right" value={b[c]} onChange={e=>{setSaved(false);setB({...b,[c]:Number(e.target.value)})}}/></span></div><Progress spent={sp} limit={b[c]}/></div>})}</div>
{bad&&<p className="mt-3 text-sm text-red-600">Budgets must be 0 or more.</p>}<button disabled={bad} className={`${btn} mt-5`} onClick={async()=>{await s.saveBudgets(b);setSaved(true)}}>Save budgets</button>{saved&&<span className="ml-3 text-sm text-emerald-600">Saved</span>}</Card>
<Card title="Total"><p className="mb-2 text-sm text-slate-500">{fmt(sum(m))} spent of {fmt(Object.values(b).reduce((x,y)=>x+y,0))}</p><Progress spent={sum(m)} limit={Object.values(b).reduce((x,y)=>x+y,0)}/></Card></div>}

const TIPS:Record<Cat,string>={Food:'Plan weekly meals and cook in batches; cut takeaway to twice a week.',Transportation:'Use passes or shared rides instead of single trips.',Education:'Buy used or digital books and look for free course alternatives.',Shopping:'Wait 48 hours before non-essential purchases.',Entertainment:'Audit subscriptions and cancel those unused this month.',Bills:'Compare providers and review plans for cheaper tiers.'}
function Predictions({s}:{s:S}){
const [p,setP]=useState<Prediction|null>(null);useEffect(()=>{predict(s.ex).then(setP)},[s.ex])
if(!p)return<p>Analyzing…</p>
const h=history(s.ex),last=h[h.length-1],prev=h[h.length-2],lastT=last?sum(last.rows):0,growth=prev?(lastT/sum(prev.rows)-1)*100:0
const cmp=CATS.map(c=>({name:c,Previous:+(last?sum(last.rows.filter(e=>e.category===c)):0).toFixed(0),Predicted:Math.round(p.byCat[c])}))
const line=[...p.history.map(x=>({month:x.month,Actual:x.total})),{month:'Next month',Predicted:p.total}]
const top=[...cmp].sort((a,b)=>b.Predicted-a.Predicted),wd=[0,0,0,0,0,0,0];s.ex.forEach(e=>wd[new Date(e.date).getDay()]+=e.amount)
const over=CATS.filter(c=>p.byCat[c]>s.bud[c])
return<div className="space-y-6">
<div className={`rounded-xl p-4 text-sm ${p.source==='ml'?'bg-emerald-50 text-emerald-800':'bg-amber-50 text-amber-800'}`}>{p.source==='ml'?'Predictions from the connected Python ML backend.':<><b>Demo estimate.</b> {ML_URL?'The ML backend is unreachable, so ':'No ML backend is connected, so '}these figures come from a simple linear trend computed in your browser on your past monthly totals. They are not output of the trained model.</>}</div>
<div className="grid gap-4 sm:grid-cols-3"><Stat dark label="Predicted next month" value={fmt(p.total)} hint={p.source==='ml'?'ML model':'Demo estimate'}/><Stat label="Last full month" value={fmt(lastT)} hint={`${growth>=0?'+':''}${growth.toFixed(1)}% vs month before`}/><Stat label="Top predicted category" value={top[0].name} hint={fmt(top[0].Predicted)}/></div>
<div className="grid gap-6 xl:grid-cols-2"><Card title="Previous vs predicted, by category"><div className="h-72"><ResponsiveContainer><BarChart data={cmp}><CartesianGrid vertical={false} strokeDasharray="3 3"/><XAxis dataKey="name" fontSize={11}/><YAxis/><Tooltip/><Legend/><Bar dataKey="Previous" fill="#0b1f3a" radius={[4,4,0,0]}/><Bar dataKey="Predicted" fill="#10b981" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div></Card>
<Card title="Monthly totals and forecast"><div className="h-72"><ResponsiveContainer><LineChart data={line}><CartesianGrid vertical={false} strokeDasharray="3 3"/><XAxis dataKey="month" fontSize={11}/><YAxis/><Tooltip/><Legend/><Line dataKey="Actual" stroke="#0b1f3a" strokeWidth={2}/><Line dataKey="Predicted" stroke="#10b981" strokeWidth={3} strokeDasharray="5 5" dot={{r:6}}/></LineChart></ResponsiveContainer></div></Card></div>
<div className="grid gap-6 xl:grid-cols-2"><Card title="Spending patterns"><ul className="list-disc space-y-2 pl-5 text-sm"><li>Highest spending category: <b>{top[0].name}</b> ({fmt(top[0].Predicted)} predicted).</li><li>You spend most on <b>{['Sundays','Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays'][wd.indexOf(Math.max(...wd))]}</b>.</li><li>Spending is {growth>=0?'rising':'falling'} ({Math.abs(growth).toFixed(1)}% last month).</li></ul></Card>
<Card title="Recommendations"><ul className="space-y-3 text-sm">{top.slice(0,3).map(t=><li key={t.name}><Badge>{t.name}</Badge> {TIPS[t.name as Cat]}</li>)}{over.map(c=><li key={c}><Badge tone="amber">Budget</Badge> {c} is predicted at {fmt(p.byCat[c])}, above your {fmt(s.bud[c])} budget. Raise it or plan cuts.</li>)}{!over.length&&<li><Badge>Budget</Badge> Predicted spending fits all category budgets.</li>}</ul></Card></div></div>}

function Reports({s}:{s:S}){
const [mode,setMode]=useState<'Weekly'|'Monthly'>('Monthly')
const data=mode==='Monthly'?history(s.ex).concat([{month:iso(new Date()).slice(0,7),rows:thisMonth(s.ex)}]).map(m=>({label:m.month,total:+sum(m.rows).toFixed(0)})):Array.from({length:8},(_,i)=>{const a=days((7-i)*7+7),b=days((7-i)*7);return{label:b.slice(5),total:+sum(s.ex.filter(e=>e.date>a&&e.date<=b)).toFixed(0)}})
const period=s.ex.filter(e=>e.date>days(mode==='Monthly'?30:7))
return<div className="space-y-6"><div className="flex gap-2">{(['Weekly','Monthly'] as const).map(m=><button key={m} onClick={()=>setMode(m)} className={`rounded-xl px-4 py-2 text-sm font-semibold ${mode===m?'bg-[#0b1f3a] text-white':'bg-white ring-1 ring-slate-300'}`}>{m}</button>)}</div>
<div className="grid gap-6 xl:grid-cols-2"><Card title={`${mode} totals`}><div className="h-72"><ResponsiveContainer><BarChart data={data}><CartesianGrid vertical={false} strokeDasharray="3 3"/><XAxis dataKey="label"/><YAxis/><Tooltip formatter={(v:number)=>fmt(v)}/><Bar dataKey="total" fill="#0b1f3a" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div></Card>
<Card title={`Category share, last ${mode==='Monthly'?'30':'7'} days`}><div className="h-72"><Pie2 data={byCat(period).filter(d=>d.value>0)}/></div></Card>
<Card title="Spending trend" className="xl:col-span-2"><div className="h-64"><ResponsiveContainer><LineChart data={data}><CartesianGrid vertical={false} strokeDasharray="3 3"/><XAxis dataKey="label"/><YAxis/><Tooltip formatter={(v:number)=>fmt(v)}/><Line dataKey="total" stroke="#10b981" strokeWidth={3}/></LineChart></ResponsiveContainer></div></Card></div></div>}

function Settings({s}:{s:S}){
const [em,setEm]=useState(''),[pw,setPw]=useState(''),[msg,setMsg]=useState('')
const auth=async(up:boolean)=>{if(!sb)return;const r=up?await sb.auth.signUp({email:em,password:pw}):await sb.auth.signInWithPassword({email:em,password:pw});setMsg(r.error?.message??(up?'Check your email to confirm, then sign in.':'Signed in.'))}
return<div className="grid max-w-2xl gap-4"><Card title="Data storage"><p className="text-sm">{sb?(s.user?'Connected to Supabase. Your expenses are stored in your account.':'Supabase is configured. Sign in to store data in the cloud; until then data stays in this browser.'):'Supabase is not configured. Data is saved in this browser only. See the README to connect it.'}</p>
{sb&&(s.user?<button className={`${btn} mt-3`} onClick={()=>sb.auth.signOut()}>Sign out</button>:<div className="mt-3 grid gap-2"><input className={inp} placeholder="Email" value={em} onChange={e=>setEm(e.target.value)}/><input className={inp} type="password" placeholder="Password (min 6)" value={pw} onChange={e=>setPw(e.target.value)}/><div className="flex gap-2"><button className={btn} onClick={()=>auth(false)}>Sign in</button><button className="rounded-xl px-4 py-2.5 text-sm font-semibold ring-1 ring-slate-300" onClick={()=>auth(true)}>Create account</button></div>{msg&&<p className="text-sm">{msg}</p>}</div>)}</Card>
<Card title="ML backend"><p className="text-sm">{ML_URL?`Configured at ${ML_URL}.`:'Not configured. Predictions are labeled as demo estimates.'}</p></Card>
{!s.user&&<Card title="Sample data"><button className="rounded-xl px-4 py-2.5 text-sm font-semibold ring-1 ring-slate-300" onClick={()=>confirm('Replace all local data with fresh sample data?')&&s.resetDemo()}>Reset to sample data</button></Card>}</div>}
