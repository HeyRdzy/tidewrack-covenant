// render.js — HTML builders for cards, fighters, HUD and the map. No game rules here.
import {cardDef,cardFx,cardText} from './cards.js';
import {intentText} from './enemies.js';
import {RELIC_BY_ID,POTION_BY_ID} from './relics.js';
import {NODE_META} from './map-gen.js';
import {fmtTime} from './combat.js';

export const esc = s => String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const RARITY_COLOR = {Starter:'#cbd5e1',Common:'#e2e8f0',Uncommon:'#93c5fd',Rare:'#f2c14e'};

export function cardHTML(inst, opts={}){
  const d=cardDef(inst), fx=cardFx(inst);
  const rot=opts.rot||0, lift=opts.lift||0;
  const bg=`linear-gradient(165deg,hsl(${d.hue} 72% 88%),hsl(${d.hue} 62% 68%) 55%,hsl(${d.hue} 58% 52%))`;
  const artBg=`radial-gradient(circle at 50% 32%,hsl(${d.hue} 85% 78%),hsl(${d.hue} 70% 38%) 78%)`;
  const cls=['card',opts.selected?'selected':'',opts.unaffordable?'unaffordable':''].join(' ');
  return `<div class="${cls}" data-act="${opts.act||'card'}" data-uid="${inst.uid}" data-id="${inst.id}"
    style="background:${bg};transform:rotate(${rot}deg) translateY(${lift}px)" title="${esc(d.name)} — ${esc(cardText(inst))}">
    <div class="cost">${d.cost}</div>
    ${opts.key?`<div class="key">${opts.key}</div>`:''}
    <div class="cname">${esc(d.name)}${inst.upgraded?'+':''}</div>
    <div class="art" style="background:${artBg}">${d.icon}</div>
    <div class="ctype">${d.type}${fx.exhaust?' · Exhaust':''}</div>
    <div class="ctext">${esc(cardText(inst))}</div>
    <div class="rarity" style="color:${d.rarity==='Rare'?'#78350f':'rgba(11,28,48,.72)'}">◆ ${d.rarity.toUpperCase()} ◆</div>
  </div>`;
}

export function chipsHTML(c, isPlayer){
  const chips=[];
  if(c.block>0) chips.push(`<span class="chip block">⛨ ${c.block} Block</span>`);
  if(c.str) chips.push(`<span class="chip str">▲ ${c.str} Strength</span>`);
  if(isPlayer&&c.dex) chips.push(`<span class="chip dex">◆ ${c.dex} Dexterity</span>`);
  if(isPlayer&&c.thorns) chips.push(`<span class="chip str">♣ ${c.thorns} Thorns</span>`);
  if(isPlayer&&c.regen) chips.push(`<span class="chip dex">✚ ${c.regen} Regen</span>`);
  if(c.vuln>0) chips.push(`<span class="chip vuln">▼ ${c.vuln} Vulnerable</span>`);
  if(c.weak>0) chips.push(`<span class="chip weak">▼ ${c.weak} Weak</span>`);
  if(isPlayer&&c.frail>0) chips.push(`<span class="chip weak">▼ ${c.frail} Frail</span>`);
  if(c.rot>0) chips.push(`<span class="chip rot">☣ ${c.rot} Rot</span>`);
  return chips.length?`<div class="chips">${chips.join('')}</div>`:'';
}

export function enemyHTML(e, targetable, floats){
  const it=intentText(e);
  const pct=Math.max(0,Math.round(e.hp/e.maxhp*100));
  const size=Math.round(118*e.def.scale);
  return `<div class="fighter ${e.dead?'dead':''} ${targetable&&!e.dead?'targetable':''} ${Date.now()-e.flash<380?'flash':''}"
      data-act="enemy" data-uid="${e.uid}">
    ${e.dead?'':`<div class="intent ${it.cls}" title="Next move: ${esc(it.label)}">${it.icon} ${esc(it.text)} <small>${esc(it.label).toUpperCase()}</small></div>`}
    <div class="body" style="font-size:${size}px">${e.def.icon}</div>
    <div class="shadow"></div>
    <div class="nameplate ${e.def.boss?'boss':''}">${esc(e.name)}${e.def.elite?' ♞ ELITE':''}${e.def.boss&&e.phase===2?' · PHASE II':''}</div>
    <div class="ehp"><i style="width:${pct}%"></i><span>${e.hp} / ${e.maxhp} HP</span></div>
    ${chipsHTML(e,false)}
    ${(floats||[]).map(f=>`<div class="floatnum ${f.cls||''}">${esc(f.text)}</div>`).join('')}
  </div>`;
}

