// cards.js — the full card pool of Tidewrack Covenant.
// One clear job: define every card the run can draft, buy, upgrade or start with.
// fx keys are interpreted by combat.js: dmg, hits, block, draw, energy, str, dex,
// vuln (enemy takes +50%), weak (enemy deals -25%), rot (poison), heal, all,
// exhaust, frail (you gain less block), thorns, regen, maxhp.
export const CARDS = [
  // ---- starter deck ----
  {id:'lash',name:'Salt Lash',cost:1,type:'Attack',rarity:'Starter',icon:'⚔',hue:18,text:'Deal 6 damage.',fx:{dmg:6}},
  {id:'ward',name:'Driftwood Ward',cost:1,type:'Skill',rarity:'Starter',icon:'⛨',hue:205,text:'Gain 5 Block.',fx:{block:5}},
  {id:'chart',name:'Chart the Shoal',cost:1,type:'Skill',rarity:'Starter',icon:'✦',hue:160,text:'Draw 2 cards.',fx:{draw:2}},
  {id:'ember',name:'Lantern Ember',cost:0,type:'Attack',rarity:'Starter',icon:'♨',hue:32,text:'Deal 4 damage. Exhaust.',fx:{dmg:4,exhaust:1}},
  // ---- common attacks ----
  {id:'gaff',name:'Gaff Hook',cost:1,type:'Attack',rarity:'Common',icon:'⚓',hue:200,text:'Deal 7 damage. Apply 1 Weak.',fx:{dmg:7,weak:1}},
  {id:'breaker',name:'Breaker Wave',cost:2,type:'Attack',rarity:'Common',icon:'≋',hue:190,text:'Deal 12 damage to ALL enemies.',fx:{dmg:12,all:1}},
  {id:'doubleknot',name:'Double Knot',cost:1,type:'Attack',rarity:'Common',icon:'∞',hue:280,text:'Deal 4 damage twice.',fx:{dmg:4,hits:2}},
  {id:'rustnail',name:'Rust Nail',cost:1,type:'Attack',rarity:'Common',icon:'†',hue:90,text:'Deal 5 damage. Apply 3 Rot.',fx:{dmg:5,rot:3}},
  {id:'keel',name:'Keel Splitter',cost:2,type:'Attack',rarity:'Common',icon:'⛵',hue:210,text:'Deal 15 damage.',fx:{dmg:15}},
  {id:'silt',name:'Silt in the Eyes',cost:0,type:'Attack',rarity:'Common',icon:'◉',hue:45,text:'Deal 3 damage. Apply 1 Weak.',fx:{dmg:3,weak:1}},
  {id:'harpoon',name:'Harpoon Line',cost:1,type:'Attack',rarity:'Common',icon:'➶',hue:350,text:'Deal 8 damage. Draw 1.',fx:{dmg:8,draw:1}},
  {id:'undertow',name:'Undertow',cost:1,type:'Attack',rarity:'Common',icon:'↯',hue:175,text:'Deal 6 damage. Apply 1 Vulnerable.',fx:{dmg:6,vuln:1}},
  {id:'barnacle',name:'Barnacle Fist',cost:1,type:'Attack',rarity:'Common',icon:'✊',hue:120,text:'Deal 5 damage. Gain 4 Block.',fx:{dmg:5,block:4}},
  {id:'flare',name:'Signal Flare',cost:1,type:'Attack',rarity:'Common',icon:'✺',hue:28,text:'Deal 9 damage. Exhaust.',fx:{dmg:9,exhaust:1}},
  // ---- common skills ----
  {id:'tidewall',name:'Tidewall',cost:1,type:'Skill',rarity:'Common',icon:'▦',hue:195,text:'Gain 8 Block.',fx:{block:8}},
  {id:'rigging',name:'Climb the Rigging',cost:0,type:'Skill',rarity:'Common',icon:'⌁',hue:150,text:'Gain 1 Energy. Exhaust.',fx:{energy:1,exhaust:1}},
  {id:'survey',name:'Survey',cost:1,type:'Skill',rarity:'Common',icon:'⌖',hue:55,text:'Draw 2. Gain 3 Block.',fx:{draw:2,block:3}},
  {id:'oilskin',name:'Oilskin Coat',cost:1,type:'Skill',rarity:'Common',icon:'☂',hue:230,text:'Gain 6 Block. Apply 1 Weak to ALL.',fx:{block:6,weak:1,all:1}},
  {id:'secondwind',name:'Second Wind',cost:1,type:'Skill',rarity:'Common',icon:'❧',hue:140,text:'Heal 4. Draw 1.',fx:{heal:4,draw:1}},
  {id:'ballast',name:'Drop Ballast',cost:0,type:'Skill',rarity:'Common',icon:'⬇',hue:260,text:'Gain 5 Block. Exhaust.',fx:{block:5,exhaust:1}},
  {id:'lantern',name:'Raise the Lantern',cost:1,type:'Skill',rarity:'Common',icon:'♜',hue:42,text:'Apply 2 Vulnerable to ALL enemies.',fx:{vuln:2,all:1}},
  {id:'knotwork',name:'Knotwork',cost:1,type:'Skill',rarity:'Common',icon:'⚭',hue:310,text:'Gain 1 Dexterity.',fx:{dex:1}},
  // ---- uncommon attacks ----
  {id:'maelstrom',name:'Maelstrom',cost:2,type:'Attack',rarity:'Uncommon',icon:'🌀',hue:185,text:'Deal 5 damage to ALL, twice.',fx:{dmg:5,hits:2,all:1}},
  {id:'execution',name:'Low-Tide Execution',cost:2,type:'Attack',rarity:'Uncommon',icon:'☠',hue:355,text:'Deal 18 damage. +50% vs Vulnerable is already counted by Vulnerable.',fx:{dmg:18}},
  {id:'triple',name:'Three Bells Toll',cost:2,type:'Attack',rarity:'Uncommon',icon:'♫',hue:265,text:'Deal 5 damage 3 times.',fx:{dmg:5,hits:3}},
  {id:'inkjet',name:'Ink Jet',cost:1,type:'Attack',rarity:'Uncommon',icon:'✒',hue:240,text:'Deal 6 damage. Apply 2 Weak.',fx:{dmg:6,weak:2}},
  {id:'drownbell',name:'Drowned Bell',cost:2,type:'Attack',rarity:'Uncommon',icon:'🔔',hue:48,text:'Deal 10 to ALL. Apply 1 Vulnerable to ALL.',fx:{dmg:10,all:1,vuln:1}},
  {id:'riposte',name:'Riposte Current',cost:1,type:'Attack',rarity:'Uncommon',icon:'↩',hue:170,text:'Deal damage equal to your Block (min 6).',fx:{dmg:6,blockDmg:1}},
  {id:'rotbloom',name:'Rotbloom',cost:1,type:'Attack',rarity:'Uncommon',icon:'❀',hue:95,text:'Apply 6 Rot.',fx:{rot:6}},
  {id:'cannon',name:'Salvaged Cannon',cost:3,type:'Attack',rarity:'Uncommon',icon:'✸',hue:12,text:'Deal 26 damage. Exhaust.',fx:{dmg:26,exhaust:1}},
  {id:'glassknife',name:'Sea-Glass Knife',cost:0,type:'Attack',rarity:'Uncommon',icon:'◆',hue:155,text:'Deal 6 damage. Exhaust.',fx:{dmg:6,exhaust:1}},
  {id:'chainshot',name:'Chain Shot',cost:2,type:'Attack',rarity:'Uncommon',icon:'⛓',hue:220,text:'Deal 9 damage. Apply 2 Vulnerable.',fx:{dmg:9,vuln:2}},
  // ---- uncommon skills / powers ----
  {id:'stormglass',name:'Stormglass',cost:1,type:'Power',rarity:'Uncommon',icon:'⛈',hue:225,text:'Gain 2 Strength.',fx:{str:2}},
  {id:'careen',name:'Careen the Hull',cost:2,type:'Skill',rarity:'Uncommon',icon:'⚙',hue:200,text:'Gain 14 Block. Draw 1.',fx:{block:14,draw:1}},
  {id:'deepbreath',name:'Deep Breath',cost:1,type:'Skill',rarity:'Uncommon',icon:'○',hue:180,text:'Gain 2 Energy. Exhaust.',fx:{energy:2,exhaust:1}},
  {id:'cartograph',name:'Living Cartography',cost:1,type:'Power',rarity:'Uncommon',icon:'🗺',hue:130,text:'Draw 1 extra card each turn.',fx:{drawPerTurn:1}},
  {id:'thornreef',name:'Thorn Reef',cost:1,type:'Power',rarity:'Uncommon',icon:'♣',hue:110,text:'Gain 3 Thorns.',fx:{thorns:3}},
  {id:'tidepact',name:'Tide Pact',cost:0,type:'Skill',rarity:'Uncommon',icon:'☾',hue:275,text:'Lose 3 HP. Gain 2 Energy. Draw 2.',fx:{selfDmg:3,energy:2,draw:2}},
  {id:'anchorhold',name:'Anchor Hold',cost:2,type:'Skill',rarity:'Uncommon',icon:'⚓',hue:215,text:'Gain 10 Block. Gain 1 Dexterity.',fx:{block:10,dex:1}},
  {id:'fogbank',name:'Fogbank',cost:1,type:'Skill',rarity:'Uncommon',icon:'☁',hue:235,text:'Gain 7 Block. Apply 2 Weak to ALL.',fx:{block:7,weak:2,all:1}},
  {id:'salvage',name:'Salvage Rights',cost:1,type:'Skill',rarity:'Uncommon',icon:'♻',hue:60,text:'Draw 3. Exhaust.',fx:{draw:3,exhaust:1}},
  {id:'brine',name:'Brine Cure',cost:1,type:'Skill',rarity:'Uncommon',icon:'✚',hue:145,text:'Heal 8. Exhaust.',fx:{heal:8,exhaust:1}},
  // ---- rare ----
  {id:'leviathan',name:'Leviathan’s Ledger',cost:3,type:'Attack',rarity:'Rare',icon:'🐋',hue:205,text:'Deal 14 damage to ALL. Draw 2.',fx:{dmg:14,all:1,draw:2}},
  {id:'moonpull',name:'Moonpull',cost:2,type:'Power',rarity:'Rare',icon:'☽',hue:255,text:'Gain 3 Strength and 1 Dexterity.',fx:{str:3,dex:1}},
  {id:'finalchart',name:'The Final Chart',cost:2,type:'Skill',rarity:'Rare',icon:'✧',hue:48,text:'Draw 4. Gain 2 Energy. Exhaust.',fx:{draw:4,energy:2,exhaust:1}},
  {id:'aegis',name:'Aegis of the Shoals',cost:2,type:'Skill',rarity:'Rare',icon:'⛨',hue:190,text:'Gain 22 Block.',fx:{block:22}},
  {id:'kraken',name:'Kraken’s Handshake',cost:2,type:'Attack',rarity:'Rare',icon:'🦑',hue:320,text:'Deal 7 damage 3 times. Apply 1 Vulnerable.',fx:{dmg:7,hits:3,vuln:1}},
  {id:'phoenix',name:'Phoenix Lantern',cost:1,type:'Power',rarity:'Rare',icon:'♨',hue:25,text:'Gain 3 Regen (heal each turn).',fx:{regen:3}},
  {id:'voidtide',name:'Void Tide',cost:3,type:'Attack',rarity:'Rare',icon:'◐',hue:285,text:'Deal 32 damage. Apply 3 Vulnerable.',fx:{dmg:32,vuln:3}},
  {id:'covenant',name:'Sign the Covenant',cost:1,type:'Power',rarity:'Rare',icon:'✍',hue:355,text:'+8 Max HP. Gain 2 Strength. Exhaust.',fx:{maxhp:8,str:2,exhaust:1}},
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map(c=>[c.id,c]));
export const STARTER_DECK = ['lash','lash','lash','lash','ward','ward','ward','ward','chart','ember'];
export function cardInstance(id, upgraded=false){ return {uid:Math.random().toString(36).slice(2,9), id, upgraded}; }
export function cardDef(inst){ return CARD_BY_ID[inst.id]; }
// Upgraded cards: +3 damage per hit, +3 block, +1 draw/rot/vuln/weak, heals +3.
export function cardFx(inst){
  const base = {...cardDef(inst).fx};
  if(!inst.upgraded) return base;
  if(base.dmg) base.dmg += 3;
  if(base.block) base.block += 3;
  if(base.rot) base.rot += 2;
  if(base.heal) base.heal += 3;
  if(base.vuln) base.vuln += 1;
  if(base.weak) base.weak += 1;
  return base;
}
export function cardText(inst){
  const d = cardDef(inst), fx = cardFx(inst);
  if(!inst.upgraded) return d.text;
  const bits=[];
  if(fx.dmg) bits.push(`Deal ${fx.dmg}${fx.hits>1?` ×${fx.hits}`:''}${fx.all?' to ALL':''}`);
  if(fx.block) bits.push(`Gain ${fx.block} Block`);
  if(fx.rot) bits.push(`Apply ${fx.rot} Rot`);
  if(fx.vuln) bits.push(`Apply ${fx.vuln} Vulnerable${fx.all?' to ALL':''}`);
  if(fx.weak) bits.push(`Apply ${fx.weak} Weak${fx.all?' to ALL':''}`);
  if(fx.draw) bits.push(`Draw ${fx.draw}`);
  if(fx.energy) bits.push(`Gain ${fx.energy} Energy`);
  if(fx.heal) bits.push(`Heal ${fx.heal}`);
  if(fx.str) bits.push(`Gain ${fx.str} Strength`);
  if(fx.dex) bits.push(`Gain ${fx.dex} Dexterity`);
  if(fx.thorns) bits.push(`Gain ${fx.thorns} Thorns`);
  if(fx.regen) bits.push(`Gain ${fx.regen} Regen`);
  if(fx.exhaust) bits.push('Exhaust');
  return bits.join('. ')+'.';
}
export function draftPool(rng, n, elite=false){
  const bag=[];
  for(const c of CARDS){ if(c.rarity==='Starter') continue;
    const w = c.rarity==='Common'?6 : c.rarity==='Uncommon'?3 : (elite?2:1);
    for(let i=0;i<w;i++) bag.push(c.id); }
  const out=new Set();
  while(out.size<n) out.add(bag[Math.floor(rng()*bag.length)]);
  return [...out];
}
