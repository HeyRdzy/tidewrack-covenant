// render.js — HTML builders for cards, fighters, HUD and the map. No game rules here.
import {cardDef,cardFx,cardText} from './cards.js';
import {intentText,intentOf} from './enemies.js';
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
  const size=Math.round(152*e.def.scale);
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

// Layered drowned-city skyline: far towers with lit windows, mid rooftops,
// near pier posts + lanterns, tide streaks. Deterministic (seeded) so every
// screen — combat, map, shop — sits in the same painted city, no blank navy.
function skylineSVG(){
  let seed=987654321;
  const rnd=()=>{ seed=(seed*1103515245+12345)%2147483648; return seed/2147483648; };
  let s='';
  for(let i=0;i<90;i++) s+=`<circle cx="${(rnd()*1280).toFixed(0)}" cy="${(rnd()*290).toFixed(0)}" r="${(0.8+rnd()*1.5).toFixed(1)}" fill="#bae6fd" opacity="${(0.25+rnd()*0.6).toFixed(2)}"/>`;
  const layer=(base,minH,maxH,fill,winOp)=>{
    let out='',x=-30;
    while(x<1310){
      const w=52+rnd()*86, h=minH+rnd()*(maxH-minH), top=base-h;
      out+=`<rect x="${x.toFixed(0)}" y="${top.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="${fill}"/>`;
      const roof=rnd();
      if(roof<0.3) out+=`<polygon points="${x.toFixed(0)},${top.toFixed(0)} ${(x+w/2).toFixed(0)},${(top-26-rnd()*30).toFixed(0)} ${(x+w).toFixed(0)},${top.toFixed(0)}" fill="${fill}"/>`;
      else if(roof<0.5) out+=`<rect x="${(x+w*0.38).toFixed(0)}" y="${(top-34-rnd()*36).toFixed(0)}" width="7" height="44" fill="${fill}"/><circle cx="${(x+w*0.38+3.5).toFixed(0)}" cy="${(top-38-rnd()*36).toFixed(0)}" r="3.4" fill="#f2c14e" opacity="0.9"/>`;
      else if(roof<0.65) out+=`<path d="M${x.toFixed(0)} ${top.toFixed(0)} A${(w/2).toFixed(0)} ${(w/2.4).toFixed(0)} 0 0 1 ${(x+w).toFixed(0)} ${top.toFixed(0)} Z" fill="${fill}"/>`;
      for(let wy=top+14;wy<base-16;wy+=19) for(let wx=x+8;wx<x+w-9;wx+=15)
        if(rnd()<0.42) out+=`<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="6" height="9" fill="${rnd()<0.78?'#fcd34d':'#5eead4'}" opacity="${(winOp*(0.35+rnd()*0.65)).toFixed(2)}"/>`;
      x+=w+3+rnd()*16;
    }
    return out;
  };
  s+=layer(585,210,430,'#10345c',0.75);
  // harbour crane + lighthouse silhouettes in the mid layer
  s+=`<g fill="#0a2748"><rect x="392" y="300" width="13" height="330"/><rect x="392" y="292" width="215" height="11"/><rect x="560" y="303" width="4" height="96"/><rect x="544" y="399" width="36" height="26"/><polygon points="398,292 470,240 478,248 405,303"/></g>`;
  s+=`<g fill="#0a2748"><polygon points="1158,640 1172,392 1196,392 1210,640"/><rect x="1166" y="366" width="36" height="28"/></g><circle cx="1184" cy="380" r="11" fill="#fde68a"/><polygon points="1184,380 1280,332 1280,428" fill="#fde68a" opacity="0.10"/>`;
  s+=layer(668,120,300,'#082441',0.95);
  // near pier: posts, crossbeams, hanging lanterns, boat masts
  let pier='';
  for(let x=6;x<1280;x+=64){
    pier+=`<rect x="${x}" y="690" width="11" height="110" fill="#03101f"/><rect x="${x-14}" y="686" width="40" height="8" fill="#03101f"/>`;
    if(rnd()<0.72) pier+=`<line x1="${x+5}" y1="694" x2="${x+5}" y2="714" stroke="#03101f" stroke-width="3"/><circle cx="${x+5}" cy="722" r="7" fill="#f2c14e"/><circle cx="${x+5}" cy="722" r="17" fill="#f2c14e" opacity="0.16"/>`;
  }
  for(const mx of [150,640,1010])
    pier+=`<g stroke="#03101f" stroke-width="6"><line x1="${mx}" y1="800" x2="${mx}" y2="470"/><line x1="${mx}" y1="500" x2="${mx+96}" y2="800"/><line x1="${mx}" y1="500" x2="${mx-84}" y2="800"/></g><polygon points="${mx+6},486 ${mx+6},640 ${mx+72},640" fill="#0d2c4d" opacity="0.85"/>`;
  s+=pier;
  for(let i=0;i<46;i++){ const y=716+rnd()*78;
    s+=`<rect x="${(rnd()*1240).toFixed(0)}" y="${y.toFixed(0)}" width="${(18+rnd()*64).toFixed(0)}" height="2.4" fill="${rnd()<0.5?'#fcd34d':'#2dd4bf'}" opacity="${(0.12+rnd()*0.3).toFixed(2)}"/>`; }
  return `<svg class="skyline" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${s}</svg>`;
}
export function backdropHTML(){
  return `<div class="backdrop"><div class="moon"></div>${skylineSVG()}<div class="arches"></div>
    <div class="water"></div><div class="rain"></div></div>`;
}

