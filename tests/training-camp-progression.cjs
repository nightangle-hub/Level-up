/* Pure-domain acceptance: receipts, corrections and honest comparisons. */
const assert=require('node:assert/strict');
const Camp=require('../training-camp.js');
const Core=require('../bloom-core.js');
const Backup=require('../prizes/backup.js');
const routines={a:{moves:[['Dead bug'],['Incline push-up'],['Glute bridge']]},b:{moves:[['One-arm dumbbell row'],['Side kicks'],['Dead bug']]},c:{moves:[['Side kicks'],['Glute bridge'],['Dead bug']]}};
const record={schemaVersion:3,theme:'light',page:'today',userRecipes:[],trainingCamp:{startedOn:'2026-12-01'},trainingLogs:[]};
let serial=0;
function session(day,routine,reps=4){const date='2026-12-'+String(day).padStart(2,'0');return routines[routine].moves.map(([exercise])=>({id:'set-'+serial++,date,createdAt:date+'T13:00:00Z',kind:'set',homeRoutine:routine,exercise,reps,load:null}));}
record.trainingLogs.push(...session(1,'a').slice(0,2));
assert.equal(Camp.reconcile(record,routines,'2026-12-01'),false,'partial sessions do not earn a day');
record.trainingLogs=[];
for(let day=1;day<=3;day++){record.trainingLogs.push(...session(day,day===2?'b':'a'));Camp.reconcile(record,routines,'2026-12-03');}
assert.equal(record.trainingCamp.earnedOn,'2026-12-03');
assert.deepEqual(record.trainingCamp.awards.map(a=>a.id),['dawn']);
assert.equal(Camp.progress(record,routines,'2026-12-04').count,0,'the next chapter starts fresh');
assert.equal(Camp.reconcile(record,routines,'2026-12-03'),false,'reloading never duplicates a receipt');
for(let day=4;day<=6;day++)record.trainingLogs.push(...session(day,'a'));
assert.equal(Camp.reconcile(record,routines,'2026-12-06'),true,'three training days of one type clear the milestone');
assert.equal(record.trainingCamp.awards[1].earnedOn,'2026-12-06');
assert.equal(Camp.progress(record,routines,'2026-12-06').count,0);
for(const [day,routine]of [[9,'c'],[10,'c'],[11,'c']])record.trainingLogs.push(...session(day,routine,6));
Camp.reconcile(record,routines,'2026-12-11');
assert.deepEqual(record.trainingCamp.awards.map(a=>a.id),['dawn','lantern','starlight']);
assert.equal(Camp.progress(record,routines,'2026-12-11').chapter.id,'practice-1');
for(let day=12;day<=17;day++)record.trainingLogs.push(...session(day,day%2?'a':'b',6));
Camp.reconcile(record,routines,'2026-12-17');
assert.equal(Camp.progress(record,routines,'2026-12-17').chapter.id,'practice-2','the journey continues beyond all three named milestones');
const earned=structuredClone(record.trainingCamp);
record.trainingLogs[0].voided=true;
Camp.reconcile(record,routines,'2026-12-31');
assert.deepEqual(record.trainingCamp,earned,'corrections and absence preserve every earned milestone');
assert.equal(Camp.progress(record,routines,'2026-12-31').count,0);
const duplicate=record.trainingLogs.map(l=>({...l,id:'copy-'+l.id}));
assert.deepEqual(Camp.completedDays([...record.trainingLogs,...duplicate,...session(31,'c')],routines,'2026-12-01','2026-12-17'),Camp.completedDays(record.trainingLogs,routines,'2026-12-01','2026-12-17'));
const comparisons=Camp.development(record.trainingLogs,routines,'2026-12-01','2026-12-31');
assert(comparisons.some(c=>c.delta===2&&c.first.homeRoutine==='a'));
const loaded=session(20,'a',10).map(l=>({...l,load:5}));
assert(Camp.development(loaded,routines,'2026-12-01','2026-12-31').every(c=>c.samples===1),'a different load starts a separate baseline');
assert.equal(Core.validate(record),record);
const storage={getItem:()=>null};
assert.deepEqual(Backup.prepare(Backup.encode(record,storage),storage).record.trainingCamp,earned);
assert.throws(()=>Core.validate({...record,trainingCamp:{...earned,awards:[earned.awards[0],earned.awards[0]]}}),/award receipt/);
const legacy={...record,trainingCamp:{startedOn:'2026-12-01',earnedOn:'2026-12-03'},trainingLogs:[]};
assert.equal(Camp.progress(legacy,routines,'2026-12-31').chapter.id,'lantern','legacy Dawn Marks survive with no migration or re-award');
{const p=Camp.progress(record,routines,'2026-12-31'),T=require('../moss-tricks.js').TRICKS;for(let i=0;i<10;i++){const c=Camp.chapterAt(i);assert.equal(c.name,T[i].name,'a milestone has one name');assert.equal(c.reward,T[i].name)}
assert.equal(p.unseen?.id,p.awards.at(-1).id,'news stays until opened');const read=structuredClone(record);read.trainingCamp.awards.at(-1).seen=true;assert.equal(Core.validate(read),read);assert.equal(Camp.progress(read,routines,'2026-12-31').unseen,null);}
console.log('PASS chapters, ongoing arcs, partials, duplicates, future dates, corrections, development, validation and backup');