export function heroHTML(state, floats){
  const p=state.player, pct=Math.max(0,Math.round(p.hp/p.maxhp*100));
  return `<div class="fighter hero">
    <div class="body">🧙</div>
    <div class="shadow"></div>
    <div class="nameplate">Mara, Lantern-Cartographer</div>
    <div class="ehp"><i style="width:${pct}%"></i><span>${Math.max(0,p.hp)} / ${p.maxhp} HP</span></div>
    ${chipsHTML(p,true)}
    ${(floats||[]).map(f=>`<div class="floatnum ${f.cls||''}">${esc(f.text)}</div>`).join('')}
  </div>`;
}

export function hudHTML(state){
  const p=state.player;
  const pct=Math.max(0,Math.round(p.hp/p.maxhp*100));
  const relics=state.relics.map(id=>{const r=RELIC_BY_ID[id];
    return `<div class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}</div>`;}).join('');
  const pots=[0,1,2].map(i=>{const id=state.potions[i];
    if(!id) return `<div class="potion empty" title="Empty potion slot">·</div>`;
    const pot=POTION_BY_ID[id];
    return `<div class="potion" data-act="potion" data-i="${i}" title="${esc(pot.name)} — ${esc(pot.text)} (click to use)">${pot.icon}</div>`;}).join('');
  return `<div class="hud">
    <div class="brand">TIDEWRACK<small>COVENANT</small></div>
    <div class="stat">❤ <div class="hpbar"><i style="width:${pct}%"></i><span>${Math.max(0,p.hp)} / ${p.maxhp}</span></div></div>
    <div class="stat" title="Gold">🪙 ${state.gold}<small>GOLD</small></div>
    <div class="stat" title="Act and floor">🗺 Act ${state.act} · Floor ${state.floor}/15</div>
    <div class="stat" title="Deck size">🂠 ${state.deck.length}<small>CARDS</small></div>
    <div class="stat" title="Run timer">⏱ ${fmtTime(state.elapsed)}</div>
    <div class="relicrow">${relics}${pots}
      <button class="hudbtn" data-act="deck">Deck</button>
      <button class="hudbtn" data-act="mapview">Map</button>
      <button class="hudbtn" data-act="mute">${state.muted?'🔇':'🔊'}</button>
    </div>
  </div>`;
}

export function backdropHTML(){
  return `<div class="backdrop"><div class="moon"></div><div class="arches"></div>
    <div class="water"></div><div class="rain"></div></div>`;
}

export function mapHTML(state, available){
  const rows=state.map, W=1000, H=640;
  const pos=n=>({x:n.x*W, y:H*(1-(0.06+n.y*0.86))});
  let lines='';
  for(const row of rows) for(const n of row) for(const nid of n.next){
    const t=rows.flat().find(x=>x.id===nid); if(!t) continue;
    const a=pos(n), b=pos(t);
    const hot=available.has(nid)&&n.id===state.currentNode;
    const walked=n.done&&t.done;
    lines+=`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
      stroke="${hot?'#f2c14e':walked?'#2dd4bf':'rgba(148,197,255,.34)'}"
      stroke-width="${hot?4:2.4}" stroke-dasharray="${hot?'':'7 6'}" stroke-linecap="round"/>`;
  }
  const nodes=rows.flat().map(n=>{
    const meta=NODE_META[n.type];
    const cls=['mapnode',meta.cls,n.done?'done':'',available.has(n.id)?'avail':'locked'].join(' ');
    return `<div class="${cls}" data-act="node" data-id="${n.id}"
      style="left:${n.x*100}%;bottom:${6+n.y*86}%"
      title="Floor ${n.floor+1} — ${meta.label}">${n.done?'✓':meta.icon}
      ${n.type==='boss'?'<span class="fl">BOSS · FLOOR 15</span>':''}</div>`;
  }).join('');
  return `<div class="mapboard">
    <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${lines}</svg>${nodes}
  </div>`;
}

export function deckCounts(deck){
  const counts={};
  for(const inst of deck){ const d=cardDef(inst);
    const k=d.name+(inst.upgraded?'+':''); counts[k]=(counts[k]||0)+1; }
  return Object.entries(counts).sort((a,b)=>b[1]-a[1]);
}
