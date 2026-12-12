// relics.js — artifacts and potions. Hooks are read by combat.js / main.js by id.
export const RELICS = [
  {id:'brasscompass',name:'Brass Compass',icon:'🧭',text:'Start each combat with 6 Block.'},
  {id:'stormjar',name:'Storm Jar',icon:'⚡',text:'+1 Energy on turn 1 of each combat.'},
  {id:'inkwell',name:'Bottomless Inkwell',icon:'🖋',text:'Draw +1 card on turn 1.'},
  {id:'gildedhook',name:'Gilded Hook',icon:'🪝',text:'Gain 25% more gold from combat.'},
  {id:'tidepearl',name:'Tide Pearl',icon:'🦪',text:'Heal 3 HP after each combat.'},
  {id:'ironkeel',name:'Iron Keel',icon:'⚓',text:'Start each combat with 1 Dexterity.'},
  {id:'emberheart',name:'Ember Heart',icon:'🔥',text:'Start each combat with 1 Strength.'},
  {id:'mooncoin',name:'Moon Coin',icon:'🪙',text:'Shops are 20% cheaper.'},
  {id:'glasslung',name:'Glass Lung',icon:'🫧',text:'+12 Max HP. Heal 12 now.'},
  {id:'thorncrown',name:'Thorn Crown',icon:'👑',text:'Start each combat with 2 Thorns.'},
  {id:'archiveseal',name:'Archive Seal',icon:'🔖',text:'Card rewards offer 4 choices instead of 3.'},
  {id:'widowveil',name:'Widow’s Veil',icon:'🕸',text:'Enemies start combat with 1 Weak.'},
  {id:'bellmetal',name:'Bell Metal',icon:'🔔',text:'First attack each combat deals +8 damage.'},
  {id:'saltmirror',name:'Salt Mirror',icon:'🪞',text:'Start each combat with 10 Block, take 2 damage.'},
  {id:'captainskey',name:'Captain’s Key',icon:'🗝',text:'Rest sites also let you gain 40 gold.'},
  {id:'leviathantooth',name:'Leviathan Tooth',icon:'🦷',text:'Elites and bosses take 2 Vulnerable at combat start.'},
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map(r=>[r.id,r]));
export const POTIONS = [
  {id:'heal',name:'Brine Tonic',icon:'🧪',text:'Heal 16 HP.'},
  {id:'energy',name:'Storm Draught',icon:'⚗',text:'Gain 2 Energy.'},
  {id:'bomb',name:'Powder Keg',icon:'💣',text:'Deal 18 damage to ALL enemies.'},
  {id:'block',name:'Stone Soup',icon:'🍲',text:'Gain 14 Block.'},
  {id:'strength',name:'Whale Oil',icon:'🛢',text:'Gain 2 Strength this combat.'},
  {id:'draw',name:'Clearwater',icon:'💧',text:'Draw 3 cards.'},
];
export const POTION_BY_ID = Object.fromEntries(POTIONS.map(p=>[p.id,p]));
