export const roomNames={athens:'Αθήνα',thessaloniki:'Θεσσαλονίκη'};
export const roomIds=Object.keys(roomNames);
export function dayKey(date){return date.toISOString().slice(0,10)}
export function plusDays(date,days){const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+days);return dayKey(d)}
export function weekDays(date){const d=new Date(date+'T12:00:00Z');const monday=plusDays(date,-((d.getUTCDay()+6)%7));return Array.from({length:7},(_,i)=>plusDays(monday,i))}
export const timeMinutes=t=>{if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(t))return NaN;const [h,m]=t.split(':').map(Number);return h*60+m};
export const formatTime=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
export function validateSlot({date,time,duration}){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date+'T12:00:00Z'))||dayKey(new Date(date+'T12:00:00Z'))!==date)throw Error('Επιλέξτε έγκυρη ημερομηνία.');
 const start=timeMinutes(time),end=start+Number(duration);
 if(!Number.isFinite(start)||!Number.isInteger(Number(duration))||Number(duration)<1||end>1440)throw Error('Επιλέξτε έγκυρη διάρκεια μέσα στην ίδια ημέρα.');
 return {start,end};
}
const active=s=>['planned','done'].includes(s.status);
export function conflicts(slot,rows,{ignoreId='',roomOnly=false}={}){
 const x=validateSlot(slot);
 return rows.filter(s=>active(s)&&s.date===slot.date&&(!ignoreId||s.id!==ignoreId)&&(!roomOnly||slot.roomId&&s.roomId===slot.roomId)).some(s=>{
  try{const y=validateSlot(s);return x.start<y.end&&y.start<x.end}catch{return false}
 });
}
export function checkBooking(slot,own,others,eligible,ignoreId=''){
 validateSlot(slot);
 if(slot.roomId&&!eligible.includes(slot.roomId))throw Error('Δηλώστε πρώτα τον συγκεκριμένο χώρο στο προφίλ σας.');
 if(conflicts(slot,own,{ignoreId}))throw Error('Έχετε ήδη συνεδρία σε αυτό το χρονικό διάστημα.');
 if(slot.roomId&&conflicts(slot,others,{roomOnly:true}))throw Error('Ο χώρος είναι ήδη δεσμευμένος σε αυτό το χρονικό διάστημα.');
}
export function bookingSeries(data,repeat,own,others,eligible,ignoreId=''){
 if(!Number.isInteger(repeat)||repeat<1||repeat>52)throw Error('Επιλέξτε από 1 έως 52 επαναλήψεις.');
 const rows=Array.from({length:repeat},(_,i)=>({...data,date:plusDays(data.date,i*7)}));
 rows.forEach(r=>checkBooking(r,own,others,eligible,ignoreId));
 return rows;
}
export function roomDayRows(room,date,own,others){
 return [...own.map(s=>({...s,own:true})),...others.map(s=>({...s,own:false}))].filter(s=>s.roomId===room&&s.date===date&&active(s)).sort((a,b)=>a.time.localeCompare(b.time)).map(s=>({id:s.own?s.id:null,own:s.own,time:s.time,end:formatTime(timeMinutes(s.time)+Number(s.duration))}));
}
export function demoReservations(date){
 const days=weekDays(date);return [{roomId:'athens',date:days[0],time:'10:00',duration:60},{roomId:'athens',date:days[3],time:'16:00',duration:90},{roomId:'thessaloniki',date:days[1],time:'12:00',duration:60},{roomId:'thessaloniki',date:days[4],time:'17:00',duration:60}].map((s,i)=>({...s,id:'room-demo-'+i,status:'planned'}));
}
