import test from 'node:test';import assert from 'node:assert/strict';import {resolvePayment} from '../src/model.js';
test('fixed fee: full, none, partial, free',()=>{assert.equal(resolvePayment('full',50),50);assert.equal(resolvePayment('none',50),0);assert.equal(resolvePayment('partial',50,20),20);assert.equal(resolvePayment('',0),0)});
test('partial rejects invalid and overpayment',()=>{for(const n of [0,-1,50,51,NaN,''])assert.throws(()=>resolvePayment('partial',50,n));assert.throws(()=>resolvePayment('',50));});
