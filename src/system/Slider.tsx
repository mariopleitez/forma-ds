import {useRef,useState,type CSSProperties} from 'react'
import './slider.css'

type Props={label:string,min?:number,max?:number,step?:number,disabled?:boolean,format?:(n:number)=>string}
type Range=[number,number]
type SingleProps=Props&{value:number,onChange:(n:number)=>void}
type RangeProps=Props&{value:Range,onChange:(n:Range)=>void}

export function Slider(props:SingleProps){return <Track {...props} range={false}/>}
export function RangeSlider(props:RangeProps){return <Track {...props} range/>}

function Track(props:(SingleProps&{range:false})|(RangeProps&{range:true})){
 const {label,min=0,max=100,step=1,disabled,format=String}=props
 const values=props.range?props.value:[props.value]
 const percent=(value:number)=>(value-min)/(max-min)*100+'%'
 const drag=useRef<number|null>(null)
 const [focused,focus]=useState<number|null>(null)
 function update(index:number,n:number){
   const bounded=Math.min(max,Math.max(min,n))
   if(!props.range)props.onChange(bounded)
   else if(index===0)props.onChange([Math.min(bounded,values[1]),values[1]])
   else props.onChange([values[0],Math.max(bounded,values[0])])
 }
 function point(el:HTMLDivElement,x:number){
   const bounds=el.getBoundingClientRect()
   const raw=(x-bounds.left-10)/(bounds.width-20)*(max-min)
   return Number((min+step*Math.round(raw/step)).toFixed(10))
 }
 const style={'--from':percent(props.range?values[0]:min),'--to':percent(values.at(-1)!)} as CSSProperties
 return <div className="slider" role="group" aria-label={label} aria-disabled={disabled}>
   <div className="between"><strong>{label}</strong><span>{values.map(format).join(' – ')}</span></div>
   <div className="slider-track" style={style}
     onPointerDown={e=>{
       if(disabled||e.button!==0)return
       const track=e.currentTarget
       const v=point(track,e.clientX)
       const index=props.range&&v>=(values[0]+values[1])/2?1:0
       drag.current=index
       track.setPointerCapture(e.pointerId)
       track.querySelectorAll('input')[index].focus({preventScroll:true})
       update(index,v)
     }}
     onPointerMove={e=>{
       if(disabled||drag.current===null||!e.currentTarget.hasPointerCapture(e.pointerId))return
       const n=point(e.currentTarget,e.clientX)
       if(props.range&&values[0]===values[1])drag.current=n<values[0]?0:1
       update(drag.current,n)
     }}
     onLostPointerCapture={()=>drag.current=null}>
     <div className="slider-line">{values.map((v,i)=><span key={i} className="slider-thumb" data-focus={focused===i} style={{left:percent(v)}}/>)}</div>
     {values.map((v,i)=><input type="range" key={i} min={min} max={max} step={step} value={v} disabled={disabled}
       aria-label={props.range?label+(i===0?' minimum':' maximum'):label} aria-valuetext={format(v)}
       aria-valuemin={i===1?values[0]:min} aria-valuemax={props.range&&i===0?values[1]:max}
       onFocus={()=>focus(i)} onBlur={()=>focus(null)} onChange={e=>update(i,e.target.valueAsNumber)}/>)}
   </div>
   <div className="between"><span>{format(min)}</span><span>{format(max)}</span></div>
 </div>
}
