/* The Cook goal rests in trip weeks and earned XP stays. Synthetic data only. Run: node tests/trip-cook.cjs */
const assert=require('assert'),Core=require('../bloom-core.js'),M=require('../levelup-missions.js');
const walk=d=>({id:'w'+d,date:d,createdAt:d+'T01:00:00Z',kind:'cardio',mode:'Walking',minutes:30}),logs=['2026-12-28','2026-12-30','2026-12-31'].map(walk);
const at=(s,day='2026-12-31')=>M.compute({trainingLogs:logs,cookedMeals:[],...s},{},day),trip={from:'2026-12-30',to:'2027-01-10'},meal=d=>({id:d,recipeId:'x',date:d}),cook=r=>r.rows.find(x=>x.id==='cook');
assert.strictEqual(at({}).total,35,'no trip: Move and Kind to self, no bonus');assert(!cook(at({})).rest);
assert.strictEqual(at({trip}).total,45,'trip week adds the bonus');assert(cook(at({trip})).rest);
assert.strictEqual(at({trip:{from:'2027-01-02',to:'2027-01-10'}}).total,35,'a trip that has not started changes nothing');
assert.strictEqual(at({trip:{from:'2026-12-20',to:'2026-12-27'}}).total,35,'last week’s trip does not reach this week');
assert.strictEqual(at({trip,cookedMeals:[meal('2026-12-28'),meal('2026-12-29')]}).total,55,'cooking still pays, bonus once');
assert.strictEqual(at({pastTrips:[{from:'2026-12-30',to:'2026-12-31'}]},'2027-02-01').total,45,'an ended trip keeps its bonus');
assert.strictEqual(M.compute({trainingLogs:logs.slice(0,2),trip},{},'2026-12-31').total,5,'Move is still needed');
const b={schemaVersion:3,theme:'light',page:'today',userRecipes:[]};Core.validate({...b,pastTrips:[trip]});for(const p of [{},[{}],[{from:'2027-01-10',to:'2026-01-01'}]])assert.throws(()=>Core.validate({...b,pastTrips:p}));
console.log('PASS trip cook');
