(function(root){
const provenance='New Level Up draft based on an earlier meal idea; quantities and method newly written, not recovered from the original conversation. Review and adapt before saving.';
const raw=[
['mapo-tofu','Saucy mushroom mapo tofu',['200 g soft tofu','100 g mushrooms','1 tsp neutral oil','1 garlic clove, minced','1 tsp chilli bean paste','1 tsp soy sauce','100 ml water','1 tsp cornflour','150 g cooked rice','Optional: 1 spring onion'],['Slice the mushrooms and gently cut the tofu into cubes. Mix the cornflour with 1 tablespoon of the measured water.','Heat the oil in a small pan. Cook the mushrooms for about 4 minutes, then stir in the garlic and chilli bean paste for 30 seconds.','Add the remaining water and soy sauce. Gently add the tofu and simmer for 4–5 minutes, until hot throughout.','Stir the cornflour mixture again and add a little at a time until the sauce lightly coats the tofu. Serve with hot rice and optional spring onion.'],'quick, spicy, comforting · about 15 minutes. Chilli bean paste varies in salt and heat; start with less if preferred.'],
['doenjang-stew','Doenjang stew',['150 g tofu','100 g zucchini','75 g mushrooms','40 g spinach','1 tsp doenjang soybean paste','300 ml water','1 garlic clove, minced','150 g cooked rice','Optional: 1 spring onion'],['Cut the tofu and zucchini into bite-sized pieces and slice the mushrooms.','Whisk the doenjang into the water in a small saucepan. Add garlic, zucchini and mushrooms; bring to a gentle simmer.','Simmer for about 6 minutes, until the zucchini is tender. Add tofu and spinach and simmer for a further 3–4 minutes, until hot throughout.','Taste the broth before adding any extra seasoning. Serve with hot rice and optional spring onion.'],'soupy, comforting · about 15 minutes. An easy home-style draft, not a recovered traditional recipe.'],
['garlic-tofu-bowl','Glossy garlic mushroom and tofu rice bowl',['150 g firm tofu','100 g mushrooms','2 garlic cloves, minced','1 tsp neutral oil','2 tsp soy sauce','1 tsp maple syrup','1 tsp rice vinegar','1 tsp cornflour','60 ml water','150 g cooked rice','Optional: 1 spring onion'],['Pat the tofu dry and cut it into cubes. Slice the mushrooms. Mix soy sauce, maple syrup, rice vinegar, cornflour and water in a cup.','Heat the oil in a pan. Pan-fry the tofu for 5–7 minutes, turning until lightly golden.','Add the mushrooms and cook for 3–4 minutes. Add garlic and stir for 30 seconds.','Stir the sauce again, pour it into the pan and simmer for 1–2 minutes until glossy. Spoon over hot rice and finish with optional spring onion.'],'quick, comforting · about 20 minutes. Start with reduced-salt soy sauce if that is your preference.'],
['coconut-seafood-noodles','Creamy coconut seafood noodles',['75 g rice noodles','75 g peeled prawns','75 g boneless white fish','100 g bok choy','100 ml coconut milk','200 ml water','1 tsp grated ginger','1 tsp soy sauce','1 lime wedge'],['Prepare the rice noodles according to their packet, then drain. Cut the bok choy and fish into bite-sized pieces.','Bring coconut milk, water, ginger and soy sauce to a gentle simmer in a small saucepan.','Add fish and prawns. Simmer gently until the prawns are opaque throughout and the fish is opaque and flakes easily; timing depends on thickness.','Add bok choy and simmer until tender. Add the drained noodles and heat through. Serve with the lime wedge.'],'soupy, comforting · about 20 minutes. Use thawed seafood; adjust timing to the product and follow its cooking instructions.'],
['kimchi-egg-rice','Kimchi egg fried rice',['150 g cooked rice','75 g kimchi','2 eggs','1 tsp neutral oil','1 tsp soy sauce','1 spring onion','Optional: 1 tsp sesame seeds'],['Chop the kimchi and spring onion. Beat the eggs in a cup.','Heat half the oil in a pan. Scramble the eggs until set, then lift them onto a plate.','Add the remaining oil and kimchi. Stir-fry for 2 minutes, then add the rice and soy sauce. Break up the rice and cook until steaming hot throughout.','Fold in the cooked egg and spring onion. Serve immediately with optional sesame seeds.'],'quick, spicy, comforting · about 10 minutes. Use freshly cooked rice, or cooked rice that has been cooled and refrigerated promptly.'],
['dumpling-soup','Emergency dumpling soup',['6 frozen vegetable dumplings','100 g leafy greens','75 g mushrooms','350 ml vegetable stock','1 tsp soy sauce','1 tsp grated ginger','Optional: 1 spring onion'],['Slice the mushrooms and chop the greens. Bring the stock, ginger and soy sauce to a gentle boil.','Add mushrooms and frozen dumplings. Cook for the time stated on the dumpling packet, until the filling is fully cooked and hot throughout.','Add the greens near the end of cooking and simmer until tender. Taste before adding any more seasoning.','Serve in a bowl with optional spring onion.'],'quick, soupy, comforting · about 15 minutes, depending on dumpling instructions. A convenience meal, not a record of stock you own.'],
['tuna-mayo-rice','Tuna-mayo rice',['150 g cooked rice','95 g canned tuna, drained','2 tsp mayonnaise','75 g cucumber','1 nori sheet','Optional: 1 tsp sesame seeds'],['Heat the cooked rice until steaming hot throughout.','Drain the tuna and mix with the mayonnaise. Slice or dice the cucumber and snip the nori into strips.','Spoon the tuna mixture and cucumber over the hot rice. Finish with nori and optional sesame seeds; serve straight away.'],'quick, comforting · about 10 minutes. A simple assembled bowl; no automatic pantry deduction.']
];
const drafts=raw.map(([key,title,ingredients,steps,notes])=>({key,schemaVersion:1,title,servings:'1 person',ingredients,steps,notes:provenance+'\n'+notes,source:provenance}));
const everyday=[
 ['apple-yoghurt-oats','Apple and yoghurt oats','5 min · breakfast',
  ['40 g rolled oats','150 g plain yoghurt','1 apple','1 tbsp pumpkin seeds'],
  ['Stir the oats and yoghurt together. Add a splash of water or milk if you like it looser.',
   'Dice the apple, fold it through and top with the seeds. Eat straight away or refrigerate until breakfast.'],
  'Swap apple for pear or berries. Use plain calcium-fortified soy yoghurt if preferred.'],
 ['chickpea-crunch-wrap','Chickpea crunch wrap','10 min · lunch',
  ['120 g canned chickpeas','1 wholemeal wrap','1 carrot','75 g cucumber','40 g plain yoghurt','1 lemon wedge'],
  ['Drain and rinse the chickpeas. Mash roughly with the yoghurt and a squeeze of lemon.',
   'Grate the carrot and slice the cucumber. Pile the filling and vegetables into the wrap and roll up.'],
  'Use drained white beans instead of chickpeas, or serve the filling with wholemeal toast.'],
 ['ginger-salmon-tray','Ginger salmon and broccoli tray','25 min · dinner',
  ['140 g salmon','150 g broccoli','1 carrot','150 g cooked brown rice','1 tsp grated ginger','1 tsp olive oil','1 lemon wedge'],
  ['Heat the oven to 200°C. Slice the carrot thinly, cut the broccoli into florets and toss both with the oil.',
   'Roast the vegetables for about 10 minutes. Add the salmon and ginger, then roast until the thickest part of the fish reaches 63°C.',
   'Heat the cooked rice until steaming hot and serve with the fish, vegetables and lemon.'],
  'Use cauliflower in place of broccoli. Roast times depend on the thickness of the fish.'],
 ['lentil-spinach-pasta','Tomato and lentil pasta','20 min · dinner',
  ['75 g wholemeal pasta','120 g canned lentils','150 g crushed tomatoes','50 g baby spinach','1 garlic clove','1 tsp olive oil'],
  ['Cook the pasta according to the packet.',
   'Soften the garlic in oil, then stir in tomatoes and rinsed, drained lentils. Simmer for about 8 minutes.',
   'Stir in spinach to wilt, then toss with the pasta. Loosen with a splash of pasta water.'],
  'Use canned chickpeas instead of lentils, or thawed frozen spinach in place of fresh.'],
 ['lemon-chicken-rice','Lemon chicken and cabbage rice bowl','20 min · dinner',
  ['140 g skinless chicken breast','150 g cooked brown rice','100 g cabbage','1 carrot','1 tsp olive oil','1 lemon wedge'],
  ['Slice the cabbage and carrot finely. Dice the chicken on a separate board.',
   'Pan-fry the chicken in the oil until the thickest piece reaches 74°C. Transfer to a clean plate.',
   'Stir-fry the vegetables until tender-crisp. Heat the rice until steaming hot and serve with the chicken and a squeeze of lemon.'],
  'Use bagged slaw to save chopping time. Broccoli works in place of cabbage.'],
 ['white-bean-toast','White bean and tomato toast','5 min · pantry meal',
  ['120 g canned white beans','2 slices wholemeal bread','100 g tomatoes','1 tsp olive oil','1 lemon wedge'],
  ['Drain and rinse the beans. Roughly mash with the olive oil and a squeeze of lemon.',
   'Toast the bread. Add the bean mixture and sliced tomato.'],
  'Use cucumber instead of tomato, or spoon the filling into a wholemeal wrap.']
].map(([key,title,occasion,ingredients,steps,notes])=>({
 key,title,occasion,schemaVersion:1,servings:'1 person',ingredients,steps,notes,
 source:'RaiKiba everyday meals',artworkId:''
}));
const artwork=[...drafts.map(r=>({id:r.key,title:r.title})),{id:'garlic-edamame',title:'Garlic-fried edamame'}];
root.BloomRecipeDrafts={drafts,artwork,provenance,everyday};
})(window);
