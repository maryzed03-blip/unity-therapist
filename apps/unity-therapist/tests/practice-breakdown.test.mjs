import test from 'node:test';
import assert from 'node:assert/strict';
import {practiceBreakdown,practiceBreakdownHTML,practiceBreakdownCSV} from '../src/practice-breakdown.js';
const session=(id,type,mode,supervisor,track,minutes=60,extra={})=>({id,type,status:'done',record:{practice:true,minutes,mode,supervisor,track},...extra});
test('separate and reconciled mode, supervisor and programme totals',()=>{
 const rows=[session('a','individual','physical','A','sepsyg',90),session('b','individual','online','','counselling',30),session('c','group','online','B','sepsyg',120),session('d','group','physical','','counselling',60)];
 const a=practiceBreakdown([...rows,rows[0],session('pending','group','physical','','sepsyg',60,{status:'planned'})]);
 assert.equal(a.all.total,300);
 assert.deepEqual([a.individual.total,a.individual.physical,a.individual.online,a.individual.supervised,a.individual.unsupervised,a.individual.sepsyg,a.individual.counselling],[120,90,30,90,30,90,30]);
 assert.deepEqual([a.group.total,a.group.physical,a.group.online,a.group.supervised,a.group.unsupervised,a.group.sepsyg,a.group.counselling],[180,60,120,120,60,120,60]);
 for(const b of [a.all,a.individual,a.group])for(const axis of [['physical','online','unknownMode'],['supervised','unsupervised','unknownSupervision'],['sepsyg','counselling','unclassified']])assert.equal(axis.reduce((n,k)=>n+b[k],0),b.total);
});
test('unknowns visibly distinguished and cancelled, pending, invalid excluded',()=>{
 const s=session('legacy','individual',undefined,undefined,undefined);
 const result=practiceBreakdown([s,session('bad','group','online','','sepsyg',-1),session('cancelled','group','online','','sepsyg',60,{status:'cancelled'}),{...s,id:'pending',record:{...s.record,practice:null}},session('unknown','other','online','','sepsyg',30)]);
 assert.equal(result.all.total,90);assert.equal(result.individual.unknownMode,60);assert.equal(result.individual.unknownSupervision,60);assert.equal(result.individual.unclassified,60);assert.equal(result.unknownType.total,30);
 assert.match(practiceBreakdownHTML(result),/Χωρίς καταγραφή/);
 assert.match(practiceBreakdownCSV(result),/Ατομική;Χωρίς καταγραφή εποπτείας;60/);
});
test('zero state contains both cards and six breakdowns',()=>{const html=practiceBreakdownHTML(practiceBreakdown([]));assert.match(html,/Ατομική πρακτική/);assert.match(html,/Ομαδική πρακτική/);assert.equal(html.match(/Πρόγραμμα πρακτικής/g).length,2);assert.equal(html.match(/0 ώρες/g).length,14)});
