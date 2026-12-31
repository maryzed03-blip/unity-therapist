import test from 'node:test';
import assert from 'node:assert/strict';
import {parseSharing,canAssignExercise,sharingFields} from '../src/library-sharing.js';
const d=(...pairs)=>{const x=new FormData();for(const [k,v] of pairs)x.append(k,v);return x;};
test('draft by default, exclusive audience, valid selection, explicit publish',()=>{
 assert.deepEqual(parseSharing(d()),{status:'draft',audience:'private',clientIds:[],allowPrint:false});
 assert.throws(()=>parseSharing(d(['audience','mine'],['audience','public'])));
 assert.throws(()=>parseSharing(d(['audience','selected'],['publishExercise','on'])));
 assert.throws(()=>parseSharing(d(['audience','selected'],['members','foreign'],['publishExercise','on'])));
 assert.equal(parseSharing(d(['audience','public'],['publishExercise','on'])).status,'published');
 assert.equal(parseSharing(d(['audience','private'],['publishExercise','on'])).status,'draft');
 assert.throws(()=>parseSharing(d(['audience','mine']),{allowMine:false}));
 assert.match(sharingFields(),/role="switch"/);
});
test('assignment cannot expand original scope',()=>{
 assert.equal(canAssignExercise({status:'draft',audience:'private'},['c']),false);
 assert.equal(canAssignExercise({status:'published',audience:'selected',members:['c']},['c','d']),false);
 assert.equal(canAssignExercise({status:'published',audience:'selected',members:['c']},['c']),true);
 assert.equal(canAssignExercise({status:'published',audience:'public'},['c']),true);
});
