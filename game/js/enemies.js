// enemies.js — every creature of the drowned city, with readable intent cycles.
// Intent kinds: attack (dmg x hits), defend (block), buff (strength), debuff
// (weak/vuln/frail on you), rot (poison on you), summon is folded into buff text.
export const ENEMIES = [
  {id:'inkhound',name:'Ink Hound',hp:28,icon:'🐺',hue:260,scale:1.0,elite:false,
   moves:[{kind:'attack',dmg:7,label:'Bite'},{kind:'attack',dmg:4,hits:2,label:'Snap Twice'},{kind:'buff',str:2,label:'Howl'}]},
  {id:'choir',name:'Drowned Choir',hp:34,icon:'🎭',hue:285,scale:1.05,elite:false,
   moves:[{kind:'debuff',weak:1,label:'Dirge'},{kind:'attack',dmg:9,label:'Crescendo'},{kind:'defend',block:10,label:'Harmonise'}]},
  {id:'crab',name:'Ledger Crab',hp:42,icon:'🦀',hue:15,scale:1.1,elite:false,
   moves:[{kind:'defend',block:12,label:'Shell Ledger'},{kind:'attack',dmg:11,label:'Audit Claw'},{kind:'attack',dmg:6,hits:2,label:'Stamp Stamp'}]},
  {id:'eel',name:'Copper Eel',hp:24,icon:'🐍',hue:35,scale:0.95,elite:false,
   moves:[{kind:'attack',dmg:5,hits:2,label:'Arc Bite'},{kind:'rot',rot:2,label:'Venom Coil'},{kind:'attack',dmg:10,label:'Lunge'}]},
  {id:'warden',name:'Silt Warden',hp:52,icon:'🗿',hue:200,scale:1.2,elite:false,
   moves:[{kind:'attack',dmg:13,label:'Silt Slam'},{kind:'defend',block:14,label:'Raise Silt'},{kind:'debuff',vuln:1,label:'Expose'}]},
  {id:'moth',name:'Lantern Moth',hp:22,icon:'🦋',hue:48,scale:0.9,elite:false,
   moves:[{kind:'buff',str:3,label:'Drink Light'},{kind:'attack',dmg:8,label:'Wing Slash'},{kind:'attack',dmg:8,label:'Wing Slash'}]},
  {id:'ferryman',name:'The Ferryman',hp:48,icon:'⛵',hue:175,scale:1.15,elite:false,
   moves:[{kind:'attack',dmg:10,label:'Oar Sweep'},{kind:'debuff',frail:1,label:'Toll of Bones'},{kind:'attack',dmg:7,hits:2,label:'Two Crossings'}]},
  {id:'jelly',name:'Chapel Jelly',hp:38,icon:'🪼',hue:320,scale:1.1,elite:false,
   moves:[{kind:'rot',rot:3,label:'Sting Psalm'},{kind:'attack',dmg:9,label:'Bell Pulse'},{kind:'defend',block:9,label:'Drift'}]},
  {id:'archivist',name:'Sunken Archivist',hp:58,icon:'📚',hue:230,scale:1.15,elite:true,
   moves:[{kind:'debuff',weak:2,label:'Redact'},{kind:'attack',dmg:14,label:'Falling Shelf'},{kind:'buff',str:3,label:'Cite Precedent'},{kind:'attack',dmg:8,hits:2,label:'Paper Cuts'}]},
  {id:'knight',name:'Tide Knight',hp:72,icon:'♞',hue:210,scale:1.3,elite:true,
   moves:[{kind:'defend',block:16,label:'Shield of Shoals'},{kind:'attack',dmg:16,label:'Moon Lance'},{kind:'attack',dmg:6,hits:3,label:'Triple Breaker'}]},
  {id:'widow',name:'Harbour Widow',hp:64,icon:'🕷',hue:350,scale:1.25,elite:true,
   moves:[{kind:'rot',rot:4,label:'Widow’s Kiss'},{kind:'attack',dmg:12,label:'Net Haul'},{kind:'debuff',vuln:2,label:'Mark the Boat'}]},
  {id:'leviathan',name:'VESSKAR, THE DROWNED LEDGER',hp:190,icon:'🐋',hue:195,scale:1.75,elite:false,boss:true,
   moves:[{kind:'attack',dmg:16,label:'Ledger Slam'},{kind:'debuff',weak:1,vuln:1,label:'Call the Debt'},{kind:'attack',dmg:8,hits:3,label:'Three Tides'},{kind:'defend',block:20,label:'Close the Books'},{kind:'buff',str:3,label:'Interest Accrues'}]},
];
export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map(e=>[e.id,e]));
export function encounterFor(floor, kind, rng, act){
  const normals = ENEMIES.filter(e=>!e.elite && !e.boss);
  const elites = ENEMIES.filter(e=>e.elite);
  const pick = arr => arr[Math.floor(rng()*arr.length)];
  let ids;
  if(kind==='boss') ids = ['leviathan','inkhound'];
  else if(kind==='elite') ids = [pick(elites).id, ...(rng()<0.5?[pick(normals).id]:[])];
  else if(floor<=1) ids = [pick(normals.slice(0,4)).id];
  else if(floor<=4) ids = rng()<0.55 ? [pick(normals).id, pick(normals).id] : [pick(normals).id];
  else ids = rng()<0.7 ? [pick(normals).id, pick(normals).id] : [pick(normals).id, pick(normals).id, pick(normals).id];
  const scale = 1 + (act-1)*0.45 + floor*0.018;
  return ids.map((id,i)=>{
    const d = ENEMY_BY_ID[id];
    const hp = Math.round(d.hp*scale*(0.92+rng()*0.16));
    return {uid:'e'+i+'_'+Math.random().toString(36).slice(2,7), def:d, name:d.name,
      hp, maxhp:hp, block:0, str:0, vuln:0, weak:0, rot:0, moveIdx:Math.floor(rng()*d.moves.length),
      phase:1, dead:false, flash:0};
  });
}
export function intentOf(enemy){
  const m = enemy.def.moves[enemy.moveIdx % enemy.def.moves.length];
  return m;
}
export function intentText(enemy){
  const m = intentOf(enemy);
  if(m.kind==='attack'){
    let d = m.dmg + enemy.str;
    if(enemy.weak>0) d = Math.floor(d*0.75);
    return {icon:'⚔', text:`${d}${m.hits>1?'×'+m.hits:''}`, label:m.label, cls:'atk'};
  }
  if(m.kind==='defend') return {icon:'⛨', text:`${m.block}`, label:m.label, cls:'def'};
  if(m.kind==='buff') return {icon:'▲', text:`+${m.str} STR`, label:m.label, cls:'buff'};
  if(m.kind==='rot') return {icon:'☣', text:`${m.rot} ROT`, label:m.label, cls:'rot'};
  const bits=[]; if(m.weak)bits.push(`${m.weak} Weak`); if(m.vuln)bits.push(`${m.vuln} Vuln`); if(m.frail)bits.push('Frail');
  return {icon:'▼', text:bits.join(' '), label:m.label, cls:'debuff'};
}
