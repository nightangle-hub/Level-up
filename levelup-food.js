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
function pantrySwaps(missing,stock,avoids) {
 return missing.flatMap(item=>{
  if(item.unit!=='g'||item.uncertain||!item.amount)return [];
  const name=norm(item.name);
  const group=swapGroups.find(group=>group.names.includes(name));
  if(!group)return [];
  const substitute=stock.find(candidate=>{
   const candidateName=norm(candidate.name);
   return candidateName!==name&&group.names.includes(candidateName)&&candidate.amount!==0&&
    !avoids.some(word=>candidateName.includes(word));
  });
  if(!substitute)return [];
  const quantityKnown=substitute.unit==='g'&&substitute.amount>=item.amount&&
   (!substitute.precision||substitute.precision==='exact');
  return [{name:item.name,amount:item.amount,substitute:substitute.name,quantityKnown,tip:group.tip}];
 });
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
   const needs=core.plan([recipe],stock).filter(item=>item.essential);
   const missing=needs.filter(item=>item.missing>0||(!item.stockEnough&&!present.has(norm(item.name))));
   const check=needs.some(item=>item.confidence!=='exact'&&present.has(norm(item.name)));
   const pairing=mealComponents.filter(([, pattern])=>!needs.some(item=>pattern.test(item.name))).map(([label])=>label);
   const liked=likes.some(word=>norm(recipe.title).includes(word)||needs.some(item=>norm(item.name).includes(word)));
   return {recipe,missing,check,pairing,liked,swaps:pantrySwaps(missing,stock,avoids)};
  })
  .sort((a,b)=>a.missing.length-b.missing.length||Number(b.liked)-Number(a.liked)||a.pairing.length-b.pairing.length||Number(a.check)-Number(b.check));
}
return {norm,stockList,priceSummary,pantryMeals};
});