// Bottom scope strip — every number counted from the game data:
// 50 cards in cards.js (each with an upgraded form = 100 forms), 12 foes in
// enemies.js, 16 relics + 6 potions in relics.js, 15 floors x 3 acts = 45.
export function scopeStripHTML(){
  const items=[[50,'CARDS'],[100,'FORMS'],[12,'FOES'],[16,'RELICS'],[6,'POTIONS'],[45,'FLOORS'],[3,'ACTS']];
  return `<div class="scopestrip">${items.map(([n,l])=>`<span><b>${n}</b> ${l}</span>`).join('<i>·</i>')}</div>`;
}

// PLAN bar: exact live math. Searches every affordable subset of the hand,
// simulating the real combat arithmetic (Strength, Vulnerable x1.5 floor,
// enemy Block soak, Dexterity/Frail on Block gain, multi-hit, AoE) in the
// order a good player would play it (buffs/Vulnerable first, attacks next),
// then reports the best line against the telegraphed incoming damage,
// plus each living enemy's NEXT move after this turn's intent.
export function planHTML(state){
  const c=state.combat,p=state.player;
  const living=c.enemies.filter(e=>!e.dead);
  if(!living.length) return '';
  const incomingOf=e=>{
    const m=intentOf(e); if(m.kind!=='attack') return 0;
    let per=m.dmg+e.str; if(e.weak>0)per=Math.floor(per*0.75);
    if(p.vuln>0)per=Math.floor(per*1.5);
    return per*(m.hits||1);
  };
  const hand=c.hand;
  let best=null;
  for(let mask=0;mask<(1<<hand.length);mask++){
    const sub=hand.filter((_,i)=>mask>>i&1);
    const cost=sub.reduce((a,inst)=>a+cardDef(inst).cost,0);
    if(cost>c.energy) continue;
    const sim=living.map(e=>({e,hp:e.hp,block:e.block,vuln:e.vuln}));
    let str=p.str,dex=p.dex,blockGain=0,draw=0,firstBonus=state.firstAttackBonus||0;
    const order=[...sub].sort((a,b)=>{
      const rank=inst=>{const fx=cardFx(inst);return fx.str||fx.dex?0:fx.vuln?1:fx.dmg?2:3;};
      return rank(a)-rank(b);});
    for(const inst of order){
      const fx=cardFx(inst);
      if(fx.str)str+=fx.str;
      if(fx.dex)dex+=fx.dex;
      if(fx.block){let g=fx.block+dex; if(p.frail>0)g=Math.floor(g*0.75); blockGain+=Math.max(0,g);}
      if(fx.draw)draw+=fx.draw;
      const targets=fx.all?sim:sim.filter(t=>t.hp>0).slice(0,1);
      for(const t of targets){ if(fx.vuln)t.vuln+=fx.vuln; }
      if(fx.dmg){
        for(let h=0;h<(fx.hits||1);h++) for(const t of targets){
          if(t.hp<=0)continue;
          let raw=fx.dmg+(fx.blockDmg?Math.max(0,p.block+blockGain-fx.dmg):0)+str;
          if(firstBonus){raw+=firstBonus;firstBonus=0;}
          if(t.vuln>0)raw=Math.floor(raw*1.5);
          const soaked=Math.min(t.block,raw); t.block-=soaked;
          t.hp=Math.max(0,t.hp-(raw-soaked));
        }
      }
    }
    const hpDmg=sim.reduce((a,t)=>a+(t.e.hp-t.hp),0);
    const kills=sim.filter(t=>t.hp<=0).length;
    const totalBlock=p.block+blockGain;
    // a foe the plan kills never gets its telegraphed attack off
    const incoming=sim.filter(t=>t.hp>0).reduce((a,t)=>a+incomingOf(t.e),0);
    const score=hpDmg*2+kills*70+Math.min(totalBlock,incoming)*1.3
      +Math.max(0,totalBlock-incoming)*0.15+(str-p.str)*5+draw*2;
    if(!best||score>best.score) best={sub,cost,sim,hpDmg,kills,blockGain,totalBlock,incoming,score};
  }
  const names=best.sub.length?best.sub.map(inst=>esc(cardDef(inst).name)+(inst.upgraded?'+':'')).join(' + '):'hold';
  const hpLine=best.sim.map(t=>`${esc(t.e.name.replace(/, THE.*/,''))} <b>${t.e.hp}→${t.hp}</b>${t.hp<=0?' ☠':''}`).join(' · ');
  const take=Math.max(0,best.incoming-best.totalBlock);
  const next=living.map(e=>{
    const nx=intentText({...e,moveIdx:e.moveIdx+1});
    return `<span class="nextchip">NEXT ${esc(e.name.replace(/, THE.*/,''))}: ${nx.icon} ${esc(nx.text)} ${esc(nx.label.toUpperCase())}</span>`;
  }).join('');
  return `<div class="planbar"><span class="plantag">PLAN</span>
    <span class="planmain">${names} <small>(${best.cost}/${c.energy}⚡)</small> = <b>${best.hpDmg} DMG</b> → ${hpLine}</span>
    <span class="planmath">⛨ BLOCK <b>${p.block}${best.blockGain?'+'+best.blockGain:''}=${best.totalBlock}</b> vs INCOMING <b>${best.incoming}</b> · YOU TAKE <b class="${take>0?'hurt':'safe'}">${take}</b></span>
    ${next}</div>`;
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
