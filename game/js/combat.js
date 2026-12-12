// combat.js — pure-ish combat arithmetic: damage, block, status, intents resolving.
// State shape is owned by main.js; these helpers mutate it and report what happened.
export function shuffle(arr, rng){
  for(let i=arr.length-1;i>0;i--){ const j=Math.floor(rng()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; }
  return arr;
}
// Damage from the player to one enemy. Returns HP actually lost.
export function hitEnemy(state, enemy, raw, opts={}){
  if(enemy.dead) return 0;
  let dmg = raw + (opts.fromCard ? state.player.str : 0);
  if(enemy.vuln>0) dmg = Math.floor(dmg*1.5);
  dmg = Math.max(0,dmg);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked; dmg -= blocked;
  enemy.hp -= dmg; enemy.flash = Date.now();
  if(enemy.hp<=0){ enemy.hp=0; enemy.dead=true; }
  // Boss phase change at half health: enrage once.
  if(enemy.def.boss && !enemy.dead && enemy.phase===1 && enemy.hp<=enemy.maxhp/2){
    enemy.phase=2; enemy.str+=4; enemy.block+=15;
    state.banner={big:'VESSKAR ENRAGES',sub:'Phase II — +4 Strength, the ledger bleeds ink'};
    state.log.unshift('Vesskar crosses half health and ENRAGES (+4 STR).');
  }
  return dmg;
}
// Damage from an enemy (or the world) to the player. Returns HP actually lost.
export function hitPlayer(state, raw, source=null){
  const p=state.player;
  let dmg=Math.max(0,raw);
  const blocked=Math.min(p.block,dmg);
  p.block-=blocked; dmg-=blocked;
  p.hp-=dmg;
  if(source && p.thorns>0 && !source.dead){
    hitEnemy(state,source,p.thorns,{});
    state.log.unshift(`Thorns deal ${p.thorns} back to ${source.name}.`);
  }
  return dmg;
}
export function gainBlock(state, amount){
  const p=state.player;
  let gain=amount+p.dex;
  if(p.frail>0) gain=Math.floor(gain*0.75);
  p.block+=Math.max(0,gain);
  return Math.max(0,gain);
}
export function drawCards(state, n, rng){
  const c=state.combat; let drawn=0;
  for(let i=0;i<n;i++){
    if(c.draw.length===0){
      if(c.discard.length===0) break;
      c.draw=shuffle(c.discard.splice(0),rng);
      state.log.unshift('Discard pile reshuffled into the draw pile.');
    }
    if(c.hand.length>=10){ state.log.unshift('Hand is full (10) — draw skipped.'); break; }
    c.hand.push(c.draw.pop()); drawn++;
  }
  return drawn;
}
export function decayStatuses(state){
  const p=state.player;
  if(p.vuln>0)p.vuln--; if(p.weak>0)p.weak--; if(p.frail>0)p.frail--;
  for(const e of state.combat.enemies){
    if(e.vuln>0)e.vuln--; if(e.weak>0)e.weak--;
  }
}
// One enemy takes its telegraphed move. Returns a log line + effect kind for SFX.
export function enemyActs(state, enemy){
  const m=enemy.def.moves[enemy.moveIdx%enemy.def.moves.length];
  enemy.moveIdx++;
  const p=state.player;
  if(m.kind==='attack'){
    let per=m.dmg+enemy.str;
    if(enemy.weak>0) per=Math.floor(per*0.75);
    if(p.vuln>0) per=Math.floor(per*1.5);
    const hits=m.hits||1; let total=0;
    for(let i=0;i<hits;i++) total+=hitPlayer(state,per,enemy);
    return {kind:'attack',text:`${enemy.name} — ${m.label}: ${per}${hits>1?'×'+hits:''} (${total} through Block).`,dmg:total};
  }
  if(m.kind==='defend'){ enemy.block+=m.block;
    return {kind:'defend',text:`${enemy.name} — ${m.label}: gains ${m.block} Block.`}; }
  if(m.kind==='buff'){ enemy.str+=m.str;
    return {kind:'buff',text:`${enemy.name} — ${m.label}: +${m.str} Strength (now ${enemy.str}).`}; }
  if(m.kind==='rot'){ p.rot+=m.rot;
    return {kind:'rot',text:`${enemy.name} — ${m.label}: you gain ${m.rot} Rot.`}; }
  const bits=[];
  if(m.weak){p.weak+=m.weak;bits.push(`${m.weak} Weak`);}
  if(m.vuln){p.vuln+=m.vuln;bits.push(`${m.vuln} Vulnerable`);}
  if(m.frail){p.frail+=m.frail;bits.push(`${m.frail} Frail`);}
  return {kind:'debuff',text:`${enemy.name} — ${m.label}: you gain ${bits.join(', ')}.`};
}
export function tickRot(state){
  const lines=[];
  for(const e of state.combat.enemies){
    if(!e.dead && e.rot>0){
      const d=e.rot; e.hp-=d; e.rot--; e.flash=Date.now();
      if(e.hp<=0){e.hp=0;e.dead=true;}
      lines.push(`Rot deals ${d} to ${e.name}.`);
    }
  }
  const p=state.player;
  if(p.rot>0){ const d=p.rot; p.hp-=d; p.rot--; lines.push(`Rot deals ${d} to you.`); }
  return lines;
}
export function livingEnemies(state){ return state.combat.enemies.filter(e=>!e.dead); }
export function fmtTime(sec){
  const m=Math.floor(sec/60), s=sec%60;
  return `${m}:${String(s).padStart(2,'0')}`;
}
