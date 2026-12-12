// main.js — Tidewrack Covenant: run state machine, screens, input (mouse + keyboard).
// A roguelike deckbuilder: climb a 15-floor branching map of the drowned city,
// draft from 50 cards, read enemy intents, collect 16 relics, kill Vesskar.
import {CARDS,CARD_BY_ID,STARTER_DECK,cardInstance,cardDef,cardFx,draftPool} from './cards.js';
import {ENEMIES,encounterFor} from './enemies.js';
import {RELICS,RELIC_BY_ID,POTIONS,POTION_BY_ID} from './relics.js';
import {generateMap,nodeById,NODE_META,EVENTS} from './map-gen.js';
import {shuffle,hitEnemy,hitPlayer,gainBlock,drawCards,decayStatuses,enemyActs,tickRot,livingEnemies,fmtTime} from './combat.js';
import {esc,cardHTML,enemyHTML,heroHTML,hudHTML,backdropHTML,mapHTML,deckCounts,planHTML,scopeStripHTML} from './render.js';
import {SFX} from './audio.js';

const app=document.getElementById('app');
const params=new URLSearchParams(location.search);
let seed=(Math.random()*1e9)|0;
function rng(){ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed);
  t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }
const pick=arr=>arr[Math.floor(rng()*arr.length)];
const ri=(a,b)=>a+Math.floor(rng()*(b-a+1));
const wait=ms=>new Promise(r=>setTimeout(r,ms));

let S=null;
function newRun(){
  S={screen:'map',act:1,floor:0,gold:99,elapsed:0,startedAt:Date.now(),muted:SFX.isMuted(),
    player:{hp:72,maxhp:72,block:0,str:0,dex:0,vuln:0,weak:0,frail:0,rot:0,thorns:0,regen:0},
    deck:STARTER_DECK.map(id=>cardInstance(id)),relics:['brasscompass'],potions:['heal'],
    map:generateMap(rng,1),currentNode:null,pendingNode:null,combat:null,reward:null,shop:null,
    event:null,log:[],banner:null,floats:{},selected:null,busy:false,modal:null,stats:{kills:0,cardsPlayed:0,damage:0,turns:0},
    firstAttackBonus:0};
  S.log=['The tide goes out. The city appears. Your lantern is lit.'];
  saveRun();
}
function hasRelic(id){return S.relics.includes(id);}
function gainRelic(id){
  if(hasRelic(id)){S.gold+=60;S.log.unshift(`Duplicate relic sold for 60 gold.`);return;}
  S.relics.push(id);
  if(id==='glasslung'){S.player.maxhp+=12;S.player.hp+=12;}
  S.log.unshift(`Relic gained: ${RELIC_BY_ID[id].name}.`);
}
function randomRelic(){ const left=RELICS.filter(r=>!hasRelic(r.id)); return left.length?pick(left).id:null; }
function availableNodes(){
  if(!S.currentNode) return new Set(S.map[0].map(n=>n.id));
  const cur=nodeById(S.map,S.currentNode);
  return new Set(cur?cur.next:[]);
}
function saveRun(){
  try{ localStorage.setItem('tidewrack-save',JSON.stringify({
    act:S.act,floor:S.floor,gold:S.gold,elapsed:S.elapsed,player:{hp:S.player.hp,maxhp:S.player.maxhp},
    deck:S.deck,relics:S.relics,potions:S.potions,map:S.map,currentNode:S.currentNode,stats:S.stats})); }catch(e){}
}
function loadRun(){
  try{ const d=JSON.parse(localStorage.getItem('tidewrack-save')); if(!d) return false;
    newRun(); Object.assign(S,{act:d.act,floor:d.floor,gold:d.gold,elapsed:d.elapsed,deck:d.deck,
      relics:d.relics,potions:d.potions,map:d.map,currentNode:d.currentNode,stats:d.stats,screen:'map'});
    S.player.hp=d.player.hp; S.player.maxhp=d.player.maxhp; S.startedAt=Date.now();
    S.log=['Run resumed from the last safe landing.']; return true;
  }catch(e){ return false; }
}
function clearSave(){ try{localStorage.removeItem('tidewrack-save');}catch(e){} }

