// Use civil dates for schedules. Only "today" depends on the device time zone.
export const today=()=>{
 const now=new Date()
 return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')
}
export const day=(iso:string)=>new Date(iso+'T12:00:00Z')
export const iso=(d:Date)=>d.toISOString().slice(0,10)
export const formatDate=(date:string,options:Intl.DateTimeFormatOptions={month:'short',day:'numeric',year:'numeric'})=>day(date).toLocaleDateString('en-US',{...options,timeZone:'UTC'})
export const monthStart=(date:string)=>date.slice(0,7)+'-01'
export const offset=(date:string,n:number)=>iso(new Date(day(date).getTime()+86400000*n))
export function monthShift(date:string,n:number){
 const d=day(date)
 const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+n+1,0))
 return iso(new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+n,Math.min(last.getUTCDate(),d.getUTCDate()))))
}
export const monthLabel=(value:string)=>formatDate(value,{month:'long',year:'numeric'})
export const dayLabel=(value:string)=>formatDate(value,{weekday:'long',day:'numeric',month:'long',year:'numeric'})
