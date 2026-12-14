import {useState} from 'react'
import {CalendarDays} from 'lucide-react'
import {Button,Modal} from '../ui'
import {MonthGrid,MonthNav} from './Calendar'
import {formatDate,monthStart,monthShift,offset,today} from './dates'

export type DateRange=[string,string]
type Props={label:string,disabled?:boolean,name?:string}
type SingleProps=Props&{value:string,onChange:(date:string)=>void}
type RangeProps=Props&{value:DateRange,onChange:(dates:DateRange)=>void}
export function DatePicker(props:SingleProps){return <Picker {...props} range={false}/>}
export function DateRangePicker(props:RangeProps){return <Picker {...props} range/>}

function Picker(props:(SingleProps&{range:false})|(RangeProps&{range:true})){
 const {label,disabled,name}=props
 const value:DateRange=props.range?props.value:[props.value,'']
 const [open,show]=useState(false)
 const [[start,end],set]=useState(value)
 const [cursor,navigate]=useState(value[0]||today())
 const summary=(dates:DateRange)=>dates.filter(Boolean).map(v=>formatDate(v)).join(' – ')
 function choose(d:string){
   navigate(d)
   if(!props.range||end||!start)set([d,''])
   else set(d<start?[d,start]:[start,d])
 }
 function preset(a:string,b:string){navigate(a);set([a,b])}
 const now=today()
 return <div className="date-field stack">
    <span>{label}</span>
    {name&&<input type="hidden" name={name} value={value[0]} disabled={disabled}/>}
    {name&&props.range&&<input type="hidden" name={name+'End'} value={value[1]} disabled={disabled}/>}
    <button type="button" className="date-trigger row" aria-label={label+', '+(summary(value)||'Choose date')} aria-haspopup="dialog" disabled={disabled}
      onClick={()=>{set(value);navigate(value[0]||now);show(true)}}><CalendarDays size={17}/>{summary(value)||'Choose date'}</button>
    {open&&<Modal title={label} className="date-modal" close={()=>show(false)}>
      <div className="picker">
        <div className="date-presets wrap">
          {props.range?<><Button size="sm" variant="secondary" onClick={()=>preset(now,offset(now,6))}>Next 7 days</Button>
            <Button size="sm" variant="secondary" onClick={()=>preset(monthStart(now),offset(monthShift(monthStart(now),1),-1))}>This month</Button></>:
            <><Button size="sm" variant="secondary" onClick={()=>choose(now)}>Today</Button>
              <Button size="sm" variant="secondary" onClick={()=>choose(offset(now,1))}>Tomorrow</Button></>}
        </div>
        <MonthNav value={cursor} onChange={navigate}/>
        <MonthGrid cursor={cursor} navigate={navigate} choose={choose} start={start} end={end}/>
        <div className="picker-value" role="status">{summary([start,end])||'Choose a date'}{props.range&&start&&!end&&' · Choose an end date'}</div>
        <div className="between">
          <Button variant="ghost" onClick={()=>show(false)}>Cancel</Button>
          <Button disabled={!start||props.range&&!end} onClick={()=>{
            if(props.range)props.onChange([start,end]);else props.onChange(start)
            show(false)
          }}>Apply</Button>
        </div>
      </div>
    </Modal>}
 </div>
}
