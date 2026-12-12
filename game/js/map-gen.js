// map-gen.js — branching room map: 15 floors, 3-4 rooms per floor, boss at the top.
// Node types: combat, elite, shop, rest, event, treasure, boss.
export const NODE_META = {
  combat:{icon:'⚔',label:'Combat',cls:'combat'},
  elite:{icon:'♞',label:'Elite — relic reward',cls:'elite'},
  shop:{icon:'⚖',label:'Shop',cls:'shop'},
  rest:{icon:'♨',label:'Rest — heal or upgrade',cls:'rest'},
  event:{icon:'?',label:'Unknown event',cls:'event'},
  treasure:{icon:'✦',label:'Treasure — free relic',cls:'treasure'},
  boss:{icon:'🐋',label:'BOSS — Vesskar',cls:'boss'},
};
export function generateMap(rng, act){
  const floors = 15, rows = [];
  for(let f=0; f<floors; f++){
    const count = f===floors-1 ? 1 : 3 + (rng()<0.45?1:0);
    const row = [];
    for(let i=0;i<count;i++){
      let type;
      if(f===floors-1) type='boss';
      else if(f===0) type='combat';
      else if(f===7) type = i===0?'treasure':(rng()<0.5?'elite':'combat');
      else if(f===13) type='rest';
      else if(f===6||f===10) type = ['rest','shop','elite','combat'][Math.floor(rng()*4)];
      else {
        const r=rng();
        type = r<0.48?'combat' : r<0.60?'event' : r<0.72?'elite' : r<0.84?'shop' : r<0.94?'rest' : 'treasure';
        if(f<3 && type==='elite') type='combat';
      }
      row.push({id:`${f}-${i}`, floor:f, col:i, cols:count, type, next:[], done:false,
        x: count===1?0.5:(i/(count-1))*0.82+0.09, y: f/(floors-1)});
    }
    rows.push(row);
  }
  for(let f=0; f<floors-1; f++){
    for(const node of rows[f]){
      const targets = rows[f+1];
      const near = targets.filter(t=>Math.abs(t.x-node.x)<0.42);
      const pool = near.length?near:targets;
      const first = pool[Math.floor(rng()*pool.length)];
      node.next.push(first.id);
      if(rng()<0.55 && pool.length>1){
        const second = pool[Math.floor(rng()*pool.length)];
        if(second.id!==first.id) node.next.push(second.id);
      }
    }
    // guarantee every node above is reachable from somewhere below
    for(const t of rows[f+1]){
      if(!rows[f].some(n=>n.next.includes(t.id))){
        const below = rows[f].reduce((a,b)=>Math.abs(b.x-t.x)<Math.abs(a.x-t.x)?b:a);
        below.next.push(t.id);
      }
    }
  }
  return rows;
}
export function nodeById(map,id){
  for(const row of map) for(const n of row) if(n.id===id) return n;
  return null;
}
export const EVENTS = [
  {id:'shrine',title:'The Shrine of Low Water',icon:'⛩',
   text:'A shrine stands exposed for one hour a year. Its bowl holds black pearls and a warning carved backwards.',
   choices:[
     {label:'Take a pearl (+90 gold, lose 6 HP)',fx:{gold:90,selfDmg:6}},
     {label:'Pray (heal 14 HP)',fx:{heal:14}},
     {label:'Study the carving (upgrade a random card)',fx:{upgradeRandom:1}}]},
  {id:'ferry',title:'A Boat With No Ferryman',icon:'⛵',
   text:'The boat rocks though the water is still. A fare box waits, already full of coins from passengers who never arrived.',
   choices:[
     {label:'Pay the fare (lose 40 gold, gain a relic)',fx:{gold:-40,relic:1}},
     {label:'Row yourself (lose 8 HP, draw a stronger deck: gain a Rare card)',fx:{selfDmg:8,rareCard:1}},
     {label:'Walk away',fx:{}}]},
  {id:'choir',title:'Rehearsal of the Drowned Choir',icon:'🎭',
   text:'They sing your name in four-part harmony. The last verse is missing. They look at you, expectantly.',
   choices:[
     {label:'Sing the last verse (+8 Max HP, gain a Curse-like Rot card: Salt Lash)',fx:{maxhp:8,card:'lash'}},
     {label:'Cover your ears (heal 8)',fx:{heal:8}},
     {label:'Conduct them (gain 2 potions)',fx:{potions:2}}]},
  {id:'ledger',title:'The Floating Ledger',icon:'📖',
   text:'Every debt in the drowned city, itemised. Your page is longer than you remember. A quill hovers, patient.',
   choices:[
     {label:'Erase a debt (remove a card from your deck)',fx:{removeCard:1}},
     {label:'Add a debt (gain 130 gold, lose 5 Max HP)',fx:{gold:130,maxhp:-5}},
     {label:'Close the book',fx:{}}]},
];
