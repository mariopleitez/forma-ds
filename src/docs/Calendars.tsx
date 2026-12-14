import {useState} from 'react'
import {Badge, Calendar, DatePicker, DateRangePicker, Segments, type DateRange} from '../system'
import {day,formatDate,offset,today} from '../system/calendar/dates'
import {Intro,Code,type CopyValue} from './shared'
const tabs=['Calendar','Date pickers'] as const
const schedule=[
  [-12,'Team planning','Operations','09:00','info'],
  [-7,'Close accounts','Finance','14:00','warning'],
  [-4,'Budget review','Finance','10:30','warning'],
  [-1,'Team check-in','Operations','09:00','info'],
  [0,'Sales review','Sales','09:30','success'],
  [0,'Client meeting','Sales','14:00','success'],
  [1,'Payroll','Finance','11:00','warning'],
  [3,'Hiring review','Operations','10:00','info'],
  [7,'Forecast','Sales','16:00','success'],
  [10,'Team planning','Operations','09:00','info'],
  [14,'Expense reports','Finance','15:00','warning'],
] as const

export function Calendars({copy,sub}:{copy:CopyValue,sub?:string}){
 const tab=sub==='pickers'?tabs[1]:tabs[0]
 const now=today()
 const [due,setDue]=useState(offset(now,7))
 const [[start,end],period]=useState<DateRange>([now,offset(now,6)])
 const [team,filter]=useState('All teams')
 const items=schedule.filter(row=>team==='All teams'||team===row[2])
 return <div className="docs">
   <Intro title="Calendars" description="Plan work across a month, review an agenda, or choose dates for a business task."/>
   <Segments label="Calendar examples" options={tabs} selected={tab} onSelect={v=>location.hash=v==='Calendar'?'calendars':'calendars/pickers'}/>
   {tab==='Calendar'?<>
    <section className="panel playground">
      <div className="schedule-header between wrap"><h2>Team schedule</h2>
        <select aria-label="Team" value={team} onChange={e=>filter(e.target.value)}>{['All teams','Finance','Operations','Sales'].map(t=><option key={t}>{t}</option>)}</select>
      </div>
      <Calendar items={items} getDate={r=>offset(now,r[0])} getTitle={r=>r[1]} getTone={r=>r[4]} getId={r=>r[1]+r[0]}
        renderItem={r=><div className="between"><div className="row"><time>{r[3]}</time><strong>{r[1]}</strong></div><Badge tone={r[4]}>{r[2]}</Badge></div>}/>
      <Code copy={copy} value={`<Calendar items={events} getId={event => event.id}
  getDate={event => event.date} getTitle={event => event.title}
  renderItem={event => <strong>{event.title}</strong>} />`}/>
    </section>
    <p>Select a day to see its events below the calendar. Agenda lists the month in chronological order. <a className="table-reference" href="#tables">Explore invoice due dates →</a></p>
   </>:<>
    <section className="panel playground">
      <div className="date-examples">
        <div className="stack">
          <h2>Single date</h2>
          <DatePicker label="Invoice due date" value={due} onChange={setDue}/>
          <p>Payment due {formatDate(due,{month:'long',day:'numeric',year:'numeric'})}.</p>
        </div>
        <div className="stack">
          <h2>Date range</h2>
          <DateRangePicker label="Reporting period" value={[start,end]} onChange={period}/>
          <p>{(day(end).getTime()-day(start).getTime())/86400000+1} calendar days including both dates.</p>
        </div>
      </div>
      <Code copy={copy} value={`<DatePicker label="Invoice due date" value={due} onChange={setDue} />
<DateRangePicker label="Reporting period" value={range} onChange={setRange} />`}/>
    </section>
    <p>Choose two dates for an inclusive range. Apply commits the selection. Cancel or Escape keeps the previous dates.</p>
   </>}
   <h2>Keyboard navigation</h2><p>Use the arrow keys to move by day or week. Page Up and Page Down move by month. Hold Shift to move by year. Press Enter or Space to select a day.</p>
 </div>
}
