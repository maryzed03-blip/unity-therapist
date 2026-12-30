import {test} from 'node:test';
import assert from 'node:assert/strict';
import {librarySeriesPanel,moveSeriesItem} from '../src/library-view.js';
test('series flow has one active exercise, ordered navigation and editable positions',()=>{const t={title:'Θεματική',series:[{id:'a',title:'Σειρά'}],items:[{id:'1',title:'Πρώτη',seriesId:'a',description:'Οδηγίες πρώτης'},{id:'2',title:'Δεύτερη',seriesId:'a',description:'Οδηγίες δεύτερης'}]};const html=librarySeriesPanel(t,'a','2',{choose:(id,label)=>label});assert.match(html,/Άσκηση 2 από 2/);assert.match(html,/Οδηγίες δεύτερης/);assert.doesNotMatch(html,/Οδηγίες πρώτης/);assert.match(html,/Προηγούμενη/);assert.equal(moveSeriesItem(t.items,'2',-1,x=>x.seriesId==='a'),true);assert.equal(t.items[0].id,'2');});
