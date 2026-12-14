import {useState,type ReactNode} from 'react'
import { ArrowUpRight, CalendarDays, CheckCircle2 } from 'lucide-react'
import {Badge,Checkbox,Segments} from '../ui'
import {sampleRevenue} from './Dashboard'
import {today, offset,formatDate} from '../calendar/dates'
import './layouts.css'

export function BentoGrid({primary,secondary,lowerLeft,lowerRight}:{primary:ReactNode,secondary:ReactNode,lowerLeft:ReactNode,lowerRight:ReactNode}){
 return <div className="bento-grid">{[primary,secondary,lowerLeft,lowerRight].map((block,i)=><section className="panel" key={i}>{block}</section>)}</div>
}
const tasks=['Review expense reports','Confirm payroll','Prepare sales update']
export function Bento(){
 const [period,select]=useState<keyof typeof sampleRevenue>('7 days')
 const [done,setDone]=useState([true,false,false])
 const values=sampleRevenue[period]
 const points=values.map((v,i)=>[400*i/(values.length-1),110-100*v/Math.max(...values)].join(',')).join(' ')
 return <BentoGrid primary={<>
   <div className="between wrap"><h2>Revenue</h2><Segments label="Period" options={['7 days','30 days']} selected={period} onSelect={select}/></div>
   <strong className="bento-total" role="status">${values.reduce((n,v)=>n+v,0).toLocaleString('en-US')}</strong>
   <svg viewBox="0 0 400 120" className="bento-chart" role="img" aria-label={'Daily revenue in USD, '+values.join(', ')}>
     <path d="M0 10H400M0 43H400M0 76H400M0 109H400" stroke="var(--line)"/>
     <polygon points={'0,119 '+points+' 400,119'} fill="var(--accent)" opacity=".08"/>
     <polyline points={points} stroke="var(--accent)" strokeLinejoin="round" strokeWidth="2.5" fill="none"/>
   </svg>
   <div className="between"><p>Day 1</p><p>Day {values.length}</p></div>
 </>} secondary={<>
   <div className="between"><h2>Today's tasks</h2><CheckCircle2 size={19}/></div>
   <p role="status">{done.filter(Boolean).length} of 3 complete</p>
   <progress value={done.filter(Boolean).length} max="3" aria-label="Completed tasks"/>
   {tasks.map((task,i)=><Checkbox key={task} label={task} checked={done[i]} onChange={v=>setDone(done.map((old,j)=>i===j?v:old))}/>)}
 </>} lowerLeft={<>
   <a className="between" href="#calendars"><h2>Upcoming</h2><CalendarDays size={18}/></a>
   {['Sales review','Payroll','Hiring review'].map((v,i)=><div className="between" key={v}><span>{v}</span><p>{formatDate(offset(today(),[0,1,3][i]),{month:'short',day:'numeric'})}</p></div>)}
 </>} lowerRight={<>
   <a className="between" href="#tables"><h2>Invoices</h2><ArrowUpRight size={18}/></a>
   {[['Cascade','$1,650'],['West River','$3,750'],['Pine Labs','$2,750']].map(([client,amount],i)=><div className="between bento-invoice" key={client}><span>{client}</span><Badge tone={i===1?'error':'warning'}>{i===1?'Overdue':'Pending'}</Badge><strong>{amount}</strong></div>)}
 </>}/>
}
