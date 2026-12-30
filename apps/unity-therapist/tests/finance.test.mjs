import {test} from 'node:test';import assert from 'node:assert/strict';import {balances,declarePayment,reviewPayment} from '../src/finance.js';
const rows=[{referral:10.1,athens:5.2,thessaloniki:4.7,other:0}];
const p=()=>declarePayment({amount:12.34,date:'2026-12-11',method:'bank',memo:''},'p1');
test('pending does not reduce balance; confirmed does exactly once',()=>{assert.deepEqual(balances(rows,[p()]),{due:2000,confirmed:0,pending:1234,balance:2000});const q=reviewPayment(p(),'confirmed');assert.equal(balances(rows,[q]).balance,766);assert.throws(()=>reviewPayment(q,'confirmed'));});
test('rejected excluded, reason required, invalid declaration rejected',()=>{assert.throws(()=>reviewPayment(p(),'rejected'));assert.equal(balances(rows,[reviewPayment(p(),'rejected','Δεν βρέθηκε')]).balance,2000);assert.throws(()=>declarePayment({amount:-1,date:'2026-12-11',method:'bank'},'x'));});
