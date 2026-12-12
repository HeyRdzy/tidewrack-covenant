// audio.js — WebAudio synth: no audio files, every sound is generated.
let ctx=null, muted=false;
function ac(){ if(!ctx){ try{ ctx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} }
  if(ctx&&ctx.state==='suspended') ctx.resume(); return ctx; }
function tone(freq,dur,type='sine',vol=0.12,slideTo=null,delay=0){
  if(muted) return; const c=ac(); if(!c) return;
  const t=c.currentTime+delay, o=c.createOscillator(), g=c.createGain();
  o.type=type; o.frequency.setValueAtTime(freq,t);
  if(slideTo) o.frequency.exponentialRampToValueAtTime(slideTo,t+dur);
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t+dur+0.02);
}
function noise(dur=0.15,vol=0.10,freq=900,delay=0){
  if(muted) return; const c=ac(); if(!c) return;
  const t=c.currentTime+delay, len=Math.floor(c.sampleRate*dur);
  const buf=c.createBuffer(1,len,c.sampleRate), d=buf.getChannelData(0);
  for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*(1-i/len);
  const src=c.createBufferSource(); src.buffer=buf;
  const f=c.createBiquadFilter(); f.type='bandpass'; f.frequency.value=freq;
  const g=c.createGain(); g.gain.value=vol;
  src.connect(f).connect(g).connect(c.destination); src.start(t);
}
export const SFX = {
  card(){ tone(520,0.09,'triangle',0.08,760); noise(0.06,0.04,2400); },
  hit(){ noise(0.16,0.16,420); tone(140,0.18,'square',0.08,60); },
  bigHit(){ noise(0.3,0.22,300); tone(90,0.35,'sawtooth',0.12,40); },
  block(){ tone(300,0.12,'triangle',0.10,210); noise(0.08,0.05,1200); },
  hurt(){ tone(220,0.22,'sawtooth',0.10,110); },
  heal(){ tone(523,0.18,'sine',0.09); tone(659,0.2,'sine',0.09,null,0.09); tone(784,0.26,'sine',0.09,null,0.18); },
  coin(){ tone(988,0.09,'square',0.05); tone(1319,0.16,'square',0.05,null,0.07); },
  draw(){ noise(0.07,0.05,3000); },
  turn(){ tone(392,0.12,'triangle',0.08); tone(587,0.16,'triangle',0.08,null,0.1); },
  death(){ tone(330,0.5,'sawtooth',0.09,55); noise(0.4,0.1,500); },
  victory(){ [523,659,784,1047].forEach((f,i)=>tone(f,0.32,'triangle',0.11,null,i*0.13)); },
  select(){ tone(700,0.06,'sine',0.06,900); },
  potion(){ tone(440,0.15,'sine',0.09,880); noise(0.12,0.05,1800,0.05); },
  boss(){ tone(65,0.9,'sawtooth',0.14,48); tone(98,0.9,'triangle',0.1,73,0.15); },
  toggleMute(){ muted=!muted; return muted; },
  isMuted(){ return muted; },
};