/* ---------------- combat setup ---------------- */
function startCombat(kind){
  const enemies=encounterFor(S.floor-1,kind,rng,S.act);
  const p=S.player;
  Object.assign(p,{block:0,str:0,dex:0,vuln:0,weak:0,frail:0,rot:0,thorns:0,regen:0});
  S.combat={kind,enemies,draw:shuffle(S.deck.map(c=>({...c})),rng),hand:[],discard:[],exhaust:[],
    energy:3,maxEnergy:3,turn:0};
  S.selected=null; S.floats={};
  if(hasRelic('brasscompass')) p.block+=6;
  if(hasRelic('saltmirror')){p.block+=10;p.hp-=2;}
  if(hasRelic('ironkeel')) p.dex+=1;
  if(hasRelic('emberheart')) p.str+=1;
  if(hasRelic('thorncrown')) p.thorns+=2;
  if(hasRelic('widowveil')) enemies.forEach(e=>e.weak+=1);
  if(hasRelic('leviathantooth')&&(kind==='elite'||kind==='boss')) enemies.forEach(e=>e.vuln+=2);
  S.firstAttackBonus=hasRelic('bellmetal')?8:0;
  S.log=[kind==='boss'?'VESSKAR rises. The ledger opens to your name.'
    :kind==='elite'?'An elite blocks the landing. A relic glints behind it.'
    :'The drowned city objects to your map.'];
  S.banner=kind==='boss'?{big:'VESSKAR',sub:'The Drowned Ledger · Floor 15 · Phase I'}
    :kind==='elite'?{big:'ELITE',sub:enemies[0].name+' · relic reward'}:null;
  if(kind==='boss') SFX.boss();
  S.screen='combat';
  startPlayerTurn(true);
}
function startPlayerTurn(first=false){
  const c=S.combat,p=S.player;
  c.turn++; S.stats.turns++;
  if(!first) p.block=0;
  c.energy=c.maxEnergy+(first&&hasRelic('stormjar')?1:0);
  if(p.regen>0){p.hp=Math.min(p.maxhp,p.hp+p.regen);S.log.unshift(`Regen heals ${p.regen}.`);}
  const extra=(first&&hasRelic('inkwell')?1:0)+(p.drawPerTurn||0);
  drawCards(S,5+extra,rng); SFX.draw();
  S.log.unshift(`— Turn ${c.turn}: ${c.energy} energy, hand of ${c.hand.length}. Read the intents.`);
  render();
}
function needsTarget(inst){
  const fx=cardFx(inst),d=cardDef(inst);
  return !fx.all && d.type!=='Power' && (fx.dmg||fx.rot||fx.vuln||fx.weak);
}
function addFloat(uid,text,cls){ (S.floats[uid]=S.floats[uid]||[]).push({text,cls});
  setTimeout(()=>{ if(S.floats[uid]){S.floats[uid]=S.floats[uid].filter(f=>f.text!==text); if(S.screen==='combat')render();} },1100); }

async function playCard(inst,target=null){
  const c=S.combat,d=cardDef(inst),fx=cardFx(inst),p=S.player;
  if(S.busy||c.energy<d.cost) return;
  c.energy-=d.cost; S.stats.cardsPlayed++;
  c.hand=c.hand.filter(h=>h.uid!==inst.uid);
  (fx.exhaust?c.exhaust:c.discard).push(inst);
  S.selected=null; SFX.card();
  const targets=fx.all?livingEnemies(S):(target?[target]:[]);
  if(fx.selfDmg){p.hp-=fx.selfDmg;addFloat('hero','-'+fx.selfDmg);SFX.hurt();}
  if(fx.maxhp){p.maxhp+=fx.maxhp;p.hp+=fx.maxhp;}
  if(fx.str)p.str+=fx.str;
  if(fx.dex)p.dex+=fx.dex;
  if(fx.thorns)p.thorns+=fx.thorns;
  if(fx.regen)p.regen+=fx.regen;
  if(fx.drawPerTurn)p.drawPerTurn=(p.drawPerTurn||0)+fx.drawPerTurn;
  if(fx.block){const g=gainBlock(S,fx.block);addFloat('hero','⛨ '+g,'blockn');SFX.block();}
  if(fx.heal){p.hp=Math.min(p.maxhp,p.hp+fx.heal);addFloat('hero','+'+fx.heal,'heal');SFX.heal();}
  if(fx.energy)c.energy+=fx.energy;
  for(const e of targets){
    if(fx.vuln)e.vuln+=fx.vuln;
    if(fx.weak)e.weak+=fx.weak;
    if(fx.rot)e.rot+=fx.rot;
  }
  if(fx.dmg){
    const hits=fx.hits||1;
    for(let h=0;h<hits;h++){
      for(const e of targets){
        if(e.dead)continue;
        let raw=fx.dmg+(fx.blockDmg?Math.max(0,p.block-fx.dmg):0);
        if(S.firstAttackBonus){raw+=S.firstAttackBonus;S.firstAttackBonus=0;
          S.log.unshift('Bell Metal rings: +8 damage.');}
        const dealt=hitEnemy(S,e,raw,{fromCard:true});
        S.stats.damage+=dealt; addFloat(e.uid,'-'+dealt);
        if(dealt>=16)SFX.bigHit();else SFX.hit();
        if(e.dead){S.stats.kills++;S.log.unshift(`${e.name} is erased from the map.`);SFX.death();}
      }
      render(); await wait(hits>1?260:120);
    }
  }
  if(fx.draw){drawCards(S,fx.draw,rng);SFX.draw();}
  S.log.unshift(`You play ${d.name}${inst.upgraded?'+':''}${target?' on '+target.name:''}.`);
  render();
  checkCombatEnd();
}
function checkCombatEnd(){
  if(S.screen!=='combat')return true;
  if(S.player.hp<=0){gameOver();return true;}
  if(livingEnemies(S).length===0){combatWon();return true;}
  return false;
}
async function endTurn(){
  if(S.busy||S.screen!=='combat')return;
  S.busy=true; S.selected=null; S.banner=null;
  const c=S.combat;
  c.discard.push(...c.hand.splice(0));
  S.log.unshift('You end your turn. The tide answers.');
  render(); await wait(420);
  for(const line of tickRot(S)){S.log.unshift(line);}
  render(); await wait(380);
  if(checkCombatEnd()){S.busy=false;return;}
  for(const e of livingEnemies(S)){
    const res=enemyActs(S,e);
    S.log.unshift(res.text);
    if(res.kind==='attack'){addFloat('hero','-'+(res.dmg||0));SFX.hurt();}
    else if(res.kind==='defend')SFX.block(); else SFX.select();
    render(); await wait(680);
    if(checkCombatEnd()){S.busy=false;return;}
  }
  decayStatuses(S);
  S.busy=false;
  startPlayerTurn();
}
function combatWon(){
  const kind=S.combat.kind;
  let gold=kind==='boss'?180:kind==='elite'?ri(55,80):ri(18,34);
  if(hasRelic('gildedhook'))gold=Math.round(gold*1.25);
  S.gold+=gold;
  if(hasRelic('tidepearl'))S.player.hp=Math.min(S.player.maxhp,S.player.hp+3);
  const n=hasRelic('archiveseal')?4:3;
  S.reward={kind,gold,cards:draftPool(rng,n,kind!=='combat'),
    potion:rng()<0.45?pick(POTIONS).id:null,
    relic:(kind==='elite'||kind==='boss')?randomRelic():null};
  S.banner=null; S.screen='reward'; SFX.victory(); SFX.coin();
  S.log.unshift(`Victory. +${gold} gold. Choose a card for your deck.`);
  render();
}
function gameOver(){
  S.screen='gameover'; S.banner=null; clearSave(); SFX.death(); render();
}
function completeNode(){
  const node=nodeById(S.map,S.pendingNode);
  if(node){node.done=true;S.currentNode=node.id;}
  S.pendingNode=null; S.combat=null; S.reward=null; S.shop=null; S.event=null;
  S.elapsed+=Math.floor((Date.now()-S.startedAt)/1000); S.startedAt=Date.now();
  S.screen='map'; saveRun(); render();
}

