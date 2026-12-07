const assert=require('node:assert/strict');
const fs=require('node:fs'), vm=require('node:vm');
const Core=require('../bloom-core'), Food=require('../levelup-food');
const recipe={id:'preview-tofu',title:'Garlic tofu bowl',servings:'2 servings',ingredients:['200 g firm tofu','100 g broccoli','150 g cooked rice'],steps:['Pan-fry the tofu until golden.']};
const exact=(name,amount)=>({id:name,name,amount,unit:'g',precision:'exact'});
const ready=[exact('firm tofu',200),exact('broccoli',100),exact('cooked rice',150)];
const state={stockItems:ready,userRecipes:[recipe],cookedMeals:[]};
const prefs=[];
const context={state,C:Core,assignmentsForToday:()=>null,lastNight:()=>'',plannedSleep:()=>null,sleepPlanAvailable:()=>false,lighterDay:'',
  window:{LevelUpFood:Food,LevelUpPlan:{dinnerFor:()=>({id:recipe.id})}},
  BloomRecipeDrafts:{everyday:[]},pantryMealChoices:()=>Food.pantryMeals([recipe],state.stockItems,prefs,Core),
  foodPreferencesForSuggestions:()=>prefs,mealPantryPlan:r=>({recipe:r}),recipePicture:()=>'<img>',
  pantryRecipeView:r=>'wedding-cook-'+r.id};
const source=fs.readFileSync(__dirname+'/../index.html','utf8').split(' function weddingNext(')[1].split(' function weddingDayPlan(')[0];
const next=vm.runInNewContext('(function weddingNext('+source+')',context);
const dinner=()=>next('2026-12-10',{},['meals']);
assert.equal(dinner().label,'Start cooking');
assert.match(dinner().copy,/Recorded stock covers/);
assert.match(dinner().cooking.firstStep,/Pan-fry/);
state.stockItems=ready.slice(0,1);
assert.equal(dinner().label,'Review recipe');
assert.match(dinner().copy,/Still needed:.*broccoli/);
assert.equal(dinner().cooking.firstStep,'');
state.stockItems=ready.map(r=>({...r,precision:'approximate'}));
assert.equal(dinner().label,'Review recipe');
assert.match(dinner().copy,/Check pantry quantities/);
assert.equal(dinner().cooking.firstStep,'');
const verified={recipe:{id:'verified'},missing:[],check:false,pairing:[],liked:false};
const uncertain={...verified,recipe:{id:'uncertain'},check:true,liked:true};
const alternate={...verified,recipe:{id:'alternate'}};
assert.equal(Food.todayDinner([uncertain,verified],null,new Set()),verified);
assert.equal(Food.todayDinner([uncertain,verified],'uncertain',new Set()),uncertain);
assert.equal(Food.todayDinner([verified,alternate],null,new Set(['verified'])),alternate);
assert.equal(Food.todayDinner([],null,new Set()),undefined);
prefs.push({kind:'avoid',value:'tofu'});
assert.equal(dinner().view,'pantry-meals');
console.log('PASS actual Today rules: verified stock, missing stock, approximate stock, planned dinner, variety and avoid preferences');
