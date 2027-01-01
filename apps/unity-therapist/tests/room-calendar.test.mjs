import test from 'node:test';
import assert from 'node:assert/strict';
import {weekDays,checkBooking,bookingSeries,roomDayRows,validateSlot} from '../src/room-calendar.js';
const slot={roomId:'athens',date:'2027-01-04',time:'10:00',duration:60};
const busy={...slot,status:'planned',owner:'never-shared',patient:'secret',link:'private',id:'other'};
test('week includes Monday through Sunday across years',()=>assert.deepEqual(weekDays('2027-01-01'),['2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02','2027-01-03']));
test('room access, overlap, independent rooms, cancelled and back to back',()=>{
 assert.throws(()=>checkBooking(slot,[],[],[]));
 assert.throws(()=>checkBooking(slot,[],[busy],['athens']));
 assert.throws(()=>checkBooking({...slot,roomId:'thessaloniki'},[busy],[],['thessaloniki']));
 assert.doesNotThrow(()=>checkBooking({...slot,roomId:'thessaloniki'},[],[busy],['thessaloniki']));
 assert.doesNotThrow(()=>checkBooking({...slot,time:'11:00'},[],[busy],['athens']));
 assert.doesNotThrow(()=>checkBooking(slot,[],[{...busy,status:'cancelled'}],['athens']));
 assert.doesNotThrow(()=>checkBooking(slot,[busy],[],['athens'],'other'));
});
test('recurring bookings rejected as a whole if any occurrence collides',()=>{assert.throws(()=>bookingSeries(slot,2,[],[{...busy,date:'2027-01-11'}],['athens']));assert.equal(bookingSeries(slot,2,[],[],['athens'])[1].date,'2027-01-11')});
test('private information is never exposed by the room projection',()=>assert.deepEqual(roomDayRows('athens',slot.date,[],[busy]),[{id:null,own:false,time:'10:00',end:'11:00'}]));
test('invalid inputs rejected',()=>{assert.throws(()=>validateSlot({...slot,date:'2027-02-31'}));assert.throws(()=>validateSlot({...slot,time:'23:30'}));assert.throws(()=>validateSlot({...slot,duration:0}))});