/* ---------------- node entry ---------------- */
function enterNode(id){
  const node=nodeById(S.map,id);
  if(!node||!availableNodes().has(id))return;
  S.pendingNode=id; S.floor=node.floor+1; S.banner=null; SFX.select();
  if(node.type==='combat'||node.type==='elite'||node.type==='boss') startCombat(node.type);
  else if(node.type==='shop'){makeShop();S.screen='shop';render();}
  else if(node.type==='rest'){S.screen='rest';render();}
  else if(node.type==='event'){S.event=pick(EVENTS);S.screen='event';render();}
  else if(node.type==='treasure'){
    S.reward={kind:'treasure',gold:ri(30,60),cards:[],potion:pick(POTIONS).id,relic:randomRelic()};
    S.gold+=S.reward.gold; S.screen='reward'; SFX.coin(); render();
  }
}
function makeShop(){
  const discount=hasRelic('mooncoin')?0.8:1;
  const price=base=>Math.round(base*discount);
  S.shop={
    cards:draftPool(rng,4).map(id=>({id,price:price(CARD_BY_ID[id].rarity==='Rare'?150:CARD_BY_ID[id].rarity==='Uncommon'?85:55),sold:false})),
    relic:randomRelic(),relicPrice:price(160),relicSold:false,
    potion:pick(POTIONS).id,potionPrice:price(45),potionSold:false,
    removePrice:price(75),removed:false};
}
function applyEventFx(fx){
  const p=S.player;
  if(fx.gold)S.gold=Math.max(0,S.gold+fx.gold);
  if(fx.selfDmg)p.hp-=fx.selfDmg;
  if(fx.heal)p.hp=Math.min(p.maxhp,p.hp+fx.heal);
  if(fx.maxhp){p.maxhp+=fx.maxhp;if(fx.maxhp>0)p.hp+=fx.maxhp;p.hp=Math.min(p.hp,p.maxhp);}
  if(fx.relic){const r=randomRelic();if(r)gainRelic(r);}
  if(fx.rareCard){const rares=CARDS.filter(c=>c.rarity==='Rare');S.deck.push(cardInstance(pick(rares).id));}
  if(fx.card)S.deck.push(cardInstance(fx.card));
  if(fx.potions)for(let i=0;i<fx.potions;i++)if(S.potions.length<3)S.potions.push(pick(POTIONS).id);
  if(fx.upgradeRandom){const cands=S.deck.filter(c=>!c.upgraded);
    if(cands.length){const c=pick(cands);c.upgraded=true;S.log.unshift(`${cardDef(c).name} upgraded.`);}}
  if(fx.removeCard){S.modal={kind:'remove'};render();return;}
  if(p.hp<=0){gameOver();return;}
  completeNode();
}
function usePotion(i){
  const id=S.potions[i]; if(!id)return;
  if(S.screen!=='combat'&&id!=='heal'){S.log.unshift('That potion is for combat.');render();return;}
  S.potions.splice(i,1); SFX.potion();
  const p=S.player;
  if(id==='heal'){p.hp=Math.min(p.maxhp,p.hp+16);addFloat('hero','+16','heal');}
  if(S.screen==='combat'){
    if(id==='energy')S.combat.energy+=2;
    if(id==='block'){const g=gainBlock(S,14);addFloat('hero','⛨ '+g,'blockn');}
    if(id==='strength')p.str+=2;
    if(id==='draw')drawCards(S,3,rng);
    if(id==='bomb'){for(const e of livingEnemies(S)){const d=hitEnemy(S,e,18,{});addFloat(e.uid,'-'+d);
      if(e.dead){S.stats.kills++;}}SFX.bigHit();}
  }
  S.log.unshift(`You use ${POTION_BY_ID[id].name}.`);
  render(); checkCombatEnd();
}

