import {useRef,useState,type ReactNode} from 'react'
import {ChevronLeft,ChevronRight} from 'lucide-react'
import {Button,Segments,type Tone} from '../ui'
import {day,dayLabel,monthLabel,monthShift,monthStart,offset,today} from './dates'
import './calendar.css'

type EventLabel={text:string,tone?:Tone}
type GridProps={
 cursor:string
 navigate:(value:string)=>void
 choose:(value:string)=>void
 start:string
 end?:string
 events?:(date:string)=>EventLabel[]
}
export function MonthGrid({cursor,navigate,choose,start,end,events}:GridProps){
 const grid=useRef<HTMLDivElement>(null)
 const first=monthStart(cursor)
 const base=offset(first,-day(first).getUTCDay())
 const now=today()
 function move(date:string){
   navigate(date)
   requestAnimationFrame(()=>grid.current?.querySelector<HTMLButtonElement>('[data-date="'+date+'"]')?.focus())
 }
 return <div className="cal-grid" ref={grid} role="group" aria-label={monthLabel(cursor)}>
   {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=><span key={d} aria-hidden>{d}</span>)}
   {Array.from({length:42},(_,i)=>{
    const d=offset(base,i)
    const entries=events?.(d)??[]
    const selected=d===start||d===end
    const info=entries.length?', '+entries.length+' scheduled, '+entries.map(e=>e.text).join(', '):''
    return <button key={d} type="button" className="cal-day" tabIndex={cursor===d?0:-1} data-date={d}
      data-outside={monthStart(d)!==first} data-between={!!end&&d>start&&d<end}
      aria-current={d===now?'date':undefined} aria-label={dayLabel(d)+info} aria-pressed={selected}
      onClick={()=>choose(d)} onKeyDown={e=>{
        const delta:Record<string,number>={ArrowRight:1,ArrowLeft:-1,ArrowUp:-7,ArrowDown:7,Home:-(i%7),End:6-i%7}
        const next=Object.hasOwn(delta,e.key)?offset(d,delta[e.key]):
         e.key==='PageUp'||e.key==='PageDown'?monthShift(d,(e.shiftKey?12:1)*(e.key==='PageUp'?-1:1)):null
        if(next){e.preventDefault();move(next)}
      }}>
      <span className="day-number">{Number(d.slice(-2))}</span>
      {entries.length>0&&<span className="cal-events">
       {entries.slice(0,2).map((entry,j)=><span key={j} className={'cal-event '+(entry.tone||'neutral')}>{entry.text}</span>)}
       {entries.length>2&&<small>+{entries.length-2} more</small>}
      </span>}
    </button>
   })}
 </div>
}

export function MonthNav({value,onChange}:{value:string,onChange:(d:string)=>void}){
 return <div className="month-nav row">
   <Button className="icon-btn" variant="ghost" aria-label="Previous month" onClick={()=>onChange(monthShift(value,-1))}><ChevronLeft/></Button>
   <strong aria-live="polite">{monthLabel(value)}</strong>
   <Button className="icon-btn" variant="ghost" aria-label="Next month" onClick={()=>onChange(monthShift(value,1))}><ChevronRight/></Button>
 </div>
}

export type CalendarSource<T>={
 getDate:(item:T)=>string|undefined
 getTitle:(item:T)=>string
 getTone?:(item:T)=>Tone
}
type CalendarProps<T>=CalendarSource<T>&{
 items:readonly T[]
 renderItem:(item:T)=>ReactNode
 getId:(item:T)=>string
 initialDate?:string
}
export function Calendar<T>({items,getDate,getId,getTitle,getTone,renderItem,initialDate}:CalendarProps<T>){
 const dates=new Map<string,T[]>()
 for(const item of items){
  const key=getDate(item)||''
  if(!dates.has(key))dates.set(key,[])
  dates.get(key)!.push(item)
 }
 const keys=[...dates.keys()].filter(Boolean).sort()
 const [selected,select]=useState(initialDate||today())
 const [cursor,navigate]=useState(selected)
 const [view,change]=useState<'Month'|'Agenda'>('Month')
 function choose(date:string){navigate(date);select(date)}
 const inMonth=keys.filter(key=>monthStart(key)===monthStart(cursor))
 const shown=view==='Agenda'?inMonth:[selected]
 function entries(key:string){
  return <section key={key} className="agenda-group">
    <h3>{key?dayLabel(key):'Unscheduled'}</h3>
    {dates.get(key)?.map(item=><div className="agenda-item" key={getId(item)}>{renderItem(item)}</div>)??<p>Nothing scheduled for this day.</p>}
  </section>
 }
 return <div className="calendar">
   <div className="calendar-bar between wrap">
     <MonthNav value={cursor} onChange={choose}/>
     <div className="row">
       <Button variant="secondary" size="sm" onClick={()=>choose(today())}>Today</Button>
       <Segments label="Calendar view" options={['Month','Agenda']} selected={view} onSelect={v=>{change(v);if(v==='Month')select(cursor)}}/>
     </div>
   </div>
   {view==='Month'&&<MonthGrid cursor={cursor} navigate={navigate} choose={choose} start={selected}
     events={date=>(dates.get(date)||[]).map(item=>({text:getTitle(item),tone:getTone?.(item)}))}/>}
   <div className="calendar-list">
     <span role="status" className="visually-hidden">{view==='Month'?dayLabel(selected)+', '+(dates.get(selected)?.length??0)+' scheduled':monthLabel(cursor)+', '+inMonth.length+' scheduled days'}</span>
     {shown.map(entries)}
     {shown.length===0&&<p>Nothing scheduled this month.</p>}
     {dates.has('')&&entries('')}
   </div>
 </div>
}
