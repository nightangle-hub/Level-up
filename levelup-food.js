/* Pure review and price-book helpers. No network or storage writes. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.LevelUpFood=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const norm=s=>String(s||'').trim().replace(/\s+/g,' ').toLowerCase();
function stockList(text){
 if(typeof text!=='string'||text.length>20000)throw Error('Paste a list under 20,000 characters.');
 const result=[],seen=new Set();
 for(let line of text.split(/\r?\n/)){
  line=line.trim().replace(/^[-*•]\s*/,'').replace(/^\d+[.)]\s*/,'').replace(/^\[[ xX]\]\s*/,'').replace(/\*\*/g,'');
  if(!line||/^```/.test(line)||/^(?:item|name)\s*\|/i.test(line)||/^[-| :]+$/.test(line))continue;
  const m=line.match(/^(.*?)\s*(?:\||:|[–—]| - )\s*(plenty|some|low|stocked|getting low|need more|unknown|unsure)\s*(?:\|\s*(.*))?$/i);
  const name=(m?m[1]:line).trim(),LV0={stocked:'plenty','getting low':'some','need more':'low'},k=m?m[2].toLowerCase():'',level=m&&/^(plenty|some|low|stocked|getting low|need more)$/i.test(m[2])?(LV0[k]||k):'';
  if(!name||name.length>100)throw Error('Use one item per line, with names under 100 characters.');
  const key=norm(name);if(seen.has(key))continue;seen.add(key);
  const uncertain=/\?|uncertain|maybe|possibly|unsure|unknown/i.test(name+' '+(m?.[3]||''))||!level;
  result.push({name,level,selected:!uncertain,uncertain});
 }
 if(!result.length||result.length>100)throw Error('Paste 1–100 items, one per line.');
 return result;
}
function priceSummary(records,name,productId){
 const rows=records.filter(r=>!r.voided&&typeof r.price==='number'&&Number.isFinite(r.price)&&r.price>=0&&(productId?r.productId===productId:norm(r.item)===norm(name))).slice().reverse().sort((a,b)=>b.date.localeCompare(a.date));
 if(!rows.length)return {rows,last:null,best:null,above:false};
 const last=rows[0],base=r=>r.packSize>0&&['g','ml','pieces'].includes(r.packUnit)?r.packUnit+':unit':r.packSize===null||r.packSize===undefined?'unknown:line':r.packUnit+':'+r.packSize;
 const trusted=r=>!r.identityUncertain&&!r.unallocatedDiscount;
 const value=r=>base(r).endsWith(':unit')?r.price/(r.packSize*(r.packs||1)):r.price/(r.packs||1);
 const eligible=rows.filter(r=>trusted(r)&&base(r)===base(last)&&(!last.productId||r.productId===last.productId));
 const best=eligible.reduce((b,r)=>!b||value(r)<value(b)?r:b,null),comparable=trusted(last)&&base(last)!=='unknown:line';
 return {rows,last,best,comparable,above:!!best&&trusted(last)&&value(last)>value(best)+0.000001,unit:base(last).endsWith(':unit')?last.packUnit:null,lastValue:value(last),bestValue:best?value(best):null};
}
// Small, interchangeable produce groups. The original recipe and shopping list stay editable.
const swapGroups=[
 {names:['broccoli','cauliflower'],tip:'Cut into similar-size florets and cook until tender.'},
 {names:['spinach','baby spinach','bok choy','leafy greens'],tip:'Slice thicker stems and start them before the leaves.'},
 {names:['button mushrooms','cremini mushrooms','mushrooms'],tip:'Slice and cook as directed for the mushrooms.'}
];
function pantrySwaps(missing,stock,avoids,needs) {
 return missing.flatMap(item=>{
  if(item.unit!=='g'||item.uncertain||!item.amount)return [];
  const name=norm(item.name);
  const group=swapGroups.find(group=>group.names.includes(name));
  if(!group)return [];
  const alternatives=stock.filter(candidate=>{
   const candidateName=norm(candidate.name);
   return candidateName!==name&&group.names.includes(candidateName)&&candidate.amount!==0&&
    !avoids.some(word=>candidateName.includes(word));
  });
  const hasEnough=candidate=>{
   const key=norm(candidate.name);
   const other=needs.filter(row=>norm(row.name)===key);
   return candidate.unit==='g'&&(!candidate.precision||candidate.precision==='exact')&&
    stock.filter(row=>norm(row.name)===key).length===1&&
    other.every(row=>row.unit==='g'&&!row.uncertain)&&
    candidate.amount>=item.amount+other.reduce((sum,row)=>sum+row.amount,0);
  };
  const verified=alternatives.find(hasEnough);
  const substitute=verified||alternatives[0];
  if(!substitute)return [];
  return [{name:item.name,amount:item.amount,substitute:substitute.name,stockId:substitute.id,quantityKnown:!!verified,tip:group.tip}];
 });
}
function resolvePantrySwap(recipe,stock,preferences,core,selection){
 const avoids=preferences.filter(p=>p.kind==='avoid').map(p=>norm(p.value)).filter(Boolean);
 const needs=core.plan([recipe],stock);
 const source=needs.filter(row=>row.essential&&row.name===selection.name&&row.amount===selection.amount);
 // Cooking review requires one unambiguous stock record for the substitute.
 if(stock.filter(row=>norm(row.name)===norm(selection.substitute)).length!==1)return null;
 const chosen=pantrySwaps(source,stock.filter(row=>row.id===selection.stockId),avoids,needs)[0];
 if(!chosen?.quantityKnown||chosen.substitute!==selection.substitute)return null;
 const ingredients=recipe.ingredients.map(line=>{
  const item=core.parse(line);
  return item.unit==='g'&&norm(item.name)===norm(chosen.name)?
   `${item.optional?'Optional: ':''}${item.amount} g ${chosen.substitute}`:line;
 });
 return {recipe:{...recipe,ingredients},swap:chosen};
}
function pantryMeals(recipes,stock,preferences,core){
 const avoids=preferences.filter(p=>p.kind==='avoid').map(p=>norm(p.value)).filter(Boolean);
 const likes=preferences.filter(p=>p.kind==='like').map(p=>norm(p.value)).filter(Boolean);
 const mealComponents=[
  ['a protein',/\b(?:tofu|tempeh|eggs?|chicken|beef|pork|fish|tuna|salmon|prawns?|beans?|lentils?|chickpeas?|edamame|yoghurt|yogurt)\b/i],
  ['a carb side',/\b(?:rice|noodles?|pasta|bread|potato(?:es)?|quinoa|couscous|tortillas?|wraps?|oats)\b/i],
  ['vegetables',/\b(?:broccoli|carrots?|spinach|cabbage|capsicums?|peppers?|cucumber|tomato(?:es)?|peas|zucchini|vegetables|bok choy|leafy greens)\b/i]
 ];
 const present=new Set(stock.filter(item=>item.amount!==0).map(item=>norm(item.name)));
 return recipes.filter(recipe=>!avoids.some(word=>recipe.ingredients.some(line=>norm(line).includes(word))))
  .map(recipe=>{
   const needs=core.plan([recipe],stock);
   const essentials=needs.filter(item=>item.essential);
   const missing=essentials.filter(item=>item.missing>0||(!item.stockEnough&&!present.has(norm(item.name))));
   const check=essentials.some(item=>item.confidence!=='exact'&&present.has(norm(item.name)));
   const pairing=mealComponents.filter(([, pattern])=>!essentials.some(item=>pattern.test(item.name))).map(([label])=>label);
   const liked=likes.some(word=>norm(recipe.title).includes(word)||needs.some(item=>norm(item.name).includes(word)));
   return {recipe,missing,check,pairing,liked,swaps:pantrySwaps(missing,stock,avoids,needs)};
  })
  .sort((a,b)=>a.missing.length-b.missing.length||Number(b.liked)-Number(a.liked)||a.pairing.length-b.pairing.length||Number(a.check)-Number(b.check));
}
function recipeMinutes(recipe){const text=String(recipe.notes||''),match=text.match(/(?:total time|about|ready in|takes)\s*:?\s*(\d+)(?:\s*[–-]\s*(\d+))?\s*(?:minutes?|mins?)/i);return match?Math.max(Number(match[1]),Number(match[2]||match[1])):null}
function availability(recipe,stock,core){const needs=core.plan([recipe],stock).filter(g=>g.essential),shortages=needs.filter(g=>g.confidence==='exact'&&g.missing>0);return {needs,shortages,ready:needs.length>0&&needs.every(g=>g.stockEnough&&g.confidence==='exact'&&!g.uncertain)}}
function todayDinner(rows, plannedId, recentIds){
 const planned=rows.find(row=>row.recipe.id===plannedId);
 if(planned)return planned;
 // Prefer verified stock before variety when meals have the same shopping burden.
 return [...rows].sort((a,b)=>a.missing.length-b.missing.length||
  Number(a.check)-Number(b.check)||Number(b.liked)-Number(a.liked)||
  a.pairing.length-b.pairing.length||
  Number(recentIds.has(a.recipe.id))-Number(recentIds.has(b.recipe.id)))[0];
}
function recipeSignature(r){return JSON.stringify([norm(r.servings),r.ingredients.map(norm).sort(),r.steps.map(norm)])}
function sameRecipe(a,b){return !!(a?.ingredients?.length&&b?.ingredients?.length&&a?.steps?.length&&b?.steps?.length)&&recipeSignature(a)===recipeSignature(b)}
function similarRecipe(a,b,core){
 if(sameRecipe(a,b))return true;
 const names=r=>new Set((r.ingredients||[]).map(line=>core.parse(line)).filter(i=>!i.optional&&!/^(?:water|salt|pepper|(?:olive |neutral )?oil|garlic|ginger|lemon wedge)\b/i.test(i.name)).map(i=>norm(i.name).replace(/\b(?:cooked|canned|drained|chopped|sliced|fresh|frozen)\b/g,'').replace(/\s+/g,' ').trim()));
 const aa=names(a),bb=names(b);if(Math.min(aa.size,bb.size)<2)return false;const overlap=[...aa].filter(x=>bb.has(x)).length/new Set([...aa,...bb]).size;if(overlap<.75)return false;
 const words=r=>new Set((r.steps||[]).join(' ').toLowerCase().match(/[a-z]{4,}/g)||[]),x=words(a),y=words(b),method=[...x].filter(w=>y.has(w)).length/Math.max(1,new Set([...x,...y]).size);
 return method>=.5||(norm(a.title)===norm(b.title)&&overlap>=.75);
}
function mealIdeaPrompt({request='',occasion='any',styles=[],useStock=false,stock=[],preferences=[],extra='',own=true}){
 const rules='Find 3 genuinely different, tasty, low-effort meal ideas matching my request. Vary the main ingredients and format, not just the sauce or cuisine label. Search accessible recipe sources; give a direct recipe URL for each. Do not invent links or claim to have watched inaccessible videos. Social recipes are welcome when verifiable, but do not restrict the search to a platform. Give one short line per idea: dish, appeal, honest total prep + cooking time, and source. State shortcuts such as precooked rice. Quick means at most 10 minutes total; say when a dish needs longer. No full recipes yet; wait for my choice.\n\nAfter I choose, return one complete recipe: Title, Source link, Servings, Total time, Ingredients (quantities), Method (numbered steps), Storage, and brief Changes if adapted. Keep adaptations distinct from the source; do not claim source timings apply to them. Finish with an Image prompt for a matching soft watercolour dish on ivory, without text.';
 const pantry=stock.filter(s=>s.amount!==0).map(s=>s.name+' ('+(typeof s.amount==='number'&&s.unit&&s.unit!=='unknown'?s.amount+' '+s.unit+(s.precision&&s.precision!=='exact'?' · '+s.precision:''):s.descriptor||s.level||'quantity unknown')+')').join('; ');
 return rules+'\n\nMy request: '+(request.trim()||'Something tasty, easy and varied')+'\nMeal: '+occasion+(styles.length?'\nStyle: '+styles.join(', '):'')+'\nPreferences: '+(preferences.length?preferences.map(p=>p.kind+': '+p.value).join('; '):(own?'Low effort; usually seafood, eggs or tofu rather than chicken or beef.':'Low effort.'))+'\n'+(useStock?(pantry?'Use what I have where useful, but offer varied meals and name any additional ingredients. Recorded stock: '+pantry:'I asked to use my stock, but none is recorded. Ask what I have; do not invent it.'):'Explore freely. Do not anchor every idea to my recorded pantry or impose an arbitrary new-ingredient limit.')+(extra.trim()?'\nAdditional instructions: '+extra.trim():'');
}
return {norm,stockList,priceSummary,pantryMeals,resolvePantrySwap,todayDinner,availability,recipeMinutes,recipeSignature,sameRecipe,similarRecipe,mealIdeaPrompt};
});