/* ---------------- screens ---------------- */
function titleHTML(){
  const hasSave=!!localStorage.getItem('tidewrack-save');
  return `<div class="scene">${backdropHTML()}<div class="center">
    <div class="title"><div class="over">A ROGUELIKE DECKBUILDER</div>
    <h1>TIDEWRACK<br>COVENANT</h1>
    <div class="tag">You are Mara, lantern-cartographer of a city that only exists at low tide.<br>
    Draft a deck, read every intent, and erase Vesskar from the map — before the water returns.</div></div>
    <div class="scope">
      <div><b>50</b><small>CARDS TO DRAFT</small></div>
      <div><b>12</b><small>FOES + ELITES</small></div>
      <div><b>16</b><small>RELICS</small></div>
      <div><b>15</b><small>FLOORS · BRANCHING MAP</small></div>
      <div><b>6</b><small>POTIONS</small></div>
      <div><b>3</b><small>ACTS TO CONQUER</small></div>
    </div>
    <button class="bigbtn" data-act="newrun">⚓ BEGIN THE DESCENT</button>
    ${hasSave?`<button class="ghostbtn" data-act="continue">Continue saved run</button>`:''}
    <div class="howto">
      <div><h3>🂠 Build the deck</h3>Win fights, draft 1 of 3 cards, buy at shops, upgrade at rest sites, remove weak cards. Every run drafts differently.</div>
      <div><h3>⚔ Read the intents</h3>Every enemy telegraphs its next move — attack numbers, Block, buffs, Rot. Spend your 3 Energy to answer the threat that matters.</div>
      <div><h3>🗺 Choose the road</h3>Elites pay relics, shops fix decks, events gamble. The map ends at Vesskar, who enrages at half health. Keys 1–9 play cards, E ends turn.</div>
    </div>
  </div></div>`;
}
function mapScreenHTML(){
  const avail=availableNodes();
  const counts=deckCounts(S.deck);
  const legend=Object.values(NODE_META).map(m=>`<li>${m.icon} ${m.label}</li>`).join('');
  return `<div class="scene">${backdropHTML()}${hudHTML(S)}
  <div class="mapwrap">${mapHTML(S,avail)}
    <div class="mapside">
      <div class="sidecard"><h3>🗺 Act ${S.act} — The Drowned City</h3>
        <p>${S.currentNode?'Choose a glowing room on the road ahead. Gold roads are open; the boss waits at floor 15.'
          :'Choose your landing room on floor 1. Every road ends at Vesskar.'}</p>
        <ul class="legend">${legend}</ul></div>
      <div class="sidecard"><h3>🂠 Your deck (${S.deck.length})</h3>
        <div class="decklist">${counts.map(([n,c])=>`<b>${c}×</b> ${esc(n)}`).join('<br>')}</div></div>
      <div class="sidecard"><h3>♜ Relics (${S.relics.length})</h3>
        <p>${S.relics.map(id=>RELIC_BY_ID[id].icon+' '+esc(RELIC_BY_ID[id].name)).join(' · ')||'None yet — hunt elites.'}</p></div>
      <div class="sidecard"><h3>⚓ This act</h3>
        <p>${S.map.flat().length} rooms charted · ${S.map.flat().filter(n=>n.done).length} cleared ·
        ${S.map.flat().filter(n=>n.type==='elite').length} elites · ${S.map.flat().filter(n=>n.type==='shop').length} shops ·
        ${S.map.flat().filter(n=>n.type==='rest').length} rests · boss on floor 15.
        Act ${S.act} of 3 — clear Vesskar to descend.</p></div>
    </div>
  </div>${scopeStripHTML()}</div>`;
}
function combatHTML(){
  const c=S.combat,p=S.player;
  const sel=c.hand.find(h=>h.uid===S.selected);
  const hand=c.hand.map((inst,i)=>{
    const n=c.hand.length, mid=(n-1)/2;
    return cardHTML(inst,{rot:(i-mid)*2.6,lift:Math.abs(i-mid)*3.5,key:i+1,
      selected:S.selected===inst.uid,unaffordable:cardDef(inst).cost>c.energy});
  }).join('');
  const orbs=Array.from({length:Math.max(c.maxEnergy,c.energy)},(_,i)=>
    `<div class="orb ${i<c.energy?'on':''}"></div>`).join('');
  return `<div class="scene">${backdropHTML()}${hudHTML(S)}
  <div class="log"><h4>⚓ CAPTAIN'S LOG</h4>${S.log.slice(0,6).map(l=>`<div>${esc(l)}</div>`).join('')}</div>
  ${S.banner?`<div class="banner"><div class="big">${esc(S.banner.big)}</div><div class="sub">${esc(S.banner.sub)}</div></div>`:''}
  ${sel?`<div class="hint">Choose a target for ${esc(cardDef(sel).name)} — or press Esc</div>`:''}
  <div class="stage">
    ${heroHTML(S,S.floats.hero)}
    <div class="enemies">${c.enemies.map(e=>enemyHTML(e,!!sel,S.floats[e.uid])).join('')}</div>
  </div>
  ${planHTML(S)}
  <div class="handwrap"><div class="handrow">
    <div class="pile" data-act="pile" data-pile="draw"><div class="stack">🂠</div><b>${c.draw.length}</b><small>DRAW PILE</small></div>
    <div class="energy"><div class="orbs">${orbs}</div><div class="enum">${c.energy} / ${c.maxEnergy}</div><small>ENERGY</small></div>
    <div class="hand">${hand||'<div style="color:#9fb6c9;font-weight:700;padding-bottom:80px">Hand empty — end your turn (E)</div>'}</div>
    <div class="pile discard" data-act="pile" data-pile="discard"><div class="stack">♻</div><b>${c.discard.length}</b><small>DISCARD</small></div>
    <div class="pile exhaust" data-act="pile" data-pile="exhaust"><div class="stack">🔥</div><b>${c.exhaust.length}</b><small>EXHAUST</small></div>
    <div class="endturn"><button data-act="endturn" ${S.busy?'disabled':''}>END TURN ➤</button>
      <small>Turn ${c.turn} · Floor ${S.floor}/15 · key E</small></div>
  </div></div>${scopeStripHTML()}</div>`;
}
function rewardHTML(){
  const r=S.reward;
  const cards=r.cards.map(id=>`<div>${cardHTML(cardInstance(id),{act:'rewardcard'})}</div>`).join('');
  return `<div class="scene">${backdropHTML()}${hudHTML(S)}<div class="center">
   <div class="panel"><h2>${r.kind==='boss'?'🐋 VESSKAR IS ERASED':r.kind==='treasure'?'✦ TREASURE':'⚔ VICTORY'} — +${r.gold} GOLD</h2>
   <div class="sub">${r.cards.length?'Draft one card into your deck ('+S.deck.length+' cards). Drafting is how runs diverge — take the card your deck is missing.':'The tide leaves gifts.'}
   ${r.relic?` Relic found: <b style="color:#fde68a">${RELIC_BY_ID[r.relic].icon} ${esc(RELIC_BY_ID[r.relic].name)}</b> — ${esc(RELIC_BY_ID[r.relic].text)}`:''}
   ${r.potion?` Potion: <b style="color:#5eead4">${POTION_BY_ID[r.potion].icon} ${esc(POTION_BY_ID[r.potion].name)}</b>.`:''}</div>
   <div class="choices">${cards}</div>
   <div style="text-align:center"><button class="ghostbtn" data-act="skipreward">${r.cards.length?'Skip card — keep the deck lean':'Take everything & continue'} ➤</button></div>
   </div></div></div>`;
}
function shopHTML(){
  const sh=S.shop;
  const cards=sh.cards.map((it,i)=>it.sold
    ?`<div class="shopitem" style="opacity:.35"><div class="reliccard"><div class="ric">✓</div><h3>SOLD</h3></div></div>`
    :`<div class="shopitem">${cardHTML(cardInstance(it.id),{act:'shopcard'})}
       <div class="price ${S.gold<it.price?'cant':''}">🪙 ${it.price}</div></div>`).join('');
  const relic=sh.relic&&!sh.relicSold?`<div class="shopitem">
    <div class="reliccard" data-act="shoprelic"><div class="ric">${RELIC_BY_ID[sh.relic].icon}</div>
    <h3>${esc(RELIC_BY_ID[sh.relic].name)}</h3><p>${esc(RELIC_BY_ID[sh.relic].text)}</p></div>
    <div class="price ${S.gold<sh.relicPrice?'cant':''}">🪙 ${sh.relicPrice}</div></div>`:'';
  const potion=!sh.potionSold?`<div class="shopitem">
    <div class="reliccard" data-act="shoppotion" style="background:linear-gradient(165deg,#ccfbf1,#2dd4bf 60%,#0f766e)">
    <div class="ric">${POTION_BY_ID[sh.potion].icon}</div><h3>${esc(POTION_BY_ID[sh.potion].name)}</h3>
    <p>${esc(POTION_BY_ID[sh.potion].text)}</p></div>
    <div class="price ${S.gold<sh.potionPrice?'cant':''}">🪙 ${sh.potionPrice}</div></div>`:'';
  return `<div class="scene">${backdropHTML()}${hudHTML(S)}<div class="center">
   <div class="panel"><h2>⚖ THE SALVAGE MARKET</h2>
   <div class="sub">“Everything the tide took, priced to move.” You have 🪙 ${S.gold} · deck of ${S.deck.length} cards.</div>
   <div class="shopgrid">${cards}${relic}${potion}</div>
   <div class="shopstock">
     <div><b>${sh.cards.filter(it=>!it.sold).length+(sh.relic&&!sh.relicSold?1:0)+(!sh.potionSold?1:0)}</b><small>ITEMS IN STOCK</small></div>
     <div><b>🪙 ${Math.min(...sh.cards.filter(it=>!it.sold).map(it=>it.price),sh.potionPrice)}</b><small>CHEAPEST BUY</small></div>
     <div><b>🪙 ${S.gold}</b><small>YOUR GOLD · DECK ${S.deck.length}</small></div>
     <div><b>${S.relics.length}/16</b><small>RELICS COLLECTED</small></div>
     <div><b>${S.potions.length}/3</b><small>POTION SLOTS FULL</small></div>
   </div>
   <div style="text-align:center">
     ${sh.removed?'':`<button class="ghostbtn" data-act="shopremove">✂ Remove a card from your deck — 🪙 ${sh.removePrice}</button>`}
     <button class="bigbtn" data-act="leaveshop" style="font-size:19px;padding:12px 34px">LEAVE ➤</button>
   </div></div></div>${scopeStripHTML()}</div>`;
}
function restHTML(){
  const healAmt=Math.floor(S.player.maxhp*0.3);
  return `<div class="scene">${backdropHTML()}${hudHTML(S)}<div class="center">
   <div class="panel" style="max-width:760px"><div class="eventicon">♨</div>
   <h2>REST — THE LANTERN ROOM</h2>
   <div class="sub">Floor ${S.floor}/15 · HP ${S.player.hp}/${S.player.maxhp}. One choice, then the tide moves.</div>
   <button class="choicebtn" data-act="restheal">🛏 Sleep — heal ${healAmt} HP (30% of max)</button>
   <button class="choicebtn" data-act="restupgrade">🔨 Smith — upgrade a card in your deck (+damage / +Block / +effects, forever)</button>
   ${hasRelic('captainskey')?`<button class="choicebtn" data-act="restgold">🗝 Captain's Key — salvage 40 gold</button>`:''}
   </div></div></div>`;
}
function eventHTML(){
  const ev=S.event;
  return `<div class="scene">${backdropHTML()}${hudHTML(S)}<div class="center">
   <div class="panel" style="max-width:820px"><div class="eventicon">${ev.icon}</div>
   <h2>${esc(ev.title)}</h2><p class="eventtext">${esc(ev.text)}</p>
   ${ev.choices.map((ch,i)=>`<button class="choicebtn" data-act="eventchoice" data-i="${i}">${esc(ch.label)}</button>`).join('')}
   </div></div></div>`;
}
function endHTML(won){
  const score=S.floor*100+S.gold+S.stats.kills*35+S.deck.length*10+(won?1000:0);
  return `<div class="scene">${backdropHTML()}<div class="center">
   <div class="title"><div class="over">${won?'THE COVENANT IS KEPT':'THE TIDE TAKES ANOTHER'}</div>
   <h1 style="font-size:64px">${won?'🏮 ACT '+S.act+' COMPLETE':'🌊 GAME OVER'}</h1>
   <div class="tag">${won?'Vesskar is erased. The city holds its breath — a deeper act waits below.'
     :'Your lantern goes out on floor '+S.floor+'. The map keeps what it caught.'}</div></div>
   <div class="stats">
     <div><b>${S.floor}/15</b><small>FLOOR REACHED</small></div>
     <div><b>${S.stats.kills}</b><small>FOES ERASED</small></div>
     <div><b>${S.stats.cardsPlayed}</b><small>CARDS PLAYED</small></div>
     <div><b>${S.stats.damage}</b><small>DAMAGE DEALT</small></div>
     <div><b>${S.deck.length}</b><small>DECK SIZE</small></div>
     <div><b>${S.relics.length}</b><small>RELICS</small></div>
     <div><b>${fmtTime(S.elapsed+Math.floor((Date.now()-S.startedAt)/1000))}</b><small>RUN TIME</small></div>
     <div><b>${score}</b><small>SCORE</small></div>
   </div>
   ${won&&S.act<3?`<button class="bigbtn" data-act="nextact">⬇ DESCEND TO ACT ${S.act+1}</button>`:''}
   <button class="${won&&S.act<3?'ghostbtn':'bigbtn'}" data-act="newrun">⚓ NEW RUN — NEW DECK, NEW MAP</button>
  </div></div>`;
}
function modalHTML(){
  if(!S.modal)return'';
  const m=S.modal;
  let title='',cards=[];
  if(m.kind==='deck'){title=`🂠 YOUR DECK — ${S.deck.length} cards`;cards=S.deck;}
  if(m.kind==='pile'){title={draw:'🂠 DRAW PILE',discard:'♻ DISCARD PILE',exhaust:'🔥 EXHAUST PILE'}[m.pile];
    cards=S.combat?S.combat[m.pile]:[];}
  if(m.kind==='upgrade'){title='🔨 CHOOSE A CARD TO UPGRADE';cards=S.deck.filter(c=>!c.upgraded);}
  if(m.kind==='remove'){title='✂ CHOOSE A CARD TO REMOVE FOREVER';cards=S.deck;}
  const act=m.kind==='upgrade'?'upgradecard':m.kind==='remove'?'removecard':'noop';
  return `<div class="modal"><div class="panel"><h2>${title}</h2>
   <div class="sub">${cards.length} card${cards.length===1?'':'s'}${m.kind==='pile'?' (order hidden — draws are random)':''}</div>
   <div class="deckgrid">${cards.map(inst=>cardHTML(inst,{act})).join('')||'<p>No cards here.</p>'}</div>
   <div style="text-align:center"><button class="ghostbtn" data-act="closemodal">Close (Esc)</button></div>
  </div></div>`;
}
function render(){
  if(!S){app.innerHTML=titleHTML();return;}
  S.elapsed+=0; // timer read live in HUD via startedAt offset below
  const hudElapsed=S.elapsed+Math.floor((Date.now()-S.startedAt)/1000);
  const keep=S.elapsed; S.elapsed=hudElapsed;
  let html='';
  if(S.screen==='title')html=titleHTML();
  else if(S.screen==='map')html=mapScreenHTML();
  else if(S.screen==='combat')html=combatHTML();
  else if(S.screen==='reward')html=rewardHTML();
  else if(S.screen==='shop')html=shopHTML();
  else if(S.screen==='rest')html=restHTML();
  else if(S.screen==='event')html=eventHTML();
  else if(S.screen==='victory')html=endHTML(true);
  else if(S.screen==='gameover')html=endHTML(false);
  S.elapsed=keep;
  app.innerHTML=html+modalHTML();
}

/* ---------------- input ---------------- */
app.addEventListener('click',async ev=>{
  const el=ev.target.closest('[data-act]'); if(!el)return;
  const act=el.dataset.act;
  if(act==='newrun'){clearSave();newRun();S.screen='map';SFX.turn();render();}
  else if(act==='continue'){if(loadRun())render();}
  else if(act==='nextact'){
    S.act++;S.floor=0;S.map=generateMap(rng,S.act);S.currentNode=null;S.pendingNode=null;
    S.player.hp=Math.min(S.player.maxhp,S.player.hp+Math.floor(S.player.maxhp*0.3));
    S.screen='map';saveRun();render();}
  else if(act==='node')enterNode(el.dataset.id);
  else if(act==='mute'){S.muted=SFX.toggleMute();render();}
  else if(act==='deck'){if(S){S.modal={kind:'deck'};render();}}
  else if(act==='mapview'){if(S&&S.screen!=='combat'){S.screen='map';render();}
    else if(S){S.log.unshift('No map mid-combat — finish the fight.');render();}}
  else if(act==='pile'){S.modal={kind:'pile',pile:el.dataset.pile};render();}
  else if(act==='closemodal'){S.modal=null;render();}
  else if(act==='potion')usePotion(+el.dataset.i);
  else if(act==='card'){
    const inst=S.combat.hand.find(h=>h.uid===el.dataset.uid); if(!inst)return;
    if(cardDef(inst).cost>S.combat.energy){S.log.unshift(`Not enough Energy for ${cardDef(inst).name}.`);render();return;}
    if(needsTarget(inst)&&livingEnemies(S).length>1){S.selected=inst.uid;SFX.select();render();}
    else playCard(inst,livingEnemies(S)[0]||null);
  }
  else if(act==='enemy'){
    if(!S.selected)return;
    const inst=S.combat.hand.find(h=>h.uid===S.selected);
    const target=S.combat.enemies.find(e=>e.uid===el.dataset.uid);
    if(inst&&target&&!target.dead)playCard(inst,target);
  }
  else if(act==='endturn')endTurn();
  else if(act==='rewardcard'||act==='skipreward'){
    if(act==='rewardcard'){S.deck.push(cardInstance(el.dataset.id));
      S.log.unshift(`${CARD_BY_ID[el.dataset.id].name} drafted into your deck (${S.deck.length} cards).`);SFX.card();}
    if(S.reward.relic)gainRelic(S.reward.relic);
    if(S.reward.potion&&S.potions.length<3)S.potions.push(S.reward.potion);
    if(S.reward.kind==='boss'){const node=nodeById(S.map,S.pendingNode);
      if(node){node.done=true;S.currentNode=node.id;}S.screen='victory';SFX.victory();render();}
    else completeNode();
  }
  else if(act==='shopcard'){
    const it=S.shop.cards.find(c=>c.id===el.dataset.id&&!c.sold);
    if(it&&S.gold>=it.price){S.gold-=it.price;it.sold=true;S.deck.push(cardInstance(it.id));SFX.coin();}
    render();}
  else if(act==='shoprelic'){
    if(S.gold>=S.shop.relicPrice){S.gold-=S.shop.relicPrice;gainRelic(S.shop.relic);S.shop.relicSold=true;SFX.coin();}
    render();}
  else if(act==='shoppotion'){
    if(S.gold>=S.shop.potionPrice&&S.potions.length<3){S.gold-=S.shop.potionPrice;
      S.potions.push(S.shop.potion);S.shop.potionSold=true;SFX.coin();}
    render();}
  else if(act==='shopremove'){
    if(S.gold>=S.shop.removePrice){S.gold-=S.shop.removePrice;S.shop.removed=true;S.modal={kind:'remove'};}
    render();}
  else if(act==='leaveshop')completeNode();
  else if(act==='restheal'){S.player.hp=Math.min(S.player.maxhp,S.player.hp+Math.floor(S.player.maxhp*0.3));SFX.heal();completeNode();}
  else if(act==='restgold'){S.gold+=40;SFX.coin();completeNode();}
  else if(act==='restupgrade'){S.modal={kind:'upgrade'};render();}
  else if(act==='upgradecard'){
    const inst=S.deck.find(c=>c.uid===el.dataset.uid);
    if(inst){inst.upgraded=true;S.log.unshift(`${cardDef(inst).name}+ forged.`);SFX.heal();}
    S.modal=null;completeNode();}
  else if(act==='removecard'){
    const inst=S.deck.find(c=>c.uid===el.dataset.uid);
    if(inst){S.deck=S.deck.filter(c=>c.uid!==inst.uid);
      S.log.unshift(`${cardDef(inst).name} removed from your deck.`);}
    S.modal=null;
    if(S.screen==='event'||S.screen==='shop')completeNode(); else render();}
  else if(act==='eventchoice')applyEventFx(S.event.choices[+el.dataset.i].fx);
});
document.addEventListener('keydown',ev=>{
  if(!S)return;
  if(ev.key==='Escape'){if(S.modal){S.modal=null;render();}else if(S.selected){S.selected=null;render();}}
  if(S.screen!=='combat'||S.modal)return;
  if(ev.key==='e'||ev.key==='E'||ev.key===' '){ev.preventDefault();endTurn();}
  const n=parseInt(ev.key,10);
  if(n>=1&&n<=9){
    const inst=S.combat.hand[n-1]; if(!inst)return;
    if(cardDef(inst).cost>S.combat.energy)return;
    if(needsTarget(inst)&&livingEnemies(S).length>1){S.selected=inst.uid;render();}
    else playCard(inst,livingEnemies(S)[0]||null);
  }
});

/* ---------------- staged scenes for screenshots (real game states) ---------------- */
function enrichRun(){
  newRun();
  S.act=1;S.floor=8;S.gold=214;S.elapsed=754;S.startedAt=Date.now();
  S.player.hp=54;S.player.maxhp=84;
  S.deck=['lash','lash','ward','ward','chart','ember','gaff','breaker','doubleknot','rustnail',
    'tidewall','survey','maelstrom','stormglass','careen','lantern','harpoon','fogbank']
    .map((id,i)=>cardInstance(id,i%5===2));
  S.relics=['brasscompass','stormjar','tidepearl','emberheart','archiveseal'];
  S.potions=['heal','bomb','energy'];
  // walk a path down the map so done/available states are real
  let cur=S.map[0][1]; cur.done=true; S.currentNode=cur.id;
  for(let f=1;f<7;f++){const nxt=nodeById(S.map,cur.next[0]);nxt.done=true;S.currentNode=nxt.id;cur=nxt;}
  S.stats={kills:11,cardsPlayed:63,damage:412,turns:19};
}
function stageCombat(kind,handIds,setup){
  enrichRun(); S.pendingNode=null;
  startCombat(kind);
  const c=S.combat;
  c.hand=handIds.map((id,i)=>cardInstance(id,i===1));
  c.draw=S.deck.slice(0,9).map(x=>({...x}));
  c.discard=S.deck.slice(9,14).map(x=>({...x}));
  c.exhaust=[cardInstance('ember')];
  c.energy=3;c.maxEnergy=3;c.turn=4;
  setup&&setup(c);
  S.banner=null; render();
}
const scene=params.get('scene');
if(scene==='cover'){
  seed=424242;
  stageCombat('elite',['maelstrom','stormglass','tidewall','doubleknot','lantern','harpoon'],c=>{
    const [elite,second]=c.enemies;
    elite.hp=Math.round(elite.maxhp*0.62); elite.vuln=2; elite.rot=3; elite.str=3; elite.moveIdx=1;
    if(second){second.hp=Math.round(second.maxhp*0.8);second.weak=1;second.block=8;}
    S.player.block=11;S.player.str=2;S.player.dex=1;
    S.floats={[elite.uid]:[{text:'-18'}],hero:[{text:'⛨ 11',cls:'blockn'}]};
    S.log=['You play Maelstrom — 5×2 to ALL, Vulnerable makes it bite.',
      'Harbour Widow telegraphs Net Haul: 15 damage. Block or kill first.',
      'Rot ticks for 3. Lantern Ember exhausted.','Turn 4: 3 energy, hand of 6. Read the intents.',
      'Elite reward: a relic waits behind the Widow.'];
  });
}else if(scene==='boss'){
  seed=777;
  enrichRun(); S.floor=15; S.gold=96; S.player.hp=41;
  startCombat('boss');
  const c=S.combat,[boss,hound]=c.enemies;
  boss.hp=96;boss.maxhp=190;boss.phase=2;boss.str=7;boss.vuln=1;boss.rot=4;boss.moveIdx=2;
  if(hound){hound.hp=17;hound.weak=2;}
  c.hand=['kraken','aegis','tidepact','breaker','chart','glassknife'].map((id,i)=>cardInstance(id,i===0));
  c.draw=S.deck.slice(0,7).map(x=>({...x}));c.discard=S.deck.slice(7,13).map(x=>({...x}));
  c.exhaust=[cardInstance('flare'),cardInstance('ember')];c.energy=3;c.turn=7;
  S.player.block=9;S.player.str=3;S.player.weak=1;
  S.banner={big:'VESSKAR ENRAGES',sub:'Phase II · 96/190 HP · Three Tides incoming: 15×3'};
  S.floats={[boss.uid]:[{text:'-24'}]};
  S.log=['Kraken’s Handshake+ lands 10×3. Vesskar crosses half health.',
    'Intent: Three Tides 15×3 — Aegis of the Shoals answers it.',
    'Rot 4 ticks at end of turn. The hound is Weak.','Turn 7 of the boss fight.'];
  render();
}else if(scene==='map'){
  seed=31337; enrichRun(); S.screen='map'; render();
}else if(scene==='shop'){
  seed=2026; enrichRun(); S.floor=10; makeShop();
  S.shop.cards=[{id:'leviathan',price:150,sold:false},{id:'maelstrom',price:85,sold:false},
    {id:'thornreef',price:85,sold:false},{id:'glassknife',price:85,sold:false}];
  S.shop.relic='mooncoin'; S.screen='shop'; render();
}else{
  S=null; render();
}
