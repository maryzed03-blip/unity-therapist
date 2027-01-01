import {hours} from './model.js';
import {trackLabels} from './practice-tracks.js';
const empty=()=>({total:0,physical:0,online:0,unknownMode:0,supervised:0,unsupervised:0,unknownSupervision:0,sepsyg:0,counselling:0,unclassified:0});
export function practiceBreakdown(sessions){
 const result={individual:empty(),group:empty(),unknownType:empty(),all:empty()};
 const seen=new Set();
 for(const session of sessions){
  const record=session.record;
  const minutes=Number(record?.minutes);
  if(!session.id||seen.has(session.id)||session.status!=='done'||record?.practice!==true||!Number.isFinite(minutes)||minutes<=0)continue;
  seen.add(session.id);
  const type=['individual','group'].includes(session.type)?session.type:'unknownType';
  const mode=['physical','online'].includes(record.mode)?record.mode:'unknownMode';
  // Blank explicitly selected supervisor means unsupervised. Absent legacy field is unknown.
  const supervision=typeof record.supervisor==='string'?(record.supervisor.trim()?'supervised':'unsupervised'):'unknownSupervision';
  const track=Object.hasOwn(trackLabels,record.track)?record.track:'unclassified';
  for(const bucket of [result[type],result.all]){
   for(const key of ['total',mode,supervision,track])bucket[key]+=minutes;
  }
 }
 return result;
}
const row=(label,n)=>`<div class="practice-breakdown-row"><span>${label}</span><strong>${hours(n)} ώρες</strong></div>`;
const section=(label,items)=>`<section class="practice-breakdown-section"><h3>${label}</h3>${items.map(([l,n])=>row(l,n)).join('')}</section>`;
export function practiceBreakdownHTML(result){
 return `<div class="practice-breakdown-grid">${[['individual','Ατομική πρακτική'],['group','Ομαδική πρακτική']].map(([key,title])=>{const b=result[key];return `<article class="practice-breakdown-card ${key}"><header><h2>${title}</h2><strong>${hours(b.total)} ώρες</strong></header>${section('Τρόπος διεξαγωγής',[['Διά ζώσης',b.physical],['Διαδικτυακά',b.online],...(b.unknownMode?[['Χωρίς καταγραφή',b.unknownMode]]:[])])}${section('Εποπτεία',[['Με καταγεγραμμένο επόπτη',b.supervised],['Χωρίς επόπτη',b.unsupervised],...(b.unknownSupervision?[['Χωρίς καταγραφή',b.unknownSupervision]]:[])])}${section('Πρόγραμμα πρακτικής',[[trackLabels.sepsyg,b.sepsyg],[trackLabels.counselling,b.counselling],...(b.unclassified?[['Χωρίς ταξινόμηση',b.unclassified]]:[])])}</article>`}).join('')}</div>${result.unknownType.total?`<p class="notice">${hours(result.unknownType.total)} ώρες χωρίς καταγεγραμμένο είδος συνεδρίας — περιλαμβάνονται μόνο στο γενικό σύνολο μέχρι να ταξινομηθούν.</p>`:''}`;
}
export function practiceBreakdownCSV(result){
 const names={all:'Σύνολο',individual:'Ατομική',group:'Ομαδική',unknownType:'Χωρίς είδος'};
 const labels={total:'Συνολική διάρκεια',physical:'Διά ζώσης',online:'Διαδικτυακά',unknownMode:'Χωρίς τρόπο διεξαγωγής',supervised:'Με επόπτη',unsupervised:'Χωρίς επόπτη',unknownSupervision:'Χωρίς καταγραφή εποπτείας',sepsyg:trackLabels.sepsyg,counselling:trackLabels.counselling,unclassified:'Χωρίς ταξινόμηση'};
 return ['Είδος πρακτικής;Κατηγορία;Λεπτά',...Object.entries(result).flatMap(([k,b])=>Object.entries(b).map(([field,v])=>[names[k],labels[field],v].join(';')))].join('\n');
}
