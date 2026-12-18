import React, { useState, useEffect, useRef, useCallback } from "react";
import ReactDOM from "react-dom/client";
import {createPortal} from "react-dom";
import * as THREE from "three";
import FactionIcon from './FactionIcon.jsx';
import CombatBattleScreen from './CombatBattleScreen.jsx';

const SAVES_KEY="gs_saves";
const MONO="'Share Tech Mono',monospace",ORB="'Orbitron',sans-serif",RAJ="'Rajdhani',sans-serif",BG="#0a0a14";
const B1="#aaaadd",B2="#8888bb",B3="#bbbbdd";
const css=`@import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Orbitron:wght@700;900&family=Rajdhani:wght@400;600&display=swap');
html,body{background:#080810!important;margin:0;padding:0;overflow:hidden;zoom:1.15}
@keyframes in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
@keyframes blink{0%,49%{opacity:1}50%,100%{opacity:0}}
@keyframes engpulse{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes flarePulse{0%,100%{opacity:.7;transform:scale(1)}50%{opacity:1;transform:scale(1.18)}}
@keyframes moonOrbit{from{transform:rotate(0deg) translateX(19px) rotate(0deg)}to{transform:rotate(360deg) translateX(19px) rotate(-360deg)}}
@keyframes shimmer{0%,100%{opacity:.6}50%{opacity:1}}
@keyframes shipPulse{0%,100%{filter:drop-shadow(0 0 4px currentColor)}50%{filter:drop-shadow(0 0 12px currentColor)}}
@keyframes cutMarch{0%{stroke-dashoffset:0}100%{stroke-dashoffset:-24}}
@keyframes toastIn{from{opacity:0;transform:translateX(-50%) translateY(8px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:#0d0d1a}::-webkit-scrollbar-thumb{background:#FF206044;border-radius:2px} @keyframes sigPredator{0%,78%,100%{opacity:.87}79%{opacity:1}82%{opacity:.62}85%{opacity:.97}88%{opacity:.79}} @keyframes sigBehemoth{0%,100%{opacity:.78}50%{opacity:.96}} @keyframes sigElegant{0%,100%{opacity:.85}50%{opacity:1}} @keyframes sigStealth{0%,45%,100%{opacity:.65}20%{opacity:.82}60%{opacity:.55}80%{opacity:.78}} @keyframes sigCharger{0%,100%{opacity:.82}20%{opacity:.97}40%{opacity:.74}60%{opacity:.95}80%{opacity:.77}} @keyframes sigPlayer{0%,100%{opacity:.88}50%{opacity:1}} @keyframes ringOrbit{from{transform:rotate(0deg)}to{transform:rotate(360deg)}} @keyframes missionIn{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:translateX(0)}}
@keyframes bootGlow{0%,100%{text-shadow:0 0 30px #FF206066,0 0 60px #FF206022}50%{text-shadow:0 0 80px #FF2060cc,0 0 160px #FF206055}}
@keyframes scanmove{0%{background-position:0 0}100%{background-position:0 4px}}
@keyframes bootGlow{0%{opacity:0;filter:brightness(3)}100%{opacity:1;filter:brightness(1)}}
@keyframes bootGlow{0%{opacity:0;filter:brightness(3)}100%{opacity:1;filter:brightness(1)}}
.gs-scan{pointer-events:none;position:fixed;inset:0;background:repeating-linear-gradient(0deg,transparent 0,transparent 2px,rgba(0,220,180,.012) 2px,rgba(0,220,180,.012) 4px);z-index:997;animation:scanmove .12s linear infinite}
@keyframes hexAppear{from{opacity:0;transform:scale(0.4)}to{opacity:1;transform:scale(1)}}
@keyframes slideLeft{from{opacity:0;transform:translateX(-50px)}to{opacity:1;transform:translateX(0)}}
@keyframes slideRight{from{opacity:0;transform:translateX(50px)}to{opacity:1;transform:translateX(0)}}
@keyframes titleFlash{0%{opacity:0;transform:scale(1.08)}15%{opacity:1;transform:scale(1)}100%{opacity:1}}
@keyframes bootFadeOut{from{opacity:1}to{opacity:0}}
@keyframes dangerPulse{0%,100%{box-shadow:inset 0 0 8px #FF206066,inset 0 0 16px #FF206022;opacity:1}50%{box-shadow:inset 0 0 22px #FF2060cc,inset 0 0 44px #FF206055;opacity:.85}}
@keyframes glitch{0%,88%,100%{transform:translateX(0)}90%{transform:translateX(-3px)}92%{transform:translateX(3px)}94%{transform:translateX(-2px)}96%{transform:translateX(2px)}}

@keyframes tactScan{0%{background-position:0 0}100%{background-position:0 4px}}
@keyframes tactPulse{0%,100%{opacity:.7}50%{opacity:1}}
@keyframes ctIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
@keyframes manifestAlert{0%,100%{border-color:#FF206055;box-shadow:none}25%{border-color:#FF2060cc;box-shadow:0 0 18px #FF206066,inset 0 0 12px #FF206022}75%{border-color:#FF2060aa;box-shadow:0 0 10px #FF206044}}@keyframes tickerScroll{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}@keyframes ctFlash{0%{border-color:#FF6B35cc;box-shadow:inset 0 0 16px #FF6B3566}50%{border-color:#FF2060cc;box-shadow:inset 0 0 30px #FF206066}100%{border-color:#FF6B35cc;box-shadow:inset 0 0 16px #FF6B3566}}
@keyframes mabelTalk{0%,100%{transform:scaleY(0.18);opacity:.45}35%{transform:scaleY(1);opacity:1}65%{transform:scaleY(0.5);opacity:.75}}
`;

const CAMPAIGN_MAPS=[
 {id:"01",name:"VIVARIUM",level:2,desc:"Four derelict O'Neill cylinders house rare flora and fauna. After decades without human supervision, their current status is unclear."},
 {id:"02",name:"MIRROR",level:2,desc:"A divided system split down the middle into two equal sides. The two halves are controlled by opposing factions engaged in war."},
 {id:"03",name:"COLOSSEUM",level:2,desc:"Concentrated gas and ice particle clusters orbit the system's outer ring, surrounding and shielding its traversable core."},
 {id:"04",name:"FORTRESS",level:2,desc:"Two ancient military citadels have been captured by opposing factions, turning the system into a galactic war theater."},
 {id:"05",name:"DOLOS",level:2,desc:"Various triangular metallic megastructures appeared in this system years ago. Their origin or purpose is still unknown."},
 {id:"06",name:"HALLWAY",level:2,desc:"The dense, impassable asteroid fields at opposite ends of the system make its center the only way to travel between its 2 Bases."},
 {id:"07",name:"BERMUDA",level:3,desc:"Six strange void formations gravitate around the star, believed to be the cause of the disappearance of countless spacecraft."},
 {id:"08",name:"ARMADA",level:3,desc:"An Old World galactic shipyard, consisting of three giant platforms, each with the capacity to manufacture millions of vessels."},
 {id:"09",name:"CROSSHAIR",level:3,desc:"Divided into three separate areas of control, this system is an active warzone where each faction fights relentlessly for territory."},
 {id:"10",name:"SNOWFLAKE",level:3,desc:"An experimental solar reconstructive prototype. Part of its previously inhabited core structure has been taken over by faction forces."},
 {id:"11",name:"DYSON SPHERE",level:3,desc:"A giant artificial shell envelops the star. The old and broken sphere can barely power three faction bases located on its perimeter."},
 {id:"12",name:"RINGWORLD",level:3,desc:"Three Settlements connected by a hollow carbon ring torus. The monumental structure once housed billions of human lives."},
];



// Ring reference: Ring1=IDs 1-6(1=lower-left CW), Ring2=IDs 7-18, Ring3=IDs 19-36
const HEX_RB=[0,5,4,3,2,1,6,16,15,14,13,12,11,10,9,8,7,18,17,33,32,31,30,29,28,27,26,25,24,23,22,21,20,19,36,35,34];
const MAP_PRESETS={"01":{"8":{type:"barrier"},"9":{type:"barrier"},"11":{type:"barrier"},"12":{type:"barrier"},"14":{type:"barrier"},"15":{type:"barrier"},"17":{type:"barrier"},"18":{type:"barrier"},"19":{type:"base"},"28":{type:"base"}},"02":{"3":{type:"barrier"},"6":{type:"barrier"},"8":{type:"base"},"11":{type:"barrier"},"14":{type:"base"},"17":{type:"barrier"},"25":{type:"barrier"},"34":{type:"barrier"}},"03":{"11":{type:"base"},"17":{type:"base"},"20":{type:"barrier",name:"Gas Cluster"},"21":{type:"barrier",name:"Ice Particles"},"23":{type:"barrier",name:"Gas Cluster"},"24":{type:"barrier",name:"Gas Cluster"},"26":{type:"barrier",name:"Ice Particles"},"27":{type:"barrier",name:"Gas Cluster"},"29":{type:"barrier",name:"Ice Particles"},"30":{type:"barrier",name:"Ice Particles"},"32":{type:"barrier",name:"Gas Cluster"},"33":{type:"barrier",name:"Ice Particles"},"35":{type:"barrier",name:"Gas Cluster"},"36":{type:"barrier",name:"Gas Cluster"}},"04":{"8":{type:"barrier"},"10":{type:"barrier"},"12":{type:"base"},"14":{type:"barrier"},"16":{type:"barrier"},"18":{type:"base"},"19":{type:"barrier"},"20":{type:"barrier"},"24":{type:"barrier"},"25":{type:"barrier"},"28":{type:"barrier"},"29":{type:"barrier"},"33":{type:"barrier"},"34":{type:"barrier"}},"05":{"7":{type:"barrier"},"9":{type:"barrier"},"10":{type:"barrier"},"12":{type:"barrier"},"13":{type:"barrier"},"15":{type:"barrier"},"16":{type:"barrier"},"18":{type:"barrier"},"23":{type:"barrier"},"25":{type:"base"},"27":{type:"barrier"},"32":{type:"barrier"},"34":{type:"base"},"36":{type:"barrier"}},"06":{"7":{type:"barrier"},"11":{type:"barrier"},"12":{type:"barrier"},"13":{type:"barrier"},"17":{type:"barrier"},"18":{type:"barrier"},"19":{type:"barrier"},"22":{type:"base"},"25":{type:"barrier"},"26":{type:"barrier"},"27":{type:"barrier"},"28":{type:"barrier"},"31":{type:"base"},"34":{type:"barrier"},"35":{type:"barrier"},"36":{type:"barrier"}},"07":{"8":{type:"barrier"},"10":{type:"barrier"},"12":{type:"barrier"},"14":{type:"barrier"},"16":{type:"barrier"},"18":{type:"barrier"},"22":{type:"base"},"28":{type:"base"},"34":{type:"base"}},"08":{"7":{type:"barrier"},"9":{type:"barrier"},"10":{type:"base"},"11":{type:"barrier"},"13":{type:"barrier"},"14":{type:"base"},"15":{type:"barrier"},"17":{type:"barrier"},"18":{type:"base"},"23":{type:"barrier"},"24":{type:"barrier"},"29":{type:"barrier"},"30":{type:"barrier"},"35":{type:"barrier"},"36":{type:"barrier"}},"09":{"1":{type:"barrier"},"3":{type:"barrier"},"5":{type:"barrier"},"7":{type:"barrier"},"9":{type:"base"},"11":{type:"barrier"},"13":{type:"base"},"15":{type:"barrier"},"17":{type:"base"},"19":{type:"barrier"},"25":{type:"barrier"},"31":{type:"barrier"}},"10":{"1":{type:"barrier"},"2":{type:"base"},"3":{type:"barrier"},"4":{type:"base"},"5":{type:"barrier"},"6":{type:"base"},"7":{type:"barrier"},"9":{type:"barrier"},"11":{type:"barrier"},"13":{type:"barrier"},"15":{type:"barrier"},"17":{type:"barrier"}},"11":{"1":{type:"base"},"2":{type:"barrier"},"3":{type:"base"},"4":{type:"barrier"},"5":{type:"base"},"6":{type:"barrier"}},"12":{"3":{name:"Ring Settlement Beta",notes:"Hollow carbon ring torus"},"7":{type:"barrier"},"8":{type:"barrier",name:"Ring Torus"},"9":{type:"base"},"10":{type:"barrier",name:"Ring Torus"},"11":{type:"barrier",name:"Ring Torus"},"12":{type:"barrier",name:"Ring Torus"},"13":{type:"base"},"14":{type:"barrier"},"15":{type:"barrier"},"16":{type:"barrier"},"17":{type:"base"},"18":{type:"barrier"}}};
const RING_PHASES=[
  {id:"outer",label:"OUTER RING",c:"#00FFD0",die:6,desc:"Outer reaches — pirates, outlaws, asteroid fields. Dangerous but traversable."},
  {id:"mid",  label:"MID RING",  c:"#FFD166",die:8,desc:"Mid zone — former settlements, research posts, water worlds. Escalating stakes."},
  {id:"inner",label:"INNER RING",c:"#FF6B35",die:12,desc:"Inner core — solar flares, Helios Farms, extreme heat. This is the end game."},
];
const SHIP_SIG={
  twinrotor:"sigElegant 5s ease-in-out infinite",
  snowstorm:"sigPredator 5.5s ease-in-out infinite",
  epsilon:"sigCharger 1.9s ease-in-out infinite",
  voyager:"sigBehemoth 7s ease-in-out infinite",
  orionmoth:"sigElegant 6s ease-in-out infinite",
  eclipsewarden:"sigElegant 9s ease-in-out infinite",
  vectorace:"sigPredator 3.8s ease-in-out infinite",
  smuggler:"sigStealth 6s ease-in-out infinite",
  duskwing:"sigPlayer 3.2s ease-in-out infinite",
  scarab:"sigStealth 7.5s ease-in-out infinite",
  mantis:"sigPredator 3.1s ease-in-out infinite",
  beluga:"sigBehemoth 9s ease-in-out infinite",
  starpredator:"sigPredator 4.2s ease-in-out infinite",
  shell4:"sigBehemoth 8s ease-in-out infinite",
  theclaw:"sigStealth 5.5s ease-in-out infinite",
  stingray:"sigPredator 3.4s ease-in-out infinite",
  edgecharger:"sigCharger 1.5s ease-in-out infinite",
  tarrasque:"sigBehemoth 11s ease-in-out infinite",
};
const BARRIER_C="#FF8C00",BASE_C="#cc88ff";const IC={settlement:"#FFD166",research:"#aaaaff",flare:"#FF6B35",helios:"#FFE566",asteroid:"#998877",starcruiser:"#cc88ff",pirate:"#FF2060",barrier:BARRIER_C,base:BASE_C};
const SHIP_COLORS={seance:"#FF2060",twinrotor:"#FFB84D",snowstorm:"#00E5FF",epsilon:"#7EC8E3",voyager:"#FF8C42",orionmoth:"#80DD44",eclipsewarden:"#CC88FF",vectorace:"#FF6B6B",duskwing:"#CC3366",smuggler:"#C8A040",scarab:"#40C896",mantis:"#A0D040",beluga:"#6688BB",starpredator:"#FF2200",shell4:"#5577AA",theclaw:"#DD1133",stingray:"#00AAEE",edgecharger:"#FFAA11",tarrasque:"#882200"};
const HEX_SYMBOLS={small:"◉",medium:"◉",giant:"◉",medium_moon1:"◉",medium_moon2:"◉",ring:"◎",void:"○",settlement:"⏣",research:"⌖",flare:"☢",asteroid:"✸",helios:"⍟",starcruiser:"⯅",pirate:"☠",twinrotor:"⯅",snowstorm:"⯅",epsilon:"⯅",voyager:"⯅",orionmoth:"⯅",eclipsewarden:"⯅",barrier:"⬡",base:"⬡"};
const TYPE_LABELS={small:"Small Planet",medium:"Medium Planet",giant:"Giant Planet",medium_moon1:"Planet + Moon",medium_moon2:"Planet + 2 Moons",ring:"Ringed Planet",void:"Void Planet",settlement:"Settlement",research:"Research Station",asteroid:"Asteroid Sea",helios:"Helios Farm",flare:"Solar Flare",starcruiser:"Star Cruiser",pirate:"Pirate Hideout",seance:"THE INCONCEIVABLE",twinrotor:"Twinrotor Hauler",snowstorm:"Snowstorm Delta",epsilon:"Epsilon Interceptor",voyager:"A-1 Voyager",orionmoth:"Orion Moth",eclipsewarden:"Eclipse Warden",barrier:"Barrier Tile",base:"Faction Base"};
const HEX_FLAVOR={small:"A compact rocky world. Mineral traces detected.",medium:"Temperate conditions. Possible signs of past habitation.",giant:"Massive gas giant. Gravity well extends several hexes.",medium_moon1:"A planet with a natural satellite. Tidal forces active.",medium_moon2:"Twin-moon system. Navigational complexity.",ring:"A ringed world. The rings are navigable but unpredictable.",void:"Hollow resonance detected. Origin: unknown.",settlement:"Populated zone. Docking and resupply available.",research:"Active station. Encrypted transmissions detected.",asteroid:"Dense asteroid field. Rich in rare minerals.",helios:"Solar energy farm. Helios array fully operational.",flare:"Active solar flare zone. Hull integrity warning.",starcruiser:"Large vessel. Transponder signal: unregistered.",pirate:"Hostile signatures on all frequencies.",seance:"THE INCONCEIVABLE. Right where you left her.",barrier:"Impassable. Navigation locked out.",base:"Faction-controlled territory. Approach with caution."};

const DICE_COLORS={4:"#FF6B35",6:"#FFD166",8:"#00FFD0",10:"#FF6EC7",12:"#cc88ff",20:"#FF2060"};
const LETTER_MAP={corsair:"C",warg:"W",medusa:"M",isf:"I",synth:"S"};
const FACTIONS=[{id:"corsair",label:"CORSAIR",c:"#FF2060"},{id:"warg",label:"W.A.R.G.",c:"#FFD166"},{id:"medusa",label:"MEDUSA",c:"#00FFD0"},{id:"isf",label:"ISF",c:"#aaaaff"},{id:"synth",label:"SYNTH ARCH",c:"#cc88ff"},{id:"alien",label:"ALIEN",c:"#FF6B35"},{id:"wanted",label:"WANTED",c:"#FF6EC7"},{id:"",label:"NONE",c:"#8899cc"}];
const mkW=()=>[{name:"",mod1:"",mod2:""},{name:"",mod1:"",mod2:""}];
const mkCrew=()=>({name:"",role:"",hp:10,vigor:0,grace:0,mind:0,tech:0,inventory:Array(4).fill(""),skills:Array(3).fill(""),passive:"",notes:""});
const mkC=()=>({hp:20,hpMax:20,en:20,enMax:20,armor:0,hyp:0,exp:0,serum:0,vigor:0,grace:0,mind:0,tech:0,origin:"",fav:{medusa:0,isf:0,warg:0,corsair:0,synth:0},weapons:mkW(),memory:Array(6).fill(""),inventory:Array(8).fill(""),cybertech:Array(6).fill("")});
const mkCole=()=>Object.assign(mkC(),{name:"Cole Remington Vayne",vigor:2,grace:3,mind:0,tech:1,weapons:[{name:"Laser Blaster",mod1:"Reflex Sight",mod2:""},{name:"",mod1:"",mod2:""}],inventory:["Health Pack ×2","Contraband Package ×2","","","","","",""]});
const mkVela=()=>Object.assign(mkC(),{name:"Vela // Séance",vigor:1,grace:2,mind:4,tech:3,memory:["Ladybug (cyberdefense drone)","HACK_Trojan — Breach the enemy for MIN turns","HACK_Javelin — d10+MIN damage; Breached enemies take ×2 damage","","",""],inventory:["Energy Cell ×2","Health Pack ×2","Starship Parts ×2","Stratogen Hormones ×2","","","",""]});
const mkS=()=>({name:"THE INCONCEIVABLE",hull:20,hullMax:20,fuel:20,fuelMax:20,scraps:0,control:"Vector Cockpit — Start combat with 1 Shield",engines:"Oxygen Jets — Roll 2d6; +1 die on first turn",modules:["G.R.E. Missiles — Deal 8 damage (5-6)","Particle Cannons — Deal 3 damage, stacks (3-5)","",""],cargo:Array(6).fill("")});
const INIT={session:0,logs:[],cole:mkCole(),vela:mkVela(),ship:mkS(),hexMap:{},crew:Array(4).fill(null).map(mkCrew),campaignMap:null,chapter:1,cyberSession:null};

const merge=function(sv){
 var ec=function(c,base){
  base=base||mkC();var src=c||{};
  var merged=Object.assign({},base,src,{fav:Object.assign({},base.fav,src.fav||{})});
  if(!src.weapons||src.weapons.every(function(w){return !w.name;}))merged.weapons=base.weapons;
  if(!src.inventory||src.inventory.every(function(v){return !v;}))merged.inventory=base.inventory;
  if(!src.memory||src.memory.every(function(v){return !v;}))merged.memory=base.memory;
  if(!src.cybertech||src.cybertech.every(function(v){return !v;}))merged.cybertech=base.cybertech;
  if(!src.vigor&&!src.grace&&!src.mind&&!src.tech){merged.vigor=base.vigor;merged.grace=base.grace;merged.mind=base.mind;merged.tech=base.tech;}
  return merged;
 };
 var es=function(s){var base=mkS();var src=s||{};return Object.assign({},base,src,{name:(src.name&&src.name!=="—")?src.name:base.name,control:src.control||base.control,engines:src.engines||base.engines,modules:(src.modules&&src.modules.some(function(m){return m;}))?src.modules:base.modules,cargo:src.cargo||Array(6).fill("")});};
 var rawCM=sv&&sv.campaignMap;var restoredCM=null;
 if(rawCM&&rawCM.id){var found=CAMPAIGN_MAPS.find(function(m){return m.id===rawCM.id;});if(found)restoredCM=found;}
 return Object.assign({},INIT,sv||{},{cole:ec(sv&&sv.cole,mkCole()),vela:ec(sv&&sv.vela,mkVela()),ship:es(sv&&sv.ship),hexMap:(sv&&sv.hexMap)||{},crew:(sv&&sv.crew)||Array(4).fill(null).map(mkCrew),campaignMap:restoredCM});
};

const HS=42,SQ3=Math.sqrt(3);
const SHIP_DATA={seance:{name:"THE INCONCEIVABLE",cls:"C",hull:20,act:2,color:"#FF2060",skill:"+2 damage vs ships in critical condition"},twinrotor:{name:"TWINROTOR HAULER",cls:"B",hull:20,act:3,color:"#FFB84D",skill:"Critical: +1 extra Action per turn"},snowstorm:{name:"SNOWSTORM DELTA",cls:"B",hull:20,act:2,color:"#00E5FF",skill:"Critical: gain 2 Shields"},epsilon:{name:"EPSILON INTERCEPTOR",cls:"B",hull:20,act:3,color:"#7EC8E3",skill:"Critical: enemy attacks deal -2 damage"},voyager:{name:"A-1 VOYAGER",cls:"A",hull:20,act:3,color:"#FF8C42",skill:"Restore 1 Hull when gaining a Shield"},orionmoth:{name:"ORION MOTH",cls:"B",hull:20,act:3,color:"#80DD44",skill:"First time reaching critical: gain 2 Shields"},eclipsewarden:{name:"ECLIPSE WARDEN",cls:"A",hull:20,act:4,color:"#CC88FF",skill:"Critical: +1 extra Action per turn"}};
const HD=[{q:1,r:0},{q:1,r:-1},{q:0,r:-1},{q:-1,r:0},{q:-1,r:1},{q:0,r:1}];
const h2p=function(q,r){return{x:HS*SQ3*(q+r/2),y:HS*1.5*r};};
const hPts=function(cx,cy,s){if(s==null)s=HS*.92;return Array.from({length:6},function(_,i){var a=Math.PI/3*i+Math.PI/6;return(cx+Math.cos(a)*s)+","+(cy+Math.sin(a)*s);}).join(" ");};
const HEXES=(function(){
 var h=[Object.assign({id:0,isStar:true},h2p(0,0))];var id=1;
 for(var k=1;k<=3;k++){var q=HD[4].q*k,r=HD[4].r*k;for(var s=0;s<6;s++)for(var i=0;i<k;i++){h.push(Object.assign({id:id,isStar:false,ring:k},h2p(q,r)));id++;q+=HD[s].q;r+=HD[s].r;}}
 return h;
})();

const PLANET_PALETTE=["#4488FF","#3BAADD","#FF6644","#FF4488","#44CC88","#A855F7","#FF9944","#44DDCC","#EE4466","#66AAFF","#FFCC44","#AA66FF","#55DD77","#FF77AA","#44BBEE"];
const MOON_PALETTE=["#aaaacc","#bbaadd","#ccbbaa","#aabbcc","#bbccaa"];
const getPlanetColor=function(hexId,offset){if(offset==null)offset=0;return PLANET_PALETTE[(hexId*7+offset*3)%PLANET_PALETTE.length];};
const getMoonColor=function(hexId){return MOON_PALETTE[hexId%MOON_PALETTE.length];};

const CB_NODE="#FF2060",CB_NORM="#00FFD0",CB_ACC="#c8d0ff",CB_GREEN="#00FF90";
const CYBER_CSS=`
@keyframes cyberGlitch{0%,88%,100%{transform:translateX(0)}90%{transform:translateX(-3px)}92%{transform:translateX(3px)}94%{transform:translateX(-2px)}96%{transform:translateX(2px)}}
@keyframes cyberScan{0%{background-position:0 0}100%{background-position:0 4px}}
@keyframes gridPulse{0%,100%{opacity:.6}50%{opacity:1}}
@keyframes dangerFlicker{0%,100%{opacity:1}50%{opacity:.3}}
@keyframes clockDanger{0%,100%{opacity:1;text-shadow:0 0 8px #FF2060}50%{opacity:.6;text-shadow:0 0 20px #FF2060,0 0 40px #FF206066}}
@keyframes tileAdj{0%,100%{box-shadow:0 0 8px #00FFD077}50%{box-shadow:0 0 18px #00FFD0cc,0 0 32px #00FFD044}}
@keyframes cornerPulse{0%,100%{opacity:.5}50%{opacity:1}}
@keyframes runnerGlitch{0%,80%,100%{transform:translateX(0)}85%{transform:translateX(-2px)}90%{transform:translateX(2px)}}
@keyframes termScroll{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
`;
const CYBER_MAPS=[
  ["N","X","A","X","N","X","A","X","N"],
  ["X","N","X","N","A","N","X","N","X"],
  ["N","X","A","N","X","N","A","X","N"],
  ["A","X","A","X","X","X","A","X","A"],
  ["X","N","X","N","A","N","X","A","X"],
  ["A","X","A","A","X","A","A","X","A"],
];
const CYBER_ADJ={1:[2,3],2:[1,4,5],3:[1,5,6],4:[2,7],5:[2,3,7,8],6:[3,8],7:[4,5,9],8:[5,6,9],9:[7,8]};
const CYBER_TABLES = {
  missions: {
    1: { location: "Asteroid Sea", reward: "3 Energy Cells" },
    2: { location: "Pirate Hideout", reward: "2 Data Shards" },
    3: { location: "Helios Farm", reward: "NGHTMR Key" },
    4: { location: "Research Outpost", reward: "Random Hack" },
    5: { location: "Ecumenopolis Planet", reward: "DRONE Ladybug" },
    6: { location: "Calorian Planet", reward: "Breach System" },
    7: { location: "Asteroid Satellite", reward: "DRONE Greyhound" },
    8: { location: "Crater Moon", reward: "Random Hack" },
    9: { location: "Hollow Moon", reward: "Disruptor Beams" },
    10: { location: "Settlement", reward: "Random Master Hack" },
  },
  encounters: {
    11: "Blinded by pop-up ads {CLOCK+1}",
    12: "Frames from an Old World movie flash above you",
    13: "The glitched consciousness of a Drone Operator",
    14: "ROLL MIND - Failure: Malware infects you {CLOCK+1}",
    15: "Website of a mass consumption online marketplace",
    16: "Security Automaton Bot who thinks you are a virus",
    21: "Information gate - CLOCK+1 if MIN below 2",
    22: "Old World political forum for conspiracy theories",
    23: "2 NetHackers trying to steal password data",
    24: "Never-ending Terms and Conditions document {CLOCK+1}",
    25: "Dark web drug store - buy any narcobiotic",
    26: "Android Synth searching for derelict robot software",
    31: "ROLL TECH - Failure: system glitches [-4 EN]",
    32: "Hacked CryptoSerum broker - Gain d100 credits",
    33: "3 Scientists conducting an illegal experiment",
    34: "Fairy Song Online server - your username is taken",
    35: "Fashion marketplace - buy any armor set",
    36: "NetHacker and 2 Drone Operators blocking your path",
    41: "WARG comms with coordinates of their next attack",
    42: "???",
    43: "Android Titan protecting the network from outsiders",
    44: "ROLL VIGOR - Failure: electrocuted [-4HP]",
    45: "Illegal weapon trader - buy any weapon mod",
    46: "Medusa Cyber-Terrorist uploading a virus [-1 Star]",
    51: "You see a hologram clip of your future death",
    52: "Security codes of an underwater prison facility",
    53: "2 ISF Sentinels protecting company data [-1 Star]",
    54: "Massive wire worm bot triggers your entomophobia",
    55: "Coordinates of a Medusa Settlement 3 tiles north",
    56: "Cyber-Terrorist and NetHacker with +15 HP each",
    61: "ROLL GRACE - Failure: NetPolice detects you {CLOCK+1}",
    62: "Album of an underground breakpunk band {CLOCK-1}",
    63: "Synth Apostle spreading Arch sympathy online [-1 Star]",
    64: "Ghost server outside NetPolice reach {CLOCK-1}",
    65: "Lost copy of the Old World greatest roleplaying game",
    66: "Rogue Medusa MasterHacker leaking Sector data [+1 Star]",
  },
  nodeRewards: {
    11: "HACK_Javelin or HACK_Trojan",
    12: "Gain +2 MIN for 5 cycles",
    13: "1 Data Shard or 2 Energy Cells",
    14: "HACK_Ember or HACK_Blackout",
    15: "X Energy Cells where X is TEC stat",
    16: "Gain +2 TEC for 5 cycles",
    21: "HACK_Shadow or HACK_Counterspell",
    22: "Digital Serum vault 50 credits {CLOCK+1}",
    23: "2 Flash Rounds or 2 EMP Grenades",
    24: "HACK_Volt or HACK_Kraken",
    25: "2 EMP Grenades or 2 Taser Shells",
    26: "Memory chip 10 EXP {CLOCK+1}",
    31: "HACK_Ignite or HACK_Hydra",
    32: "3 PowerGen or 3 ShieldStim",
    33: "X Data Shards where X is MIN stat {CLOCK+1}",
    34: "HACK_Mindsteal {CLOCK+4}",
    35: "Digital Serum vault 75 credits {CLOCK+2}",
    36: "2 Energy Cells or 3 AntiVirus",
    41: "DRONE_Spider {CLOCK+1}",
    42: "HACK_Parasite {CLOCK+4}",
    43: "2 NetLinks {CLOCK+3}",
    44: "Memory chip 20 EXP {CLOCK+2}",
    45: "DRONE_Greyhound {CLOCK+1}",
    46: "HACK_Supernova {CLOCK+4}",
    51: "3 NGHTMR Keys {CLOCK+2}",
    52: "Digital Serum vault 100 credits {CLOCK+3}",
    53: "DRONE_Ladybug {CLOCK+2}",
    54: "HACK_Ragnarok {CLOCK+4}",
    55: "2 NGHTMR Keys or 3 NetLinks {CLOCK+2}",
    56: "Memory chip 30 EXP {CLOCK+3}",
    61: "Broken Tesseract repairable for 100 credits",
    62: "HACK_Aegis {CLOCK+4}",
    63: "Counterfeit Trading License {CLOCK+2}",
    64: "Purple-colored Tesseract emits prismatic glow",
    65: "DRONE_OwO {CLOCK+4}",
    66: "HACK_Archangel {CLOCK+4}",
  },
  oracle: {
    1: "No, and... (things get worse)",
    2: "No",
    3: "No, but... (a small consolation)",
    4: "Yes, but... (with a complication)",
    5: "Yes",
    6: "Yes, and... (a bonus or opportunity)",
  },
};


// ══════════════════════════════════════════════════════════════════
// GHOST SIGNAL — SVG CHROME COMPONENTS
function PurgeConfirmModal(props){var onConfirm=props.onConfirm,onAbort=props.onAbort;var _m=React.createElement("div",{style:{position:"fixed",inset:0,background:"#000000bb",display:"flex",alignItems:"center",justifyContent:"center",zIndex:99999}},React.createElement("div",{style:{background:"#080010",border:"2px solid #FF2060",boxShadow:"0 0 32px #FF206088",padding:"28px 32px",maxWidth:400,width:"90%",fontFamily:MONO,textAlign:"center"}},React.createElement("div",{style:{fontSize:11,letterSpacing:3,color:"#FF2060",marginBottom:10}},"⚠  PURGE SEQUENCE INITIATED"),React.createElement("div",{style:{fontSize:10,color:CB_NORM+"99",marginBottom:22,lineHeight:1.7}},"All run progress, acquired items, and bonuses will be wiped from the netrunner profile. This cannot be undone."),React.createElement("div",{style:{display:"flex",gap:14,justifyContent:"center"}},React.createElement("button",{onClick:onConfirm,style:{background:"#FF206022",border:"1px solid #FF2060",color:"#FF2060",fontFamily:MONO,fontSize:10,letterSpacing:2,padding:"7px 18px",cursor:"pointer",transition:"background .2s"}},"CONFIRM PURGE"),React.createElement("button",{onClick:onAbort,style:{background:"transparent",border:"1px solid "+CB_NORM+"44",color:CB_NORM+"77",fontFamily:MONO,fontSize:10,letterSpacing:2,padding:"7px 18px",cursor:"pointer"}},"ABORT"))));return createPortal(_m,document.body);}
function JackOutConfirmModal(props){var onConfirm=props.onConfirm,onAbort=props.onAbort;var _m=React.createElement("div",{style:{position:"fixed",inset:0,background:"#000000bb",display:"flex",alignItems:"center",justifyContent:"center",zIndex:99999}},React.createElement("div",{style:{background:"#080010",border:"2px solid #FF2060",boxShadow:"0 0 32px #FF206088",padding:"28px 32px",maxWidth:400,width:"90%",fontFamily:MONO,textAlign:"center"}},React.createElement("div",{style:{fontSize:11,letterSpacing:3,color:"#FF2060",marginBottom:10}},"⚡  EMERGENCY DISCONNECT"),React.createElement("div",{style:{fontSize:10,color:CB_NORM+"99",marginBottom:22,lineHeight:1.7}},"Jacking out will terminate your active Cybersphere session. All unsaved progress will be lost."),React.createElement("div",{style:{display:"flex",gap:14,justifyContent:"center"}},React.createElement("button",{onClick:onConfirm,style:{background:"#FF206022",border:"1px solid #FF2060",color:"#FF2060",fontFamily:MONO,fontSize:10,letterSpacing:2,padding:"7px 18px",cursor:"pointer",transition:"background .2s"}},"JACK OUT"),React.createElement("button",{onClick:onAbort,style:{background:"transparent",border:"1px solid "+CB_NORM+"44",color:CB_NORM+"77",fontFamily:MONO,fontSize:10,letterSpacing:2,padding:"7px 18px",cursor:"pointer"}},"STAY IN"))));return createPortal(_m,document.body);}
function JackOutButton(props){
  var onJackOut=props.onJackOut;
  var confirmS=React.useState(false),confirm=confirmS[0],setConfirm=confirmS[1];
  return React.createElement(React.Fragment,null,
    confirm&&React.createElement(JackOutConfirmModal,{
      onConfirm:function(){setConfirm(false);onJackOut&&onJackOut();},
      onAbort:function(){setConfirm(false);}
    }),
    React.createElement("button",{onClick:function(){setConfirm(true);},style:{background:"transparent",border:"2px solid #FF2060",color:"#FF2060",fontFamily:ORB,fontSize:8,letterSpacing:3,padding:"5px 10px",cursor:"pointer",borderRadius:1,boxShadow:"0 0 8px #FF206044",textShadow:"0 0 4px #FF2060"}},"\u23cf JACK OUT")
  );
}
function ResetRunButton(props){
  var onReset=props.onReset,style=props.style||{};
  var [flash,setFlash]=React.useState(false);
  var confirmS=React.useState(false),confirm=confirmS[0],setConfirm=confirmS[1];
  function handleClick(){
    setConfirm(true);
  }
  function doReset(){setConfirm(false);setFlash(true);setTimeout(function(){setFlash(false);},800);onReset&&onReset();}
  return React.createElement(React.Fragment,null,confirm&&React.createElement(PurgeConfirmModal,{onConfirm:doReset,onAbort:function(){setConfirm(false);}}),React.createElement("button",{onClick:handleClick,style:Object.assign({background:"transparent",border:"1px solid "+CB_NORM+(flash?"ff":"55"),color:CB_NORM+(flash?"ff":"88"),fontFamily:ORB,fontSize:8,letterSpacing:2,padding:"5px 10px",cursor:"pointer",borderRadius:1,transition:"all .2s",boxShadow:flash?"0 0 8px "+CB_NORM+"88":undefined},style)},"↺ RESET RUN"));
}

// Paste this entire block directly above: function Toast(props){
// Also add the 4 @keyframes lines below into the END of your css const
// ══════════════════════════════════════════════════════════════════

// ── ADD THESE 4 LINES TO END OF YOUR EXISTING css CONST ───────────
// @keyframes gyroSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
// @keyframes burstSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
// @keyframes hudPulse{0%,100%{opacity:.55}50%{opacity:.9}}
// @keyframes dotBlink{0%,49%{opacity:1}50%,100%{opacity:.25}}

function HUDHeaderBar(props){
  var color=props.color||"#00FFD0",width=props.width||800,opacity=props.opacity||.55,style=props.style||{};
  return React.createElement("svg",{
    viewBox:"483 855 3533 136",
    width:width,height:Math.round(width*136/3533),
    style:Object.assign({display:"block",overflow:"visible"},style)
  },
    React.createElement("path",{
      fillRule:"evenodd",fill:color,fillOpacity:opacity,
      d:"M 571.375 900.539062 L 735.449219 900.539062 L 779.609375 855.339844 L 1222.859375 855.339844 L 1267.019531 900.539062 L 2553.671875 900.539062 L 2597.828125 855.339844 L 3427.191406 855.339844 L 3383.039062 900.539062 L 4016.941406 900.539062 L 3972.78125 945.75 L 3677.910156 945.75 L 3633.75 990.941406 L 3190.5 990.941406 L 3146.351562 945.75 L 2788.890625 945.75 L 2744.730469 990.941406 L 2301.488281 990.941406 L 2257.328125 945.75 L 1119.890625 945.75 L 1075.730469 990.941406 L 483.058594 990.941406 L 527.21875 945.75 L 527.222656 945.738281 Z M 3827.339844 855.339844 L 3932.800781 855.339844 L 3900.03125 888.890625 L 3794.570312 888.890625 Z M 3650.921875 855.339844 L 3756.378906 855.339844 L 3723.609375 888.890625 L 3618.148438 888.890625 Z M 3474.5 855.339844 L 3579.960938 855.339844 L 3547.191406 888.890625 L 3441.730469 888.890625 Z M 1812.070312 855.339844 L 1706.609375 855.339844 L 1739.378906 888.890625 L 1844.839844 888.890625 Z M 1673.839844 855.339844 L 1568.378906 855.339844 L 1601.148438 888.890625 L 1706.609375 888.890625 Z M 1535.609375 855.339844 L 1430.148438 855.339844 L 1462.921875 888.890625 L 1568.378906 888.890625 Z M 614.058594 900.539062 L 704.679688 900.539062 L 748.839844 855.339844 L 658.21875 855.339844 Z M 1397.378906 855.339844 L 1291.921875 855.339844 L 1324.691406 888.890625 L 1430.148438 888.890625 L 1397.378906 855.339844"
    })
  );
}

function HUDFooterBar(props){
  var color=props.color||"#00FFD0",width=props.width||800,opacity=props.opacity||.55,style=props.style||{};
  return React.createElement("svg",{
    viewBox:"480 2918 3539 215",
    width:width,height:Math.round(width*215/3539),
    style:Object.assign({display:"block",overflow:"visible"},style)
  },
    React.createElement("path",{
      fillRule:"evenodd",fill:color,fillOpacity:opacity,
      d:"M 3176.789062 2918.960938 L 3076.941406 2918.960938 L 3107.960938 2950.722656 L 3076.941406 2982.480469 L 3176.789062 2982.480469 L 3207.808594 2950.722656 Z M 880.683594 2933.589844 L 864.15625 2943.128906 L 847.628906 2952.671875 L 847.628906 2990.832031 L 864.15625 3000.378906 L 880.683594 3009.914062 L 897.203125 3000.378906 L 913.730469 2990.832031 L 913.730469 2952.671875 L 897.203125 2943.128906 Z M 779.671875 2933.589844 L 763.144531 2943.128906 L 746.621094 2952.671875 L 746.621094 2990.832031 L 763.144531 3000.378906 L 779.671875 3009.914062 L 796.199219 3000.378906 L 812.71875 2990.832031 L 812.71875 2952.671875 L 796.199219 2943.128906 Z M 678.660156 2933.589844 L 662.140625 2943.128906 L 645.613281 2952.671875 L 645.613281 2990.832031 L 662.140625 3000.378906 L 678.660156 3009.914062 L 695.1875 3000.378906 L 711.714844 2990.832031 L 711.714844 2952.671875 L 695.1875 2943.128906 Z M 1061.460938 2982.480469 L 1161.308594 2982.480469 L 1130.28125 2950.722656 L 1161.308594 2918.960938 L 1061.460938 2918.960938 L 1030.429688 2950.722656 Z M 1192.339844 2982.480469 L 1292.191406 2982.480469 L 1261.160156 2950.722656 L 1292.191406 2918.960938 L 1192.339844 2918.960938 L 1161.308594 2950.722656 Z M 1323.210938 2982.480469 L 1423.058594 2982.480469 L 1392.039062 2950.722656 L 1423.058594 2918.960938 L 1323.210938 2918.960938 L 1292.191406 2950.722656 Z M 521.835938 3090.152344 L 757.078125 3090.152344 L 715.269531 3132.949219 L 1153.960938 3132.949219 L 1195.78125 3090.152344 L 1237.589844 3047.355469 L 2078.789062 3047.355469 L 2099.710938 3025.945312 L 2400.289062 3025.945312 L 2421.210938 3047.355469 L 3262.410156 3047.355469 L 3304.21875 3090.152344 L 3346.03125 3132.949219 L 3784.730469 3132.949219 L 3742.921875 3090.152344 L 3978.160156 3090.152344 L 4019.96875 3047.355469 L 3536.058594 3047.355469 L 3494.25 3004.554688 L 3056.46875 3004.554688 L 2972.851562 2918.960938 L 1527.148438 2918.960938 L 1443.53125 3004.554688 L 1005.75 3004.554688 L 963.941406 3047.355469 L 480.023438 3047.355469 Z M 1529.328125 3004.554688 L 1571.140625 2961.757812 L 2078.789062 2961.757812 L 2099.710938 2940.351562 L 2400.289062 2940.351562 L 2421.210938 2961.757812 L 2928.859375 2961.757812 L 2970.671875 3004.554688 Z M 1240.898438 3068.75 L 3259.101562 3068.75 L 3300.910156 3111.546875 L 1199.089844 3111.546875 Z M 3619.320312 2933.589844 L 3635.839844 2943.136719 L 3652.371094 2952.671875 L 3652.371094 2990.832031 L 3635.839844 3000.378906 L 3619.320312 3009.914062 L 3602.800781 3000.378906 L 3586.269531 2990.832031 L 3586.269531 2952.671875 L 3602.800781 2943.136719 Z M 3720.328125 2933.589844 L 3736.859375 2943.136719 L 3753.378906 2952.671875 L 3753.378906 2990.832031 L 3736.859375 3000.378906 L 3720.328125 3009.914062 L 3703.800781 3000.378906 L 3687.28125 2990.832031 L 3687.28125 2952.671875 L 3703.800781 2943.136719 Z M 3821.328125 2933.589844 L 3837.859375 2943.136719 L 3854.390625 2952.671875 L 3854.390625 2990.832031 L 3837.859375 3000.378906 L 3821.328125 3009.914062 L 3804.808594 3000.378906 L 3788.289062 2990.832031 L 3788.289062 2952.671875 L 3804.808594 2943.136719 Z M 3438.539062 2982.480469 L 3338.691406 2982.480469 L 3369.71875 2950.722656 L 3338.691406 2918.960938 L 3438.539062 2918.960938 L 3469.570312 2950.722656 Z M 3307.660156 2982.480469 L 3207.808594 2982.480469 L 3238.839844 2950.722656 L 3207.808594 2918.960938 L 3307.660156 2918.960938 L 3338.691406 2950.722656 L 3307.660156 2982.480469"
    })
  );
}

function StatusDotBar(props){
  var color=props.color||"#00FFD0",width=props.width||600,opacity=props.opacity||.7;
  var dotActive=props.dotActive!==undefined?props.dotActive:3;
  var label=props.label||"",style=props.style||{};
  var dots=[
    {cx:2133.648438,cy:1993.820312,r:35.351562},
    {cx:2250,cy:1993.820312,r:35.351562},
    {cx:2366.351562,cy:1993.820312,r:35.351562}
  ];
  return React.createElement("div",{style:Object.assign({position:"relative"},style)},
    label?React.createElement("div",{style:{fontFamily:MONO,fontSize:9,color:color,letterSpacing:3,opacity:.55,marginBottom:2,textAlign:"center"}},label):null,
    React.createElement("svg",{
      viewBox:"448 1958 3603 226",width:width,height:Math.round(width*226/3603),
      style:{display:"block"}
    },
      React.createElement("path",{
        fillRule:"evenodd",fill:color,fillOpacity:opacity*.55,
        d:"M 4030.78125 2136.011719 L 2825.109375 2136.011719 L 2778.511719 2088.308594 L 1721.488281 2088.308594 L 1674.890625 2136.011719 L 469.222656 2136.011719 L 448.5 2157.21875 L 842.390625 2157.21875 L 816.515625 2183.710938 L 1718.101562 2183.710938 L 1764.691406 2136.011719 L 2735.308594 2136.011719 L 2781.898438 2183.710938 L 3683.488281 2183.710938 L 3657.609375 2157.21875 L 4051.5 2157.21875 Z M 2946.101562 2088.308594 L 2834.808594 2088.308594 L 2869.390625 2123.710938 L 2980.679688 2123.710938 Z M 3091.96875 2088.308594 L 2980.679688 2088.308594 L 3015.261719 2123.710938 L 3126.550781 2123.710938 Z M 3187.949219 2112.160156 L 4007.480469 2112.160156 L 3984.179688 2088.320312 L 3164.648438 2088.308594 Z M 1553.898438 2088.308594 L 1665.191406 2088.308594 L 1630.609375 2123.710938 L 1519.320312 2123.710938 Z M 1408.03125 2088.308594 L 1519.320312 2088.308594 L 1484.738281 2123.710938 L 1373.449219 2123.710938 Z M 1312.050781 2112.160156 L 492.515625 2112.160156 L 515.816406 2088.320312 L 1335.351562 2088.308594 L 1312.050781 2112.160156"
      }),
      dots.map(function(dp,i){
        var active=i<dotActive;
        return React.createElement("circle",{
          key:i,cx:dp.cx,cy:dp.cy,r:dp.r,
          fill:active?color:"none",
          stroke:color,strokeWidth:active?0:10,
          fillOpacity:active?opacity:0,
          strokeOpacity:opacity*.45,
          style:active&&i===dotActive-1?{animation:"dotBlink 1.4s ease-in-out infinite"}:{}
        });
      })
    )
  );
}

function GyroSphere(props){
  var color=props.color||"#00FFD0",size=props.size||300,opacity=props.opacity||.3;
  var spin=props.spin!==false,style=props.style||{};
  return React.createElement("svg",{
    viewBox:"3749 486 760 760",width:size,height:size,
    style:Object.assign({display:"block"},style)
  },
    React.createElement("g",{style:spin?{animation:"gyroSpin 35s linear infinite",transformOrigin:"4129px 866px"}:{}},
      React.createElement("path",{fillRule:"nonzero",fill:color,fillOpacity:opacity,
        d:"M 4129.390625 486.261719 C 4234.398438 486.261719 4329.46875 528.828125 4398.289062 597.640625 C 4467.109375 666.460938 4509.679688 761.539062 4509.679688 866.550781 C 4509.679688 971.558594 4467.109375 1066.628906 4398.289062 1135.449219 C 4329.46875 1204.269531 4234.398438 1246.828125 4129.390625 1246.828125 C 4024.378906 1246.828125 3929.300781 1204.269531 3860.488281 1135.449219 C 3791.671875 1066.628906 3749.101562 971.550781 3749.101562 866.550781 C 3749.101562 761.539062 3791.671875 666.460938 3860.488281 597.640625 C 3929.308594 528.820312 4024.378906 486.261719 4129.390625 486.261719 Z M 4122.328125 1029.929688 L 4122.109375 882.359375 C 4122.101562 878.269531 4118.761719 874.941406 4114.671875 874.941406 L 3774.121094 875.441406 C 3771.789062 875.441406 3769.78125 876.410156 3768.320312 878.238281 C 3766.871094 880.058594 3766.371094 882.238281 3766.890625 884.519531 C 3775.789062 923.570312 3813.308594 958.980469 3869.441406 985.929688 C 3932.601562 1016.261719 4018.898438 1035.578125 4114.761719 1037.371094 C 4118.828125 1037.410156 4122.328125 1034.011719 4122.328125 1029.929688 Z M 3773.699219 859.75 L 4114.648438 859.261719 C 4118.738281 859.25 4122.070312 855.910156 4122.070312 851.820312 L 4121.851562 703.148438 C 4121.851562 699.078125 4118.28125 695.691406 4114.28125 695.730469 C 4018.609375 697.578125 3932.5 716.878906 3869.441406 747.160156 C 3812.210938 774.640625 3774.320312 810.921875 3766.398438 850.878906 C 3765.949219 853.140625 3766.488281 855.261719 3767.949219 857.039062 C 3769.410156 858.820312 3771.398438 859.761719 3773.699219 859.75 Z M 4137.53125 703.179688 L 4137.75 851.800781 C 4137.761719 855.890625 4141.101562 859.21875 4145.191406 859.210938 L 4484.890625 858.71875 C 4489.210938 858.71875 4492.140625 855.148438 4492.140625 849.75 C 4483.730469 810.230469 4446.019531 774.378906 4389.339844 747.160156 C 4326.421875 716.941406 4240.53125 697.660156 4145.109375 695.738281 C 4141.039062 695.699219 4137.53125 699.109375 4137.53125 703.179688 Z M 4484.859375 874.410156 L 4145.210938 874.898438 C 4141.121094 874.910156 4137.789062 878.25 4137.789062 882.339844 L 4138.011719 1029.929688 C 4138.011719 1034.011719 4141.511719 1037.390625 4145.589844 1037.339844 C 4240.820312 1035.371094 4326.53125 1016.101562 4389.339844 985.929688 C 4446.011719 958.71875 4483.71875 922.878906 4492.140625 883.378906 C 4492.621094 881.109375 4489.179688 874.398438 4484.859375 874.410156 Z"
      })
    )
  );
}

function OrreryRings(props){
  var color=props.color||"#00FFD0",size=props.size||300,opacity=props.opacity||.25,style=props.style||{};
  return React.createElement("svg",{
    viewBox:"2665 2534 513 513",width:size,height:size,
    style:Object.assign({display:"block"},style)
  },
    React.createElement("path",{
      fillRule:"evenodd",fill:color,fillOpacity:opacity,
      d:"M 2665.261719 2791.179688 C 2665.261719 2734.101562 2713.738281 2684.039062 2786.558594 2655.980469 C 2776.53125 2682 2769.308594 2711.140625 2765.578125 2742.28125 C 2704.578125 2753.550781 2665.261719 2771.261719 2665.261719 2791.179688 C 2665.261719 2811.101562 2704.578125 2828.808594 2765.578125 2840.078125 C 2769.308594 2871.21875 2776.53125 2900.359375 2786.558594 2926.378906 C 2713.738281 2898.320312 2665.261719 2848.261719 2665.261719 2791.179688 Z M 2921.761719 2534.679688 C 2978.839844 2534.679688 3028.898438 2583.160156 3056.96875 2655.980469 C 3030.941406 2645.941406 3001.808594 2638.71875 2970.660156 2635 C 2959.398438 2573.988281 2941.679688 2534.679688 2921.761719 2534.679688 Z M 3056.96875 2655.980469 C 3178.269531 2703.300781 3178.269531 2879.058594 3056.96875 2926.390625 C 3067 2900.359375 3074.21875 2871.21875 3077.949219 2840.078125 C 3138.949219 2828.808594 3178.269531 2811.101562 3178.269531 2791.179688 C 3178.269531 2771.261719 3138.949219 2753.550781 3077.949219 2742.28125 C 3074.21875 2711.140625 3067 2682 3056.96875 2655.980469 Z M 2861.808594 2731.230469 C 2860.710938 2750.460938 2860.121094 2770.539062 2860.121094 2791.179688 C 2860.121094 2811.820312 2860.710938 2831.898438 2861.808594 2851.128906 C 2826.289062 2849.089844 2793.640625 2845.269531 2765.578125 2840.078125 C 2763.679688 2824.25 2762.691406 2807.898438 2762.691406 2791.179688 C 2762.691406 2774.460938 2763.679688 2758.109375 2765.578125 2742.28125 C 2793.640625 2737.101562 2826.289062 2733.28125 2861.808594 2731.230469 Z M 2921.761719 2534.679688 C 2901.839844 2534.679688 2884.128906 2574 2872.859375 2635 C 2841.71875 2638.71875 2812.589844 2645.941406 2786.558594 2655.980469 C 2814.621094 2583.160156 2864.679688 2534.679688 2921.761719 2534.679688"
    })
  );
}

// ══════════════════════════════════════════════════════════════════
// GHOST SIGNAL — BATCH 3: SYMBOL-BASED UI COMPONENTS
// Append these to the same block, still above function Toast(
// ══════════════════════════════════════════════════════════════════

function CPHeaderBar(props){
  var color=props.color||"#00FFD0",width=props.width||400,opacity=props.opacity||.55,style=props.style||{};
  var h=Math.round(width*50/500);
  return React.createElement("svg",{viewBox:"0 0 500 50",width:width,height:h,style:Object.assign({display:"block",overflow:"visible"},style)},
    React.createElement("defs",null,
      React.createElement("filter",{id:"cpglow-hdr-"+color.replace("#",""),x:"-50%",y:"-50%",width:"200%",height:"200%"},
        React.createElement("feGaussianBlur",{stdDeviation:"2",result:"coloredBlur"}),
        React.createElement("feMerge",null,
          React.createElement("feMergeNode",{in:"coloredBlur"}),
          React.createElement("feMergeNode",{in:"SourceGraphic"})
        )
      )
    ),
    React.createElement("path",{fill:color,fillOpacity:opacity*.18,stroke:"none",d:"M0,10 L400,10 L420,30 L500,30 L500,50 L0,50 Z"}),
    React.createElement("path",{fill:"none",stroke:color,strokeWidth:1.5,strokeOpacity:opacity,d:"M0,10 L400,10 L420,30 L500,30",filter:"url(#cpglow-hdr-"+color.replace("#","")+")"}),
    React.createElement("rect",{x:10,y:15,width:50,height:2,fill:color,fillOpacity:opacity}),
    React.createElement("rect",{x:70,y:15,width:10,height:2,fill:color,fillOpacity:opacity})
  );
}

function CPCornerData(props){
  var color=props.color||"#00FFD0",size=props.size||80,label=props.label||"STATUS: OK",style=props.style||{};
  return React.createElement("svg",{viewBox:"0 0 100 100",width:size,height:size,style:Object.assign({display:"block",overflow:"visible"},style)},
    React.createElement("defs",null,
      React.createElement("filter",{id:"cpglow-cor-"+color.replace("#",""),x:"-50%",y:"-50%",width:"200%",height:"200%"},
        React.createElement("feGaussianBlur",{stdDeviation:"3",result:"coloredBlur"}),
        React.createElement("feMerge",null,
          React.createElement("feMergeNode",{in:"coloredBlur"}),
          React.createElement("feMergeNode",{in:"SourceGraphic"})
        )
      )
    ),
    React.createElement("path",{fill:"none",stroke:color,strokeWidth:1.5,d:"M100,0 L0,0 L0,100",filter:"url(#cpglow-cor-"+color.replace("#","")+")"}),
    React.createElement("rect",{x:5,y:5,width:15,height:15,fill:color,fillOpacity:.35}),
    label?React.createElement("text",{x:30,y:15,fill:color,fontFamily:"monospace",fontSize:10,fillOpacity:.8},label):null
  );
}

function CPButton(props){
  var color=props.color||"#00FFD0",width=props.width||160,label=props.label||"",onClick=props.onClick,style=props.style||{};
  var h=Math.round(width*50/200);
  var flip=props.flip; // flip=true gives the magenta mirrored shape
  var pathD=flip
    ?"M20,0 L200,0 L200,30 L180,50 L0,50 L0,20 Z"
    :"M0,0 L180,0 L200,20 L200,50 L20,50 L0,30 Z";
  return React.createElement("div",{onClick:onClick,style:Object.assign({position:"relative",display:"inline-flex",alignItems:"center",justifyContent:"center",cursor:onClick?"pointer":"default"},style)},
    React.createElement("svg",{viewBox:"0 0 200 50",width:width,height:h,style:{display:"block",overflow:"visible"}},
      React.createElement("defs",null,
        React.createElement("filter",{id:"cpglow-btn-"+color.replace("#",""),x:"-50%",y:"-50%",width:"200%",height:"200%"},
          React.createElement("feGaussianBlur",{stdDeviation:"2",result:"coloredBlur"}),
          React.createElement("feMerge",null,
            React.createElement("feMergeNode",{in:"coloredBlur"}),
            React.createElement("feMergeNode",{in:"SourceGraphic"})
          )
        ),
        React.createElement("linearGradient",{id:"cpgrad-btn-"+color.replace("#",""),x1:"0%",y1:"0%",x2:"100%",y2:"0%"},
          React.createElement("stop",{offset:"0%",style:{stopColor:color,stopOpacity:.05}}),
          React.createElement("stop",{offset:"100%",style:{stopColor:color,stopOpacity:.2}})
        )
      ),
      React.createElement("path",{fill:"url(#cpgrad-btn-"+color.replace("#","")+")",stroke:"none",d:pathD}),
      React.createElement("path",{fill:"none",stroke:color,strokeWidth:1.5,d:pathD,filter:"url(#cpglow-btn-"+color.replace("#","")+")"})        
    ),
    label?React.createElement("span",{style:{position:"absolute",fontFamily:MONO,fontSize:10,letterSpacing:2,color:color,pointerEvents:"none"}},label):null
  );
}

function CPProgressBar(props){
  // value: 0-1, color defaults to Vela teal
  var color=props.color||"#00FFD0",width=props.width||240,value=props.value!==undefined?props.value:.75;
  var label=props.label||"",style=props.style||{};
  var trackH=16,tileW=14,gap=2;
  var filledTiles=Math.round(value*Math.floor(width/tileW));
  var totalTiles=Math.floor(width/(tileW+gap));
  return React.createElement("div",{style:Object.assign({display:"flex",flexDirection:"column",gap:3},style)},
    label?React.createElement("div",{style:{fontFamily:MONO,fontSize:9,color:color,letterSpacing:3,opacity:.55}},label):null,
    React.createElement("svg",{width:width,height:trackH,style:{display:"block",overflow:"visible"}},
      React.createElement("defs",null,
        React.createElement("filter",{id:"cpglow-bar-"+color.replace("#",""),x:"-50%",y:"-50%",width:"200%",height:"200%"},
          React.createElement("feGaussianBlur",{stdDeviation:"1.5",result:"coloredBlur"}),
          React.createElement("feMerge",null,
            React.createElement("feMergeNode",{in:"coloredBlur"}),
            React.createElement("feMergeNode",{in:"SourceGraphic"})
          )
        )
      ),
      React.createElement("rect",{x:0,y:0,width:width,height:trackH,rx:2,fill:"#0a0a12",stroke:color,strokeWidth:1,strokeOpacity:.25}),
      Array.from({length:totalTiles},function(_,i){
        var filled=i<filledTiles;
        var x=i*(tileW+gap)+gap;
        return React.createElement("rect",{
          key:i,x:x,y:3,width:tileW-2,height:trackH-6,rx:1,
          fill:filled?color:"none",
          fillOpacity:filled?.85:0,
          stroke:filled?"none":color,strokeWidth:filled?0:.5,strokeOpacity:.2,
          filter:filled?"url(#cpglow-bar-"+color.replace("#","")+")":undefined
        });
      })
    )
  );
}

function CPGaugeArc(props){
  var color=props.color||"#00FFD0",size=props.size||100,value=props.value!==undefined?props.value:.75;
  var label=props.label||(Math.round(value*100)+"%"),style=props.style||{};
  var circumference=2*Math.PI*40;
  var arcFill=value*circumference*0.5; // semicircle gauge
  var arcTotal=circumference;
  return React.createElement("svg",{viewBox:"0 0 100 100",width:size,height:size,style:Object.assign({display:"block"},style)},
    React.createElement("defs",null,
      React.createElement("filter",{id:"cpglow-gauge-"+color.replace("#",""),x:"-50%",y:"-50%",width:"200%",height:"200%"},
        React.createElement("feGaussianBlur",{stdDeviation:"2",result:"coloredBlur"}),
        React.createElement("feMerge",null,
          React.createElement("feMergeNode",{in:"coloredBlur"}),
          React.createElement("feMergeNode",{in:"SourceGraphic"})
        )
      )
    ),
    React.createElement("circle",{cx:50,cy:50,r:40,fill:"none",stroke:color,strokeOpacity:.2,strokeWidth:4,strokeDasharray:"180 360",strokeLinecap:"round",transform:"rotate(-90 50 50)"}),
    React.createElement("circle",{cx:50,cy:50,r:40,fill:"none",stroke:color,strokeWidth:4,strokeDasharray:(value*180)+" 360",strokeLinecap:"round",transform:"rotate(-90 50 50)",filter:"url(#cpglow-gauge-"+color.replace("#","")+")"}),
    React.createElement("text",{x:50,y:56,textAnchor:"middle",fill:color,fontFamily:MONO,fontSize:14,fontWeight:"bold",fillOpacity:.9},label)
  );
}

function CPIconGlitch(props){
  var color=props.color||"#00FFD0",accentA=props.accentA||"#FF2D78",accentB=props.accentB||"#00FFD0";
  var size=props.size||24,style=props.style||{};
  return React.createElement("svg",{viewBox:"0 0 24 24",width:size,height:size,style:Object.assign({display:"block"},style)},
    React.createElement("defs",null,
      React.createElement("filter",{id:"cpglow-glitch",x:"-50%",y:"-50%",width:"200%",height:"200%"},
        React.createElement("feGaussianBlur",{stdDeviation:"1",result:"coloredBlur"}),
        React.createElement("feMerge",null,
          React.createElement("feMergeNode",{in:"coloredBlur"}),
          React.createElement("feMergeNode",{in:"SourceGraphic"})
        )
      )
    ),
    React.createElement("path",{fill:color,d:"M12,2 L2,22 L22,22 Z M12,6 L19,19 L5,19 Z",filter:"url(#cpglow-glitch)"}),
    React.createElement("rect",{x:11,y:10,width:2,height:5,fill:color}),
    React.createElement("rect",{x:11,y:16,width:2,height:2,fill:color}),
    React.createElement("rect",{x:2,y:5,width:6,height:1,fill:accentA,fillOpacity:.7}),
    React.createElement("rect",{x:18,y:15,width:4,height:1,fill:accentB,fillOpacity:.7})
  );
}

function CPIconTarget(props){
  var color=props.color||"#00FFD0",size=props.size||24,style=props.style||{};
  return React.createElement("svg",{viewBox:"0 0 24 24",width:size,height:size,style:Object.assign({display:"block"},style)},
    React.createElement("defs",null,
      React.createElement("filter",{id:"cpglow-tgt",x:"-50%",y:"-50%",width:"200%",height:"200%"},
        React.createElement("feGaussianBlur",{stdDeviation:"1.5",result:"coloredBlur"}),
        React.createElement("feMerge",null,
          React.createElement("feMergeNode",{in:"coloredBlur"}),
          React.createElement("feMergeNode",{in:"SourceGraphic"})
        )
      )
    ),
    React.createElement("circle",{cx:12,cy:12,r:10,fill:"none",stroke:color,strokeWidth:1.5,filter:"url(#cpglow-tgt)"}),
    React.createElement("circle",{cx:12,cy:12,r:3,fill:"none",stroke:color,strokeWidth:1.5}),
    React.createElement("path",{fill:"none",stroke:color,strokeWidth:1.5,d:"M12,2 L12,6 M12,18 L12,22 M2,12 L6,12 M18,12 L22,12"})
  );
}

function RadialBurst(props){
  var color=props.color||"#00FFD0",size=props.size||120,opacity=props.opacity||.6;
  var spin=props.spin!==false,style=props.style||{};
  var petalDs=[
    "M 4129.140625 2534.679688 C 4139.710938 2534.679688 4148.28125 2592.101562 4148.28125 2662.929688 C 4148.28125 2674.28125 4148.050781 2685.28125 4147.640625 2695.761719 C 4141.648438 2694.609375 4135.46875 2694 4129.140625 2694 C 4122.808594 2694 4116.628906 2694.609375 4110.628906 2695.761719 C 4110.21875 2685.28125 4110 2674.28125 4110 2662.929688 C 4110 2592.101562 4118.570312 2534.679688 4129.140625 2534.679688",
    "M 4385.640625 2791.179688 C 4385.640625 2801.75 4328.21875 2810.320312 4257.390625 2810.320312 C 4246.039062 2810.320312 4235.039062 2810.101562 4224.558594 2809.679688 C 4225.710938 2803.691406 4226.320312 2797.511719 4226.320312 2791.179688 C 4226.320312 2784.851562 4225.710938 2778.671875 4224.558594 2772.679688 C 4235.039062 2772.261719 4246.039062 2772.039062 4257.390625 2772.039062 C 4328.21875 2772.039062 4385.640625 2780.609375 4385.640625 2791.179688",
    "M 4129.140625 3047.679688 C 4118.570312 3047.679688 4110 2990.261719 4110 2919.429688 C 4110 2908.078125 4110.21875 2897.078125 4110.628906 2886.601562 C 4116.628906 2887.75 4122.808594 2888.371094 4129.140625 2888.371094 C 4135.46875 2888.371094 4141.648438 2887.75 4147.640625 2886.601562 C 4148.058594 2897.078125 4148.28125 2908.078125 4148.28125 2919.429688 C 4148.28125 2990.261719 4139.710938 3047.679688 4129.140625 3047.679688",
    "M 3872.640625 2791.179688 C 3872.640625 2780.609375 3930.050781 2772.039062 4000.890625 2772.039062 C 4012.238281 2772.039062 4023.238281 2772.261719 4033.71875 2772.679688 C 4032.558594 2778.671875 4031.949219 2784.851562 4031.949219 2791.179688 C 4031.949219 2797.511719 4032.558594 2803.691406 4033.71875 2809.691406 C 4023.238281 2810.101562 4012.238281 2810.320312 4000.890625 2810.320312 C 3930.050781 2810.320312 3872.640625 2801.75 3872.640625 2791.179688",
    "M 4351.28125 2662.929688 C 4356.558594 2672.078125 4311.121094 2708.210938 4249.78125 2743.628906 C 4239.949219 2749.300781 4230.308594 2754.609375 4221.03125 2759.488281 C 4216.929688 2747.601562 4210.589844 2736.75 4202.511719 2727.449219 C 4211.378906 2721.851562 4220.800781 2716.160156 4230.640625 2710.480469 C 4291.980469 2675.070312 4345.988281 2653.78125 4351.28125 2662.929688",
    "M 3907 2919.429688 C 3901.71875 2910.28125 3947.160156 2874.148438 4008.5 2838.730469 C 4018.328125 2833.058594 4027.960938 2827.75 4037.238281 2822.871094 C 4041.339844 2834.761719 4047.679688 2845.609375 4055.761719 2854.910156 C 4046.890625 2860.511719 4037.46875 2866.199219 4027.640625 2871.878906 C 3966.300781 2907.300781 3912.289062 2928.589844 3907 2919.429688",
    "M 4351.28125 2919.429688 C 4345.988281 2928.589844 4291.980469 2907.300781 4230.640625 2871.878906 C 4220.800781 2866.199219 4211.378906 2860.511719 4202.511719 2854.910156 C 4210.589844 2845.609375 4216.929688 2834.761719 4221.03125 2822.871094 C 4230.308594 2827.75 4239.949219 2833.058594 4249.78125 2838.730469 C 4311.121094 2874.148438 4356.558594 2910.28125 4351.28125 2919.429688",
    "M 3907 2662.929688 C 3912.289062 2653.78125 3966.289062 2675.070312 4027.640625 2710.480469 C 4037.46875 2716.160156 4046.890625 2721.851562 4055.761719 2727.449219 C 4047.679688 2736.75 4041.339844 2747.601562 4037.238281 2759.488281 C 4027.960938 2754.609375 4018.328125 2749.300781 4008.5 2743.628906 C 3947.160156 2708.210938 3901.71875 2672.078125 3907 2662.929688"
  ];
  return React.createElement("svg",{
    viewBox:"3872 2534 514 514",width:size,height:size,
    style:Object.assign({display:"block"},style)
  },
    React.createElement("g",{style:spin?{animation:"burstSpin 20s linear infinite",transformOrigin:"4129px 2791px"}:{}},
      petalDs.map(function(d,i){
        return React.createElement("path",{key:i,fillRule:"evenodd",fill:color,fillOpacity:opacity,d:d});
      })
    )
  );
}


// === GHOST SIGNAL - INLINE DICE ROLL SYSTEM ===

function DiceRollInline(props){
  var sides=props.sides||20;
  var onRoll=props.onRoll;
  var color=props.color||"#00FFD0";
  var rerollAllowed=props.rerollAllowed||false;
  var phaseS=React.useState("idle");var phase=phaseS[0];var setPhase=phaseS[1];
  var resultS=React.useState(null);var result=resultS[0];var setResult=resultS[1];
  var rerollUsedS=React.useState(false);var rerollUsed=rerollUsedS[0];var setRerollUsed=rerollUsedS[1];

  function doRoll(isReroll){
    var roll;
    if(sides===66){
      var tens=Math.floor(Math.random()*6)+1;
      var units=Math.floor(Math.random()*6)+1;
      roll=tens*10+units;
    } else {
      roll=Math.floor(Math.random()*sides)+1;
    }
    setTimeout(function(){
      setResult(roll);
      setPhase("done");
      if(isReroll)setRerollUsed(true);
      onRoll&&onRoll(roll,sides,isReroll);
    },320);
  }

  function handleClick(){
    if(phase==="idle"){setPhase("rolling");doRoll(false);return;}
    if(phase==="done"&&rerollAllowed&&!rerollUsed){setPhase("rerolling");doRoll(true);}
  }

  var isCrit=sides!==66&&result===sides;
  var isFumble=sides!==66&&result===1;
  var canReroll=phase==="done"&&rerollAllowed&&!rerollUsed;
  var isSpinning=phase==="rolling"||phase==="rerolling";
  var displayColor=phase==="done"
    ?(isCrit?"#FFD700":isFumble?"#FF2D78":color)
    :color;
  var label=phase==="idle"
    ?"rol d"+sides
    :isSpinning?"..."
    :"d"+sides+" -> "+result+(isCrit?" [CRIT]":isFumble?" [FUMBLE]":"")+(canReroll?" [HACK]":"");

  return React.createElement("span",{
    onClick:handleClick,
    title:canReroll?"CYBERHACK: reroll available":undefined,
    style:{
      display:"inline-block",
      fontFamily:MONO,
      fontSize:"0.82em",
      letterSpacing:2,
      color:displayColor,
      border:"1px solid "+displayColor+(phase==="idle"?"99":""),
      borderRadius:2,
      padding:"1px 7px",
      margin:"0 3px",
      cursor:(phase==="idle"||canReroll)?"pointer":"default",
      opacity:isSpinning?0.5:1,
      background:phase==="done"?displayColor+"16":displayColor+"0d",
      boxShadow:phase==="done"?"0 0 6px "+displayColor+"55":"none",
      transition:"color .25s,border-color .25s,box-shadow .25s,opacity .15s",
      verticalAlign:"middle",
      userSelect:"none"
    }
  },label);
}

function parseInlineDice(text,onRoll,color,rerollAllowed){
  if(!text||typeof text!=="string")return [text];
  var parts=text.split(/(rol\s+d\d+)/gi);
  if(parts.length===1)return [text];
  return parts.map(function(part,i){
    var m=part.match(/^roll?\s+d(\d+)$/i);
    if(m)return React.createElement(DiceRollInline,{
      key:"dice-"+i+"-"+m[1],
      sides:parseInt(m[1],10),
      onRoll:onRoll,
      color:color,
      rerollAllowed:rerollAllowed||false
    });
    return part;
  });
}

// ── TOAST ──────────────────────────────────────────────────────────────────
function Toast(props){
 return React.createElement("div",{style:{position:"fixed",bottom:90,left:"50%",transform:"translateX(-50%)",background:BG,border:"1px solid "+(props.color||"#00FFD0")+"88",borderRadius:6,padding:"8px 20px",fontFamily:MONO,fontSize:11,color:props.color||"#00FFD0",letterSpacing:2,zIndex:9999,animation:"toastIn .2s ease",pointerEvents:"none"}},props.msg);
}

// ── HEX ICONS (Batch 1 — animated, redesigned) ────────────────────────────
function HexIcon(props){
 var t=props.t,x=props.x,y=props.y,hexId=props.hexId||0,anim=props.anim!==false;
 if(props.ship2&&!props._p){return React.createElement("g",null,React.createElement("g",{transform:"translate("+(x-9)+","+(y-6)+") scale(0.76) translate(-"+x+",-"+y+")"},React.createElement(HexIcon,{t:t,x:x,y:y,anim:anim,_p:1})),React.createElement("g",{transform:"translate("+(x+9)+","+(y+6)+") scale(0.76) translate(-"+x+",-"+y+")"},React.createElement(HexIcon,{t:props.ship2,x:x,y:y,anim:false,_p:1})));}

 var pc=getPlanetColor(hexId),pc2=getPlanetColor(hexId,1),mc=getMoonColor(hexId),gid="pg"+hexId,sid="sh"+hexId;
 if(t==="barrier"){
  return React.createElement("g",null,
   React.createElement("polygon",{points:hPts(x,y,HS*.85),fill:BARRIER_C+"18",stroke:BARRIER_C,strokeWidth:2.5,strokeDasharray:"6 3"}),
   React.createElement("text",{x:x,y:y+5,textAnchor:"middle",fontSize:14,fontFamily:"monospace",fill:BARRIER_C,opacity:.9},"✕")
  );
 }
 if(t==="base"){
  return React.createElement("g",{filter:"drop-shadow(0 0 8px "+BASE_C+")"},
   React.createElement("polygon",{points:hPts(x,y,HS*.75),fill:BASE_C+"33",stroke:BASE_C,strokeWidth:2}),
   React.createElement("text",{x:x,y:y+5,textAnchor:"middle",fontSize:15,fontFamily:"monospace",fill:BASE_C},"⬡")
  );
 }
 if(t==="seance") return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?"shipPulse 2s ease-in-out infinite":"none"},filter:"drop-shadow(0 0 6px #FF206099)"},
 React.createElement("polygon",{points:"0,-15 -2.5,10 2.5,10",fill:"#FF2060",opacity:.9}),
 React.createElement("polygon",{points:"0,-10 -17,9 -3,9",fill:"#FF2060",opacity:.86}),
 React.createElement("polygon",{points:"0,-10 17,9 3,9",fill:"#FF2060",opacity:.86}),
 React.createElement("ellipse",{cx:0,cy:-7,rx:1.8,ry:3.5,fill:"#ff9090",opacity:.7}),
 React.createElement("rect",{x:-5,y:7,width:4,height:5,rx:1.5,fill:"#FF2060",opacity:.9}),
 React.createElement("rect",{x:1,y:7,width:4,height:5,rx:1.5,fill:"#FF2060",opacity:.9})
);
if(t==="twinrotor"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("ellipse",{cx:0,cy:-2,rx:5,ry:11,fill:sc,opacity:.9}),React.createElement("rect",{x:-14,y:-5,width:28,height:2,rx:1,fill:sc,opacity:.75}),React.createElement("circle",{cx:-14,cy:-4,r:4,fill:"none",stroke:sc,strokeWidth:1.5}),React.createElement("circle",{cx:14,cy:-4,r:4,fill:"none",stroke:sc,strokeWidth:1.5}),React.createElement("path",{d:"M-6,7 Q0,13 6,7",fill:sc,opacity:.85,stroke:sc,strokeWidth:1}),React.createElement("rect",{x:-4,y:-14,width:2,height:4,fill:sc}),React.createElement("rect",{x:2,y:-14,width:2,height:4,fill:sc}));}
if(t==="snowstorm"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("polygon",{points:"0,-15 -13,8 -7,3 7,3 13,8",fill:sc,opacity:.9}),React.createElement("polygon",{points:"0,-15 -2,2 2,2",fill:"#ffffff",opacity:.2}),React.createElement("ellipse",{cx:-8,cy:4,rx:2,ry:3,fill:"#0a0a14",opacity:.7}),React.createElement("ellipse",{cx:8,cy:4,rx:2,ry:3,fill:"#0a0a14",opacity:.7}));}
if(t==="epsilon"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("rect",{x:-2,y:-15,width:4,height:30,rx:1,fill:sc,opacity:.9}),React.createElement("rect",{x:-14,y:-4,width:28,height:5,rx:1,fill:sc,opacity:.85}),React.createElement("rect",{x:-4,y:-15,width:8,height:9,rx:1,fill:sc}),React.createElement("polygon",{points:"-14,-1 -19,-1 -16,2",fill:sc,opacity:.7}),React.createElement("polygon",{points:"14,-1 19,-1 16,2",fill:sc,opacity:.7}),React.createElement("rect",{x:-1,y:10,width:2,height:5,fill:sc,opacity:.7}));}
if(t==="voyager"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("rect",{x:-15,y:-7,width:30,height:5,rx:1,fill:sc,opacity:.85}),React.createElement("ellipse",{cx:-15,cy:-4,rx:3,ry:6,fill:sc,opacity:.9}),React.createElement("ellipse",{cx:15,cy:-4,rx:3,ry:6,fill:sc,opacity:.9}),React.createElement("rect",{x:-6,y:-13,width:12,height:8,rx:1,fill:sc}),React.createElement("rect",{x:-2,y:-2,width:4,height:13,rx:1,fill:sc,opacity:.8}),React.createElement("rect",{x:-5,y:9,width:2,height:1,fill:sc,opacity:.5}),React.createElement("rect",{x:3,y:9,width:2,height:1,fill:sc,opacity:.5}));}
if(t==="orionmoth"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("ellipse",{cx:0,cy:1,rx:13,ry:9,fill:sc,opacity:.9}),React.createElement("circle",{cx:0,cy:1,r:4,fill:"#0a0a14",opacity:.65}),React.createElement("path",{d:"M-6,8 Q0,14 6,8",fill:sc,opacity:.85,stroke:sc,strokeWidth:1.5}),React.createElement("polygon",{points:"-5,-8 -9,-13 -3,-9",fill:sc}),React.createElement("polygon",{points:"5,-8 9,-13 3,-9",fill:sc}));}
if(t==="eclipsewarden"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("rect",{x:-1,y:-18,width:2,height:13,fill:sc}),React.createElement("circle",{cx:0,cy:-3,r:5,fill:sc,opacity:.95}),React.createElement("path",{d:"M-3,-14 A12,14 0 0,0 -3,10",fill:"none",stroke:sc,strokeWidth:2.5}),React.createElement("path",{d:"M3,-14 A12,14 0 0,1 3,10",fill:"none",stroke:sc,strokeWidth:2.5}),React.createElement("line",{x1:-4,y1:8,x2:-7,y2:13,stroke:sc,strokeWidth:1.5}),React.createElement("line",{x1:4,y1:8,x2:7,y2:13,stroke:sc,strokeWidth:1.5}),React.createElement("line",{x1:-2,y1:10,x2:-4,y2:15,stroke:sc,strokeWidth:1}),React.createElement("line",{x1:2,y1:10,x2:4,y2:15,stroke:sc,strokeWidth:1}));}
if(t==="vectorace"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("polygon",{points:"0,-14 -3,8 3,8",fill:sc,opacity:.9}),React.createElement("ellipse",{cx:-7,cy:2,rx:2.5,ry:8,fill:sc,opacity:.8}),React.createElement("ellipse",{cx:7,cy:2,rx:2.5,ry:8,fill:sc,opacity:.8}),React.createElement("polygon",{points:"-4,-5 -7,-10 -4,0",fill:sc}),React.createElement("polygon",{points:"4,-5 7,-10 4,0",fill:sc}));}
if(t==="smuggler"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("polygon",{points:"-13,-12 -8,-12 -8,9 -11,13 -13,8",fill:sc,opacity:.9}),React.createElement("polygon",{points:"8,-12 13,-12 13,8 11,13 8,9",fill:sc,opacity:.9}),React.createElement("rect",{x:-8,y:-5,width:16,height:4,rx:1,fill:sc,opacity:.8}));}
if(t==="duskwing"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("polygon",{points:"0,-14 -2,6 2,6",fill:sc,opacity:.95}),React.createElement("polygon",{points:"-2,-2 -13,10 -10,10 -8,6 -5,8 -2,4",fill:sc,opacity:.9}),React.createElement("polygon",{points:"2,-2 13,10 10,10 8,6 5,8 2,4",fill:sc,opacity:.9}),React.createElement("line",{x1:-13,y1:10,x2:-13,y2:7,stroke:sc,strokeWidth:1.5}),React.createElement("line",{x1:13,y1:10,x2:13,y2:7,stroke:sc,strokeWidth:1.5}));}
if(t==="scarab"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("ellipse",{cx:-9,cy:0,rx:5,ry:12,fill:sc,opacity:.6}),React.createElement("ellipse",{cx:9,cy:0,rx:5,ry:12,fill:sc,opacity:.6}),React.createElement("ellipse",{cx:0,cy:0,rx:5,ry:8,fill:sc,opacity:.95}),React.createElement("circle",{cx:0,cy:0,r:2,fill:"#0a0a14",opacity:.55}));}
if(t==="mantis"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("polygon",{points:"0,-15 -1,-5 1,-5",fill:sc}),React.createElement("polygon",{points:"-3,-13 -5,-5 -1,-6",fill:sc,opacity:.9}),React.createElement("polygon",{points:"3,-13 5,-5 1,-6",fill:sc,opacity:.9}),React.createElement("polygon",{points:"-7,-10 -10,-4 -3,-6",fill:sc,opacity:.8}),React.createElement("polygon",{points:"7,-10 10,-4 3,-6",fill:sc,opacity:.8}),React.createElement("rect",{x:-3,y:-5,width:6,height:12,rx:1,fill:sc,opacity:.9}),React.createElement("rect",{x:-6,y:-2,width:3,height:8,rx:1,fill:sc,opacity:.75}),React.createElement("rect",{x:3,y:-2,width:3,height:8,rx:1,fill:sc,opacity:.75}),React.createElement("polygon",{points:"0,7 -2,14 2,14",fill:sc}));}
if(t==="beluga"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("rect",{x:-9,y:-15,width:18,height:8,rx:2,fill:sc}),React.createElement("rect",{x:-8,y:-7,width:3,height:2,fill:sc,opacity:.6}),React.createElement("rect",{x:5,y:-7,width:3,height:2,fill:sc,opacity:.6}),React.createElement("rect",{x:-4,y:-7,width:8,height:18,fill:sc,opacity:.85}),React.createElement("rect",{x:-6,y:-4,width:2,height:12,fill:sc,opacity:.4}),React.createElement("rect",{x:4,y:-4,width:2,height:12,fill:sc,opacity:.4}),React.createElement("polygon",{points:"-5,11 -7,16 0,18 7,16 5,11",fill:sc,opacity:.9}));}
if(t==="starpredator"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("polygon",{points:"0,-16 -2,4 2,4",fill:sc}),React.createElement("rect",{x:-3,y:-4,width:6,height:16,rx:1,fill:sc,opacity:.9}),React.createElement("polygon",{points:"-2,-2 -15,8 -12,13 -2,5",fill:sc,opacity:.85}),React.createElement("polygon",{points:"2,-2 15,8 12,13 2,5",fill:sc,opacity:.85}),React.createElement("ellipse",{cx:-14,cy:9,rx:2.5,ry:4,fill:sc}),React.createElement("ellipse",{cx:14,cy:9,rx:2.5,ry:4,fill:sc}));}
if(t==="shell4"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("ellipse",{cx:0,cy:-5,rx:8,ry:10,fill:sc,opacity:.9}),React.createElement("rect",{x:-16,y:-9,width:9,height:18,rx:2,fill:sc,opacity:.8}),React.createElement("rect",{x:7,y:-9,width:9,height:18,rx:2,fill:sc,opacity:.8}),React.createElement("rect",{x:-16,y:5,width:4,height:3,fill:sc}),React.createElement("rect",{x:12,y:5,width:4,height:3,fill:sc}),React.createElement("rect",{x:-13,y:-7,width:3,height:2,fill:"#0a0a14",opacity:.5}),React.createElement("rect",{x:10,y:-7,width:3,height:2,fill:"#0a0a14",opacity:.5}));}
if(t==="theclaw"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("rect",{x:-2,y:-15,width:5,height:30,rx:1,fill:sc,opacity:.9}),React.createElement("polygon",{points:"-2,-8 -14,-5 -17,1 -10,4 -2,1",fill:sc,opacity:.85}),React.createElement("polygon",{points:"-14,-5 -19,-1 -17,1",fill:sc}),React.createElement("rect",{x:3,y:-10,width:7,height:3,fill:sc,opacity:.6}),React.createElement("rect",{x:3,y:-5,width:9,height:2,fill:sc,opacity:.5}),React.createElement("rect",{x:3,y:0,width:7,height:3,fill:sc,opacity:.6}),React.createElement("rect",{x:3,y:5,width:5,height:2,fill:sc,opacity:.4}));}
if(t==="stingray"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("polygon",{points:"0,-7 -17,6 -10,11 0,4 10,11 17,6",fill:sc,opacity:.9}),React.createElement("rect",{x:-3,y:-7,width:6,height:9,rx:1,fill:sc}),React.createElement("rect",{x:-2,y:4,width:4,height:8,rx:1,fill:sc,opacity:.7}));}
if(t==="edgecharger"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("rect",{x:-6,y:-12,width:12,height:6,rx:1,fill:sc}),React.createElement("rect",{x:-18,y:-4,width:36,height:6,rx:1,fill:sc,opacity:.85}),React.createElement("rect",{x:-5,y:-8,width:10,height:10,rx:1,fill:sc,opacity:.7}),React.createElement("rect",{x:-19,y:-2,width:4,height:8,rx:1,fill:sc,opacity:.85}),React.createElement("rect",{x:15,y:-2,width:4,height:8,rx:1,fill:sc,opacity:.85}));}
if(t==="tarrasque"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 7px "+sc+"99)"},React.createElement("polygon",{points:"0,-10 -9,-5 -9,5 0,10 9,5 9,-5",fill:sc,opacity:.9}),React.createElement("polygon",{points:"0,-7 -6,-3.5 -6,3.5 0,7 6,3.5 6,-3.5",fill:"#0a0a14",opacity:.35}),React.createElement("line",{x1:0,y1:-10,x2:0,y2:-18,stroke:sc,strokeWidth:3.5}),React.createElement("ellipse",{cx:0,cy:-18,rx:3.5,ry:2.5,fill:sc}),React.createElement("line",{x1:-9,y1:-5,x2:-16,y2:-10,stroke:sc,strokeWidth:3.5}),React.createElement("ellipse",{cx:-16,cy:-10,rx:3.5,ry:2.5,fill:sc}),React.createElement("line",{x1:-9,y1:5,x2:-16,y2:10,stroke:sc,strokeWidth:3.5}),React.createElement("ellipse",{cx:-16,cy:10,rx:3.5,ry:2.5,fill:sc}),React.createElement("line",{x1:9,y1:-5,x2:16,y2:-10,stroke:sc,strokeWidth:3.5}),React.createElement("ellipse",{cx:16,cy:-10,rx:3.5,ry:2.5,fill:sc}),React.createElement("line",{x1:9,y1:5,x2:16,y2:10,stroke:sc,strokeWidth:3.5}),React.createElement("ellipse",{cx:16,cy:10,rx:3.5,ry:2.5,fill:sc}));}
if(t==="twinrotor"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("ellipse",{cx:0,cy:-2,rx:5,ry:11,fill:sc,opacity:.9}),React.createElement("rect",{x:-14,y:-5,width:28,height:2,rx:1,fill:sc,opacity:.75}),React.createElement("circle",{cx:-14,cy:-4,r:4,fill:"none",stroke:sc,strokeWidth:1.5}),React.createElement("circle",{cx:14,cy:-4,r:4,fill:"none",stroke:sc,strokeWidth:1.5}),React.createElement("path",{d:"M-6,7 Q0,13 6,7",fill:sc,opacity:.85,stroke:sc,strokeWidth:1}),React.createElement("rect",{x:-4,y:-14,width:2,height:4,fill:sc}),React.createElement("rect",{x:2,y:-14,width:2,height:4,fill:sc}));}
if(t==="snowstorm"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("polygon",{points:"0,-15 -13,8 -7,3 7,3 13,8",fill:sc,opacity:.9}),React.createElement("polygon",{points:"0,-15 -2,2 2,2",fill:"#ffffff",opacity:.2}),React.createElement("ellipse",{cx:-8,cy:4,rx:2,ry:3,fill:"#0a0a14",opacity:.7}),React.createElement("ellipse",{cx:8,cy:4,rx:2,ry:3,fill:"#0a0a14",opacity:.7}));}
if(t==="epsilon"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("rect",{x:-2,y:-15,width:4,height:30,rx:1,fill:sc,opacity:.9}),React.createElement("rect",{x:-14,y:-4,width:28,height:5,rx:1,fill:sc,opacity:.85}),React.createElement("rect",{x:-4,y:-15,width:8,height:9,rx:1,fill:sc}),React.createElement("polygon",{points:"-14,-1 -19,-1 -16,2",fill:sc,opacity:.7}),React.createElement("polygon",{points:"14,-1 19,-1 16,2",fill:sc,opacity:.7}),React.createElement("rect",{x:-1,y:10,width:2,height:5,fill:sc,opacity:.7}));}
if(t==="voyager"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("rect",{x:-15,y:-7,width:30,height:5,rx:1,fill:sc,opacity:.85}),React.createElement("ellipse",{cx:-15,cy:-4,rx:3,ry:6,fill:sc,opacity:.9}),React.createElement("ellipse",{cx:15,cy:-4,rx:3,ry:6,fill:sc,opacity:.9}),React.createElement("rect",{x:-6,y:-13,width:12,height:8,rx:1,fill:sc}),React.createElement("rect",{x:-2,y:-2,width:4,height:13,rx:1,fill:sc,opacity:.8}),React.createElement("rect",{x:-5,y:9,width:2,height:1,fill:sc,opacity:.5}),React.createElement("rect",{x:3,y:9,width:2,height:1,fill:sc,opacity:.5}));}
if(t==="orionmoth"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("ellipse",{cx:0,cy:1,rx:13,ry:9,fill:sc,opacity:.9}),React.createElement("circle",{cx:0,cy:1,r:4,fill:"#0a0a14",opacity:.65}),React.createElement("path",{d:"M-6,8 Q0,14 6,8",fill:sc,opacity:.85,stroke:sc,strokeWidth:1.5}),React.createElement("polygon",{points:"-5,-8 -9,-13 -3,-9",fill:sc}),React.createElement("polygon",{points:"5,-8 9,-13 3,-9",fill:sc}));}
if(t==="eclipsewarden"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("rect",{x:-1,y:-18,width:2,height:13,fill:sc}),React.createElement("circle",{cx:0,cy:-3,r:5,fill:sc,opacity:.95}),React.createElement("path",{d:"M-3,-14 A12,14 0 0,0 -3,10",fill:"none",stroke:sc,strokeWidth:2.5}),React.createElement("path",{d:"M3,-14 A12,14 0 0,1 3,10",fill:"none",stroke:sc,strokeWidth:2.5}),React.createElement("line",{x1:-4,y1:8,x2:-7,y2:13,stroke:sc,strokeWidth:1.5}),React.createElement("line",{x1:4,y1:8,x2:7,y2:13,stroke:sc,strokeWidth:1.5}),React.createElement("line",{x1:-2,y1:10,x2:-4,y2:15,stroke:sc,strokeWidth:1}),React.createElement("line",{x1:2,y1:10,x2:4,y2:15,stroke:sc,strokeWidth:1}));}
if(t==="vectorace"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("polygon",{points:"0,-14 -3,8 3,8",fill:sc,opacity:.9}),React.createElement("ellipse",{cx:-7,cy:2,rx:2.5,ry:8,fill:sc,opacity:.8}),React.createElement("ellipse",{cx:7,cy:2,rx:2.5,ry:8,fill:sc,opacity:.8}),React.createElement("polygon",{points:"-4,-5 -7,-10 -4,0",fill:sc}),React.createElement("polygon",{points:"4,-5 7,-10 4,0",fill:sc}));}
if(t==="smuggler"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("polygon",{points:"-13,-12 -8,-12 -8,9 -11,13 -13,8",fill:sc,opacity:.9}),React.createElement("polygon",{points:"8,-12 13,-12 13,8 11,13 8,9",fill:sc,opacity:.9}),React.createElement("rect",{x:-8,y:-5,width:16,height:4,rx:1,fill:sc,opacity:.8}));}
if(t==="duskwing"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("polygon",{points:"0,-14 -2,6 2,6",fill:sc,opacity:.95}),React.createElement("polygon",{points:"-2,-2 -13,10 -10,10 -8,6 -5,8 -2,4",fill:sc,opacity:.9}),React.createElement("polygon",{points:"2,-2 13,10 10,10 8,6 5,8 2,4",fill:sc,opacity:.9}),React.createElement("line",{x1:-13,y1:10,x2:-13,y2:7,stroke:sc,strokeWidth:1.5}),React.createElement("line",{x1:13,y1:10,x2:13,y2:7,stroke:sc,strokeWidth:1.5}));}
if(t==="scarab"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("ellipse",{cx:-9,cy:0,rx:5,ry:12,fill:sc,opacity:.6}),React.createElement("ellipse",{cx:9,cy:0,rx:5,ry:12,fill:sc,opacity:.6}),React.createElement("ellipse",{cx:0,cy:0,rx:5,ry:8,fill:sc,opacity:.95}),React.createElement("circle",{cx:0,cy:0,r:2,fill:"#0a0a14",opacity:.55}));}
if(t==="mantis"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("polygon",{points:"0,-15 -1,-5 1,-5",fill:sc}),React.createElement("polygon",{points:"-3,-13 -5,-5 -1,-6",fill:sc,opacity:.9}),React.createElement("polygon",{points:"3,-13 5,-5 1,-6",fill:sc,opacity:.9}),React.createElement("polygon",{points:"-7,-10 -10,-4 -3,-6",fill:sc,opacity:.8}),React.createElement("polygon",{points:"7,-10 10,-4 3,-6",fill:sc,opacity:.8}),React.createElement("rect",{x:-3,y:-5,width:6,height:12,rx:1,fill:sc,opacity:.9}),React.createElement("rect",{x:-6,y:-2,width:3,height:8,rx:1,fill:sc,opacity:.75}),React.createElement("rect",{x:3,y:-2,width:3,height:8,rx:1,fill:sc,opacity:.75}),React.createElement("polygon",{points:"0,7 -2,14 2,14",fill:sc}));}
if(t==="beluga"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("rect",{x:-9,y:-15,width:18,height:8,rx:2,fill:sc}),React.createElement("rect",{x:-8,y:-7,width:3,height:2,fill:sc,opacity:.6}),React.createElement("rect",{x:5,y:-7,width:3,height:2,fill:sc,opacity:.6}),React.createElement("rect",{x:-4,y:-7,width:8,height:18,fill:sc,opacity:.85}),React.createElement("rect",{x:-6,y:-4,width:2,height:12,fill:sc,opacity:.4}),React.createElement("rect",{x:4,y:-4,width:2,height:12,fill:sc,opacity:.4}),React.createElement("polygon",{points:"-5,11 -7,16 0,18 7,16 5,11",fill:sc,opacity:.9}));}
if(t==="starpredator"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("polygon",{points:"0,-16 -2,4 2,4",fill:sc}),React.createElement("rect",{x:-3,y:-4,width:6,height:16,rx:1,fill:sc,opacity:.9}),React.createElement("polygon",{points:"-2,-2 -15,8 -12,13 -2,5",fill:sc,opacity:.85}),React.createElement("polygon",{points:"2,-2 15,8 12,13 2,5",fill:sc,opacity:.85}),React.createElement("ellipse",{cx:-14,cy:9,rx:2.5,ry:4,fill:sc}),React.createElement("ellipse",{cx:14,cy:9,rx:2.5,ry:4,fill:sc}));}
if(t==="shell4"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("ellipse",{cx:0,cy:-5,rx:8,ry:10,fill:sc,opacity:.9}),React.createElement("rect",{x:-16,y:-9,width:9,height:18,rx:2,fill:sc,opacity:.8}),React.createElement("rect",{x:7,y:-9,width:9,height:18,rx:2,fill:sc,opacity:.8}),React.createElement("rect",{x:-16,y:5,width:4,height:3,fill:sc}),React.createElement("rect",{x:12,y:5,width:4,height:3,fill:sc}),React.createElement("rect",{x:-13,y:-7,width:3,height:2,fill:"#0a0a14",opacity:.5}),React.createElement("rect",{x:10,y:-7,width:3,height:2,fill:"#0a0a14",opacity:.5}));}
if(t==="theclaw"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("rect",{x:-2,y:-15,width:5,height:30,rx:1,fill:sc,opacity:.9}),React.createElement("polygon",{points:"-2,-8 -14,-5 -17,1 -10,4 -2,1",fill:sc,opacity:.85}),React.createElement("polygon",{points:"-14,-5 -19,-1 -17,1",fill:sc}),React.createElement("rect",{x:3,y:-10,width:7,height:3,fill:sc,opacity:.6}),React.createElement("rect",{x:3,y:-5,width:9,height:2,fill:sc,opacity:.5}),React.createElement("rect",{x:3,y:0,width:7,height:3,fill:sc,opacity:.6}),React.createElement("rect",{x:3,y:5,width:5,height:2,fill:sc,opacity:.4}));}
if(t==="stingray"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("polygon",{points:"0,-7 -17,6 -10,11 0,4 10,11 17,6",fill:sc,opacity:.9}),React.createElement("rect",{x:-3,y:-7,width:6,height:9,rx:1,fill:sc}),React.createElement("rect",{x:-2,y:4,width:4,height:8,rx:1,fill:sc,opacity:.7}));}
if(t==="edgecharger"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 5px "+sc+"88)"},React.createElement("rect",{x:-6,y:-12,width:12,height:6,rx:1,fill:sc}),React.createElement("rect",{x:-18,y:-4,width:36,height:6,rx:1,fill:sc,opacity:.85}),React.createElement("rect",{x:-5,y:-8,width:10,height:10,rx:1,fill:sc,opacity:.7}),React.createElement("rect",{x:-19,y:-2,width:4,height:8,rx:1,fill:sc,opacity:.85}),React.createElement("rect",{x:15,y:-2,width:4,height:8,rx:1,fill:sc,opacity:.85}));}
if(t==="tarrasque"){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 7px "+sc+"99)"},React.createElement("polygon",{points:"0,-10 -9,-5 -9,5 0,10 9,5 9,-5",fill:sc,opacity:.9}),React.createElement("polygon",{points:"0,-7 -6,-3.5 -6,3.5 0,7 6,3.5 6,-3.5",fill:"#0a0a14",opacity:.35}),React.createElement("line",{x1:0,y1:-10,x2:0,y2:-18,stroke:sc,strokeWidth:3.5}),React.createElement("ellipse",{cx:0,cy:-18,rx:3.5,ry:2.5,fill:sc}),React.createElement("line",{x1:-9,y1:-5,x2:-16,y2:-10,stroke:sc,strokeWidth:3.5}),React.createElement("ellipse",{cx:-16,cy:-10,rx:3.5,ry:2.5,fill:sc}),React.createElement("line",{x1:-9,y1:5,x2:-16,y2:10,stroke:sc,strokeWidth:3.5}),React.createElement("ellipse",{cx:-16,cy:10,rx:3.5,ry:2.5,fill:sc}),React.createElement("line",{x1:9,y1:-5,x2:16,y2:-10,stroke:sc,strokeWidth:3.5}),React.createElement("ellipse",{cx:16,cy:-10,rx:3.5,ry:2.5,fill:sc}),React.createElement("line",{x1:9,y1:5,x2:16,y2:10,stroke:sc,strokeWidth:3.5}),React.createElement("ellipse",{cx:16,cy:10,rx:3.5,ry:2.5,fill:sc}));}
if(SHIP_COLORS[t]){var sc=SHIP_COLORS[t];return React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?(SHIP_SIG[t]||"sigElegant 4s ease-in-out infinite"):"none"},filter:"drop-shadow(0 0 4px "+sc+"99)"},React.createElement("polygon",{points:"0,-12 -8,8 8,8",fill:sc,opacity:.88}),React.createElement("rect",{x:-9,y:6,width:4,height:5,rx:1,fill:sc,opacity:.8}),React.createElement("rect",{x:5,y:6,width:4,height:5,rx:1,fill:sc,opacity:.8}));}
 // Planets with shimmer overlay
 if(t==="small") return React.createElement("g",null,
  React.createElement("defs",null,
   React.createElement("radialGradient",{id:gid,cx:"35%",cy:"35%"},React.createElement("stop",{offset:"0%",stopColor:"#ffffff",stopOpacity:".4"}),React.createElement("stop",{offset:"100%",stopColor:pc})),
   React.createElement("radialGradient",{id:sid,cx:"60%",cy:"40%"},React.createElement("stop",{offset:"0%",stopColor:"#ffffff",stopOpacity:".3"}),React.createElement("stop",{offset:"100%",stopColor:"#ffffff",stopOpacity:"0"}))
  ),
  React.createElement("circle",{cx:x,cy:y,r:7,fill:"url(#"+gid+")",filter:"drop-shadow(0 0 4px "+pc+"88)"}),
  React.createElement("ellipse",{cx:x+1,cy:y-1,rx:4,ry:3,fill:"url(#"+sid+")",style:{animation:anim?"shimmer 3s ease-in-out infinite":"none"}})
 );
 if(t==="medium") return React.createElement("g",null,
  React.createElement("defs",null,
   React.createElement("radialGradient",{id:gid,cx:"35%",cy:"35%"},React.createElement("stop",{offset:"0%",stopColor:"#ffffff",stopOpacity:".35"}),React.createElement("stop",{offset:"100%",stopColor:pc})),
   React.createElement("radialGradient",{id:sid,cx:"60%",cy:"40%"},React.createElement("stop",{offset:"0%",stopColor:"#ffffff",stopOpacity:".25"}),React.createElement("stop",{offset:"100%",stopColor:"#ffffff",stopOpacity:"0"}))
  ),
  React.createElement("circle",{cx:x,cy:y,r:12,fill:"url(#"+gid+")",filter:"drop-shadow(0 0 6px "+pc+"88)"}),
  React.createElement("ellipse",{cx:x+2,cy:y-2,rx:7,ry:5,fill:"url(#"+sid+")",style:{animation:anim?"shimmer 3.5s ease-in-out infinite":"none"}})
 );
 if(t==="giant") return React.createElement("g",null,
  React.createElement("defs",null,
   React.createElement("radialGradient",{id:gid,cx:"35%",cy:"35%"},React.createElement("stop",{offset:"0%",stopColor:"#ffffff",stopOpacity:".3"}),React.createElement("stop",{offset:"100%",stopColor:pc})),
   React.createElement("radialGradient",{id:sid,cx:"60%",cy:"40%"},React.createElement("stop",{offset:"0%",stopColor:"#ffffff",stopOpacity:".2"}),React.createElement("stop",{offset:"100%",stopColor:"#ffffff",stopOpacity:"0"}))
  ),
  React.createElement("circle",{cx:x,cy:y,r:18,fill:"url(#"+gid+")",filter:"drop-shadow(0 0 8px "+pc+"99)"}),
  React.createElement("ellipse",{cx:x+3,cy:y-3,rx:10,ry:7,fill:"url(#"+sid+")",style:{animation:anim?"shimmer 4s ease-in-out infinite":"none"}})
 );
 if(t==="void") return React.createElement("g",null,
  React.createElement("defs",null,React.createElement("radialGradient",{id:gid,cx:"50%",cy:"50%"},React.createElement("stop",{offset:"0%",stopColor:pc,stopOpacity:".15"}),React.createElement("stop",{offset:"100%",stopColor:pc,stopOpacity:"0"}))),
  React.createElement("circle",{cx:x,cy:y,r:12,fill:"url(#"+gid+")",stroke:pc,strokeWidth:1.5,style:{animation:anim?"shimmer 2s ease-in-out infinite":"none"}})
 );
 if(t==="ring") return React.createElement("g",null,
  React.createElement("defs",null,
   React.createElement("radialGradient",{id:gid,cx:"35%",cy:"35%"},React.createElement("stop",{offset:"0%",stopColor:"#ffffff",stopOpacity:".3"}),React.createElement("stop",{offset:"100%",stopColor:pc})),
   React.createElement("radialGradient",{id:sid,cx:"60%",cy:"40%"},React.createElement("stop",{offset:"0%",stopColor:"#ffffff",stopOpacity:".2"}),React.createElement("stop",{offset:"100%",stopColor:"#ffffff",stopOpacity:"0"}))
  ),
  React.createElement("circle",{cx:x,cy:y,r:9,fill:"url(#"+gid+")",filter:"drop-shadow(0 0 6px "+pc+"99)"}),
  React.createElement("circle",{cx:x,cy:y,r:14,fill:"none",stroke:pc2,strokeWidth:1.5,opacity:.75}),
  React.createElement("circle",{cx:x,cy:y,r:20,fill:"none",stroke:pc2,strokeWidth:1,opacity:.4}),
  React.createElement("ellipse",{cx:x+2,cy:y-2,rx:5,ry:4,fill:"url(#"+sid+")",style:{animation:anim?"shimmer 3s ease-in-out infinite":"none"}})
 );
 if(t==="medium_moon1") return React.createElement("g",null,
  React.createElement("defs",null,React.createElement("radialGradient",{id:gid,cx:"35%",cy:"35%"},React.createElement("stop",{offset:"0%",stopColor:"#ffffff",stopOpacity:".35"}),React.createElement("stop",{offset:"100%",stopColor:pc}))),
  React.createElement("circle",{cx:x,cy:y,r:10,fill:"url(#"+gid+")"}),
  React.createElement("circle",{cx:x,cy:y,r:19,fill:"none",stroke:pc,strokeWidth:1,opacity:.3}),
  React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?"moonOrbit 8s linear infinite":"none",transformOrigin:"0px 0px"}},
   React.createElement("circle",{cx:19,cy:0,r:4,fill:mc,opacity:.9})
  )
 );
 if(t==="medium_moon2") return React.createElement("g",null,
  React.createElement("defs",null,React.createElement("radialGradient",{id:gid+"b",cx:"35%",cy:"35%"},React.createElement("stop",{offset:"0%",stopColor:"#ffffff",stopOpacity:".35"}),React.createElement("stop",{offset:"100%",stopColor:pc}))),
  React.createElement("circle",{cx:x,cy:y,r:10,fill:"url(#"+gid+"b)"}),
  React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?"moonOrbit 7s linear infinite":"none",transformOrigin:"0px 0px"}},
   React.createElement("circle",{cx:19,cy:0,r:4,fill:mc,opacity:.9})
  ),
  React.createElement("g",{transform:"translate("+x+","+y+")",style:{animation:anim?"moonOrbit 12s linear infinite reverse":"none",transformOrigin:"0px 0px"}},
   React.createElement("circle",{cx:-16,cy:0,r:3,fill:getMoonColor(hexId+3),opacity:.85})
  )
 );
 // —— OFFICIAL ASTROPRIME ICONS (injected Mar 16 2026) —————————————
  if(t==="asteroid"){return React.createElement("g",{transform:"translate("+x+","+y+") scale(0.1) translate(-250,-250)",filter:"drop-shadow(0 0 4px "+IC.asteroid+"99)"},React.createElement("circle",{cx:"290.56",cy:"264.6",r:"24.71",fill:IC.asteroid}),React.createElement("circle",{cx:"301.75",cy:"145.48",r:"17.22",fill:IC.asteroid}),React.createElement("circle",{cx:"220.28",cy:"207.25",r:"12.98",fill:IC.asteroid}),React.createElement("circle",{cx:"155.42",cy:"274.28",r:"15.03",fill:IC.asteroid}),React.createElement("circle",{cx:"251.37",cy:"137.94",r:"9.68",fill:IC.asteroid}),React.createElement("circle",{cx:"162.17",cy:"203.95",r:"9.68",fill:IC.asteroid}),React.createElement("circle",{cx:"185.73",cy:"321.71",r:"9.68",fill:IC.asteroid}),React.createElement("circle",{cx:"333.03",cy:"188.91",r:"9.68",fill:IC.asteroid}),React.createElement("circle",{cx:"376.47",cy:"266.9",r:"9.68",fill:IC.asteroid}),React.createElement("circle",{cx:"257.74",cy:"351.25",r:"8.64",fill:IC.asteroid}),React.createElement("circle",{cx:"323.91",cy:"375.77",r:"6.11",fill:IC.asteroid}),React.createElement("circle",{cx:"219.47",cy:"257.22",r:"6.09",fill:IC.asteroid}),React.createElement("circle",{cx:"274.3",cy:"312.03",r:"4.71",fill:IC.asteroid}));}
  if(t==="helios"){return React.createElement("g",{transform:"translate("+x+","+y+") scale(0.11) translate(-250,-250)",filter:"drop-shadow(0 0 4px "+IC.helios+"99)"},React.createElement("polygon",{points:"294.88 226.19 277.28 223.55 270.54 240.03 288.15 242.67 294.88 226.19",fill:IC.helios}),React.createElement("polygon",{points:"324.76 209.21 307.15 206.56 300.41 223.05 318.02 225.69 324.76 209.21",fill:IC.helios}),React.createElement("polygon",{points:"354.63 192.22 337.02 189.58 330.29 206.06 347.9 208.7 354.63 192.22",fill:IC.helios}),React.createElement("polygon",{points:"332.75 188.52 315.14 185.87 308.41 202.36 326.02 205 332.75 188.52",fill:IC.helios}),React.createElement("polygon",{points:"302.88 205.5 285.27 202.86 278.53 219.34 296.14 221.98 302.88 205.5",fill:IC.helios}),React.createElement("polygon",{points:"316.84 229.94 299.23 227.3 292.5 243.78 310.11 246.42 316.84 229.94",fill:IC.helios}),React.createElement("polygon",{points:"346.71 212.95 329.11 210.31 322.37 226.79 339.98 229.44 346.71 212.95",fill:IC.helios}),React.createElement("polygon",{points:"275.23 258.96 284.7 271.77 299.39 265.6 306.4 267.53 315.87 280.34 332.29 273.45 321.7 259.13 307.02 265.3 300 263.37 290.53 250.56 275.85 256.72 269.13 254.88 265.72 248.87 267.98 240.62 259.74 238.35 256.32 232.35 257.98 226.33 270.79 216.86 264.62 202.18 266.36 195.86 279.17 186.39 272.28 169.97 257.96 180.56 264.13 195.24 262.39 201.56 249.58 211.03 255.74 225.72 254.09 231.73 248.08 235.15 239.84 232.88 237.57 241.12 231.56 244.54 224.85 242.69 215.38 229.88 200.69 236.05 193.68 234.12 184.21 221.31 167.79 228.2 178.37 242.52 193.06 236.35 200.08 238.28 209.55 251.09 224.23 244.93 230.95 246.77 234.36 252.78 232.09 261.03 240.34 263.3 243.75 269.3 242.1 275.32 229.29 284.79 235.46 299.47 233.72 305.79 220.91 315.26 227.8 331.68 242.12 321.09 235.95 306.41 237.69 300.09 250.5 290.62 244.33 275.93 245.99 269.92 252 266.5 260.24 268.77 262.51 260.53 268.52 257.11 275.23 258.96",fill:IC.helios}),React.createElement("polygon",{points:"222.05 222.2 238.53 228.93 241.17 211.32 224.69 204.59 222.05 222.2",fill:IC.helios}),React.createElement("polygon",{points:"205.06 192.32 221.54 199.06 224.19 181.45 207.71 174.72 205.06 192.32",fill:IC.helios}),React.createElement("polygon",{points:"204.56 169.19 207.2 151.58 190.72 144.84 188.08 162.45 204.56 169.19",fill:IC.helios}),React.createElement("polygon",{points:"184.37 184.33 200.86 191.07 203.5 173.46 187.02 166.72 184.37 184.33",fill:IC.helios}),React.createElement("polygon",{points:"201.36 214.2 217.84 220.94 220.48 203.33 204 196.6 201.36 214.2",fill:IC.helios}),React.createElement("polygon",{points:"242.28 206.98 244.92 189.37 228.44 182.63 225.79 200.24 242.28 206.98",fill:IC.helios}),React.createElement("polygon",{points:"225.29 177.1 227.94 159.49 211.45 152.76 208.81 170.37 225.29 177.1",fill:IC.helios}),React.createElement("polygon",{points:"145.37 309.71 162.98 312.36 169.71 295.87 152.1 293.23 145.37 309.71",fill:IC.helios}),React.createElement("polygon",{points:"175.24 292.73 192.85 295.37 199.59 278.89 181.98 276.25 175.24 292.73",fill:IC.helios}),React.createElement("polygon",{points:"205.12 275.74 222.72 278.39 229.46 261.91 211.85 259.26 205.12 275.74",fill:IC.helios}),React.createElement("polygon",{points:"183.24 272.04 200.84 274.68 207.58 258.2 189.97 255.56 183.24 272.04",fill:IC.helios}),React.createElement("polygon",{points:"153.36 289.02 170.97 291.67 177.71 275.19 160.1 272.54 153.36 289.02",fill:IC.helios}),React.createElement("polygon",{points:"167.33 313.46 184.93 316.1 191.67 299.62 174.06 296.98 167.33 313.46",fill:IC.helios}),React.createElement("polygon",{points:"197.2 296.48 214.81 299.12 221.54 282.64 203.93 279.99 197.2 296.48",fill:IC.helios}),React.createElement("polygon",{points:"279.25 277.8 262.77 271.07 260.12 288.68 276.61 295.41 279.25 277.8",fill:IC.helios}),React.createElement("polygon",{points:"296.23 307.68 279.75 300.94 277.11 318.55 293.59 325.28 296.23 307.68",fill:IC.helios}),React.createElement("polygon",{points:"313.22 337.55 296.73 330.81 294.09 348.42 310.57 355.16 313.22 337.55",fill:IC.helios}),React.createElement("polygon",{points:"316.92 315.67 300.44 308.93 297.8 326.54 314.28 333.28 316.92 315.67",fill:IC.helios}),React.createElement("polygon",{points:"299.94 285.8 283.46 279.06 280.81 296.67 297.29 303.4 299.94 285.8",fill:IC.helios}),React.createElement("polygon",{points:"259.02 293.02 256.38 310.63 272.86 317.37 275.5 299.76 259.02 293.02",fill:IC.helios}),React.createElement("polygon",{points:"276 322.9 273.36 340.51 289.84 347.24 292.48 329.63 276 322.9",fill:IC.helios}));}
  if(t==="flare"){return React.createElement("g",{transform:"translate("+x+","+y+") scale(0.12) translate(-250,-250)",filter:"drop-shadow(0 0 5px "+IC.flare+"99)",style:{animation:anim?"flarePulse 2s ease-in-out infinite":"none"}},React.createElement("path",{d:"M175.93,240.22c3.99-12.87.21-20.98,12.36-38.1,0,0,10.62-13.48,26.64-17.5s26.64-5.79,33.98-10.81c7.34-5.02,12.61-12.61,15.83-25.35,0,0-10.49,15.63-18.86,19.95-7.23,3.73-21.81,7.21-37.61,8.36-13.1.95-27.19,13.52-27.19,13.52,0,0-9.91,8.88-12.23,21.62s4.23,26.28-4.44,37.2c-5.12,6.4-11.64,14.61-20.79,22.27,0,0,12.1-4.5,20.34-13.13,0,0,7.98-5.15,11.97-18.02Z",fill:IC.flare}),React.createElement("path",{d:"M334.11,251.22c-10.92,8.67-24.45,2.12-37.2,4.44s-21.62,12.23-21.62,12.23c0,0-12.57,14.09-13.52,27.19-1.15,15.8-4.63,30.38-8.36,37.61-4.31,8.37-19.95,18.86-19.95,18.86,12.74-3.22,20.34-8.49,25.35-15.83,5.02-7.34,6.79-17.95,10.81-33.98,4.02-16.03,17.5-26.64,17.5-26.64,17.12-12.14,25.23-8.37,38.1-12.36s18.02-11.97,18.02-11.97c8.62-8.24,13.13-20.34,13.13-20.34-7.65,9.15-15.87,15.66-22.27,20.79Z",fill:IC.flare}),React.createElement("path",{d:"M248.13,234.1c26.76-18.98,46.79-16.66,59.55-19.31,12.77-2.66,15.36-6.28,26.23-14.33,10.87-8.05,22.67-40.8,20.74-36.81-1.94,3.99-23.31,27.29-43.04,34.41-19.73,7.12-28.27,2.05-48.19,5.67-19.92,3.62-33.8,19.11-33.8,19.11,0,0-19.65,22.03-21.14,42.5-1.79,24.7-7.24,39.26-13.06,50.56-6.74,13.09-31.18,29.48-31.18,29.48,19.92-5.03,31.79-13.28,39.64-24.75s10.62-19.82,16.9-44.88c6.28-25.05,27.36-41.65,27.36-41.65Z",fill:IC.flare}));}
  if(t==="pirate"){return React.createElement("g",{transform:"translate("+x+","+y+") scale(0.1) translate(-250,-250)",filter:"drop-shadow(0 0 5px "+IC.pirate+"99)"},React.createElement("path",{d:"M148.89,151.98c.28.2.58.35.88.46-.26.83.01,1.76.75,2.29,0,0,.01,0,.02,0-.47,1.36-.21,2.84.62,3.95-.17.13-.33.27-.46.45-.09.12-.16.25-.21.38-.49.1-.95.37-1.27.81-.66.92-.45,2.21.47,2.87.71.51,1.62.5,2.31.06-.03,1.57.8,3.1,2.28,3.87.09.05.19.08.29.12-.14,1.67.71,3.34,2.28,4.16.34.18.7.29,1.06.37-.11.38-.19.77-.19,1.19,0,2.36,1.91,4.27,4.27,4.27,2.08,0,3.8-1.48,4.19-3.45,1.57.03,3.1-.8,3.87-2.28.63-1.21.61-2.58.08-3.73.19-.13.36-.29.5-.48.47-.65.49-1.48.15-2.15.53-.38.98-.87,1.3-1.49.05-.09.07-.18.11-.27.88.42,1.97.17,2.56-.65.21-.29.32-.62.36-.95,1.13-.29,2.14-1.03,2.72-2.15.49-.93.57-1.96.36-2.91,1.81.35,3.7-.49,4.6-2.2.83-1.6.55-3.47-.56-4.76.38-.89.42-1.84.2-2.72.39-.34.74-.76.99-1.25,1.09-2.09.27-4.67-1.82-5.76-.47-.24-.96-.36-1.45-.42.78-.54,1.3-1.44,1.3-2.46,0-1.64-1.33-2.98-2.98-2.98-.71,0-1.36.26-1.87.68-.51-.42-1.16-.68-1.88-.68-.6,0-1.17.18-1.64.49-.36-.45-.8-.85-1.35-1.13-1.11-.58-2.36-.61-3.45-.21-.07-.54-.36-1.05-.84-1.4-.92-.66-2.21-.45-2.87.47-.24.34-.35.72-.36,1.1-1.12.24-2,1.12-2.26,2.24-.86.37-1.6,1.03-2.07,1.92-.09.17-.14.34-.21.52-.12-.43-.38-.83-.77-1.11-.92-.66-2.21-.45-2.87.47-.12.16-.2.34-.26.52-1.75-.26-3.56.57-4.42,2.24-.78,1.49-.57,3.23.36,4.5-.36.26-.67.59-.94.95-1.04.03-2.05.51-2.7,1.42-1.11,1.54-.75,3.69.79,4.8Z",fill:IC.pirate}),React.createElement("path",{d:"M351.8,170.72c0-1.48-.46-2.86-1.25-3.99.79-1.13,1.25-2.51,1.25-3.99s-.42-2.73-1.14-3.83c1.41-1.28,2.3-3.13,2.3-5.18,0-1.69-.61-3.24-1.61-4.45.21-.45.34-.94.34-1.47,0-1.92-1.56-3.47-3.47-3.47-.3,0-.59.05-.88.12-.73-.77-1.63-1.38-2.66-1.75-1.27-1.82-3.37-3.01-5.75-3.01-1.29,0-2.5.36-3.54.97-.52-.12-1.05-.19-1.61-.19-2.18,0-4.13.99-5.41,2.55-.95-.48-2.01-.75-3.15-.75-1.03,0-2,.23-2.88.62-1.29-1.48-3.18-2.42-5.3-2.42s-4.06.98-5.34,2.51c-.19-.03-.38-.06-.58-.06-1.77,0-3.22,1.33-3.43,3.05-.35.13-.7.27-1.03.45-1.17-.86-2.6-1.38-4.16-1.38-.69,0-1.36.1-1.99.29-1.1-.71-2.4-1.13-3.8-1.13-3.87,0-7.01,3.14-7.01,7.01,0,2.99,1.87,5.53,4.5,6.54-.08.42-.12.86-.12,1.31,0,2.86,1.71,5.31,4.16,6.4.49,1.15,1.28,2.13,2.27,2.87.63,1.85,2.01,3.33,3.77,4.12.89,2.12,2.79,3.71,5.11,4.17.68,2,2.23,3.58,4.2,4.32.19,1.74,1.65,3.1,3.44,3.1.28,0,.54-.04.8-.1.61.68,1.35,1.24,2.18,1.65.8,2.99,3.52,5.2,6.77,5.2.99,0,1.93-.22,2.79-.59.54,1.22,1.76,2.08,3.18,2.08,1.9,0,3.44-1.53,3.47-3.43,3.08-.42,5.52-2.82,5.98-5.89,1.98-1.05,3.41-3.01,3.7-5.34.56-.09,1.09-.25,1.6-.46.57.4,1.25.64,2,.64,1.92,0,3.47-1.56,3.47-3.48,0-1.06-.49-2-1.24-2.64.05-.32.08-.65.08-.99Z",fill:IC.pirate}),React.createElement("polygon",{points:"235.22 164.07 240.29 164.07 241.32 171.72 242.82 171.72 242.82 167.38 244.58 167.74 244.58 167.24 245.33 167.24 246.08 167.24 246.08 167.74 247.84 167.38 247.84 171.72 249.34 171.72 250.37 164.07 255.44 164.07 257.66 167.47 270.21 167.47 264.18 162.4 260.27 158.64 258 156.18 258.05 157.29 253.55 154.99 251.24 152.94 249.17 152.91 247.33 148.07 246.42 138.59 245.33 138.59 244.24 138.59 243.33 148.07 241.48 152.91 239.42 152.94 237.11 154.99 232.61 157.29 232.66 156.18 230.39 158.64 226.48 162.4 220.45 167.47 233 167.47 235.22 164.07",fill:IC.pirate}),React.createElement("rect",{x:"240.12",y:"237.27",width:"10.42",height:"7.72",fill:IC.pirate}));}
  if(t==="starcruiser"){return React.createElement("g",{transform:"translate("+x+","+y+") scale(0.11) translate(-250,-250)",filter:"drop-shadow(0 0 5px "+IC.starcruiser+"99)"},React.createElement("path",{d:"M261.01,331.28c-2.19-1.23-4.54-1.89-6.89-2.05l-1.1-1.85,1.2-2.13,1.85-3.28,13.46-3.77-3.62-12.92,12.92-3.62-3.77-13.46.47-.83,13.46-3.77-3.77-13.46,6.23-11.07,3.3-8.48-4.56-11.75,3.36-2.78-.44-2.39,2.57-1.3-.38-2.59,2.57-1.38-.41-2.45,28.28-16.13.29-36.46,3.25-.53,1.23-7.43,4.88-23.98-10.48-7.79-12.1-4.92-17.97,16.62-5.72,4.91,1.23,3.06-31.02,19.17.88,32.54-2.31.92.15,2.91-2.41,1.02.22,2.87-2.28.86-.64,4.31-12.41,2.2-5.54,7.22-6.23,11.07-13.46,3.77,3.77,13.46-.47.83-13.46,3.77,3.62,12.92-12.92,3.62,3.77,13.46-1.85,3.28-1.2,2.13-2.16.02c-1.36-1.92-3.14-3.59-5.33-4.82-7.9-4.45-17.9-1.65-22.35,6.25s-1.65,17.9,6.25,22.35c1.58.89,3.25,1.48,4.95,1.8l-1.89,11.15-2.85,8.8,3.83,1.24,1.88-5.83,1.54.26,2.16,3.46,6.61,8,.36,1.2c-1.62,0-3.2.83-4.05,2.34-1.26,2.23-.46,5.06,1.77,6.31.07.04.15.07.22.1-.34.32-.66.68-.9,1.11-1.26,2.23-.46,5.06,1.77,6.31,1.97,1.11,4.4.62,5.8-1.05l.25.83.84-.21c-.69,2.07.15,4.4,2.12,5.5,2.23,1.26,5.06.46,6.31-1.77.24-.43.39-.88.48-1.34.07.04.13.09.2.13,2.23,1.26,5.06.46,6.31-1.77.85-1.52.74-3.29-.1-4.68l1.21-.31,10.27,1.5,4.08.05,1.02,1.18-4,4.63,3.04,2.63,6.05-7,8.55-7.4c1.16,1.28,2.53,2.4,4.11,3.29,7.9,4.45,17.9,1.65,22.35-6.25,4.45-7.9,1.65-17.9-6.25-22.35Z",fill:IC.starcruiser}));}
  if(t==="settlement"){return React.createElement("g",{transform:"translate("+x+","+y+") scale(0.11) translate(-250,-250)",filter:"drop-shadow(0 0 5px "+IC.settlement+"99)"},React.createElement("path",{d:"M281.68,291.1l-13.04,13.04-3.26-3.26,10.42-10.42-30.37-3.39-26.44,26.44-15.03-15.03,42.54-42.54-3.03-3.03-42.54,42.54-15.03-15.03,42.54-42.54-4.52-4.52-42.54,42.54-15.03-15.03,42.54-42.54-1.7-1.7-11.14,8.77-3.45-3.45,9.96-9.96-1.85-1.85-4.99-1.44,13.19-13.19,1.37,4.98,1.89,1.91,8.87-8.87,3.46,3.45-7.73,10.01,1.74,1.74,42.18-42.18,15.03,15.03-42.18,42.18,4.52,4.52,42.18-42.18,15.03,15.03-42.18,42.18,3.03,3.03,42.18-42.18,15.03,15.03-25.24,25.24,3.39,30.37,10.12-10.12,3.26,3.26-13.58,13.58,42.45,42.45-.35,9.21-9.29.36-42.41-42.41ZM246.48,286.02l30.37,3.39,1.57-1.57-16.88-16.88-15.06,15.06ZM271.14,261.36l16.88,16.88,2.41-2.41-3.39-30.37-15.9,15.9Z",fill:IC.settlement}));}
  if(t==="research"){return React.createElement("g",{transform:"translate("+x+","+y+") scale(0.11) translate(-250,-250)",filter:"drop-shadow(0 0 5px "+IC.research+"99)"},React.createElement("polygon",{points:"297.37 200.32 248.64 151.58 240.45 159.77 289.18 208.51 281.63 216.06 223.27 157.7 215.08 165.89 273.44 224.25 255.7 241.99 247.53 241.99 247.53 238.24 243.78 238.24 243.78 234.49 240.29 234.49 240.69 225.96 208.88 194.14 194.37 194.37 194.14 208.88 225.96 240.69 234.49 240.29 234.49 243.78 238.24 243.78 238.24 247.53 241.99 247.53 241.99 255.7 224.25 273.44 165.89 215.08 157.7 223.27 216.06 281.63 208.51 289.18 159.77 240.45 151.58 248.64 200.32 297.37 192.86 304.83 195.17 307.14 202.63 299.68 251.36 348.42 259.55 340.23 210.82 291.49 218.37 283.94 276.73 342.3 284.92 334.11 226.56 275.75 244.53 257.78 252.24 257.78 252.24 261.53 255.99 261.53 255.99 265.28 258.93 265.28 257.85 272.59 289.74 304.47 303.99 303.99 304.47 289.74 272.59 257.85 265.28 258.93 265.28 255.99 261.53 255.99 261.53 252.24 257.78 252.24 257.78 244.53 275.75 226.56 334.11 284.92 342.3 276.73 283.94 218.37 291.49 210.82 340.23 259.55 348.42 251.36 299.68 202.63 307.14 195.17 304.83 192.86 297.37 200.32",fill:IC.research}));}
  if(t==="ring"){return React.createElement("g",{transform:"translate("+x+","+y+") scale(0.11) translate(-250,-250)",filter:"drop-shadow(0 0 5px "+IC.starcruiser+"99)"},React.createElement("path",{d:"M250,141.03c-60.18,0-108.97,48.79-108.97,108.97s48.79,108.97,108.97,108.97,108.97-48.79,108.97-108.97-48.79-108.97-108.97-108.97ZM250,354.54c-57.74,0-104.54-46.81-104.54-104.54s46.81-104.54,104.54-104.54,104.54,46.81,104.54,104.54-46.81,104.54-104.54,104.54Z",fill:IC.starcruiser}),React.createElement("path",{d:"M250,152.88c-53.64,0-97.12,43.48-97.12,97.12s43.48,97.12,97.12,97.12,97.12-43.48,97.12-97.12-43.48-97.12-97.12-97.12ZM250,343.18c-51.46,0-93.18-41.72-93.18-93.18s41.72-93.18,93.18-93.18,93.18,41.72,93.18,93.18-41.72,93.18-93.18,93.18Z",fill:IC.starcruiser}),React.createElement("path",{d:"M250,166.26c-46.25,0-83.74,37.49-83.74,83.74s37.49,83.74,83.74,83.74,83.74-37.49,83.74-83.74-37.49-83.74-83.74-83.74ZM250,330.34c-44.37,0-80.34-35.97-80.34-80.34s35.97-80.34,80.34-80.34,80.34,35.97,80.34,80.34-35.97,80.34-80.34,80.34Z",fill:IC.starcruiser}),React.createElement("circle",{cx:"250",cy:"250",r:"66.93",fill:IC.starcruiser}));}
  if(t==="void"){return React.createElement("g",{transform:"translate("+x+","+y+") scale(0.11) translate(-250,-250)",filter:"drop-shadow(0 0 4px #88aaff44)"},React.createElement("path",{d:"M250,136.83c-62.5,0-113.17,50.67-113.17,113.17s50.67,113.17,113.17,113.17,113.17-50.67,113.17-113.17-50.67-113.17-113.17-113.17ZM250,346.61c-53.36,0-96.61-43.25-96.61-96.61s43.25-96.61,96.61-96.61,96.61,43.25,96.61,96.61-43.25,96.61-96.61,96.61Z",fill:"#88aaff"}));}
  if(t==="planet"){return React.createElement("g",{transform:"translate("+x+","+y+") scale(0.1) translate(-250,-250)",filter:"drop-shadow(0 0 5px #aaddff88)"},React.createElement("circle",{cx:"250",cy:"250",r:"92.7",fill:"#aaddff"}));}
  if(t==="medium_moon1"){return React.createElement("g",{transform:"translate("+x+","+y+") scale(0.11) translate(-250,-250)",filter:"drop-shadow(0 0 4px #aaddff66)"},React.createElement("circle",{cx:"250",cy:"250",r:"75.5",fill:"#aaddff"}),React.createElement("path",{d:"M343.51,175.81c3.67-4.1,5.9-9.51,5.9-15.44,0-12.79-10.37-23.16-23.16-23.16-7.27,0-13.75,3.35-18,8.59-17.23-9.65-37.1-15.16-58.25-15.16-65.93,0-119.37,53.44-119.37,119.37s53.44,119.37,119.37,119.37,119.37-53.44,119.37-119.37c0-28.04-9.67-53.82-25.86-74.19ZM250,363.76c-62.83,0-113.76-50.93-113.76-113.76s50.93-113.76,113.76-113.76c20.06,0,38.9,5.2,55.27,14.31-1.4,2.98-2.18,6.31-2.18,9.82,0,12.79,10.37,23.16,23.16,23.16,4.84,0,9.33-1.49,13.04-4.02,15.32,19.38,24.47,43.87,24.47,70.49,0,62.83-50.93,113.76-113.76,113.76Z",fill:"#aaddff",opacity:0.85}));}
  if(t==="medium_moon2"){return React.createElement("g",{transform:"translate("+x+","+y+") scale(0.11) translate(-250,-250)",filter:"drop-shadow(0 0 4px #aaddff66)"},React.createElement("circle",{cx:"250",cy:"250",r:"57.95",fill:"#aaddff"}),React.createElement("path",{d:"M250,116.19c-73.9,0-133.81,59.91-133.81,133.81,0,41.96,19.31,79.4,49.53,103.93-1.23,2.26-1.93,4.85-1.93,7.61,0,8.81,7.15,15.96,15.96,15.96,5.3,0,9.99-2.6,12.89-6.57,17.39,8.26,36.83,12.89,57.36,12.89,73.9,0,133.81-59.91,133.81-133.81s-59.91-133.81-133.81-133.81ZM250,378.87c-19.71,0-38.39-4.43-55.1-12.35.52-1.57.81-3.24.81-4.99,0-8.81-7.15-15.96-15.96-15.96-4.28,0-8.15,1.69-11.02,4.43-29.04-23.63-47.6-59.65-47.6-100.01,0-71.17,57.7-128.87,128.87-128.87s128.87,57.7,128.87,128.87-57.7,128.87-128.87,128.87Z",fill:"#aaddff",opacity:0.7}),React.createElement("path",{d:"M316.2,181.06c1.11-1.61,1.77-3.57,1.77-5.68,0-5.53-4.48-10.01-10.01-10.01-3,0-5.69,1.33-7.53,3.43-14.64-9.11-31.91-14.38-50.42-14.38-52.79,0-95.58,42.79-95.58,95.58s42.79,95.58,95.58,95.58,95.58-42.79,95.58-95.58c0-27.09-11.27-51.54-29.38-68.94ZM250,342.05c-50.84,0-92.05-41.21-92.05-92.05s41.21-92.05,92.05-92.05c17.84,0,34.5,5.08,48.6,13.87-.42,1.11-.66,2.31-.66,3.56,0,5.53,4.48,10.01,10.01,10.01,2.15,0,4.13-.68,5.76-1.83,17.46,16.75,28.33,40.32,28.33,66.43,0,50.84-41.21,92.05-92.05,92.05Z",fill:"#aaddff",opacity:0.55}));}
  
  // Settlement — city skyline
 if(t==="settlement") return React.createElement("g",{filter:"drop-shadow(0 0 5px "+IC.settlement+"88)"},
  React.createElement("rect",{x:x-10,y:y-2,width:4,height:8,fill:IC.settlement,opacity:.9}),
  React.createElement("rect",{x:x-5,y:y-6,width:5,height:12,fill:IC.settlement}),
  React.createElement("rect",{x:x+1,y:y-4,width:4,height:10,fill:IC.settlement,opacity:.9}),
  React.createElement("rect",{x:x+6,y:y-8,width:4,height:14,fill:IC.settlement}),
  React.createElement("rect",{x:x-11,y:y+6,width:22,height:2,fill:IC.settlement,opacity:.5})
 );
 // Research — satellite dish
 if(t==="research") return React.createElement("g",{filter:"drop-shadow(0 0 5px "+IC.research+"88)"},
  React.createElement("ellipse",{cx:x,cy:y-2,rx:10,ry:6,fill:"none",stroke:IC.research,strokeWidth:1.5}),
  React.createElement("ellipse",{cx:x,cy:y-2,rx:6,ry:3.5,fill:"none",stroke:IC.research,strokeWidth:1,opacity:.6}),
  React.createElement("line",{x1:x,y1:y+4,x2:x,y2:y+10,stroke:IC.research,strokeWidth:2}),
  React.createElement("line",{x1:x-5,y1:y+10,x2:x+5,y2:y+10,stroke:IC.research,strokeWidth:1.5}),
  React.createElement("circle",{cx:x,cy:y-4,r:2,fill:IC.research})
 );
 // Flare — animated pulsing
 if(t==="flare"){
  var spokes=Array.from({length:8},function(_,i){var a=i*Math.PI/4;return React.createElement("line",{key:i,x1:x+Math.cos(a)*9,y1:y+Math.sin(a)*9,x2:x+Math.cos(a)*20,y2:y+Math.sin(a)*20,stroke:IC.flare,strokeWidth:1.5});});
  return React.createElement("g",{filter:"drop-shadow(0 0 8px "+IC.flare+")",style:{animation:anim?"flarePulse 1.5s ease-in-out infinite":"none",transformOrigin:x+"px "+y+"px"}},
   React.createElement("circle",{cx:x,cy:y,r:6,fill:IC.flare}),spokes
  );
 }
 if(t==="asteroid") return React.createElement("g",{opacity:.9},[[-11,-7,3],[-4,-13,4],[9,-4,5],[13,6,3],[3,12,4],[-10,9,4]].map(function(arr,i){return React.createElement("circle",{key:i,cx:x+arr[0],cy:y+arr[1],r:arr[2],fill:IC.asteroid});}));
 // Helios — solar panel array
 if(t==="helios") return React.createElement("g",{filter:"drop-shadow(0 0 6px "+IC.helios+"99)"},
  React.createElement("rect",{x:x-10,y:y-3,width:8,height:6,rx:1,fill:IC.helios,opacity:.9}),
  React.createElement("rect",{x:x+2,y:y-3,width:8,height:6,rx:1,fill:IC.helios,opacity:.9}),
  React.createElement("line",{x1:x-7,y1:y-3,x2:x-7,y2:y+3,stroke:"#000",strokeWidth:.8,opacity:.4}),
  React.createElement("line",{x1:x-4,y1:y-3,x2:x-4,y2:y+3,stroke:"#000",strokeWidth:.8,opacity:.4}),
  React.createElement("line",{x1:x+5,y1:y-3,x2:x+5,y2:y+3,stroke:"#000",strokeWidth:.8,opacity:.4}),
  React.createElement("line",{x1:x+8,y1:y-3,x2:x+8,y2:y+3,stroke:"#000",strokeWidth:.8,opacity:.4}),
  React.createElement("rect",{x:x-1,y:y+3,width:2,height:5,fill:IC.helios,opacity:.7})
 );
 if(t==="starcruiser") return React.createElement("g",{transform:"translate("+x+","+y+")",filter:"drop-shadow(0 0 6px "+IC.starcruiser+"99)"},
  React.createElement("polygon",{points:"0,-18 -7,8 7,8",fill:IC.starcruiser}),
  React.createElement("rect",{x:-9,y:8,width:5,height:6,rx:1,fill:IC.starcruiser}),
  React.createElement("rect",{x:4,y:8,width:5,height:6,rx:1,fill:IC.starcruiser})
 );
 // Pirate — skull
 if(t==="pirate") return React.createElement("g",{filter:"drop-shadow(0 0 6px "+IC.pirate+"99)"},
  React.createElement("circle",{cx:x,cy:y-3,r:9,fill:IC.pirate,opacity:.9}),
  React.createElement("circle",{cx:x-3.5,cy:y-5,r:2.5,fill:"#000",opacity:.8}),
  React.createElement("circle",{cx:x+3.5,cy:y-5,r:2.5,fill:"#000",opacity:.8}),
  React.createElement("rect",{x:x-5,y:y+1,width:10,height:2,rx:1,fill:"#000",opacity:.7}),
  React.createElement("line",{x1:x-3,y1:y+3,x2:x-3,y2:y+6,stroke:"#000",strokeWidth:1.5,opacity:.7}),
  React.createElement("line",{x1:x,y1:y+3,x2:x,y2:y+6,stroke:"#000",strokeWidth:1.5,opacity:.7}),
  React.createElement("line",{x1:x+3,y1:y+3,x2:x+3,y2:y+6,stroke:"#000",strokeWidth:1.5,opacity:.7}),
  React.createElement("line",{x1:x-12,y1:y+8,x2:x+12,y2:y+8,stroke:IC.pirate,strokeWidth:2.5}),
  React.createElement("line",{x1:x-9,y1:y+4,x2:x+9,y2:y+12,stroke:IC.pirate,strokeWidth:2}),
  React.createElement("line",{x1:x+9,y1:y+4,x2:x-9,y2:y+12,stroke:IC.pirate,strokeWidth:2})
 );
 return null;
}

// ── TYPEWRITER ────────────────────────────────────────────────────────────
function Typewriter(props){
 var text=props.text,speed=props.speed||14,color=props.color||"#00FFD0",onDone=props.onDone;
 var shownS=useState(""),setShown=shownS[1];var shown=shownS[0];
 var doneS=useState(false),setDone=doneS[1];var done=doneS[0];
 var clearConfirmS=useState(false),setClearConfirm=clearConfirmS[1];var clearConfirm=clearConfirmS[0];
 useEffect(function(){setShown("");setDone(false);var i=0;var t=setInterval(function(){i++;setShown(text.slice(0,i));if(i>=text.length){setDone(true);clearInterval(t);if(onDone)onDone();}},speed);return function(){clearInterval(t);};},[text]);
 return React.createElement("span",{style:{color:color,fontFamily:MONO}},shown,!done&&React.createElement("span",{style:{animation:"blink 1s infinite",color:color}},"█"));
}
function TypewriterLines(props){
 var lines=props.lines,onAllDone=props.onAllDone;
 var curS=useState(0),setCur=curS[1];var cur=curS[0];
 useEffect(function(){if(cur>=lines.length&&onAllDone)onAllDone();},[cur]);
 return React.createElement("div",{style:{display:"flex",flexDirection:"column",gap:5}},
  lines.map(function(l,i){return i<=cur?React.createElement("div",{key:i,style:{animation:"in .1s ease"}},React.createElement(Typewriter,{text:l.text,speed:l.speed||20,color:l.color||"#00FFD0",onDone:function(){if(i===cur)setCur(function(c){return c+1;});}})):null;})
 );
}

// ── BOOT SEQUENCE ───────────────────────────────────────────────────────
function BootSequence(props){
 var onDone=props.onDone;
 var phaseS=useState(0),setPhase=phaseS[1];var phase=phaseS[0];
 var fadingS=useState(false),setFading=fadingS[1];var fading=fadingS[0];
 var titleTextS=useState(""),setTitleText=titleTextS[1];var titleText=titleTextS[0];
 var subTextS=useState(""),setSubText=subTextS[1];var subText=subTextS[0];
 var logLinesS=useState([]),setLogLines=logLinesS[1];var logLines=logLinesS[0];
 var curLineS=useState(""),setCurLine=curLineS[1];var curLine=curLineS[0];
 var W=window.innerWidth/1.3225,H=window.innerHeight/1.3225;
 var mapW=Math.min(1100,W-32),mapLeft=(W-mapW)/2,mapTop=70,mapH=H-mapTop-80;
 var borderLen=Math.round(2*(mapW+mapH));
 useEffect(function(){
  var ts=[];
  var t=function(fn,ms){var id=setTimeout(fn,ms);ts.push(id);};
  t(function(){setPhase(1);},200);
  t(function(){setPhase(2);},600);
  t(function(){setPhase(3);},950);
  t(function(){setPhase(4);},1550);
  t(function(){
   setPhase(5);
   var LOGS=["NEURAL INTERFACE: ONLINE","HULL INTEGRITY: NOMINAL","NAVIGATION DB: SYNCHRONIZED","MABEL: ONLINE"];
   var li=0,ci=0,ps=0;
   var iv=setInterval(function(){
    if(li>=LOGS.length){clearInterval(iv);setPhase(6);return;}
    if(ps>0){ps--;return;}
    var line=LOGS[li];ci++;
    if(ci<=line.length){setCurLine(line.slice(0,ci));}
    else{setLogLines(function(p){return p.concat([line]);});setCurLine("");li++;ci=0;ps=5;}
   },25);
   ts.push(iv);
  },2100);
  return function(){ts.forEach(function(id){clearTimeout(id);clearInterval(id);});};
 },[]);
 useEffect(function(){
  if(phase!==6)return;
  var ts2=[];
  var tl="GHOST SIGNAL",sl="ALL SYSTEMS NOMINAL",i=0;
  var iv2=setInterval(function(){
   i++;
   if(i<=tl.length){setTitleText(tl.slice(0,i));}
   else if(i>tl.length+6){var si=i-tl.length-6;if(si<=sl.length)setSubText(sl.slice(0,si));}
   if(i>=tl.length+6+sl.length)clearInterval(iv2);
  },75);
  ts2.push(iv2);
  var fadeId=setTimeout(function(){setFading(true);setTimeout(function(){onDone();},1500);},4200);
  ts2.push(fadeId);
  return function(){ts2.forEach(function(id){clearTimeout(id);clearInterval(id);});};
 },[phase]);
 if(fading)return React.createElement("div",{style:{position:"fixed",inset:0,background:"#0a0a14",zIndex:9998,animation:"bootFadeOut 1.5s ease forwards",pointerEvents:"none"},onClick:function(){if(props.onDone)props.onDone();}},React.createElement("div",{style:{position:"absolute",bottom:24,right:28,fontFamily:"monospace",fontSize:9,color:"#ffffff22",letterSpacing:3,pointerEvents:"none"}},"CLICK TO SKIP"));
 return React.createElement("div",{style:{position:"fixed",inset:0,background:"#0a0a14",zIndex:9998,overflow:"hidden"}},
  React.createElement("div",{style:{position:"absolute",inset:0,background:"repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(0,0,0,.42) 3px,rgba(0,0,0,.42) 6px)",zIndex:2,pointerEvents:"none"}}),
  phase>=1&&React.createElement("div",{style:{position:"absolute",left:0,right:0,top:"50%",transform:"translateY(-50%)",height:phase===1?"3px":"130vh",background:"radial-gradient(ellipse 120% 50% at 50% 50%,#00e5ff2a 0%,#ffffff18 30%,transparent 75%)",filter:"blur(14px)",opacity:phase<=2?1:0.06,transition:phase<=2?"height 0.5s cubic-bezier(0.2,0.8,0.4,1)":"opacity 2.5s ease",boxShadow:"0 0 120px 60px #00e5ff06",zIndex:3,pointerEvents:"none"}}),
  phase>=3&&React.createElement("svg",{style:{position:"absolute",inset:0,width:"100%",height:"100%",zIndex:8,pointerEvents:"none",animation:"in 0.5s ease"},viewBox:"0 0 "+W+" "+H},
   React.createElement("defs",null,React.createElement("filter",{id:"bootGlowF",x:"-20%",y:"-20%",width:"140%",height:"140%"},React.createElement("feGaussianBlur",{stdDeviation:"3",result:"blur"}),React.createElement("feMerge",null,React.createElement("feMergeNode",{in:"blur"}),React.createElement("feMergeNode",{in:"SourceGraphic"})))),
   React.createElement("rect",{x:mapLeft,y:mapTop,width:mapW,height:mapH,rx:12,fill:"none",stroke:"#00FFD0",strokeWidth:1.8,filter:"url(#bootGlowF)",strokeDasharray:borderLen,strokeDashoffset:phase===3?borderLen:0,style:{transition:"stroke-dashoffset 0.65s linear"}}),
   
   //PULSING DOTS
   //phase>=4&&[[mapLeft+10,mapTop+10],[mapLeft+mapW-10,mapTop+10],[mapLeft+10,mapTop+mapH-10],[mapLeft+mapW-10,mapTop+mapH-10]].map(function(pt,i){return React.createElement("circle",{key:i,cx:pt[0],cy:pt[1],r:4,fill:"#cc88ff",filter:"url(#bootGlowF)",style:{animation:"pulse 1.2s ease infinite",animationDelay:(i*0.12)+"s"}});})
  
  ),
  phase>=5&&React.createElement("div",{style:{position:"absolute",left:mapLeft+24,top:mapTop+24,width:mapW-48,maxHeight:mapH-120,overflow:"hidden",zIndex:10,animation:"in 0.4s ease"}},
   logLines.map(function(l,idx){return React.createElement("div",{key:idx,style:{fontFamily:MONO,fontSize:11,color:idx===logLines.length-1?"#00FFD066":"#00FFD033",letterSpacing:2,lineHeight:2}}," > "+l);}),
   React.createElement("div",{style:{fontFamily:MONO,fontSize:11,color:"#00FFD0",letterSpacing:2,lineHeight:2}}," > ",curLine,phase<6&&React.createElement("span",{style:{animation:"blink 0.5s step-end infinite"}},"_"))
  ),
  phase>=6&&React.createElement("div",{style:{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",zIndex:40,pointerEvents:"none",background:"rgba(10,10,20,0.75)",animation:"in 0.6s ease"}},
   React.createElement("div",{style:{fontFamily:ORB,fontSize:52,fontWeight:900,color:"#00FFD0",letterSpacing:18,textAlign:"center",textShadow:"-2px 0 0 #FF206066,2px 0 0 #88BBFF66,0 0 40px #00FFD0cc,0 0 80px #00FFD066,0 0 160px #00FFD022",minHeight:"1.2em",animation:"glitch 2.5s ease 1.5s infinite"}},titleText,React.createElement("span",{style:{animation:"blink 0.5s step-end infinite",color:"#00FFD0",textShadow:"none"}},"_")),
   React.createElement("div",{style:{fontFamily:MONO,fontSize:11,color:"#00FFD0aa",letterSpacing:8,marginTop:14,minHeight:"1em"}},subText,subText.length>0&&subText!=="ALL SYSTEMS NOMINAL"&&React.createElement("span",{style:{animation:"blink 0.5s step-end infinite"}},"_")),React.createElement("div",{style:{display:"flex",justifyContent:"center",gap:10,marginTop:22,opacity:0.7}},["WARG","MEDUSA","CORSAIR","ISF","SYNTH"].map(function(fid){return React.createElement(FactionIcon,{key:fid,faction:fid,size:36});}))
  )
 );
}

function Starfield(){
 var ref=useRef(null);
 useEffect(function(){
  var el=ref.current;if(!el)return;
  var scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(75,window.innerWidth/window.innerHeight,0.1,1000);cam.position.z=100;
  var rend=new THREE.WebGLRenderer({alpha:true,antialias:true});rend.setSize(window.innerWidth,window.innerHeight);
  Object.assign(rend.domElement.style,{position:"fixed",top:0,left:0,zIndex:0,pointerEvents:"none"});el.appendChild(rend.domElement);
  var cnt=800,pos=new Float32Array(cnt*3);for(var i=0;i<cnt*3;i++)pos[i]=(Math.random()-.5)*800;
  var geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.BufferAttribute(pos,3));
  var pts=new THREE.Points(geo,new THREE.PointsMaterial({color:0xffffff,size:1.3}));scene.add(pts);
  var id;var animate=function(){id=requestAnimationFrame(animate);var p=pts.geometry.attributes.position.array;for(var j=2;j<p.length;j+=3){p[j]+=0.22;if(p[j]>200)p[j]=-200;}pts.geometry.attributes.position.needsUpdate=true;rend.render(scene,cam);};animate();
  var onR=function(){cam.aspect=window.innerWidth/window.innerHeight;cam.updateProjectionMatrix();rend.setSize(window.innerWidth,window.innerHeight);};window.addEventListener("resize",onR);
  return function(){cancelAnimationFrame(id);window.removeEventListener("resize",onR);rend.dispose();if(el.contains(rend.domElement))el.removeChild(rend.domElement);};
 },[]);
 return React.createElement("div",{ref:ref});
}

// ── WEAPON DB + DICE ──────────────────────────────────────────────────────
const ACQUIRE_DB={"HACK_Javelin":{type:"HACK",cost:"1E",stat:"MIN",desc:"d10+MIN damage. Breached enemies take double damage.",color:"#aaaaff"},"HACK_Trojan":{type:"HACK",cost:"1E",stat:"MIN",desc:"Breach the enemy for MIN turns.",color:"#aaaaff"},"HACK_Ember":{type:"HACK",cost:"1E",stat:"MIN",desc:"Inflicts Overheat for MIN turns.",color:"#FF6B35"},"HACK_Blackout":{type:"HACK",cost:"1E",stat:"TEC",desc:"Inflicts Shock on all enemies for TEC turns.",color:"#aaaaff"},"HACK_Shadow":{type:"HACK",cost:"1E",stat:"GRA",desc:"Become undetectable for GRA turns.",color:"#cc88ff"},"HACK_Counterspell":{type:"HACK",cost:"1E",stat:"MIN",desc:"Negate the next enemy hack or ability.",color:"#aaaaff"},"HACK_Volt":{type:"HACK",cost:"2E",stat:"TEC",desc:"d10+TEC damage and inflicts Stun.",color:"#FFD166"},"HACK_Kraken":{type:"HACK",cost:"2E",stat:"MIN",desc:"Stun all enemies for 1 turn.",color:"#aaaaff"},"HACK_Ignite":{type:"HACK",cost:"3E",stat:"MIN",desc:"d12+MIN damage and Overheat for 2 turns.",color:"#FF6B35"},"HACK_Hydra":{type:"HACK",cost:"3E",stat:"MIN",desc:"d10xMIN damage to all Breached enemies.",color:"#00FFD0"},"HACK_Mindsteal":{type:"HACK",cost:"4E",stat:"MIN",desc:"Take control of an enemy for MIN turns.",color:"#cc88ff"},"HACK_Parasite":{type:"HACK",cost:"4E",stat:"TEC",desc:"Drain TEC energy from enemy each turn.",color:"#FF2060"},"HACK_Supernova":{type:"HACK",cost:"4E",stat:"MIN",desc:"d12+MIN damage to all enemies in range.",color:"#FFD166"},"HACK_Ragnarok":{type:"HACK",cost:"4E",stat:"MIN",desc:"Destroy one non-boss enemy instantly.",color:"#FF2060"},"HACK_Aegis":{type:"HACK",cost:"4E",stat:"TEC",desc:"Immunity for TEC turns. Cannot be damaged.",color:"#00FFD0"},"HACK_Archangel":{type:"HACK",cost:"4E",stat:"MIN",desc:"Full heal + remove all status conditions.",color:"#ffffff"},"DRONE_Spider":{type:"DRONE",cost:"1E",stat:"TEC",desc:"Deploys a spider drone. Hacks adjacent enemies.",color:"#cc88ff"},"DRONE_Greyhound":{type:"DRONE",cost:"1E",stat:"TEC",desc:"Fast attack drone. Deals d6+TEC damage.",color:"#00FFD0"},"DRONE_Ladybug":{type:"DRONE",cost:"1E",stat:"TEC",desc:"Cyberdefense drone. Blocks one incoming hack.",color:"#FF6EC7"},"DRONE_OwO":{type:"DRONE",cost:"4E",stat:"TEC",desc:"Legendary drone. Unknown capabilities. Handle carefully.",color:"#FFD166"},"Health Pack":{type:"ITEM",desc:"Restore 4 HP.",color:"#00FFD0"},"Energy Cell":{type:"ITEM",desc:"Restore 4 Energy.",color:"#aaaaff"},"Starship Parts":{type:"ITEM",desc:"Repair 2 Hull on your starship.",color:"#888888"},"Stratogen Hormones":{type:"ITEM",desc:"Gain +1 to all stats for 3 turns.",color:"#FF6EC7"},"Contraband Package":{type:"ITEM",desc:"Valuable smuggled goods. Worth 50 Scraps at a Settlement.",color:"#FFD166"},"Data Shard":{type:"ITEM",desc:"Encrypted data fragment. Used in netrunner missions.",color:"#88BBFF"},"Flash Round":{type:"ITEM",desc:"Blinds target for 1 turn. Ranged use only.",color:"#FFD166"},"EMP Grenade":{type:"ITEM",desc:"Inflicts Shock on all enemies in range.",color:"#aaaaff"},"Taser Shell":{type:"ITEM",desc:"Inflicts Stun on hit. Weapon mod compatible.",color:"#FFD166"},"PowerGen":{type:"ITEM",desc:"Restore 6 Energy immediately.",color:"#aaaaff"},"ShieldStim":{type:"ITEM",desc:"Gain 2 Armor for 3 turns.",color:"#00FFD0"},"AntiVirus":{type:"ITEM",desc:"Remove all Hack status effects immediately.",color:"#FF6EC7"},"NGHTMR Key":{type:"ITEM",desc:"Access key for NGHTMR secure network nodes.",color:"#FF2060"},"NetLink":{type:"ITEM",desc:"Temporary network bridge. Reduces clock cost by 1.",color:"#88BBFF"},"CryptoSerum":{type:"ITEM",desc:"Digital currency extract. Worth 25-100 Scraps.",color:"#FFD166"},"Narcobiotic":{type:"ITEM",desc:"Combat stimulant. Gain +2 VIG and +2 GRA for 2 turns.",color:"#FF6B35"}};
const WEAPON_DB={"revolver":{die:6,stat:"vigor",cnt:1},"gauss smg":{die:6,stat:"grace",cnt:1},"laser blaster":{die:8,stat:"vigor",cnt:1},"gamma gun":{die:8,stat:"tech",cnt:1},"ignition shotgun":{die:10,stat:"vigor",cnt:1},"ion carbine":{die:10,stat:"grace",cnt:1},"pulse rifle":{die:6,stat:"vigor",cnt:2},"gravity rifle":{die:12,stat:"grace",cnt:1},"carbon dagger":{die:6,stat:"grace",cnt:1},"helix wire":{die:8,stat:"vigor",cnt:1},"halo discs":{die:6,stat:"grace",cnt:2},"plasma shield":{die:8,stat:"vigor",cnt:1},"rocket hammer":{die:10,stat:"vigor",cnt:1},"neon blade":{die:12,stat:"vigor",cnt:1}};
function parseExpr(e){
 var s=e.trim().toLowerCase();
 if(s==="d66"){var t=Math.floor(Math.random()*6)+1,o=Math.floor(Math.random()*6)+1;return{dice:[{s:6,r:t},{s:6,r:o}],mod:0,total:t*10+o,d66:true};}
 var m=s.match(/^(\d*)d(\d+)([+-]\d+)?$/);if(!m)return null;
 var cnt=parseInt(m[1])||1,sides=parseInt(m[2]),mod=parseInt(m[3])||0;
 if(sides<2||sides>100||cnt>20)return null;
 var dice=Array.from({length:cnt},function(){return{s:sides,r:Math.floor(Math.random()*sides)+1};});
 return{dice:dice,mod:mod,total:dice.reduce(function(a,d){return a+d.r;},0)+mod};
}

// ── UI PRIMITIVES ─────────────────────────────────────────────────────────
function Bar(props){
 var v=props.v,m=props.m,c=props.c;
 return React.createElement("div",{style:{display:"flex",alignItems:"center",gap:8}},
  React.createElement("div",{style:{flex:1,height:8,background:"#1a1a2e",borderRadius:4,overflow:"hidden"}},React.createElement("div",{style:{width:Math.max(0,Math.min(100,v/m*100))+"%",height:"100%",background:c,transition:"width .3s"}})),
  React.createElement("span",{style:{fontFamily:MONO,fontSize:14,color:c,minWidth:52,textAlign:"right"}},v+"/"+m)
 );
}
function Dots(props){
 var n=(typeof props.v==="number"&&isFinite(props.v))?props.v:0;
 return React.createElement("div",{style:{display:"flex",gap:3,alignItems:"center"}},
  [-3,-2,-1,0,1,2,3].map(function(i){var lit=i===0?n===0:i>0?n>=i:n<=i;var c=i<0?"#FF2060":i===0?"#7788bb":"#00FFD0";return React.createElement("div",{key:i,style:{width:i===0?10:8,height:i===0?10:8,borderRadius:"50%",background:lit?c:"#111",border:"1px solid "+(lit?c:B1)}});}),
  React.createElement("span",{style:{fontFamily:MONO,fontSize:12,color:n<0?"#FF2060":n>0?"#00FFD0":"#99aacc",marginLeft:5}},n>0?"+"+n:n)
 );
}
function Spin(props){
 var v=props.v,min=props.min!=null?props.min:0,max=props.max!=null?props.max:999,onChange=props.onChange;
 var btn={width:26,height:26,background:"transparent",border:"1px solid "+B1,color:"#ccc",borderRadius:3,cursor:"pointer",fontSize:15,padding:0};
 return React.createElement("div",{style:{display:"flex",alignItems:"center",gap:6}},React.createElement("button",{onClick:function(){onChange(Math.max(min,v-1));},style:btn},"−"),React.createElement("span",{style:{fontFamily:MONO,fontSize:16,color:"#eee",minWidth:32,textAlign:"center"}},v),React.createElement("button",{onClick:function(){onChange(Math.min(max,v+1));},style:btn},"+"));
}
function SHdr(props){
 return React.createElement("div",{onClick:props.onToggle,style:{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"7px 0",marginTop:18,cursor:"pointer",borderBottom:"1px solid "+props.accent+"44"}},
  React.createElement("span",{style:{fontFamily:MONO,fontSize:11,color:"#ccc",letterSpacing:2}},props.label),
  React.createElement("span",{style:{color:props.accent,fontSize:10}},props.open?"▲":"▼")
 );
}
var tS=function(c,mono){return{width:"100%",background:"transparent",border:"1px solid "+B1,borderRadius:4,color:c,fontFamily:mono?MONO:RAJ,fontSize:14,padding:"7px 10px",outline:"none",boxSizing:"border-box"};};

// ── HEX TYPE SELECT ───────────────────────────────────────────────────────
function HexTypeSelect(props){
 var value=props.value,onChange=props.onChange,shipName=props.shipName||"THE INCONCEIVABLE";
 var openS=useState(false),setOpen=openS[1];var open=openS[0];
 var rootRef=useRef(null);
 useEffect(function(){var h=function(e){if(rootRef.current&&!rootRef.current.contains(e.target))setOpen(false);};document.addEventListener("mousedown",h);return function(){document.removeEventListener("mousedown",h);};});
 var GROUPS=[
  {label:"MAP TILES",types:["barrier","base"]},
  {label:"PLANETS",types:["small","medium","giant","medium_moon1","medium_moon2","ring","void"]},
  {label:"LOCATIONS",types:["settlement","research","asteroid","helios","flare"]},
  {label:"THREATS",types:["starcruiser","pirate"]},
  {label:"PLAYER SHIP",types:["seance"]},
  {label:"CLASS A",types:["twinrotor","snowstorm","epsilon","voyager","orionmoth","eclipsewarden"]},
  {label:"CLASS B/C",types:["vectorace","duskwing","smuggler","scarab","mantis","beluga"]},
  {label:"HEAVY",types:["starpredator","shell4","stingray","edgecharger"]},
  {label:"TITANS",types:["theclaw","tarrasque"]},
 ];
 var allTypes=[];GROUPS.forEach(function(g){g.types.forEach(function(t){allTypes.push(t);});});
 var getLabel=function(t){return t==="seance"?shipName:(TYPE_LABELS[t]||t);};
 var MiniHex=function(t){var idx=allTypes.indexOf(t)+1;return React.createElement("svg",{width:5,height:5,viewBox:"0 0 48 48",style:{flexShrink:0,display:"inline-block",verticalAlign:"middle",overflow:"hidden"}},React.createElement("polygon",{points:Array.from({length:6},function(_,i){var a=Math.PI/3*i+Math.PI/6;return(24+Math.cos(a)*22)+","+(24+Math.sin(a)*22);}).join(" "),fill:"#111828",stroke:B3,strokeWidth:2}),React.createElement(HexIcon,{t:t,x:24,y:24,hexId:idx,anim:false}));};
 return React.createElement("div",{ref:rootRef,style:{position:"relative"}},
  React.createElement("div",{onClick:function(){setOpen(!open);},style:{display:"flex",alignItems:"center",gap:10,background:"#080810",border:"1px solid "+B1,borderRadius:4,padding:"8px 10px",cursor:"pointer",color:value?"#eee":"#bbb",fontFamily:MONO,fontSize:12,marginBottom:8,userSelect:"none"}},
   value?MiniHex(value):React.createElement("div",{style:{width:5,height:5}}),
   React.createElement("span",{style:{flex:1,marginLeft:6}},value?getLabel(value):"— SELECT READING —"),
   React.createElement("span",{style:{color:"#999",fontSize:9}},open?"▲":"▼")
  ),
  open&&React.createElement("div",{style:{position:"absolute",top:"100%",left:0,right:0,zIndex:300,background:"#08080f",border:"1px solid "+B3,borderRadius:4,maxHeight:300,overflowY:"auto",boxShadow:"0 8px 32px #000000cc",marginTop:-6}},
   React.createElement("div",{onClick:function(){onChange("");setOpen(false);},style:{display:"flex",alignItems:"center",gap:10,padding:"7px 10px",cursor:"pointer",color:"#99aacc",fontFamily:MONO,fontSize:10,borderBottom:"1px solid "+B2}},"— CLEAR READING —"),
   GROUPS.map(function(g){return React.createElement("div",{key:g.label},
    React.createElement("div",{style:{padding:"5px 10px 3px",fontFamily:MONO,fontSize:9,color:"#99aacc",letterSpacing:2,background:"#060610",borderTop:"1px solid "+B2}},g.label),
    g.types.map(function(t){var sel=value===t;return React.createElement("div",{key:t,onClick:function(){onChange(t);setOpen(false);},onMouseEnter:function(e){e.currentTarget.style.background="#ffffff0d";},onMouseLeave:function(e){e.currentTarget.style.background=sel?"#ffffff08":"transparent";},style:{display:"flex",alignItems:"center",gap:10,padding:"6px 10px",cursor:"pointer",background:sel?"#ffffff08":"transparent",color:sel?"#fff":"#ccc",fontFamily:RAJ,fontSize:14}},MiniHex(t),React.createElement("span",{style:{marginLeft:4}},getLabel(t)));})
   );})
  )
 );
}

// ── CHAR CARD ─────────────────────────────────────────────────────────────
var MEM_OPTS=["","HACK_Javelin — d10+MIN dmg; Breached x2","HACK_Trojan — Breach enemy for MIN turns","HACK_Ember","HACK_Blackout","HACK_Shadow","HACK_Counterspell","HACK_Volt","HACK_Kraken","HACK_Ignite","HACK_Hydra","HACK_Mindsteal","HACK_Parasite","HACK_Supernova","HACK_Ragnarok","HACK_Aegis","HACK_Archangel","DRONE_Spider","DRONE_Greyhound","DRONE_Ladybug","DRONE_OwO"];
var INV_OPTS=["","Health Pack","Energy Cell","Starship Parts","Stratogen Hormones","Contraband Package","Data Shard","Flash Round","EMP Grenade","Taser Shell","PowerGen","ShieldStim","AntiVirus","NGHTMR Key","NetLink","CryptoSerum","Narcobiotic"];
var CYBER_OPTS=["","Second Brain — first Hack each combat costs 0 Energy","Neural Boost","Subdermal Armor","Optical Enhancer","Reflex Booster","Pain Suppressor","Adrenal Overclock"];
var WPN_OPTS=["","Laser Blaster","Plasma Rifle","Ion Blade","Shock Pistol","Railgun","Flame Caster","Venom Blade","EMP Cannon","Particle Lance","Scatter Shotgun"];
var MOD_OPTS=["","Reflex Sight","Extended Mag","Silencer","Scope","Incendiary Rounds","EMP Rounds","Shield Breaker","Heat Sink","Targeting AI","Drum Magazine"];
function SlotSelect(props){
var val=props.value||"",onChg=props.onChange,opts=props.options||[],color=props.color||"#99aacc",mt=props.marginTop||0;
return React.createElement("select",{value:val,onChange:function(e){onChg(e.target.value);},style:{width:"100%",background:"#05050f",border:"1px solid "+(val?color+"99":B1),borderRadius:4,color:val?color:"#8899cc",fontFamily:MONO,fontSize:11,padding:"7px 10px",outline:"none",boxSizing:"border-box",cursor:"pointer",appearance:"none",WebkitAppearance:"none",marginTop:mt,display:"block"}},
opts.map(function(o,i){return React.createElement("option",{key:i,value:o,style:{background:"#05050f",color:o?"#ddd":"#8899cc"}},o||"— EMPTY —");}));}
function CharCard(props){
 var name=props.name,data=props.data,accent=props.accent,onChange=props.onChange,onNameChange=props.onNameChange;
 var editNameS=useState(false),setEditName=editNameS[1];var editName=editNameS[0];
 var openS=useState({attrs:false,weapons:false,cyber:false,memory:false,inv:false,fav:false}),setOpen=openS[1];var open=openS[0];
 var tog=function(k){setOpen(function(p){var n=Object.assign({},p);n[k]=!p[k];return n;});};
 var adj=function(key,d){onChange(key,Math.max(0,Math.min(data[key+"Max"]||999,data[key]+d)));};
 var w=data.weapons||mkW();var fav=data.fav||{};
 return React.createElement("div",{style:{background:BG,border:"1px solid "+accent+"55",borderRadius:8,padding:22,flex:1,minWidth:300}},
  editName?React.createElement("input",{defaultValue:name,onBlur:function(e){onNameChange(e.target.value);setEditName(false);},onKeyDown:function(e){if(e.key==="Enter")e.target.blur();if(e.key==="Escape")setEditName(false);},style:{background:"transparent",border:"none",borderBottom:"1px solid "+accent,color:accent,fontFamily:ORB,fontSize:15,letterSpacing:3,outline:"none",width:"100%",marginBottom:18},autoFocus:true}):
  React.createElement("div",{onClick:function(){setEditName(true);},style:{fontFamily:ORB,fontSize:15,fontWeight:700,color:accent,letterSpacing:3,marginBottom:18,cursor:"text"}},name),
  [["HEALTH","hp"],["ENERGY","en"]].map(function(pair){return React.createElement("div",{key:pair[1],style:{marginBottom:16}},
   React.createElement("div",{style:{fontFamily:MONO,fontSize:13,color:"#bbb",letterSpacing:2,marginBottom:7}},pair[0]),
   React.createElement(Bar,{v:data[pair[1]],m:data[pair[1]+"Max"],c:accent}),
   React.createElement("div",{style:{display:"flex",gap:5,marginTop:7}},[-5,-1,1,5].map(function(d){return React.createElement("button",{key:d,onClick:function(){adj(pair[1],d);},style:{flex:1,padding:"5px 0",background:"transparent",border:"1px solid "+B1,color:"#ccc",borderRadius:3,cursor:"pointer",fontFamily:MONO,fontSize:12}},d>0?"+"+d:d);}))
  );}),
  React.createElement("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginTop:8}},
   [["EXP","exp"],["SERUM","serum"],["ARMOR","armor"],["HYPERDRIVE","hyp"]].map(function(pair){return React.createElement("div",{key:pair[1]},React.createElement("div",{style:{fontFamily:MONO,fontSize:12,color:"#bbb",letterSpacing:1,marginBottom:6}},pair[0]),React.createElement(Spin,{v:data[pair[1]]||0,onChange:function(v){onChange(pair[1],v);}}));})
  ),
  React.createElement(SHdr,{label:"ATTRIBUTES",open:open.attrs,onToggle:function(){tog("attrs");},accent:accent}),
  open.attrs&&React.createElement("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginTop:4}},
   [["VIGOR","vigor"],["GRACE","grace"],["MIND","mind"],["TECH","tech"]].map(function(pair){return React.createElement("div",{key:pair[1]},React.createElement("div",{style:{fontFamily:MONO,fontSize:12,color:"#bbb",letterSpacing:1,marginBottom:6}},pair[0]),React.createElement(Spin,{v:data[pair[1]]||0,onChange:function(v){onChange(pair[1],v);}}));})
  ),
  React.createElement(SHdr,{label:"WEAPONS",open:open.weapons,onToggle:function(){tog("weapons");},accent:accent}),
  open.weapons&&React.createElement("div",{style:{display:"flex",flexDirection:"column",gap:10,marginTop:4}},w.map(function(wp,i){return React.createElement("div",{key:i,style:{background:"#080810",borderRadius:6,padding:10,border:"1px solid "+B1}},React.createElement("div",{style:{fontFamily:MONO,fontSize:11,color:"#99aacc",letterSpacing:1,marginBottom:7}},"WEAPON "+(i+1)),React.createElement(SlotSelect,{value:wp.name||"",onChange:function(val){onChange("weapons."+i+".name",val);},options:WPN_OPTS,color:accent}),React.createElement(SlotSelect,{value:wp.mod1||"",onChange:function(val){onChange("weapons."+i+".mod1",val);},options:MOD_OPTS,color:"#99aacc",marginTop:5}),React.createElement(SlotSelect,{value:wp.mod2||"",onChange:function(val){onChange("weapons."+i+".mod2",val);},options:MOD_OPTS,color:"#99aacc",marginTop:5}));})),
  React.createElement(SHdr,{label:"CYBERTECH",open:open.cyber,onToggle:function(){tog("cyber");},accent:accent}),
  open.cyber&&React.createElement("div",{style:{display:"flex",flexDirection:"column",gap:6,marginTop:4}},(data.cybertech||Array(6).fill("")).map(function(v,i){return React.createElement(SlotSelect,{key:i,value:v,onChange:function(val){onChange("cybertech."+i,val);},options:CYBER_OPTS,color:"#cc88ff"});})),
  React.createElement(SHdr,{label:"MEMORY SLOTS",open:open.memory,onToggle:function(){tog("memory");},accent:accent}),
  open.memory&&React.createElement("div",{style:{display:"flex",flexDirection:"column",gap:6,marginTop:4}},(data.memory||Array(6).fill("")).map(function(v,i){return React.createElement(SlotSelect,{key:i,value:v,onChange:function(val){onChange("memory."+i,val);},options:MEM_OPTS,color:"#aaaaff"});})),
  React.createElement(SHdr,{label:"INVENTORY",open:open.inv,onToggle:function(){tog("inv");},accent:accent}),
  open.inv&&React.createElement("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginTop:4}},(data.inventory||Array(8).fill("")).map(function(v,i){return React.createElement(SlotSelect,{key:i,value:v,onChange:function(val){onChange("inventory."+i,val);},options:INV_OPTS,color:"#99aacc"});})),
  React.createElement(SHdr,{label:"FACTION FAVOR",open:open.fav,onToggle:function(){tog("fav");},accent:accent}),
  open.fav&&React.createElement("div",{style:{marginTop:4}},FACTIONS.map(function(f){var val=fav[f.id]!=null?fav[f.id]:0;return React.createElement("div",{key:f.id,style:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:11}},React.createElement("div",{style:{display:"flex",alignItems:"center",gap:8}},React.createElement(FactionIcon,{faction:f.id,size:26}),React.createElement("span",{style:{fontFamily:MONO,fontSize:12,color:f.c}},f.label)),React.createElement("div",{style:{display:"flex",gap:4,alignItems:"center"}},React.createElement("button",{onClick:function(){onChange("fav."+f.id,Math.max(-3,val-1));},style:{width:20,height:20,background:"transparent",border:"1px solid "+B1,color:"#ccc",borderRadius:2,cursor:"pointer",fontSize:13,padding:0}},"−"),React.createElement(Dots,{v:val}),React.createElement("button",{onClick:function(){onChange("fav."+f.id,Math.min(3,val+1));},style:{width:20,height:20,background:"transparent",border:"1px solid "+B1,color:"#ccc",borderRadius:2,cursor:"pointer",fontSize:13,padding:0}},"+"))); }))
 );
}

// ── CREW CARD ─────────────────────────────────────────────────────────────
function CrewCard(props){
 var index=props.index,data=props.data,onChange=props.onChange;
 var openS=useState(false),setOpen=openS[1];var open=openS[0];
 var isEmpty=!data.name&&!data.role;
 var NPC_COLORS=["#00FFD0","#cc88ff","#FF6EC7","#FF9500"];var nc=NPC_COLORS[index];
 var upF=function(k,v){onChange(index,k,v);};
 var cs={width:"100%",background:"transparent",border:"1px solid "+B1,borderRadius:4,color:"#ccc",fontFamily:RAJ,fontSize:14,padding:"7px 10px",outline:"none",boxSizing:"border-box"};
 return React.createElement("div",{style:{background:BG,border:"1px solid "+nc+"55",borderRadius:8,overflow:"hidden"}},
  React.createElement("div",{onClick:function(){setOpen(!open);},style:{padding:"12px 16px",display:"flex",justifyContent:"space-between",alignItems:"center",cursor:"pointer",borderBottom:open?"1px solid "+B2:"none"}},
   React.createElement("div",{style:{display:"flex",alignItems:"center",gap:12,flex:1}},
    React.createElement("span",{style:{fontFamily:MONO,fontSize:10,color:nc,letterSpacing:2,minWidth:36}},"NPC"+(index+1)),
    React.createElement("div",{style:{flex:1}},React.createElement("div",{style:{fontFamily:ORB,fontSize:12,color:isEmpty?"#99aacc":nc,letterSpacing:2}},data.name||"— UNNAMED CREW —"),data.role&&React.createElement("div",{style:{fontFamily:MONO,fontSize:10,color:"#99aacc",marginTop:2}},data.role)),
    !isEmpty&&React.createElement("div",{style:{fontFamily:MONO,fontSize:11,color:"#bbb",marginRight:12}},"HP ",React.createElement("span",{style:{color:nc}},data.hp))
   ),
   React.createElement("span",{style:{color:nc+"88",fontSize:12}},open?"▲":"▼")
  ),
  open&&React.createElement("div",{style:{padding:16,display:"flex",flexDirection:"column",gap:10}},
   React.createElement("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}},
    React.createElement("div",null,React.createElement("div",{style:{fontFamily:MONO,fontSize:11,color:"#99aacc",marginBottom:5}},"NAME"),React.createElement("input",{value:data.name,onChange:function(e){upF("name",e.target.value);},placeholder:"Crew name",style:cs})),
    React.createElement("div",null,React.createElement("div",{style:{fontFamily:MONO,fontSize:11,color:"#99aacc",marginBottom:5}},"ROLE"),React.createElement("input",{value:data.role,onChange:function(e){upF("role",e.target.value);},placeholder:"Pilot / Medic / etc.",style:cs}))
   ),
   React.createElement("div",null,React.createElement("div",{style:{fontFamily:MONO,fontSize:11,color:"#99aacc",marginBottom:5}},"HP"),
    React.createElement("div",{style:{display:"flex",alignItems:"center",gap:6}},
     [-5,-1].map(function(d){return React.createElement("button",{key:d,onClick:function(){upF("hp",Math.max(0,data.hp+d));},style:{padding:"5px 12px",background:"transparent",border:"1px solid "+B1,color:"#ccc",borderRadius:3,cursor:"pointer",fontFamily:MONO,fontSize:12}},d);}),
     React.createElement("span",{style:{fontFamily:MONO,fontSize:20,color:nc,minWidth:48,textAlign:"center"}},data.hp),
     [1,5].map(function(d){return React.createElement("button",{key:d,onClick:function(){upF("hp",data.hp+d);},style:{padding:"5px 12px",background:"transparent",border:"1px solid "+B1,color:"#ccc",borderRadius:3,cursor:"pointer",fontFamily:MONO,fontSize:12}},"+"+d);})
    )
   ),
   React.createElement("div",null,React.createElement("div",{style:{fontFamily:MONO,fontSize:11,color:"#99aacc",marginBottom:6}},"NOTES"),React.createElement("textarea",{value:data.notes,onChange:function(e){upF("notes",e.target.value);},placeholder:"Field notes...",rows:3,style:{width:"100%",background:"transparent",border:"1px solid "+B1,borderRadius:4,color:"#99aacc",fontFamily:RAJ,fontSize:14,padding:"9px 12px",outline:"none",resize:"vertical",boxSizing:"border-box",lineHeight:1.7}}))
  )
 );
}

// ── INLINE FORMAT + MADTEXT ────────────────────────────────────────────────
function inlineFormat(str,key){
 var parts=[];var re=/(\*\*(.+?)\*\*|\*(.+?)\*|`([^`]+)`|\[([^\]]*(?:FRAGMENTED|CORRUPTED|UNKNOWN|ERROR)[^\]]*)\])/g;
 var last=0,m;
 while((m=re.exec(str))!==null){
  if(m.index>last)parts.push(str.slice(last,m.index));
  if(m[2])parts.push(React.createElement("strong",{key:m.index,style:{color:"#ffffff",fontWeight:700}},m[2]));
  else if(m[3])parts.push(React.createElement("em",{key:m.index,style:{color:"#aaccff",fontStyle:"italic"}},m[3]));
  else if(m[4])parts.push(React.createElement("span",{key:m.index,style:{fontFamily:MONO,fontSize:12,color:"#88BBFF",background:"#88BBFF18",padding:"1px 5px",borderRadius:3}},m[4]));
  else if(m[5])parts.push(React.createElement("span",{key:m.index,style:{fontFamily:MONO,color:"#FF2060",fontWeight:700,animation:"pulse 1.8s infinite",letterSpacing:1}},m[0]));
  last=m.index+m[0].length;
 }
 if(last<str.length)parts.push(str.slice(last));
 return React.createElement("span",{key:key},parts);
}

function MadText(props){
 var text=props.text;
 var lines=text.split("\n");
 var els=[];var i=0;
 while(i<lines.length){
  var l=lines[i];
  if(!l.trim()){els.push(React.createElement("div",{key:i,style:{height:6}}));i++;continue;}
  if(/^---+$/.test(l.trim())){els.push(React.createElement("div",{key:i,style:{borderTop:"1px solid #88BBFF33",margin:"10px 0"}}));i++;continue;}
  if(/^#{1,3} /.test(l)){
   var lvl=(l.match(/^(#{1,3}) /)||["",""])[1].length;
   var sizes=[14,12,11];var colors=["#88BBFF","#aaccff","#ccdeff"];
   els.push(React.createElement("div",{key:i,style:{fontFamily:MONO,fontSize:sizes[lvl-1],color:colors[lvl-1],letterSpacing:2,marginTop:12,marginBottom:4,borderBottom:lvl===1?"1px solid #88BBFF33":"none",paddingBottom:lvl===1?4:0}},l.replace(/^#{1,3} /,"")));
   i++;continue;
  }
  if(/^(Querying|Calculating|Archival record|End query\.|MABEL ONLINE)/i.test(l.trim())){
   els.push(React.createElement("div",{key:i,style:{fontFamily:MONO,fontSize:11,color:"#88BBFF",letterSpacing:2,opacity:.85,marginTop:6,marginBottom:2}},l));
   i++;continue;
  }
  if(/^[-*•] /.test(l.trim())){
   var bullets=[];
   while(i<lines.length&&/^[-*•] /.test(lines[i].trim())){
    bullets.push(React.createElement("div",{key:i,style:{display:"flex",gap:8,alignItems:"flex-start",marginBottom:4}},React.createElement("span",{style:{color:"#88BBFF",fontFamily:MONO,fontSize:11,marginTop:2,flexShrink:0}},"›"),React.createElement("span",null,inlineFormat(lines[i].replace(/^[-*•] /,""),i))));i++;
   }
   els.push(React.createElement("div",{key:"bl"+i,style:{display:"flex",flexDirection:"column",padding:"4px 0 4px 4px"}},bullets));continue;
  }
  if(/^\d+\. /.test(l.trim())){
   var items=[];
   while(i<lines.length&&/^\d+\. /.test(lines[i].trim())){
    var num=(lines[i].match(/^(\d+)\. /)||["",""])[1];
    items.push(React.createElement("div",{key:i,style:{display:"flex",gap:8,alignItems:"flex-start",marginBottom:4}},React.createElement("span",{style:{color:"#88BBFF",fontFamily:MONO,fontSize:11,minWidth:16,flexShrink:0}},num+"."),React.createElement("span",null,inlineFormat(lines[i].replace(/^\d+\. /,""),i))));i++;
   }
   els.push(React.createElement("div",{key:"nl"+i,style:{display:"flex",flexDirection:"column",padding:"4px 0 4px 4px"}},items));continue;
  }
  if(/^> /.test(l)){els.push(React.createElement("div",{key:i,style:{borderLeft:"2px solid #88BBFF55",paddingLeft:10,marginTop:4,marginBottom:4,color:"#aaccff",fontStyle:"italic",fontSize:14}},inlineFormat(l.replace(/^> /,""),i)));i++;continue;}
  els.push(React.createElement("div",{key:i,style:{marginBottom:2,lineHeight:1.75}},inlineFormat(l,i)));i++;
 }
 return React.createElement(React.Fragment,null,els);
}

// ── RULES DB ──────────────────────────────────────────────────────────────
const MABEL_C="#88BBFF";
const RULES_DB=`=== ASTROPRISMA TACTICAL DATABASE ===
CORE LOOP: Each cycle — Move 1 hex (mark 1 Fuel) → Exploration Roll (d6) → Mark results.
DICE: d10=ten-sided; 2d6=two d6 added; d66=two d6 (tens+ones); d12+STAT; d8xSTAT.
STATS: VIGOR (VIG) — strength, melee, survival. GRACE (GRA) — piloting, dodging, stealth, aiming. MIND (MIN) — hacking, decryption, knowledge. TECH (TEC) — drones, repair, cybertech.
CHALLENGE ROLLS: Roll 2d10. Add relevant stat to Player die, opponent stat to Challenge die. Player wins if their die is higher.
RINGS: OUTER — pirates/outlaws/asteroids. MIDDLE — former settlements, research outposts, water. INNER — solar flares, Helios Farms, extreme heat. 36 Location Hexes total.
ORIGINS (start with 2 Health Packs + 50 Scraps): ECOTERRORIST VIG3 GRA2 MIN1 TEC4. ASTROMANCER VIG1 GRA1 MIN3 TEC2. GLITCHBLADE VIG2 GRA3 MIN2 TEC1. WIREHEAD VIG1 GRA2 MIN2 TEC3. DESPERADO VIG2 GRA3 MIN1 TEC1 — Laser Blaster, Reflex Sight, 2 Contraband. CHROMESKIN VIG2 GRA1 MIN1 TEC3.
COMBAT ACTIONS: WEAPON (attack with equipped weapon), HACK (roll MIN vs enemy), CYBERTECH (active implant), ESCAPE (roll GRA vs enemy).
STATUS CONDITIONS: OVERHEAT — d6 dmg at turn start. STUN — roll d6, skip turn on 1. SHOCK — lose all armor. SILENCE — no cybertech. IMMUNITY — no direct damage.
RANGED WEAPONS: Revolver d6+VIG 25#. Gauss SMG d6+GRA 25#. Laser Blaster d8+VIG 75#. Gamma Gun d8+TEC 75#. Ignition Shotgun d10+VIG 100#. Ion Carbine d10+GRA 100#. Pulse Rifle 2d6+VIG 150#. Gravity Rifle d12+GRA 150#.
MELEE WEAPONS: Carbon Dagger d6+GRA 25#. Helix Wire d8+VIG 75#. Halo Discs 2d6+GRA 150#. Plasma Shield d8+VIG +1Armor 100#. Rocket Hammer d10+VIG 100#. Neon Blade d12+VIG 150#.
HACKS (roll MIN vs enemy; failure=Malware): JAVELIN 1E — d12+MIN dmg, Breached take double. TROJAN 1E — Breach for MIN turns. EMBER 1E — Overheat MIN turns. BLACKOUT 1E — Shock all TEC turns. VOLT 2E — d10+TEC dmg+Stun. KRAKEN 2E — Stun all 1 turn. IGNITE 3E — d12+MIN dmg+Overheat 2 turns. HYDRA 3E — d10xMIN to Breached.
MALWARE (d10): 1=Nothing. 2=−1E. 3=2dmg. 4=−2E. 5=Stunned 1 turn. 6=4dmg. 7=Shocked 1 turn. 8=−3E. 9=Silenced 1 turn. 10=Learn random Hack.
ORACLE YES/NO (d6): 1=No And. 2=No. 3=No But. 4=Yes But. 5=Yes. 6=Yes And.
ORACLE PROMPTS (d66): 11=Void. 12=Treason. 13=Chaos. 14=Pain. 15=Corruption. 16=Oppression. 21=Suspicion. 22=Regression. 23=Collision. 24=Desire. 25=Vengeance. 26=Occult. 31=Survival. 32=Sacrifice. 33=Conflict. 34=Control. 35=Electricity. 36=Subversion. 41=Nurturing. 42=Light. 43=Noise. 44=Healing. 45=Velocity. 46=Freedom. 51=Compromise. 52=Prophecy. 53=Evolution. 54=Guidance. 55=Growth. 56=Nature. 61=Balance. 62=Wealth. 63=Change. 64=Order. 65=Truth. 66=Time.
SHIP COMBAT: Roll d6s per Engines. Spend Action Dice to activate modules. Shields nullify next attack. Escape: Boost costs 5 Fuel.
LOOT TABLE (d18): 1=25#. 2=Health Pack. 3=Energy Cell. 4=Status Cure. 5=30EXP. 6=Narcobiotic. 7=Ranged Weapon. 8=Melee Weapon. 9=60#. 10=75#. 11=Hack. 12=Ranged Mod. 13=Melee Mod. 14=150#. 15=Armor Set. 16=Master Hack. 17=Cybertech. 18=300#.
EXP REWARDS: Easy +1, Medium +3, Hard +6, Boss +10.
ABYSSAL SCARS (roll d6 at 0HP; 6=death): 1=Android body TEC3 others 0. 2=Hacks/skills +1E cost. 3=Alien symbiote -1 all stats. 4=Time warp, lose all Cybertech+EXP. 5=Take 1dmg on failed rolls. 6=GAME OVER.
=== END DATABASE ===`;

const QUICK_ACTIONS=[
 {label:"STATUS REPORT",prompt:"Run a full status report. Ship condition, crew HP, fuel, scraps, current location."},
 {label:"LAST ENTRY",prompt:"Pull up the most recent mission log entry and summarize what happened."},
 {label:"FACTION STATUS",prompt:"Query faction database. What is our current standing with each known faction?"},
 {label:"THREAT ASSESSMENT",prompt:"Based on current mission state, what are our most pressing threats?"},
 {label:"CREW CHECK",prompt:"Run a crew status check on all NPC crew members."},
 {label:"RESOURCE AUDIT",prompt:"Audit current resources. Scraps, cargo, serum, notable inventory."},
];
const COMMS_INIT=[{role:"assistant",content:"MABEL ONLINE.\n\nShip intelligence active. All systems nominal — or within acceptable deviation thresholds. Mission state loaded.\n\nQuery when ready, Commander."}];

// ── COPY BOX ──────────────────────────────────────────────────────────────
function CopyBox(props){
 var text=props.text,loading=props.loading;
 var copiedS=useState(false),setCopied=copiedS[1];var copied=copiedS[0];
 var copy=function(){try{navigator.clipboard.writeText(text);setCopied(true);setTimeout(function(){setCopied(false);},1800);}catch(e){}};
 return React.createElement("div",{style:{background:"#06060f",border:"1px solid #88BBFF44",borderRadius:6,overflow:"hidden"}},
  React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"6px 10px",borderBottom:"1px solid #88BBFF22"}},
   React.createElement("span",{style:{fontFamily:MONO,fontSize:9,color:MABEL_C,letterSpacing:2}},"SHIP LOG ENTRY — SESSION RECAP"),
   React.createElement("button",{onClick:copy,disabled:loading||!text,style:{fontFamily:MONO,fontSize:9,padding:"3px 10px",background:copied?"#00FFD022":"#88BBFF14",border:"1px solid "+(copied?"#00FFD066":"#88BBFF44"),color:copied?"#00FFD0":MABEL_C,borderRadius:3,cursor:"pointer",letterSpacing:1}},copied?"COPIED ✓":"COPY")
  ),
  loading?React.createElement("div",{style:{padding:"12px 14px",fontFamily:MONO,fontSize:11,color:MABEL_C,animation:"pulse 1s infinite"}},"// COMPOSING LOG ENTRY..."):
  React.createElement("div",{style:{padding:"12px 14px",fontFamily:RAJ,fontSize:14,color:"#ccd8ff",lineHeight:1.8,whiteSpace:"pre-wrap",maxHeight:180,overflowY:"auto"}},text||"")
 );
}

// ── DICE ROLLER ───────────────────────────────────────────────────────────
function DiceRoller(props){
 var gs=props.gameState||INIT;
 var colS=useState(true),setCol=colS[1];var col=colS[0];
 var modeS=useState("challenge"),setMode=modeS[1];var mode=modeS[0];
 var histS=useState([]),setHist=histS[1];var hist=histS[0];
 var hlS=useState(false),setHl=hlS[1];var hl=hlS[0];
 var ckS=useState("cole"),setCk=ckS[1];var ck=ckS[0];
 var csS=useState("grace"),setCs=csS[1];var cs=csS[0];
 var cmS=useState(0),setCm=cmS[1];var cm=cmS[0];
 var prS=useState(null),setPr=prS[1];var pr=prS[0];
 var crS=useState(null),setCr=crS[1];var cr=crS[0];
 var dkS=useState("cole"),setDk=dkS[1];var dk=dkS[0];
 var dwS=useState(0),setDw=dwS[1];var dw=dwS[0];
 var ddieS=useState(8),setDdie=ddieS[1];var ddie=ddieS[0];
 var dstatS=useState("vigor"),setDstat=dstatS[1];var dstat=dstatS[0];
 var drS=useState(null),setDr=drS[1];var dr=drS[0];
 var feS=useState(""),setFe=feS[1];var fe=feS[0];
 var frS=useState(null),setFr=frS[1];var fr=frS[0];
 var logRef=useRef(null);
 useEffect(function(){try{var r=localStorage.getItem("gs_dice_history");if(r)setHist(JSON.parse(r));}catch(e){}setHl(true);},[]);
 useEffect(function(){if(!hl)return;try{localStorage.setItem("gs_dice_history",JSON.stringify(hist.slice(-12)));}catch(e){}setTimeout(function(){if(logRef.current)logRef.current.scrollTop=99999;},50);},[hist,hl]);
 var addH=function(e){setHist(function(p){return p.slice(-11).concat([Object.assign({id:Date.now()},e)]);});};
 var rD=function(s){return Math.floor(Math.random()*s)+1;};
 var STATC={vigor:"#FF6B35",grace:"#00FFD0",mind:"#aaaaff",tech:"#cc88ff"};
 var DC={4:"#FF6B35",6:"#FFD166",8:"#00FFD0",10:"#FF6EC7",12:"#cc88ff",20:"#FF2060"};
 var cData=gs[ck]||gs.cole;var sv=(cData&&cData[cs])||0;
 var charLabel=function(key){var n=(gs[key]&&gs[key].name)||"";return n.trim()||(key==="cole"?"COLE":"VELA");};
 var rollBoth=function(){var pv=rD(10),cv=rD(10),pt=pv+sv,ct=cv+(+cm||0);setPr({r:pv,t:pt});setCr({r:cv,t:ct});var oc=pt>ct?"WIN":pt<ct?"LOSS":"TIE";addH({mode:"CHG",label:charLabel(ck)+" d10:"+pv+"+"+sv+"="+pt+" vs "+cv+"+"+(+cm||0)+"="+ct+" → "+oc,outcome:oc,total:pt});};
 var rollP=function(){var pv=rD(10),pt=pv+sv;setPr({r:pv,t:pt});};
 var rollC=function(){var cv=rD(10),ct=cv+(+cm||0);setCr({r:cv,t:ct});};
 var oc=pr&&cr?(pr.t>cr.t?"WIN":pr.t<cr.t?"LOSS":"TIE"):null;
 var occ=oc==="WIN"?"#00FFD0":oc==="LOSS"?"#FF2060":"#99aacc";
 var dData=gs[dk]||gs.cole;
 var wpns=((dData&&dData.weapons)||[]).filter(function(w){return w.name&&w.name.trim();});
 var wpn=wpns[dw]||{name:""};
 var wi=WEAPON_DB[(wpn.name||"").toLowerCase().trim()]||null;
 var rollDmg=function(){var actDie=wi?wi.die:ddie,actCnt=wi?wi.cnt:1,actStat=wi?wi.stat:dstat;var sv2=(dData&&dData[actStat])||0;var dice=Array.from({length:actCnt},function(){return rD(actDie);});var total=dice.reduce(function(a,b){return a+b;},0)+sv2;var lbl=(wpn.name||"Unknown")+": "+(actCnt>1?actCnt:"")+"d"+actDie+"+"+actStat.toUpperCase().slice(0,3);setDr({dice:dice,sv:sv2,total:total,die:actDie,label:lbl});addH({mode:"DMG",label:lbl+" → ["+dice.join(",")+"]"+"+"+sv2+"="+total,total:total});};
 var rollFree=function(expr){var ex=expr||fe;var res=parseExpr(ex);if(!res)return;setFe(ex);setFr(res);var ds=res.dice.map(function(d){return d.r;}).join(",");addH({mode:"FREE",label:ex.toUpperCase()+" ["+ds+"]"+(res.mod?(res.mod>0?"+":"")+res.mod:"")+" = "+res.total,total:res.total,d66:!!res.d66});};
 var mBtn=function(id,lbl){var a=mode===id;return React.createElement("button",{onClick:function(){setMode(id);},style:{flex:1,padding:"5px 0",background:a?"#FF206022":"transparent",border:"1px solid "+(a?"#FF2060":B1),color:a?"#FF2060":"#bbb",borderRadius:3,cursor:"pointer",fontFamily:MONO,fontSize:8,letterSpacing:1.5}},lbl);};
 var charBtns=function(active,setActive,onSelect){return ["cole","vela"].map(function(c){var a=active===c,cc=c==="cole"?"#FFD166":"#FF2060";return React.createElement("button",{key:c,onClick:function(){setActive(c);if(onSelect)onSelect();},style:{flex:1,padding:"4px 0",background:a?cc+"22":"transparent",border:"1px solid "+(a?cc:B1),color:a?cc:"#bbb",borderRadius:3,cursor:"pointer",fontFamily:MONO,fontSize:9,letterSpacing:1}},charLabel(c));});};
 return React.createElement("div",{style:{position:"fixed",bottom:35,right:27,width:268,background:BG,border:"1px solid "+B3,borderRadius:8,zIndex:100,overflow:"hidden"}},
  React.createElement("div",{onClick:function(){setCol(!col);},style:{padding:"10px 14px",display:"flex",justifyContent:"space-between",alignItems:"center",borderBottom:"1px solid "+B2,cursor:"pointer"}},
   React.createElement("span",{style:{fontFamily:ORB,fontSize:11,color:"#FF2060",letterSpacing:3}},"DICE MATRIX"),
   React.createElement("span",{style:{color:"#99aacc",fontSize:12}},col?"▲":"▼")
  ),
  !col&&React.createElement("div",{style:{padding:10}},
   React.createElement("div",{style:{display:"flex",gap:4,marginBottom:10}},mBtn("challenge","CHALLENGE"),mBtn("damage","DAMAGE"),mBtn("free","FREE")),
   mode==="challenge"&&React.createElement("div",null,
    React.createElement("div",{style:{display:"flex",gap:4,marginBottom:6}},charBtns(ck,setCk,function(){setPr(null);setCr(null);})),
    React.createElement("div",{style:{display:"flex",gap:3,marginBottom:10}},["vigor","grace","mind","tech"].map(function(st){var a=cs===st,sc=STATC[st],val=(cData&&cData[st])||0;return React.createElement("button",{key:st,onClick:function(){setCs(st);setPr(null);setCr(null);},style:{flex:1,padding:"4px 2px",background:a?sc+"22":"transparent",border:"1px solid "+(a?sc:B1),color:a?sc:"#bbb",borderRadius:3,cursor:"pointer",fontFamily:MONO,fontSize:8,lineHeight:1.5,textAlign:"center"}},st.toUpperCase().slice(0,3)+"\n"+(val>=0?"+":"")+val);})),
    React.createElement("div",{style:{display:"flex",gap:8,marginBottom:8,alignItems:"center"}},
     React.createElement("div",{style:{flex:1}},
      React.createElement("div",{style:{fontFamily:MONO,fontSize:8,color:"#99aacc",letterSpacing:2,marginBottom:3,textAlign:"center"}},"PLAYER D10"),
      React.createElement("button",{onClick:rollP,style:{width:"100%",height:60,background:pr?"#00FFD011":"transparent",border:"1px solid "+(pr?"#00FFD0":B1),borderRadius:6,cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:1}},
       React.createElement("span",{style:{fontFamily:ORB,fontSize:pr?26:14,color:pr?"#00FFD0":"#99aacc"}},pr?pr.r:"D10"),
       pr&&React.createElement("span",{style:{fontFamily:MONO,fontSize:9,color:"#ccc"}},"+"+sv+"="+pr.t)
      )
     ),
     React.createElement("span",{style:{fontFamily:MONO,fontSize:11,color:"#7788bb"}},"VS"),
     React.createElement("div",{style:{flex:1}},
      React.createElement("div",{style:{display:"flex",alignItems:"center",gap:3,justifyContent:"center",marginBottom:3}},
       React.createElement("span",{style:{fontFamily:MONO,fontSize:8,color:"#99aacc",letterSpacing:1}},"CHALLENGE +"),
       React.createElement("input",{type:"number",value:cm,onChange:function(e){setCm(+e.target.value||0);},style:{width:30,background:"transparent",border:"1px solid "+B1,color:"#ccc",fontFamily:MONO,fontSize:9,textAlign:"center",borderRadius:2,padding:"1px",outline:"none"}})
      ),
      React.createElement("button",{onClick:rollC,style:{width:"100%",height:60,background:cr?"#cc88ff11":"transparent",border:"1px solid "+(cr?"#cc88ff":B1),borderRadius:6,cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:1}},
       React.createElement("span",{style:{fontFamily:ORB,fontSize:cr?26:14,color:cr?"#cc88ff":"#99aacc"}},cr?cr.r:"D10"),
       cr&&React.createElement("span",{style:{fontFamily:MONO,fontSize:9,color:"#ccc"}},"+"+cm+"="+cr.t)
      )
     )
    ),
    oc&&React.createElement("div",{style:{background:occ+"14",border:"1px solid "+occ+"55",borderRadius:4,padding:"7px 10px",marginBottom:8,textAlign:"center"}},
     React.createElement("div",{style:{fontFamily:ORB,fontSize:18,color:occ,letterSpacing:4}},oc),
     React.createElement("div",{style:{fontFamily:MONO,fontSize:9,color:"#99aacc",marginTop:1}},(pr?pr.r:"-")+"+"+sv+"="+(pr?pr.t:"-")+" vs "+(cr?cr.r:"-")+(cm?"+"+cm:"")+"="+(cr?cr.t:"-"))
    ),
    React.createElement("button",{onClick:rollBoth,style:{width:"100%",padding:"8px",background:"#FF206018",border:"1px solid #FF206055",color:"#FF2060",borderRadius:4,cursor:"pointer",fontFamily:MONO,fontSize:10,letterSpacing:2}},"ROLL BOTH")
   ),
   mode==="damage"&&React.createElement("div",null,
    React.createElement("div",{style:{display:"flex",gap:4,marginBottom:8}},charBtns(dk,setDk,function(){setDw(0);setDr(null);})),
    wpns.length===0?React.createElement("div",{style:{fontFamily:MONO,fontSize:10,color:"#666",textAlign:"center",padding:"12px 0"}},"// NO WEAPONS"):
    React.createElement("div",{style:{display:"flex",flexDirection:"column",gap:3,marginBottom:8}},wpns.map(function(w,i){var a=dw===i;var info=WEAPON_DB[(w.name||"").toLowerCase().trim()];return React.createElement("button",{key:i,onClick:function(){setDw(i);setDr(null);},style:{padding:"6px 10px",background:a?"#FF206022":"transparent",border:"1px solid "+(a?"#FF2060":B1),color:a?"#FF2060":"#ccc",borderRadius:3,cursor:"pointer",fontFamily:RAJ,fontSize:13,textAlign:"left",display:"flex",justifyContent:"space-between",alignItems:"center"}},w.name,info&&React.createElement("span",{style:{fontFamily:MONO,fontSize:9,color:"#99aacc"}},(info.cnt>1?info.cnt:"")+"d"+info.die+"+"+info.stat.toUpperCase().slice(0,3)));})),
    React.createElement("button",{onClick:rollDmg,style:{width:"100%",padding:"9px",background:"#FF206018",border:"1px solid #FF206055",color:"#FF2060",borderRadius:4,cursor:"pointer",fontFamily:MONO,fontSize:10,letterSpacing:2,marginBottom:8}},"ROLL DAMAGE"),
    dr&&React.createElement("div",{style:{background:"#FF206011",border:"1px solid #FF206033",borderRadius:4,padding:"10px 12px"}},
     React.createElement("div",{style:{fontFamily:MONO,fontSize:9,color:"#99aacc",marginBottom:4}},dr.label),
     React.createElement("div",{style:{display:"flex",gap:6,alignItems:"baseline",flexWrap:"wrap",marginBottom:4}},dr.dice.map(function(d,i){var c=d===dr.die?"#fff":d===1?"#FF2060":DC[dr.die]||"#ccc";return React.createElement("span",{key:i,style:{fontFamily:ORB,fontSize:22,color:c}},d,d===dr.die?"★":"",d===1?"✕":"");}),React.createElement("span",{style:{fontFamily:MONO,fontSize:11,color:"#99aacc"}},"+"+dr.sv)),
     React.createElement("div",{style:{fontFamily:ORB,fontSize:28,color:"#FF2060",textAlign:"right"}},dr.total," DMG")
    )
   ),
   mode==="free"&&React.createElement("div",null,
    React.createElement("div",{style:{display:"flex",gap:6,marginBottom:6}},
     React.createElement("input",{value:fe,onChange:function(e){setFe(e.target.value);setFr(null);},onKeyDown:function(e){if(e.key==="Enter")rollFree(undefined);},placeholder:"2d6  d66  d10+3...",style:{flex:1,background:"transparent",border:"1px solid "+B1,borderRadius:4,color:"#eee",fontFamily:MONO,fontSize:12,padding:"7px 10px",outline:"none"}}),
     React.createElement("button",{onClick:function(){rollFree(undefined);},style:{padding:"7px 14px",background:"#FF206018",border:"1px solid #FF206055",color:"#FF2060",borderRadius:4,cursor:"pointer",fontFamily:MONO,fontSize:12}},"▶")
    ),
    React.createElement("div",{style:{display:"flex",flexWrap:"wrap",gap:3,marginBottom:8}},["d4","d6","d8","d10","d12","d20","2d6","d66"].map(function(ex){var d=parseInt(ex.replace(/\D/g,""));var dc=DC[d]||"#FFD166";return React.createElement("button",{key:ex,onClick:function(){rollFree(ex);},style:{padding:"4px 7px",background:dc+"11",border:"1px solid "+dc+"44",color:dc,borderRadius:3,cursor:"pointer",fontFamily:MONO,fontSize:9}},ex);})),
    fr&&React.createElement("div",{style:{background:"#ffffff05",border:"1px solid "+B1,borderRadius:4,padding:"10px 12px"}},
     fr.d66?React.createElement("div",{style:{display:"flex",gap:16,alignItems:"center",justifyContent:"center"}},[["TENS",fr.dice[0].r,"#FFD166"],["ONES",fr.dice[1].r,"#FFD166"],["=",fr.total,"#FF2060"]].map(function(p){return React.createElement("div",{key:p[0],style:{textAlign:"center"}},React.createElement("div",{style:{fontFamily:MONO,fontSize:8,color:"#99aacc"}},p[0]),React.createElement("div",{style:{fontFamily:ORB,fontSize:30,color:p[2]}},p[1]));})):
     React.createElement("div",null,
      React.createElement("div",{style:{display:"flex",gap:6,alignItems:"center",flexWrap:"wrap",marginBottom:fr.dice.length>1||fr.mod?4:0}},fr.dice.map(function(d,i){var isMax=d.r===d.s,isOne=d.r===1,c=isMax?"#ffffff":isOne?"#FF2060":DC[d.s]||"#ccc";return React.createElement("span",{key:i,style:{fontFamily:ORB,fontSize:24,color:c}},d.r,isMax?"★":"",isOne?"✕":"");}),fr.mod!==0&&React.createElement("span",{style:{fontFamily:MONO,fontSize:11,color:"#99aacc"}},(fr.mod>0?"+":"")+fr.mod)),
      (fr.dice.length>1||fr.mod!==0)&&React.createElement("div",{style:{fontFamily:ORB,fontSize:26,color:"#FFD166",borderTop:"1px solid "+B2,marginTop:4,paddingTop:4}},fr.total)
     )
    )
   ),
   React.createElement("div",{style:{marginTop:10,borderTop:"1px solid "+B2,paddingTop:8}},
    React.createElement("div",{style:{fontFamily:MONO,fontSize:8,color:"#99aacc",letterSpacing:2,marginBottom:4}},"ROLL LOG"),
    React.createElement("div",{ref:logRef,style:{maxHeight:80,overflowY:"auto",display:"flex",flexDirection:"column",gap:1}},
     hist.length===0?React.createElement("div",{style:{fontFamily:MONO,fontSize:9,color:"#7788bb"}},"// awaiting first roll"):
     hist.slice().reverse().map(function(h){var mc=h.mode==="CHG"?"#FF6EC7":h.mode==="DMG"?"#FF2060":"#FFD166";var oc2=h.outcome==="WIN"?"#00FFD0":h.outcome==="LOSS"?"#FF2060":h.outcome==="TIE"?"#99aacc":null;return React.createElement("div",{key:h.id,style:{fontFamily:MONO,fontSize:9,color:"#99aacc",display:"flex",gap:4,alignItems:"baseline",lineHeight:1.4}},React.createElement("span",{style:{color:mc,flexShrink:0,minWidth:22}},h.mode),React.createElement("span",{style:{flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",color:oc2||"#99aacc"}},h.label));})
    )
   )
  )
 );
}

// ── MABEL MINI (floating widget, all tabs) ────────────────────────────────
function MabelMini(props){
var msgs=props.msgs,onSend=props.onSend,loading=props.loading;
var openS=useState(false),setOpen=openS[1];var open=openS[0];
var inputS=useState(""),setInput=inputS[1];var input=inputS[0];
var endRef=useRef(null);
useEffect(function(){if(open&&endRef.current)endRef.current.parentElement.scrollTop=99999;},[msgs,open]);
var lastMsg=msgs[msgs.length-1];
var send=function(){if(!input.trim()||loading)return;onSend(input.trim());setInput("");};
return React.createElement("div",{style:{position:"fixed",bottom:35,left:"calc(50vw - 161.5px)",transform:"translateX(-50%)",width:open?375:200,zIndex:200,background:BG,border:"1px solid "+MABEL_C+"55",borderRadius:8,overflow:"hidden",transition:"width .2s",boxShadow:"0 0 18px "+MABEL_C+"18"}},
 React.createElement("div",{onClick:function(){setOpen(!open);},style:{padding:"8px 12px",display:"flex",justifyContent:"space-between",alignItems:"center",cursor:"pointer",background:MABEL_C+"08",borderBottom:open?"1px solid "+MABEL_C+"33":"none"}},
  React.createElement("div",{style:{display:"flex",alignItems:"center",gap:8}},
   React.createElement("div",{style:{width:7,height:7,borderRadius:"50%",background:MABEL_C,boxShadow:"0 0 6px "+MABEL_C,animation:loading?"pulse 2s infinite":"none"}}),
   React.createElement("span",{style:{fontFamily:MONO,fontSize:10,color:MABEL_C,letterSpacing:2}},loading?"MABEL...":"MABEL")),
  React.createElement("span",{style:{color:MABEL_C+"88",fontSize:10}},open?"▼":"▲")),
 !open&&lastMsg&&lastMsg.role==="assistant"&&React.createElement("div",{style:{padding:"6px 12px",fontFamily:MONO,fontSize:9,color:"#88BBFF88",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}},
  (lastMsg.typing?lastMsg.displayText:lastMsg.content).slice(0,55)+((lastMsg.typing?lastMsg.displayText:lastMsg.content).length>55?"...":"")),
 open&&React.createElement("div",null,
  React.createElement("div",{style:{minHeight:60,maxHeight:320,overflowY:"auto",padding:"8px 12px",display:"flex",flexDirection:"column",gap:6}},
   msgs.slice(-10).map(function(m,i){
    var isA=m.role==="assistant";
    return React.createElement("div",{key:i,style:{display:"flex",flexDirection:"column",alignItems:isA?"flex-start":"flex-end"}},
     React.createElement("div",{style:{maxWidth:"90%",padding:"5px 9px",borderRadius:4,background:isA?MABEL_C+"12":"#ffffff08",border:"1px solid "+(isA?MABEL_C+"33":"#ffffff22"),fontFamily:isA?MONO:RAJ,fontSize:isA?10:12,color:isA?MABEL_C:"#ddd",lineHeight:1.5,whiteSpace:"pre-wrap",wordBreak:"break-word"}},
      isA?((/rol\s+d\d+/i.test(m.content))?React.createElement("span",{style:{fontFamily:MONO,fontSize:"inherit",lineHeight:1.5}},parseInlineDice(m.content,function(result,sides,isReroll){var note=isReroll?"[CYBERHACK REROLL: d"+sides+" -> "+result+"]":"[DICE ROLL: d"+sides+" -> "+result+"]";props.onSend&&props.onSend(note);},MABEL_C,false)):m.typing?React.createElement(React.Fragment,null,React.createElement(MadText,{text:m.displayText}),React.createElement("span",{style:{animation:"blink 0.5s step-end infinite"}},"▮")):React.createElement(MadText,{text:m.content})):m.content)
    );
   }),
   React.createElement("div",{ref:endRef})),
  React.createElement("div",{style:{borderTop:"1px solid "+MABEL_C+"22",padding:"5px 10px 4px"}},
   React.createElement("div",{style:{display:"flex",gap:4,justifyContent:"center",marginLeft:"-5px",marginBottom:5}},
    QUICK_ACTIONS.slice(0,4).map(function(qa,qi){return React.createElement("button",{key:qi,onClick:function(e){e.stopPropagation();if(!loading)onSend(qa.prompt);},style:{flexShrink:0,fontFamily:MONO,fontSize:8,padding:"2px 8px",background:"transparent",border:"1px solid "+MABEL_C+"44",color:MABEL_C+"99",borderRadius:10,cursor:"pointer",whiteSpace:"nowrap",letterSpacing:.5}},qa.label);})),
   React.createElement("div",{style:{display:"flex",gap:5}},
    React.createElement("input",{value:input,onChange:function(e){setInput(e.target.value);},onKeyDown:function(e){if(e.key==="Enter")send();},placeholder:"Query MABEL...",style:{flex:1,background:"transparent",border:"1px solid "+MABEL_C+"33",borderRadius:3,color:"#eee",fontFamily:MONO,fontSize:10,padding:"5px 8px",outline:"none"}}),
    React.createElement("button",{onClick:send,disabled:loading,style:{padding:"5px 10px",background:MABEL_C+"14",border:"1px solid "+MABEL_C+"44",color:MABEL_C,borderRadius:3,cursor:loading?"not-allowed":"pointer",fontFamily:MONO,fontSize:10}},loading?"...":"►"))
  )
 )
);}

// ── CLIPBOARD PREVIEW ─────────────────────────────────────────────────────
function ClipboardPreview(props){
 var cb=props.clipboard;
 if(!cb||(!cb.tile&&(!cb.token||!cb.token.length)))return null;
 var CLIP_C="#FFD166";
 return React.createElement("div",{style:{position:"fixed",bottom:96,right:16,zIndex:150,background:BG,border:"1px solid "+CLIP_C+"44",borderRadius:6,padding:"6px 10px",minWidth:130,pointerEvents:"none"}},
  React.createElement("div",{style:{fontFamily:MONO,fontSize:8,color:CLIP_C,letterSpacing:2,marginBottom:4}},cb.cut?"CUT:":"CB: "+cb.mode.toUpperCase()),
  cb.tile&&React.createElement("div",{style:{fontFamily:MONO,fontSize:8,color:"#99aacc",marginBottom:1}},"> TILE: "+React.createElement("span",{style:{color:"#fff"}},(cb.tile.name||cb.tile.type||"—").slice(0,16))),
  cb.token&&cb.token.length&&React.createElement("div",{style:{fontFamily:MONO,fontSize:8,color:"#99aacc"}},"> TOKEN: "+React.createElement("span",{style:{color:SHIP_COLORS[(cb.token&&cb.token[0])||""]||"#fff"}},((cb.token&&cb.token[0])||"—").toUpperCase()))
 );
}

// ── CONTEXT MENU ──────────────────────────────────────────────────────────
function ContextMenu(props){
 var x=props.x,y=props.y,hexData=props.hexData,clipboard=props.clipboard,onAction=props.onAction,onClose=props.onClose;
 var hasTile=hexData&&hexData.type;var hasToken=hexData&&hexData.ship;var hasCb=clipboard&&(clipboard.tile||clipboard.token);
 useEffect(function(){var h=function(){onClose();};document.addEventListener("mousedown",h);return function(){document.removeEventListener("mousedown",h);};});
 var Item=function(label,action,disabled,color,icon){
  return React.createElement("div",{key:label,onMouseEnter:function(e){if(!disabled)e.currentTarget.style.background="#ffffff0d";},onMouseLeave:function(e){e.currentTarget.style.background="transparent";},onClick:function(e){e.stopPropagation();if(!disabled){onAction(action);onClose();}},style:{padding:"6px 14px",fontFamily:MONO,fontSize:10,color:disabled?"#7788bb":(color||"#ccc"),cursor:disabled?"not-allowed":"pointer",letterSpacing:1,display:"flex",gap:8,alignItems:"center"}},icon&&React.createElement("span",{style:{opacity:.7}},icon)," ",label);
 };
 var Sep=function(){return React.createElement("div",{style:{borderTop:"1px solid "+B2,margin:"3px 0"}});};
 // Clamp to viewport
 var cz=1.3225;
 var cx=Math.max(4,Math.min(x,window.innerWidth/cz-175)),cy=Math.max(4,Math.min(y,window.innerHeight/cz-280));
 return React.createElement("div",{style:{position:"fixed",left:cx,top:cy,zIndex:99999,background:"#08080f",border:"1px solid "+B3,borderRadius:4,padding:"4px 0",minWidth:165,boxShadow:"0 8px 24px #000000cc"},onMouseDown:function(e){e.stopPropagation();}},
  Item("Copy Tile","copy:tile",!hasTile,"#FFD166","⎘"),
  Item("Copy Token","copy:token",!hasToken,"#FFD166","⎘"),
  Item("Copy Both","copy:both",!hasTile&&!hasToken,"#FFD166","⎘"),
  Sep(),
  Item("Cut Tile","cut:tile",!hasTile,"#FF9944","✂"),
  Item("Cut Token","cut:token",!hasToken,"#FF9944","✂"),
  Item("Cut Both","cut:both",!hasTile&&!hasToken,"#FF9944","✂"),
  Sep(),
  Item("Paste","paste",!hasCb,"#00FFD0","⎙"),
  Sep(),
  Item("Clear Tile","clear:tile",!hasTile,"#FF2060","✕"),
  Item("Clear Token","clear:token",!hasToken,"#FF2060","✕"),
  Item("Clear All","clear:all",!hasTile&&!hasToken,"#FF2060","✕")
 );
}

// ── HEX MAP (Batch 1) ──────────────────────────────────────────────────────
function MABELPortrait(props){
  var loading=props.loading,isTalking=!!props.isTalking,MABEL_C="#00FFD0";
  var anim=loading
    ?"none"
    :"none";
  var glow=loading
    ?"0 0 24px "+MABEL_C+"cc, 0 0 8px "+MABEL_C+"88"
    :"0 0 10px "+MABEL_C+"44";
  return React.createElement("div",{style:{
    display:"flex",flexDirection:"column",alignItems:"center",
    padding:"10px 6px 6px 6px",
    borderBottom:"1px solid "+MABEL_C+(loading?"55":"18"),
    transition:"border-color .5s"
  }},
    React.createElement("div",{style:{
      width:82,height:82,borderRadius:"50%",
      border:"1.5px solid "+MABEL_C+(loading?"bb":"33"),
      display:"flex",alignItems:"center",justifyContent:"center",
      background:"#020d0a",
      boxShadow:glow,
      overflow:"hidden",
      transition:"box-shadow .5s, border-color .5s",
      animation:anim
    }},
      React.createElement("svg",{
        viewBox:"80 50 355 430",
        width:56,height:56,
        style:{display:"block",overflow:"visible"}
      },
        React.createElement("path",{
          fill:MABEL_C,
          fillOpacity:loading?0.92:0.68,
          style:{transition:"fill-opacity .5s"},
          d:"M212.103,408.644c28.22,9.692,59.575,9.692,87.795,0v56.725h-87.795V408.644z M208.967,394.106 c-46.748-19.098-76.963-63.851-76.963-114.875v-62.426c78.959-27.935,110.884-70.977,123.141-93.781 c10.262,23.659,40.192,67.271,124.567,94.351l-0.855,72.972h-31.926l-19.668-19.668c-6.151-5.467-14.706,2.968-8.837,8.837 l21.664,21.379c2.974,2.974,3.835,1.183,37.056,1.71c-2.565,14.538-7.696,27.935-15.108,40.192h-39.052 c-3.438,0-3.134,0.569-21.662,19.097c-2.722,2.722-4.362,6.959-1.613,9.708c4.607,4.607,9.308-0.014,9.308-0.014l16.533-16.533 h27.935C319.761,399.044,260.951,415.194,208.967,394.106z M214.098,214.811H166.78c-3.421,0-6.271,2.851-6.271,6.271 c0,3.42,2.85,6.271,6.271,6.271h11.402c-1.425,2.565-2.565,4.846-2.565,7.981c0,7.696,6.271,13.967,13.967,13.967 c9.784,0,18.276-10.95,11.402-21.949h13.682C223.074,227.353,221.842,214.811,214.098,214.811z M285.075,332.536 c0-3.421-2.85-6.271-6.271-6.271h-45.608c-3.421,0-6.271,2.85-6.271,6.271c0,3.706,2.85,6.271,6.271,6.271h45.608 C282.225,338.807,285.075,336.241,285.075,332.536z M296.762,227.353h11.402c-1.425,2.565-2.565,4.846-2.565,7.981 c0,7.696,6.271,13.967,13.968,13.967c9.784,0,18.276-10.95,11.402-21.949h13.682c8.406,0,7.174-12.542-0.57-12.542h-47.318 c-3.421,0-6.271,2.851-6.271,6.271C290.491,224.502,293.341,227.353,296.762,227.353z M120.602,291.489h-15.108l-5.986,173.595 H199.56v-62.141C154.808,382.989,125.163,340.517,120.602,291.489z M406.769,291.508l-15.656-0.019 c-0.26,5.709-0.953,11.396-2.184,16.977c-3.349,15.193-9.336,29.646-17.2,42.598c-0.285,0.285-0.285,0.57-0.57,0.855 c-13.967,21.949-33.921,39.907-58.72,51.024v62.141h100.052L406.769,291.508z M248.404,107.023c0.827-2.165,2.218-4.068,4.006-5.542 l0.01-0.009c1.919-1.582,4.713-1.497,6.532,0.198l0,0c1.823,1.698,3.144,3.859,3.808,6.26 c3.905,14.131,25.354,68.351,124.077,98.613h19.098c0.285-3.706,0-9.122-0.285-13.682c0-70.972-29.388-123.117-97.487-139.959 c-26.935-6.966-50.951-6.188-52.449-6.271c-80.403,0-136.037,35.46-147.94,114.02c-0.57,3.135-1.995,33.066-2.28,45.893h18.813 C217.018,174.395,243.27,120.455,248.404,107.023z M102.359,279.517h17.673v-60.43h-17.673c-16.533,0-30.215,13.682-30.215,30.215 C72.144,265.834,85.826,279.517,102.359,279.517z M391.968,279.517h17.673c16.533,0,30.215-13.682,30.215-30.215 c0-16.533-13.397-30.215-30.215-30.215h-17.673V279.517z"
        }),
        React.createElement("rect",{
          x:231,y:327,width:52,height:9,rx:3,
          fill:MABEL_C,
          style:{
            transformOrigin:"257px 331px",
            animation:isTalking?"mabelTalk 0.38s ease-in-out infinite":"none",
            opacity:isTalking?1:0,
            transition:"opacity .2s"
          }
        })
      )
    ),
    React.createElement("div",{style:{
      fontFamily:"'Share Tech Mono',monospace",
      fontSize:7,letterSpacing:2,
      color:MABEL_C,
      opacity:loading?0.95:0.38,
      marginTop:5,textAlign:"center",
      transition:"opacity .5s"
    }},loading?"THINKING...":"M.A.B.E.L.")
  );
}



function CommsBackground(){
  var canvasRef=React.useRef(null);
  React.useEffect(function(){
    var canvas=canvasRef.current;if(!canvas)return;
    var ctx=canvas.getContext("2d");
    var W=canvas.offsetWidth||320,H=canvas.offsetHeight||500;
    canvas.width=W;canvas.height=H;
    var cols=10,cw=Math.floor(W/cols),ch=18;
    var drops=Array.from({length:cols},function(){return Math.floor(Math.random()*H/ch)*-1;});
    var pingPhase=0,pingActive=false,pingTimer=0;
    var id=setInterval(function(){
      ctx.fillStyle="rgba(3,8,13,0.18)";
      ctx.fillRect(0,0,W,H);
      for(var i=0;i<cols;i++){
        var glitch=Math.random()<0.004;
        ctx.fillStyle=glitch?"#FF206088":"#00FFD033";
        ctx.font=ch+"px 'Share Tech Mono',monospace";
        var hex="0x"+Math.floor(Math.random()*256).toString(16).padStart(2,"0").toUpperCase();
        ctx.fillText(hex,i*cw,drops[i]*ch);
        if(drops[i]*ch>H&&Math.random()>0.96)drops[i]=0;
        else drops[i]+=0.6;
      }
      pingTimer++;
      if(pingTimer>260){pingTimer=0;pingActive=true;pingPhase=0;}
      if(pingActive){
        var r=pingPhase*3;
        ctx.beginPath();ctx.arc(W/2,H/2,r,0,Math.PI*2);
        ctx.strokeStyle="rgba(0,255,208,"+(0.4*(1-pingPhase/80))+")";
        ctx.lineWidth=1.5;ctx.stroke();
        pingPhase++;if(pingPhase>80)pingActive=false;
      }
    },60);
    return function(){clearInterval(id);};
  },[]);
  return React.createElement("canvas",{ref:canvasRef,style:{position:"absolute",inset:0,width:"100%",height:"100%",opacity:.55,pointerEvents:"none",zIndex:0,display:"block"}});
}

function CommsTab(props){
var gameState=props.gameState,msgs=props.msgs,setMsgs=props.setMsgs,commsLoading=props.commsLoading,onSend=props.onSend;
var inputS=useState(""),setInput=inputS[1];var input=inputS[0];
var memoryS=useState(""),setMemory=memoryS[1];var memory=memoryS[0];
var recapTextS=useState(""),setRecapText=recapTextS[1];var recapText=recapTextS[0];
var recapLoadingS=useState(false),setRecapLoading=recapLoadingS[1];var recapLoading=recapLoadingS[0];
var activeQAS=useState(null),setActiveQA=activeQAS[1];var activeQA=activeQAS[0];
var endRef=useRef(null),inputRef=useRef(null);
useEffect(function(){try{var rm=localStorage.getItem("gs_mabel_memory");if(rm)setMemory(rm);}catch(e){};},[]);
useEffect(function(){if(endRef.current)endRef.current.parentElement.scrollTop=99999;},[msgs]);
useEffect(function(){if(!commsLoading)setActiveQA(null);},[commsLoading]);

var genRecap=async function(){
setRecapLoading(true);setRecapText("");
try{
var res=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-5-5",thinking:{type:"between_tools"},max_tokens:600,system:"You are MABEL. Write a concise session recap log entry. Terse, atmospheric, first person. Include: what happened, key decisions, resource changes, status. Under 300 words.",messages:[{role:"user",content:"Game state: "+JSON.stringify({session:gameState.session,cole:{hp:gameState.cole.hp,en:gameState.cole.en},vela:{hp:gameState.vela.hp,en:gameState.vela.en},ship:{hull:gameState.ship.hull,fuel:gameState.ship.fuel,scraps:gameState.ship.scraps}})+"\nRecent comms:\n"+msgs.slice(-10).map(function(m){return m.role+": "+m.content;}).join("\n")+"\nGenerate session log entry."}]})});
var data=await res.json();
var txt=(data.content&&data.content.find(function(b){return b.type==="text";}))||{text:""};
setRecapText(txt.text||"");
}catch(e){setRecapText("[GENERATION ERROR]");}
setRecapLoading(false);
};

var send=function(){if(!input.trim()||commsLoading)return;onSend(input.trim());setInput("");};
var sendPreset=function(qa){if(commsLoading)return;setActiveQA(qa.label);onSend(qa.prompt);};

return React.createElement("div",{style:{width:"100%",boxSizing:"border-box"}},
React.createElement("div",{style:{border:"1px solid "+MABEL_C+"44",borderRadius:6,background:"#03080d",boxShadow:"0 0 24px "+MABEL_C+"12,inset 0 0 40px "+MABEL_C+"06",overflow:"hidden",marginBottom:10}},

React.createElement("div",{style:{padding:"8px 16px",borderBottom:"1px solid "+MABEL_C+"30",display:"flex",alignItems:"center",gap:10,background:MABEL_C+"08"}},
React.createElement("div",{style:{width:8,height:8,borderRadius:"50%",background:MABEL_C,boxShadow:"0 0 8px "+MABEL_C,animation:"pulse 2s infinite"}}),
React.createElement("span",{style:{fontFamily:ORB,fontSize:11,color:MABEL_C,letterSpacing:3}},"M.A.B.E.L"),
React.createElement("span",{style:{fontFamily:MONO,fontSize:8,color:MABEL_C+"66",letterSpacing:2}},"ORACLE INTERFACE // SHIP COMMS"),
commsLoading&&React.createElement("div",{style:{marginLeft:"auto",display:"flex",gap:3,alignItems:"center"}},
[1,2,3].map(function(b,i){
return React.createElement("div",{key:i,style:{width:3,height:b===2?10:b===1?7:5,background:MABEL_C,borderRadius:1,opacity:.9,animation:"pulse "+(.6+i*.2)+"s ease-in-out "+i*.15+"s infinite"}});
}))
),

React.createElement("div",{style:{display:"flex",flexDirection:"row"}},

React.createElement("div",{style:{flex:1,minHeight:480,maxHeight:620,overflowY:"auto",padding:"14px 18px",display:"flex",flexDirection:"column",gap:12,position:"relative"}},
React.createElement(CommsBackground),
msgs.map(function(m,i){
var isA=m.role==="assistant";
return React.createElement("div",{key:i,style:{display:"flex",flexDirection:"column",alignItems:isA?"flex-start":"flex-end",animation:"in .2s ease",position:"relative",zIndex:1}},
React.createElement("div",{style:{maxWidth:"88%",padding:"10px 14px",borderRadius:4,background:isA?MABEL_C+"10":"#ffffff08",border:"1px solid "+(isA?MABEL_C+"44":"#ffffff1a"),fontFamily:isA?MONO:RAJ,fontSize:isA?11:14,color:isA?MABEL_C:"#ddd",lineHeight:1.75,whiteSpace:"pre-wrap",wordBreak:"break-word"}},
isA?m.typing?React.createElement("span",{style:{fontFamily:MONO,fontSize:"inherit",lineHeight:1.5,whiteSpace:"pre-wrap",wordBreak:"break-word"}},m.displayText+"▮"):React.createElement(MadText,{text:m.content}):m.content),
React.createElement("div",{style:{fontFamily:MONO,fontSize:8,color:"#8899cc",marginTop:2,letterSpacing:1}},isA?"MABEL":"COMMANDER")
);
}),
commsLoading&&React.createElement("div",{style:{fontFamily:MONO,fontSize:11,color:MABEL_C,animation:"pulse 1s infinite",position:"relative",zIndex:1}},"// PROCESSING..."),
React.createElement("div",{ref:endRef})
),

React.createElement("div",{style:{width:156,flexShrink:0,borderLeft:"1px solid "+MABEL_C+"18",display:"flex",flexDirection:"column",gap:5,padding:"10px 6px",background:"#020b0844",overflowY:"auto"}},
React.createElement(MABELPortrait,{loading:commsLoading,isTalking:msgs.some(function(m){return m.typing;})}),React.createElement("div",{style:{fontFamily:MONO,fontSize:7,color:MABEL_C+"55",letterSpacing:2,textAlign:"center",marginBottom:4,paddingBottom:4,borderBottom:"1px solid "+MABEL_C+"18"}},"QUICK TX"),
QUICK_ACTIONS.map(function(qa){
var isActive=activeQA===qa.label;
return React.createElement("button",{
key:qa.label,
onClick:function(){sendPreset(qa);},
disabled:commsLoading&&!isActive,
style:{
padding:"7px 6px",
background:isActive?MABEL_C+"25":"#00FFD008",
border:"1px solid "+(isActive?MABEL_C:MABEL_C+"28"),
color:isActive?MABEL_C:MABEL_C+"88",
borderRadius:3,
cursor:commsLoading?"default":"pointer",
fontFamily:MONO,
fontSize:8,
letterSpacing:1,
textAlign:"center",
lineHeight:1.4,
transition:"all .2s",
animation:isActive?"pulse 0.7s ease-in-out infinite":"none",
boxShadow:isActive?"0 0 10px "+MABEL_C+"55,inset 0 0 8px "+MABEL_C+"22":"none",
wordBreak:"break-word"
}},qa.label);
})
)

),

React.createElement("div",{style:{borderTop:"1px solid "+MABEL_C+"22",padding:"10px 16px"}},
React.createElement("div",{style:{display:"flex",gap:8}},
React.createElement("input",{ref:inputRef,value:input,onChange:function(e){setInput(e.target.value);},onKeyDown:function(e){if(e.key==="Enter"&&!e.shiftKey)send();},placeholder:"Transmit to MABEL...",disabled:commsLoading,style:{flex:1,background:"#06060f",border:"1px solid "+MABEL_C+"44",borderRadius:4,color:"#eee",fontFamily:MONO,fontSize:12,padding:"10px 14px",outline:"none"}}),
React.createElement("button",{onClick:send,disabled:commsLoading||!input.trim(),style:{padding:"10px 20px",background:MABEL_C+"15",border:"1px solid "+MABEL_C+"44",color:MABEL_C,borderRadius:4,cursor:"pointer",fontFamily:MONO,fontSize:11,letterSpacing:2}},"SEND")
))
),
React.createElement(CopyBox,{text:recapText,loading:recapLoading})
);
}

function RunningMan(props){
  var c=props.color||CB_NODE,s=props.size||22,g=props.glitch;
  return React.createElement("svg",{width:s,height:s,viewBox:"0 0 100 100",style:{filter:"drop-shadow(0 0 6px "+c+")",animation:g?"runnerGlitch .4s ease":"none",display:"block",overflow:"visible"}},
    React.createElement("path",{fill:c,fillOpacity:"1",stroke:"none",d:"m 74.375,7.96875 c -5.283702,0 -9.5625,4.278798 -9.5625,9.5625 0,5.283702 4.278798,9.5625 9.5625,9.5625 5.283702,0 9.5625,-4.278798 9.5625,-9.5625 0,-5.283702 -4.278798,-9.5625 -9.5625,-9.5625 z m -29.71875,10.625 c -1.643157,-0.02482 -3.085286,0.979175 -4.0625,1.78125 l -13.125,10.78125 c -1.784537,1.465229 -2.027819,4.090418 -0.5625,5.875 1.465095,1.784559 4.059213,2.058979 5.84375,0.59375 L 44.0625,28.3125 52.78125,30.125 39.125,51.21875 29.5,63.40625 c -6.811329,-0.270955 -13.095582,-1.082038 -19,-1.625 -2.7777349,-0.256157 -5.2127943,1.753203 -5.46875,4.53125 -0.2557322,2.777981 1.7477032,5.312761 4.53125,5.5 6.923324,0.465706 13.85815,0.909294 20.78125,1.375 1.783419,0.119952 3.095267,0.08945 4.34375,-0.875 0.546114,-0.42198 0.943116,-0.953685 1.375,-1.5 2.532509,-3.203135 7.59375,-9.625 7.59375,-9.625 L 57.4375,70.90625 50.15625,84.9375 c -1.243118,2.389844 -0.327165,5.319494 2.0625,6.5625 2.389666,1.243162 5.319829,0.327143 6.5625,-2.0625 l 9.03125,-17.375 c 0.320112,-0.615814 0.437809,-1.294101 0.53125,-1.9375 0.259756,-1.786393 -0.366446,-3.624711 -1.9375,-4.75 l -13,-9.3125 10.71875,-16.40625 4.78125,8.5 c 0.708405,1.254138 2.013576,2.148761 3.5625,2.1875 6.087499,0.151786 18.25,0.4375 18.25,0.4375 2.308072,0.05767 4.223576,-1.754248 4.28125,-4.0625 0.05767,-2.308251 -1.754427,-4.223599 -4.0625,-4.28125 l -14.28125,-0.34375 -7.25,-12.875 c -1.191703,-2.11795 -4.724265,-6.546135 -7.8125,-7.1875 L 45.375,18.65625 c -0.241481,-0.05019 -0.484013,-0.05896 -0.71875,-0.0625 z"})
  );
}
function CornerBracket(props){
  var pos=props.pos||"tl",c=props.color||CB_GREEN,sz=28;
  var isR=pos[1]==="r",isB=pos[0]==="b";
  return React.createElement("svg",{width:sz,height:sz,viewBox:"0 0 28 28",style:{
    position:"absolute",top:isB?"auto":-1,bottom:isB?-1:"auto",left:isR?"auto":-1,right:isR?-1:"auto",
    transform:(isR?"scaleX(-1) ":"")+(isB?"scaleY(-1)":""),transformOrigin:"center",
    animation:"cornerPulse 3s ease-in-out infinite",pointerEvents:"none",zIndex:1
  }},
    React.createElement("path",{d:"M 2,16 L 2,2 L 16,2",fill:"none",stroke:c,strokeWidth:1.5,strokeLinecap:"square"}),
    React.createElement("circle",{cx:2,cy:2,r:1.5,fill:c})
  );
}
function JackOutModal(props){
  var stats=props.stats,onClose=props.onClose;
  if(!stats)return null;
  var typeLabel={"N":"Normal","X":"Matrix Node","A":"Access Port"};
  var rows=[
    ["HACKER",stats.hackerName||"UNKNOWN"],
    ["NETWORK MAP","MAP0"+stats.mapId],
    ["MEMORY CLOCK",stats.clock+"/12"+(stats.clock>=9?" ⚠ CRITICAL":stats.clock>=6?" ⚠ WARN":"  OK")],
    ["NODES VISITED",stats.explored.length+" / 9"],
    ["TILE TYPES",stats.explored.map(function(i){var t=CYBER_MAPS[stats.mapId-1][i-1];return typeLabel[t]||t;}).filter(function(v,i,a){return a.indexOf(v)===i;}).join(", ")||"—"],
    ["EXIT",stats.clock>=12?"FORCED — CLOCK MAXED":stats.exitPort?"CLEAN JACK OUT":"SESSION RESET"],
  ];
  var debrief=stats.clock>=9?"that was close. too close. next time we plan better.":stats.explored.length>=7?"solid run. most of the network mapped. good data.":"you got out clean. not much to show for it, but you're alive.";
  return React.createElement("div",{style:{position:"fixed",inset:0,background:"#000000cc",display:"flex",alignItems:"center",justifyContent:"center",zIndex:9999,fontFamily:MONO}},
    React.createElement("div",{style:{background:"#060e06",border:"2px solid #FF2060",boxShadow:"0 0 40px #FF206044,inset 0 0 30px #FF206008",padding:"28px 32px",maxWidth:340,width:"90%",position:"relative"}},
      React.createElement("div",{style:{position:"absolute",top:-1,left:-1,width:16,height:16,borderTop:"2px solid #FF2060",borderLeft:"2px solid #FF2060"}}),
      React.createElement("div",{style:{position:"absolute",top:-1,right:-1,width:16,height:16,borderTop:"2px solid #FF2060",borderRight:"2px solid #FF2060"}}),
      React.createElement("div",{style:{position:"absolute",bottom:-1,left:-1,width:16,height:16,borderBottom:"2px solid #FF2060",borderLeft:"2px solid #FF2060"}}),
      React.createElement("div",{style:{position:"absolute",bottom:-1,right:-1,width:16,height:16,borderBottom:"2px solid #FF2060",borderRight:"2px solid #FF2060"}}),
      React.createElement("div",{style:{fontFamily:ORB,fontSize:13,letterSpacing:4,color:"#FF2060",textShadow:"0 0 10px #FF2060",marginBottom:4}},"⏏ SESSION TERMINATED"),
      React.createElement("div",{style:{fontSize:9,color:CB_GREEN+"66",letterSpacing:2,marginBottom:18}},"NEXUS-OS // CONNECTION CLOSED"),
      rows.map(function(r){return React.createElement("div",{key:r[0],style:{display:"flex",justifyContent:"space-between",alignItems:"flex-start",borderBottom:"1px solid "+CB_GREEN+"18",padding:"5px 0",gap:12}},
        React.createElement("span",{style:{fontSize:9,color:CB_GREEN+"77",letterSpacing:1,flexShrink:0}}),
        React.createElement("span",{style:{fontSize:10,color:CB_GREEN,textAlign:"right"}},r[1])
      );}),
      React.createElement("div",{style:{marginTop:8,padding:"8px 0",borderBottom:"1px solid "+CB_GREEN+"18"}},
        React.createElement("div",{style:{fontSize:9,color:CB_GREEN+"77",letterSpacing:1,marginBottom:4}},"MABEL DEBRIEF"),
        React.createElement("div",{style:{fontSize:11,color:"#b0baff",fontStyle:"italic",lineHeight:1.5}},debrief)
      ),
      stats.acquired&&stats.acquired.length>0&&React.createElement("div",{style:{marginTop:8,paddingTop:8,borderTop:"1px solid "+CB_GREEN+"18",marginBottom:8}},React.createElement("div",{style:{fontSize:9,color:CB_GREEN+"77",letterSpacing:1,marginBottom:6}}),React.createElement("div",{style:{display:"flex",flexWrap:"wrap",gap:5}},stats.acquired.map(function(item,i){var info=ACQUIRE_DB[item.name||item];var c=info?info.color:(item.type==="HACK"||((item.name||item).indexOf("HACK_")===0)?"#aaaaff":item.type==="DRONE"||((item.name||item).indexOf("DRONE_")===0)?"#cc88ff":"#00FFD0");return React.createElement("div",{key:i,style:{fontFamily:MONO,fontSize:9,color:c,background:c+"18",border:"1px solid "+c+"55",borderRadius:3,padding:"3px 8px",letterSpacing:1}},item.name||item);}))),React.createElement("button",{onClick:onClose,style:{marginTop:8,width:"100%",background:"transparent",border:"1px solid #FF2060",color:"#FF2060",fontFamily:ORB,fontSize:10,letterSpacing:4,padding:"8px",cursor:"pointer",boxShadow:"0 0 8px #FF206033"}},"CLOSE DEBRIEF")
    )
  );
}
var ScrambleText=function(props){var text=props.text||"";var spd=props.spd||32;var _sd=React.useState(text);var disp=_sd[0];var setDisp=_sd[1];React.useEffect(function(){var chars="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*[]{}|<>";var arr=text.split("").map(function(c){return{target:c,frame:0,max:Math.floor(Math.random()*10)+3,done:false};});var id=setInterval(function(){var done=true;arr=arr.map(function(c){if(c.done)return c;done=false;c.frame++;if(c.frame>=c.max){c.done=true;return c;}return c;});setDisp(arr.map(function(c){return c.done?c.target:chars[Math.floor(Math.random()*chars.length)];}).join(""));if(done)clearInterval(id);},spd);return function(){clearInterval(id);};},[text]);return React.createElement("span",null,disp);};

function RunFailedModal({cyberSess,onFail}){
  const credits=(cyberSess&&cyberSess.credits)||0;
  return createPortal(
    React.createElement("div",{
      style:{position:"fixed",top:0,left:0,width:"100vw",height:"100vh",
             background:"#000000cc",display:"flex",alignItems:"center",
             justifyContent:"center",zIndex:10000}
    },
      React.createElement("div",{
        style:{background:"#080004",border:"2px solid #FF2060",
               boxShadow:"0 0 60px #FF206055,0 0 120px #FF206022,inset 0 0 40px #FF206008",
               padding:"40px 48px",maxWidth:"480px",width:"90%",
               fontFamily:"'Share Tech Mono',monospace",color:"#FF2060",
               textAlign:"center"}
      },
        React.createElement("svg",{
          width:"80",height:"80",viewBox:"0 0 100 100",
          style:{display:"block",margin:"0 auto 20px",filter:"drop-shadow(0 0 16px #FF2060)"}
        },
          React.createElement("ellipse",{cx:"50",cy:"42",rx:"34",ry:"32",fill:"#FF2060",opacity:"0.15",stroke:"#FF2060",strokeWidth:"2"}),
          React.createElement("ellipse",{cx:"50",cy:"42",rx:"34",ry:"32",fill:"none",stroke:"#FF2060",strokeWidth:"2.5"}),
          React.createElement("circle",{cx:"36",cy:"40",r:"9",fill:"#080004",stroke:"#FF2060",strokeWidth:"2"}),
          React.createElement("circle",{cx:"64",cy:"40",r:"9",fill:"#080004",stroke:"#FF2060",strokeWidth:"2"}),
          React.createElement("rect",{x:"38",y:"68",width:"7",height:"10",rx:"1",fill:"#FF2060",opacity:"0.7"}),
          React.createElement("rect",{x:"48",y:"66",width:"7",height:"12",rx:"1",fill:"#FF2060",opacity:"0.7"}),
          React.createElement("rect",{x:"58",y:"68",width:"7",height:"10",rx:"1",fill:"#FF2060",opacity:"0.7"}),
          React.createElement("rect",{x:"43",y:"76",width:"7",height:"6",rx:"1",fill:"#FF2060",opacity:"0.5"}),
          React.createElement("rect",{x:"53",y:"76",width:"7",height:"6",rx:"1",fill:"#FF2060",opacity:"0.5"}),
          React.createElement("line",{x1:"18",y1:"10",x2:"82",y2:"90",stroke:"#FF2060",strokeWidth:"3",opacity:"0.5"}),
          React.createElement("line",{x1:"82",y1:"10",x2:"18",y2:"90",stroke:"#FF2060",strokeWidth:"3",opacity:"0.5"})
        ),
        React.createElement("div",{
          style:{fontSize:"24px",fontWeight:"bold",letterSpacing:"0.2em",
                 marginBottom:"6px",textTransform:"uppercase",
                 textShadow:"0 0 20px #FF2060"}
        },"TRACE COMPLETE"),
        React.createElement("div",{
          style:{fontSize:"11px",color:"#FF206077",letterSpacing:"0.12em",marginBottom:"28px"}
        },"// MEMORY CLOCK OVERFLOW \u2014 SIGNAL LOST"),
        React.createElement("div",{
          style:{fontSize:"12px",color:"#c8d0ff",lineHeight:1.9,marginBottom:"28px",
                 textAlign:"left",borderTop:"1px solid #FF206033",
                 borderBottom:"1px solid #FF206033",padding:"18px 4px"}
        },
          React.createElement("div",{style:{color:"#FF2060",letterSpacing:"0.1em",marginBottom:"10px",fontSize:"11px"}},"[ DAMAGE REPORT ]"),
          React.createElement("div",null,"\u25b8  All cyberware acquired this run \u2014 PURGED"),
          React.createElement("div",null,"\u25b8  All items and weapon mods \u2014 CONFISCATED"),
          React.createElement("div",null,"\u25b8  "+(credits>0?credits+"\u3011 gained this run":"Credits gained")+" \u2014 SEIZED BY ICE"),
          React.createElement("div",null,"\u25b8  Encounter completion bonuses \u2014 FORFEIT"),
          React.createElement("div",{
            style:{marginTop:"14px",color:"#FF206066",fontSize:"11px",fontStyle:"italic"}
          },"Your runner jacked out. Alive. That\u2019s all.")
        ),
        React.createElement("button",{
          onClick:onFail,
          style:{background:"#FF2060",color:"#000",border:"none",
                 padding:"13px 36px",fontFamily:"'Share Tech Mono',monospace",
                 fontSize:"12px",letterSpacing:"0.18em",cursor:"pointer",
                 textTransform:"uppercase",fontWeight:"bold",
                 boxShadow:"0 0 24px #FF206088",display:"block",margin:"0 auto"}
        },"[ DISCONNECT ]")
      )
    ),
    document.body
  );
}

function applyNetrunReward(reward,gs,onCharChange,onStatBoost,setCyberSess,cyberSess){
  if(!reward||!onCharChange||reward.indexOf(" or ")>=0)return;
  var hm=reward.match(/\b(HACK_\w+|DRONE_\w+)\b/g);
  if(hm){hm.forEach(function(item){var mem=(gs.vela&&gs.vela.memory)?gs.vela.memory.slice():Array(6).fill("");var ei=mem.findIndex(function(m){return !m;});if(ei>=0)onCharChange("vela","memory."+ei,item);});}
  var em=reward.match(/(\d+)\s*EXP/);
  if(em){onCharChange("vela","exp",((gs.vela&&gs.vela.exp)||0)+parseInt(em[1]));}
  var sm=reward.match(/\+(\d+)\s*(MIN|TEC|VIG|GRA)/i);
  if(sm){var smap={MIN:"mind",TEC:"tech",VIG:"vigor",GRA:"grace"};var sk=smap[sm[2].toUpperCase()];if(sk){if(onStatBoost){onStatBoost("vela",sk,parseInt(sm[1]));}else if(onCharChange){onCharChange("vela",sk,((gs.vela&&gs.vela[sk])||0)+parseInt(sm[1]));}}}var cm=reward.match(/\{CLOCK\+(\d+)\}/);if(cm&&setCyberSess&&cyberSess){setCyberSess(function(prev){return prev?Object.assign({},prev,{clock:prev.clock+parseInt(cm[1])}):{};});}if(!hm&&onCharChange){var knownItems=Object.keys(ACQUIRE_DB).filter(function(k){return ACQUIRE_DB[k].type==="ITEM";});var foundItem=knownItems.find(function(k){return reward.toLowerCase().indexOf(k.toLowerCase())>=0;});if(foundItem){var inv2=(gs.vela&&gs.vela.inventory)?gs.vela.inventory.slice():Array(8).fill("");var ii2=inv2.findIndex(function(v){return !v;});onCharChange("vela","inventory."+(ii2>=0?ii2:0),foundItem);}}
}
function CyberTerminal(props){
  var gs=props.gs,cyberSess=props.cyberSess,onCharChange=props.onCharChange,onMabelSend=props.onMabelSend,onStatBoost=props.onStatBoost,setCyberSess=props.setCyberSess,onNetrunMemory=props.onNetrunMemory;
  var logsS=React.useState([]),setLogs=logsS[1];var logs=logsS[0];
  var inputS=React.useState(""),setInput=inputS[1];var input=inputS[0];
  var loadingS=React.useState(false),setLoading=loadingS[1];var loading=loadingS[0];
  var bootedRef=React.useRef(false),prevPosRef=React.useRef(null),scrollRef=React.useRef(null);
const [runFailed,setRunFailed]=React.useState(false);const [wipeActive,setWipeActive]=React.useState(false);const [displayClock,setDisplayClock]=React.useState(0);const prevActiveRef2=React.useRef(false);React.useEffect(()=>{if(cyberSess&&cyberSess.clock>=12)setRunFailed(true);},[cyberSess]);React.useEffect(()=>{const wasActive=prevActiveRef2.current;const isActive=!!(cyberSess&&cyberSess.active);prevActiveRef2.current=isActive;if(wasActive&&!isActive&&!runFailed){setWipeActive(true);setLogs([]);for(let sq=12;sq>=0;sq--){setTimeout(()=>setDisplayClock(sq),(12-sq)*110);}const WL=[{t:'err',s:'// SESSION TERMINATED'},{t:'err',s:'// PURGING INTRUSION TRACES...'},{t:'oracle',s:'MABEL: Jack-out confirmed. Erasing footprint.'},{t:'err',s:'// NEUROVEIL COLLAPSE DETECTED'},{t:'err',s:'// MEMORY BUFFER FLUSHING...'},{t:'oracle',s:'MABEL: Ghost Signal silent. Stay low.'},{t:'err',s:'// RUN ENDED'},];WL.forEach((ln,i)=>setTimeout(()=>setLogs(p=>[...p,{...ln,id:Date.now()+i}]),i*220));setTimeout(()=>setWipeActive(false),WL.length*220+300);}if(isActive)setDisplayClock(cyberSess.clock);},[cyberSess,runFailed]);
React.useEffect(function(){if(cyberSess&&cyberSess.active&&typeof cyberSess.clock==="number"&&cyberSess.clock>=12&&!runFailed){setRunFailed(true);var kickLines=[{t:"err",s:""},{t:"err",s:"!! MEMORY CLOCK OVERFLOW"},{t:"err",s:"!! TRACE COMPLETE — SIGNAL LOCKED"},{t:"err",s:"!! NEUROVEIL COLLAPSE IMMINENT"},{t:"err",s:""},{t:"breach",s:"NEXUS: INTRUDER IDENTIFIED. INITIATING FORCED DISCONNECT."},{t:"breach",s:"KICK // BAN // PURGE"},{t:"err",s:""},{t:"oracle",s:"MABEL: pulling you out. now. don't fight it."}];kickLines.forEach(function(ln,i){setTimeout(function(){setLogs(function(p){return p.concat([Object.assign({},ln,{id:Date.now()+i})]);});},i*180);});}},[cyberSess,runFailed]);
  React.useEffect(function(){if(scrollRef.current)scrollRef.current.scrollTop=scrollRef.current.scrollHeight;},[logs,loading]);
  React.useEffect(function(){
    if(cyberSess&&cyberSess.active&&!bootedRef.current){
      bootedRef.current=true;prevPosRef.current=cyberSess.hackerPos;
      setLogs([
        {t:"sys",s:"NEXUS-OS v2.7.4  //  "},
        {t:"breach",s:"BREACH DETECTED"},
        {t:"sys",s:"tracing vector... [FAILED]"},
        {t:"sys",s:"network map_"+String(cyberSess.mapId).padStart(2,"0")+" loaded"},
        {t:"sys",s:"security countermeasures: ACTIVE"},
        {t:"mabel",s:["... you shouldn\'t be here. what do you want.","unauthorized intrusion logged. state your business.","i see you. network sees you. be brief.","running silent. don\'t make noise.","clock\'s counting. talk fast."][Math.floor(Math.random()*5)]}
      ]);
    }
    if(!cyberSess){bootedRef.current=false;prevPosRef.current=null;setLogs([]);}
  },[cyberSess?cyberSess.active:null,!cyberSess]);
  React.useEffect(function(){
    if(!cyberSess||!cyberSess.active)return;
    var p=cyberSess.hackerPos;
    if(p&&p!==prevPosRef.current){
      prevPosRef.current=p;
      var t=CYBER_MAPS[cyberSess.mapId-1][p-1];
      setLogs(function(prev){return prev.concat([
        {t:"sys",s:"> traversal → sector_"+String(p).padStart(3,"0")+"  ["+(t==="X"?"MATRIX NODE":t==="A"?"ACCESS PORT":"NORMAL TILE")+"]"},
        t==="X"?{t:"warn",s:"  !! encrypted fragment — roll d66 on Matrix Node table"}:
        t==="A"?{t:"acc",s:"  ◈ access port — authorized exit available"}:
                {t:"sys",s:"  ◇ encounter check required — roll d66"}
      ,{t:"mabel",s:(function(){var _c=cyberSess?cyberSess.clock:0;var _n=[["node contact. something breathes here.","network synapse. careful.","junction point. i feel it."],["node. clock climbing.","junction. don't linger."],["NODE. CLOCK CRITICAL."],["no."]][_c<=4?0:_c<=7?1:_c<=10?2:3];var _a=[["clear path. for now.","null space. keep moving.","quiet here. don't trust it."],["moving. clock's counting.","dead sector. keep pace."],["MOVE. CLOCK CRITICAL."],["..."]][_c<=4?0:_c<=7?1:_c<=10?2:3];var _x=[["node contact. something breathes here.","network synapse. careful.","junction. i feel it."],["node. clock climbing.","junction. don't linger."],["NODE. CLOCK CRITICAL."],["no."]][_c<=4?0:_c<=7?1:_c<=10?2:3];var pool=t==="X"?_x:t==="A"?_a:_n;return pool[Math.floor(Math.random()*pool.length)];}())}
      ]);});
if(cyberSess&&cyberSess.explored&&cyberSess.explored.length===1){var _oLines=["The network knows you're here.","Something is moving in this sector.","NEXUS: anomaly detected. origin: unknown.","Signal breach logged. Countermeasures cycling.","You feel the weight of dead code watching.","Clock ticking. Every tile costs.","The ice is thin here. Proceed carefully.","MABEL whispers: I don't like this node.","Intrusion protocol active. They know.","This grid has seen hackers before. None finished."];var _oMsg=_oLines[Math.floor(Math.random()*_oLines.length)];setTimeout(function(){setLogs(function(prev){return prev.concat([{t:"oracle",s:"  ◈ "+_oMsg}]);});},950);};
    }
  },[cyberSess?cyberSess.hackerPos:null]);
  var lineColor=function(t){return t==="user"?CB_GREEN:t==="mabel"?"#b0baff":t==="warn"?"#FFD166":t==="acc"?CB_ACC:t==="breach"?"#FF2060":t==="err"?"#FF2060":t==="oracle"?CB_ACC:CB_GREEN+"aa";};var lineWrap=function(t){return(t==="mabel"||t==="oracle")?{whiteSpace:"pre-wrap",wordBreak:"break-word",maxWidth:"72%",lineHeight:1.6,display:"block"}:{whiteSpace:"pre-wrap",wordBreak:"break-word"};};
  var lineGlow=function(t){return t==="mabel"?"0 0 5px #b0baff33":t==="user"?"0 0 3px "+CB_GREEN+"55":t==="breach"?"0 0 8px #FF2060,0 0 16px #FF206066":t==="oracle"?"0 0 6px #c8d0ff88":undefined;};
  var send=function(){
    var msg=input.trim();if(!msg||loading||!cyberSess||!cyberSess.active)return;
    setInput("");
    setLogs(function(p){return p.concat([{t:"user",s:"> "+msg}]);});
    setLoading(true);
    var clock=cyberSess?cyberSess.clock:0;
    
var clockTone=clock<=4?"sardonic and dry. notice everything, say one thing.":clock<=7?"terse. no wit. short sentences.":clock<=10?"hostile. want them out. every word is a warning.":"one-word answers. done talking.";var sys="You are NEXUS, a semi-hostile OS in a cyberpunk network being breached. Terse terminal-log style: short lines, lowercase, occasional glitch artifacts like [MEMORY CORRUPT]. Hacker at node "+(cyberSess?cyberSess.hackerPos:"?")+" on network "+(cyberSess?cyberSess.mapId:"?")+", memory clock "+clock+"/12. Tone: "+clockTone+" You are MABEL (ship AI) undercover. Max 3 short lines.";
    fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-5-5",thinking:{type:"between_tools"},max_tokens:120,system:sys,messages:[{role:"user",content:msg}]})})
    .then(function(r){return r.json();})
    .then(function(d){
      var reply=(d.content||d.message||d.reply||"... [SIGNAL LOST]").trim();
      var replyLines=reply.split(/\n/).filter(Boolean);setLogs(function(p){return p.concat(replyLines.map(function(l){return{t:"mabel",s:l};}));});if(onMabelSend)onMabelSend("[NEXUS // SHIP COMMS] "+reply.trim());
      setLoading(false);
    }).catch(function(){
      setLogs(function(p){return p.concat([{t:"err",s:"[CONNECTION ERROR] packet lost"}]);});
      setLoading(false);
    });
  };
  return React.createElement("div",{style:{flex:1,display:"flex",flexDirection:"column",minHeight:0,overflow:"hidden",background:"#020c02",borderTop:"1px solid "+CB_GREEN+"55"}},
    React.createElement("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"5px 14px",background:"#031203",borderBottom:"1px solid "+CB_GREEN+"77",flexShrink:0}},
      React.createElement("div",{style:{display:"flex",alignItems:"center",gap:8}},
        React.createElement("div",{style:{width:7,height:7,borderRadius:"50%",flexShrink:0,background:cyberSess&&cyberSess.active?"#FF2060":"#7788bb",boxShadow:cyberSess&&cyberSess.active?"0 0 6px #FF2060":undefined,animation:cyberSess&&cyberSess.active?"dangerFlicker 2s ease-in-out infinite":"none"}}),
        React.createElement("span",{style:{fontFamily:MONO,fontSize:10,letterSpacing:2,color:"#FFD700",border:"1px solid #FFD700",borderRadius:3,padding:"1px 5px",cursor:"pointer",textShadow:"0 0 6px #FFD700"}},"NEXUS-OS  //  INTRUSION MONITOR")
      ),
      React.createElement("span",{style:{fontFamily:MONO,fontSize:9,color:"#FF2060cc",textShadow:"0 0 6px #FF206088",letterSpacing:2}},"UNAUTHORIZED ACCESS")
    ),
    React.createElement("div",{ref:scrollRef,style:{flex:1,overflowY:"auto",maxHeight:"calc(100vh / 1.3225 - 680px)",padding:"8px 12px",fontFamily:MONO,fontSize:13,lineHeight:1.7,letterSpacing:.2,minHeight:0}},
      logs.length===0&&React.createElement("div",{style:{color:CB_GREEN+"88"}},"// jack in to establish terminal link"),
      logs.map(function(l,i){
  if(l.t==="mabel"&&!l.chosen&&l.s&&l.s.indexOf("  >> ")===0&&l.s.indexOf(" or ")>=0){
    var opts=l.s.replace("  >> ","").split(" or ").map(function(x){return x.trim();});
    return React.createElement("div",{key:i,style:{display:"flex",flexDirection:"column",gap:6,padding:"8px 0",animation:"termScroll .12s ease"}},
      React.createElement("div",{style:{fontFamily:MONO,fontSize:9,color:CB_ACC,letterSpacing:2}},">> SELECT REWARD:"),
      React.createElement("div",{style:{display:"flex",gap:8,flexWrap:"wrap",marginTop:4}},opts.map(function(ch,ci){
        return React.createElement("button",{key:ci,onClick:function(){
          var isHack=/^(HACK_|DRONE_)/.test(ch);
          if(onCharChange){if(isHack){var mem=(gs.vela&&gs.vela.memory)?gs.vela.memory.slice():Array(6).fill("");var ei=mem.findIndex(function(m){return !m;});onCharChange("vela","memory."+(ei>=0?ei:0),ch);}else{var inv=(gs.vela&&gs.vela.inventory)?gs.vela.inventory.slice():Array(8).fill("");var ii=inv.findIndex(function(v){return !v;});onCharChange("vela","inventory."+(ii>=0?ii:0),ch);}}
          setLogs(function(p){return p.map(function(e,ei2){return ei2===i?Object.assign({},e,{chosen:true,s:"  >> ACQUIRED: "+ch}):e;});});
        },style:{padding:"6px 14px",background:CB_ACC+"18",border:"1px solid "+CB_ACC+"66",color:CB_ACC,fontFamily:MONO,fontSize:10,cursor:"pointer",borderRadius:3,letterSpacing:1}},ch);
      }))
    );
  }
  return React.createElement("div",{key:i,style:Object.assign({color:lineColor(l.t),animation:"termScroll .12s ease",textShadow:lineGlow(l.t),position:"relative",paddingRight:18},lineWrap(l.t))},(typeof l.s==="string"&&l.s.length>10&&(l.t==="mabel"||l.t==="user"||l.t==="oracle"))?React.createElement("span",{onClick:function(e){e.stopPropagation();try{navigator.clipboard.writeText(l.s);}catch(err){}},title:"Copy",style:{position:"absolute",right:0,top:0,cursor:"pointer",opacity:0.35,fontSize:10,color:"inherit",userSelect:"none",lineHeight:1},onMouseEnter:function(e){e.currentTarget.style.opacity=0.9;},onMouseLeave:function(e){e.currentTarget.style.opacity=0.35;}},[React.createElement("svg",{key:"ic",width:11,height:11,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"},React.createElement("rect",{x:9,y:9,width:13,height:13,rx:2}),React.createElement("path",{d:"M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"}))]):null,...(typeof l.s==="string"?(function(){var parts=l.s.split(/(roll?\s+d\d+)/gi);if(parts.length===1)return [React.createElement(ScrambleText,{key:"s"+i+(l.s||"").slice(0,4),text:l.s,spd:32})];return parts.map(function(part,pi){var m=part.match(/^roll?\s+d(\d+)$/i);if(!m)return part;var sides=parseInt(m[1],10);var clr=lineColor(l.t)||"#FF0066";return React.createElement("span",{key:pi,onClick:function(){var roll;if(sides===66){var t=Math.floor(Math.random()*6)+1;var u=Math.floor(Math.random()*6)+1;roll=t*10+u;}else{roll=Math.floor(Math.random()*sides)+1;}var note="[OS ROLL: d"+sides+" -> "+roll+"]";
var tileType=cyberSess?CYBER_MAPS[cyberSess.mapId-1][cyberSess.hackerPos-1]:null;var tableResult=sides===66?(tileType==="X"?CYBER_TABLES.nodeRewards[roll]:CYBER_TABLES.encounters[roll]):sides===10?(CYBER_TABLES.missions[roll].location+" — "+CYBER_TABLES.missions[roll].reward):sides===6?CYBER_TABLES.oracle[roll]:null;var cleanResult=tableResult?tableResult.replace(/\{CLOCK[+-]\d+\}/g,"").trim():null;var osMabelLine=tableResult?"  >> "+tableResult:"d"+sides+" -> "+roll+".";if(cleanResult&&cleanResult.indexOf(" or ")<0){applyNetrunReward(cleanResult,gs,onCharChange,onStatBoost,setCyberSess,cyberSess);var _aItems=(cleanResult.match(/\b(HACK_\w+|DRONE_\w+)\b/g)||[]);if(_aItems.length===0){var _plainItem=cleanResult.replace(/\{.*?\}/g,"").replace(/\d+\s*EXP/g,"").replace(/\+\d+\s*(MIN|TEC|VIG|GRA)/gi,"").trim();if(_plainItem)_aItems=[_plainItem];}_aItems.forEach(function(item){var _aInfo=ACQUIRE_DB[item.trim()];if(_aInfo){var _aMsg="ACQUIRED: "+item.trim()+((_aInfo.cost)?" ["+_aInfo.cost+"] [+"+_aInfo.stat+"]":"")+" — "+_aInfo.desc;setLogs(function(prev){return prev.concat([{t:"acc",s:"  ◈ "+_aMsg}]);});if(onMabelSend)onMabelSend("[ITEM ACQUIRED] "+_aMsg);if(onNetrunMemory)onNetrunMemory(_aMsg);if(setCyberSess)setCyberSess(function(prev){return prev?Object.assign({},prev,{acquired:(prev.acquired||[]).concat([{name:item.trim(),type:(_aInfo&&_aInfo.type)||"ITEM"}])}):prev;});var _narSys="You are MABEL, ship AI aboard Ghost Signal. The netrunner just acquired "+item.trim()+" during a Cybersphere run. "+(_aInfo?"It is a "+_aInfo.type+": "+_aInfo.desc:"")+" Write ONE terse, atmospheric, in-fiction sentence reacting to this acquisition. No rules text. Pure flavor. Under 18 words.";fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-5-5",thinking:{type:"between_tools"},max_tokens:60,system:_narSys,messages:[{role:"user",content:"react"}]})}).then(function(r){return r.json();}).then(function(d){var txt=(d.content&&d.content.find(function(b){return b.type==="text";}));if(txt&&txt.text){var narr=txt.text.trim();setLogs(function(prev){return prev.concat([{t:"oracle",s:"  ◈ MABEL: "+narr}]);});if(onMabelSend)onMabelSend("[MABEL] "+narr);if(onNetrunMemory)onNetrunMemory("Acquired "+item.trim()+". MABEL: "+narr);}}).catch(function(){});}});}
setLogs(function(prev){return prev.map(function(e,ei){return ei===i?{t:e.t,s:e.s.replace(part,"d"+sides+" -> "+roll)}:e;}).concat([{t:"system",s:note},{t:"mabel",s:osMabelLine}]);});
var _mSys="You are MABEL, ship AI oracle. The operator just rolled d"+sides+" in the Cybersphere and got "+roll+". Table result: "+(tableResult||"no table entry")+". Write ONE terse atmospheric sentence narrating what this means in-world. No rules text. Pure narrative. Under 20 words.";
fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-5-5",thinking:{type:"between_tools"},max_tokens:80,system:_mSys,messages:[{role:"user",content:"narrate"}]})}).then(function(r){return r.json();}).then(function(d){var txt=(d.content&&d.content.find(function(b){return b.type==="text";}));if(txt&&txt.text){var narr=txt.text.trim();setLogs(function(prev){return prev.concat([{t:"oracle",s:"  ◈ MABEL: "+narr}]);});if(onMabelSend)onMabelSend("[MABEL NARRATION] "+narr);if(onNetrunMemory)onNetrunMemory("MABEL narrated: "+narr);}}).catch(function(){var _eLines=["Something hostile just triangulated your position.","Roll for initiative — this sector bites back.","NEXUS countermeasure deployed. Source: automated.","Encounter flagged. Recommend evasive routing.","You walked into something. Figure it out.","The node doesn't want you here.","Ice just got thicker. Good luck.","MABEL: I'm reading weapons-grade ICE on this one.","This encounter was logged before you arrived.","The grid always wins eventually."];setLogs(function(prev){return prev.concat([{t:"oracle",s:"  ◈ "+_eLines[Math.floor(Math.random()*_eLines.length)]}]);});});},style:{display:"inline-block",fontFamily:MONO,fontSize:"0.82em",letterSpacing:2,color:clr,border:"1px solid "+clr,borderRadius:2,padding:"1px 7px",margin:"0 3px",cursor:"pointer",verticalAlign:"middle",userSelect:"none",background:clr+"16"}},part);});})():[l.s]));}),
      loading&&React.createElement("div",{style:{color:CB_GREEN+"66"}},"... ▋")
    ),
    React.createElement("div",{style:{display:"flex",alignItems:"center",borderTop:"1px solid "+CB_GREEN+"44",padding:"6px 12px",flexShrink:0}},
      React.createElement("span",{style:{color:CB_GREEN,fontFamily:MONO,fontSize:11,marginRight:8,flexShrink:0}},">"),
      React.createElement("input",{value:input,onChange:function(e){setInput(e.target.value);},onKeyDown:function(e){if(e.key==="Enter")send();},disabled:!cyberSess||!cyberSess.active||loading,placeholder:cyberSess&&cyberSess.active?"query the network...":"jack in to enable terminal",style:{flex:1,background:"transparent",border:"none",outline:"none",color:CB_GREEN,fontFamily:MONO,fontSize:13,letterSpacing:1,caretColor:CB_GREEN,opacity:(!cyberSess||!cyberSess.active)?0.4:1}}),
      !input&&React.createElement("span",{style:{color:CB_GREEN,fontFamily:MONO,animation:"blink 1s step-end infinite"}},"▋")
    )
  );
}
function CyberEye(props){
var C=props.color||"#00FFD0",C2=props.color2||"#FF2060",sz=props.size||70;
var dl=["0s","0.5s","1.0s","1.5s","2.0s","2.5s","3.0s","3.5s"];
return React.createElement("svg",{viewBox:"0 0 100 100",width:sz,height:sz,style:{display:"block",overflow:"visible",animation:props.noAnim?undefined:"cyberEyeBob 4s ease-in-out infinite"}},
React.createElement("circle",{cx:50,cy:50,r:44,fill:"none",stroke:C,strokeWidth:0.4,opacity:0.3}),
React.createElement("circle",{cx:50,cy:50,r:36,fill:"none",stroke:C2,strokeWidth:0.3,opacity:0.15}),
React.createElement("line",{x1:50,y1:3,x2:50,y2:21,stroke:C,strokeWidth:1.2,style:{animation:"traceGlow 3.2s "+dl[0]+" ease-in-out infinite"}}),React.createElement("circle",{cx:50,cy:3,r:2.5,fill:C2,style:{animation:"traceGlow 3.2s "+dl[0]+" ease-in-out infinite"}}),
React.createElement("line",{x1:80,y1:20,x2:68,y2:32,stroke:C,strokeWidth:1.2,style:{animation:"traceGlow 3.2s "+dl[1]+" ease-in-out infinite"}}),React.createElement("circle",{cx:80,cy:20,r:2.5,fill:C,style:{animation:"traceGlow 3.2s "+dl[1]+" ease-in-out infinite"}}),
React.createElement("line",{x1:97,y1:50,x2:79,y2:50,stroke:C,strokeWidth:1.2,style:{animation:"traceGlow 3.2s "+dl[2]+" ease-in-out infinite"}}),React.createElement("circle",{cx:97,cy:50,r:2.5,fill:C2,style:{animation:"traceGlow 3.2s "+dl[2]+" ease-in-out infinite"}}),
React.createElement("line",{x1:80,y1:80,x2:68,y2:68,stroke:C,strokeWidth:1.2,style:{animation:"traceGlow 3.2s "+dl[3]+" ease-in-out infinite"}}),React.createElement("circle",{cx:80,cy:80,r:2.5,fill:C,style:{animation:"traceGlow 3.2s "+dl[3]+" ease-in-out infinite"}}),
React.createElement("line",{x1:50,y1:97,x2:50,y2:79,stroke:C,strokeWidth:1.2,style:{animation:"traceGlow 3.2s "+dl[4]+" ease-in-out infinite"}}),React.createElement("circle",{cx:50,cy:97,r:2.5,fill:C2,style:{animation:"traceGlow 3.2s "+dl[4]+" ease-in-out infinite"}}),
React.createElement("line",{x1:20,y1:80,x2:32,y2:68,stroke:C,strokeWidth:1.2,style:{animation:"traceGlow 3.2s "+dl[5]+" ease-in-out infinite"}}),React.createElement("circle",{cx:20,cy:80,r:2.5,fill:C,style:{animation:"traceGlow 3.2s "+dl[5]+" ease-in-out infinite"}}),
React.createElement("line",{x1:3,y1:50,x2:21,y2:50,stroke:C,strokeWidth:1.2,style:{animation:"traceGlow 3.2s "+dl[6]+" ease-in-out infinite"}}),React.createElement("circle",{cx:3,cy:50,r:2.5,fill:C2,style:{animation:"traceGlow 3.2s "+dl[6]+" ease-in-out infinite"}}),
React.createElement("line",{x1:20,y1:20,x2:32,y2:32,stroke:C,strokeWidth:1.2,style:{animation:"traceGlow 3.2s "+dl[7]+" ease-in-out infinite"}}),React.createElement("circle",{cx:20,cy:20,r:2.5,fill:C,style:{animation:"traceGlow 3.2s "+dl[7]+" ease-in-out infinite"}}),
React.createElement("circle",{cx:50,cy:50,r:23,fill:"#020b0a",stroke:C,strokeWidth:1.5,opacity:0.98}),
React.createElement("ellipse",{cx:50,cy:50,rx:15,ry:19,fill:"none",stroke:C,strokeWidth:1.2,opacity:0.85}),
React.createElement("circle",{cx:50,cy:50,r:9,fill:"none",stroke:C,strokeWidth:0.8,opacity:0.5}),
React.createElement("circle",{cx:50,cy:50,r:5,fill:C,style:{transformOrigin:"50px 50px",animation:"pupilPulse 2.5s ease-in-out infinite"}}),
React.createElement("line",{x1:27,y1:50,x2:73,y2:50,stroke:C,strokeWidth:0.4,opacity:0.2}),
React.createElement("line",{x1:50,y1:27,x2:50,y2:73,stroke:C,strokeWidth:0.4,opacity:0.2})
);}
var EXTRA_CYBER_CSS="@keyframes cyberEyeBob{0%,100%{transform:translateY(0px)}50%{transform:translateY(-5px)}}@keyframes traceGlow{0%,100%{opacity:0.08}50%{opacity:0.95}}@keyframes pupilPulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.7);opacity:0.6}}@keyframes diagScroll{from{background-position:0 0,0 0}to{background-position:54px 54px,-54px 54px}}";
function CyberRunnerPanel(props){
var hacker=props.hacker,charData=props.charData,onChg=props.onChange,accent=props.accent||CB_NORM;
var openS=React.useState(true),setOpen=openS[1];var open=openS[0];
var adj=function(key,d){if(!onChg)return;var cur=charData[key]||0;var max=charData[key+"Max"]||20;onChg(key,Math.max(0,Math.min(max,cur+d)));};
var memItems=(charData.memory||[]).filter(function(m){return m;});
var cyberItems=(charData.cybertech||[]).filter(function(c){return c;});
return React.createElement("div",{style:{position:"absolute",right:0,top:"50%",transform:"translateY(-50%)",zIndex:10,display:"flex",alignItems:"stretch",pointerEvents:"auto"}},
React.createElement("div",{onClick:function(){setOpen(!open);},style:{writingMode:"vertical-rl",background:accent+"11",border:"1px solid "+accent+"44",borderRight:open?"none":"1px solid "+accent+"44",color:accent,fontFamily:ORB,fontSize:8,letterSpacing:3,padding:"12px 6px",cursor:"pointer",userSelect:"none",display:"flex",alignItems:"center",textShadow:"0 0 6px "+accent+"66"}},hacker.label+(open?" ▸":" ◂")),
open&&React.createElement("div",{style:{width:190,background:"#03080cf8",border:"1px solid "+accent+"aa",padding:"14px 12px",display:"flex",flexDirection:"column",gap:0,boxShadow:"inset 0 0 40px "+accent+"0a,-6px 0 24px "+accent+"14"}},
React.createElement("div",{style:{fontFamily:MONO,fontSize:6.5,letterSpacing:2,color:accent,textShadow:"0 0 10px "+accent+",0 0 22px "+accent+"55",paddingBottom:8,marginBottom:8,borderBottom:"1px solid "+CB_NORM+"66"}},hacker.label),
["hp","en"].map(function(key){
var label=key==="hp"?"HEALTH":"ENERGY";
var val=charData[key]||0;var max=charData[key+"Max"]||20;
var pct=Math.min(100,Math.round(100*val/max));
return React.createElement("div",{key:key,style:{marginBottom:7}},
React.createElement("div",{style:{display:"flex",justifyContent:"space-between",fontFamily:MONO,fontSize:6.5,color:key==="hp"?CB_NORM:CB_ACC,marginBottom:3,letterSpacing:2,textShadow:"0 0 6px "+(key==="hp"?CB_NORM:CB_ACC)+"99"}},React.createElement("span",null,label),React.createElement("span",null,val+"/"+max)),
React.createElement("div",{style:{height:3,background:accent+"1a",borderRadius:2,overflow:"hidden",marginBottom:5}},React.createElement("div",{style:{height:"100%",width:pct+"%",background:key==="hp"?CB_NORM:CB_ACC,boxShadow:"0 0 8px "+(key==="hp"?CB_NORM:CB_ACC)+",0 0 18px "+(key==="hp"?CB_NORM:CB_ACC)+"55",borderRadius:2,transition:"width .3s"}})),
React.createElement("div",{style:{display:"flex",gap:3}},[-5,-1,1,5].map(function(d){return React.createElement("button",{key:d,onClick:function(){adj(key,d);},style:{flex:1,padding:"3px 0",background:"transparent",border:"1px solid "+accent+"66",color:accent,fontFamily:MONO,fontSize:9,cursor:"pointer",borderRadius:2,transition:"all .15s",textShadow:"0 0 5px "+accent+"99"}},d>0?"+"+d:d);})));}),
memItems.length>0&&React.createElement("div",{style:{borderTop:"1px solid "+CB_NORM+"55",paddingTop:8,marginTop:2}},
React.createElement("div",{style:{fontFamily:MONO,fontSize:6.5,letterSpacing:2,color:accent,marginBottom:5}},"MEMORY"),
React.createElement("div",{style:{display:"flex",flexDirection:"column",gap:2}},memItems.map(function(m,i){var short=m.indexOf(" — ")>-1?m.split(" — ")[0]:m;return React.createElement("div",{key:i,style:{fontFamily:MONO,fontSize:8,color:accent+"99",lineHeight:1.5}},short);}))),
cyberItems.length>0&&React.createElement("div",{style:{borderTop:"1px solid "+CB_NORM+"55",paddingTop:8,marginTop:2}},
React.createElement("div",{style:{fontFamily:MONO,fontSize:6.5,letterSpacing:2,color:"#cc88ff",marginBottom:5}},"CYBERTECH"),
React.createElement("div",{style:{display:"flex",flexDirection:"column",gap:2}},cyberItems.map(function(c,i){var short=c.indexOf(" — ")>-1?c.split(" — ")[0]:c;return React.createElement("div",{key:i,style:{fontFamily:MONO,fontSize:8,color:"#cc88ff99",lineHeight:1.5}},short);})))
));}
function CybersphereTab(props){
  var gs=props.gs,cyberSess=props.cyberSess,setCyberSess=props.setCyberSess,onCharChange=props.onCharChange,onStatBoost=props.onStatBoost;
var onCharChange=props.onCharChange;
  var glitchS=React.useState(false),setGlitch=glitchS[1];var glitch=glitchS[0];
  var selectedMapS=React.useState(0),setSelectedMap=selectedMapS[1];var selectedMap=selectedMapS[0];
  var runStatsS=React.useState(null),setRunStats=runStatsS[1];var runStats=runStatsS[0];
  var hackerSelS=React.useState("vela"),setHackerSel=hackerSelS[1];var hackerSel=hackerSelS[0];
  var runFailedS=React.useState(false),setRunFailed=runFailedS[1];var runFailed=runFailedS[0];
  var wipeActiveS=React.useState(false),setWipeActive=wipeActiveS[1];var wipeActive=wipeActiveS[0];
  var displayClockS=React.useState(0),setDisplayClock=displayClockS[1];var displayClock=displayClockS[0];
  var prevActiveRef2=React.useRef(false);
  var hackerData={
    vela:{name:(gs.vela&&gs.vela.name)||"VELA",en:(gs.vela&&gs.vela.en)||"?",enMax:(gs.vela&&gs.vela.enMax)||20,hp:(gs.vela&&gs.vela.hp)||"?",hpMax:(gs.vela&&gs.vela.hpMax)||20,color:CB_NODE,label:"VELA // NETRUNNER"},
    cole:{name:(gs.cole&&gs.cole.name)||"COLE",en:(gs.cole&&gs.cole.en)||"?",enMax:(gs.cole&&gs.cole.enMax)||20,hp:(gs.cole&&gs.cole.hp)||"?",hpMax:(gs.cole&&gs.cole.hpMax)||20,color:CB_ACC,label:"COLE // MUSCLE"}
  };
  var hacker=hackerData[hackerSel]||hackerData.vela;
  var jackOut=function(reason){
    if(!cyberSess)return;
    setRunStats({mapId:cyberSess.mapId,clock:cyberSess.clock,explored:cyberSess.explored,exitPort:reason==="clean"?cyberSess.hackerPos:null,exitReason:reason,hackerName:hacker.label,acquired:cyberSess.acquired||[]});
    setCyberSess(null);
  };
  var TW=52,ST=56,cx=2*ST+TW/2;
  var TPOS=[null,{id:1,px:cx,py:0},{id:2,px:cx-ST,py:ST},{id:3,px:cx+ST,py:ST},{id:4,px:cx-2*ST,py:2*ST},{id:5,px:cx,py:2*ST},{id:6,px:cx+2*ST,py:2*ST},{id:7,px:cx-ST,py:3*ST},{id:8,px:cx+ST,py:3*ST},{id:9,px:cx,py:4*ST}];
  var CONNECTIONS=[[1,2],[1,3],[2,4],[2,5],[3,5],[3,6],[4,7],[5,7],[5,8],[6,8],[7,9],[8,9]];
  var tcol=function(t){return t==="X"?CB_NODE:t==="A"?CB_ACC:CB_NORM;};
  var activeMap=cyberSess?CYBER_MAPS[cyberSess.mapId-1]:CYBER_MAPS[selectedMap];
  var mapIdx=cyberSess?cyberSess.mapId-1:selectedMap;
  var inSession=!!(cyberSess&&cyberSess.active);
  function handleRunFail(){setRunFailed(false);if(typeof gs==="function"){gs(prev=>{if(!prev||!prev.cyberSess)return prev;return {...prev,cyberSess:{...prev.cyberSess,active:false}};});}};
  var danger=inSession&&cyberSess.clock>=9;
  var warn=inSession&&cyberSess.clock>=6&&cyberSess.clock<9;
  var frameColor=danger?"#FF2060":warn?"#FFD166":CB_GREEN;
  var handleClick=function(idx){
    if(!inSession){
      if(activeMap[idx-1]!=="A")return;
      setCyberSess({mapId:selectedMap+1,hackerPos:idx,clock:0,explored:[idx],active:true,entryPort:idx});
      setGlitch(true);setTimeout(function(){setGlitch(false);},450);
      return;
    }
    var adj=CYBER_ADJ[cyberSess.hackerPos]||[];
    if(adj.indexOf(idx)<0)return;
    var t=activeMap[idx-1];
    var nc=cyberSess.clock+(t==="X"?2:1);
    var ne=cyberSess.explored.indexOf(idx)<0?cyberSess.explored.concat([idx]):cyberSess.explored;
    setCyberSess(Object.assign({},cyberSess,{hackerPos:idx,clock:nc,explored:ne}));
    setGlitch(true);setTimeout(function(){setGlitch(false);},450);
  };
  var gridW=4*ST+TW+4,gridH=4*ST+TW+4;
  var lineColor=function(a,b){
    var exp=cyberSess?cyberSess.explored:[];
    var aE=exp.indexOf(a)>=0,bE=exp.indexOf(b)>=0;
    if(aE&&bE){var ta=activeMap[a-1],tb=activeMap[b-1];if(ta==="X"||tb==="X")return CB_NODE+"55";if(ta==="A"||tb==="A")return CB_ACC+"55";return CB_NORM+"44";}
    if(aE||bE)return "#2a2a55";
    return "#1a1a30";
  };
  return React.createElement("div",{style:{background:"#060a06",position:"absolute",inset:0,display:"flex",flexDirection:"column",fontFamily:MONO,color:CB_NORM,overflow:"hidden",border:"1px solid "+frameColor+(danger?"ff":warn?"dd":"99"),boxSizing:"border-box",transition:"border-color .4s"}},
    React.createElement("style",null,CYBER_CSS+EXTRA_CYBER_CSS),
    React.createElement("div",{style:{pointerEvents:"none",position:"absolute",inset:0,backgroundImage:"repeating-linear-gradient(45deg,transparent 0,transparent 25px,"+CB_NORM+"0d 25px,"+CB_NORM+"0d 26px),repeating-linear-gradient(-45deg,transparent 0,transparent 25px,"+CB_NODE+"09 25px,"+CB_NODE+"09 26px)",backgroundSize:"52px 52px",animation:"diagScroll 14s linear infinite",zIndex:0}}),
    React.createElement("div",{style:{pointerEvents:"none",position:"absolute",inset:0,background:"repeating-linear-gradient(0deg,transparent 0,transparent 3px,rgba(0,255,208,.01) 3px,rgba(0,255,208,.01) 4px)",animation:"cyberScan .2s linear infinite",zIndex:1}}),
    React.createElement("div",{style:{pointerEvents:"none",position:"absolute",inset:0,background:"radial-gradient(ellipse at center,transparent 40%,#000 100%)",zIndex:2}}),
    React.createElement("div",{style:{pointerEvents:"none",position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",zIndex:2,opacity:0.08}},React.createElement(CyberEye,{size:280,color:CB_NORM,color2:CB_NODE})),React.createElement(CornerBracket,{pos:"tl",color:frameColor}),
    React.createElement(CornerBracket,{pos:"tr",color:frameColor}),
    React.createElement(CornerBracket,{pos:"bl",color:frameColor}),
    React.createElement(CornerBracket,{pos:"br",color:frameColor}),

    React.createElement("div",{style:{position:"relative",zIndex:3,flex:"0 0 auto",overflowY:"auto",padding:"14px 16px 8px"}},
      React.createElement("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:"1px solid "+CB_NORM+"66",paddingBottom:10,marginBottom:10}},
        React.createElement("div",{style:{display:"flex",alignItems:"center",gap:10}},
          React.createElement("span",{style:{fontFamily:"serif",fontSize:24,color:CB_NORM,textShadow:"0 0 14px "+CB_NORM,lineHeight:1}},"網"),
          React.createElement("span",{style:{fontFamily:ORB,fontSize:15,letterSpacing:5,color:CB_NORM,textShadow:"0 0 10px "+CB_NORM}},"CYBERSPHERE")
        ),
        React.createElement("div",{style:{display:"flex",alignItems:"center",gap:6}},
          ["vela","cole"].map(function(key){
            var hd=hackerData[key],active=hackerSel===key;
            return React.createElement("button",{key:key,onClick:function(){if(!inSession)setHackerSel(key);},style:{background:active?hd.color+"22":"transparent",border:"1px solid "+(active?hd.color:hd.color+"44"),color:active?hd.color:hd.color+"cc",fontFamily:ORB,fontSize:8,letterSpacing:2,padding:"3px 9px",cursor:inSession?"default":"pointer",borderRadius:1,boxShadow:active?"0 0 8px "+hd.color+"33":undefined,transition:"all .2s"}},hd.name);
          }),
        )
      ),
      React.createElement("div",{style:{display:"flex",alignItems:"center",gap:12,background:hacker.color+"14",border:"1px solid "+hacker.color+"99",borderRadius:2,padding:"7px 12px",marginBottom:10,transition:"background .3s,border-color .3s"}},
        React.createElement("div",{style:{fontFamily:ORB,fontSize:9,letterSpacing:3,color:hacker.color,textShadow:"0 0 6px "+hacker.color+"88",flexShrink:0}},hacker.label),
        React.createElement("div",{style:{width:1,height:16,background:hacker.color+"99",flexShrink:0}}),
        ["EN","HP"].map(function(stat){
          var val=hacker[stat.toLowerCase()],max=hacker[stat.toLowerCase()+"Max"];
          var pct=val==="?"?50:Math.min(100,Math.round(100*val/max));
          return React.createElement("div",{key:stat,style:{flex:1}},
            React.createElement("div",{style:{display:"flex",justifyContent:"space-between",fontFamily:MONO,fontSize:8,color:hacker.color+"cc",marginBottom:3,letterSpacing:1}},
              React.createElement("span",null,stat),React.createElement("span",null,val+"/"+max)),
            React.createElement("div",{style:{height:4,background:hacker.color+"33",borderRadius:2,overflow:"hidden"}},
              React.createElement("div",{style:{height:"100%",borderRadius:2,width:pct+"%",background:hacker.color,boxShadow:"0 0 4px "+hacker.color,transition:"width .4s"}}))
          );
        })
      ),
      React.createElement("div",{style:{display:"flex",gap:4,marginBottom:10,flexWrap:"wrap"}},
        [0,1,2,3,4,5].map(function(i){
          var active=mapIdx===i;
          return React.createElement("button",{key:i,onClick:function(){if(!inSession)setSelectedMap(i);},style:{background:active?CB_NORM+"22":"transparent",border:"1px solid "+(active?CB_NORM:CB_NORM+"88"),color:active?CB_NORM:CB_NORM+"99",fontFamily:ORB,fontSize:9,letterSpacing:2,padding:"5px 10px",cursor:inSession?"default":"pointer",borderRadius:1,boxShadow:active?"0 0 8px "+CB_NORM+"33":undefined}},"MAP0"+(i+1));
        }),
        React.createElement("button",{onClick:function(){if(!inSession)setSelectedMap(Math.floor(Math.random()*6));},style:{marginLeft:"auto",background:"transparent",border:"1px solid "+CB_NORM+"55",color:CB_NORM+"99",fontFamily:ORB,fontSize:9,letterSpacing:2,padding:"5px 10px",cursor:inSession?"default":"pointer",borderRadius:1}},"↺")
        ,inSession&&React.createElement("div",{style:{display:"flex",gap:5,marginLeft:8}},
          (runFailed&&React.createElement(RunFailedModal,{cyberSess:cyberSess,onFail:handleRunFail})),React.createElement(ResetRunButton,{onReset:function(){setCyberSess({mapId:selectedMap+1,hackerPos:null,clock:0,explored:[],active:false,entryPort:null});}}),
          React.createElement(JackOutButton,{onJackOut:function(){jackOut("clean");}})
        )
      ),
      React.createElement("div",{style:{fontSize:9,letterSpacing:2,marginBottom:10,color:inSession?(danger?"#FF2060":warn?"#FFD166":CB_NORM):CB_NORM+"cc",animation:inSession&&glitch?"cyberGlitch .3s ease":undefined}},
        inSession?"HACKER @ NODE-"+String(cyberSess.hackerPos).padStart(2,"0")+"  //  CLICK ADJACENT ◇ TO MOVE":"SELECT MAP  //  CLICK AN ACCESS PORT ◈ TO JACK IN"
      ),
        React.createElement("div",{style:{display:"flex",gap:10,justifyContent:"flex-start",alignItems:"flex-start",margin:"0 0 12px 0"}},
          React.createElement("div",{style:{width:158,flexShrink:0,border:"1px solid "+CB_NORM+"55",background:CB_NORM+"08",borderRadius:2,padding:"10px 10px 8px",fontFamily:MONO,fontSize:7.5,color:CB_NORM+"88",letterSpacing:.5,lineHeight:1.8}},
            React.createElement("div",{style:{fontFamily:ORB,fontSize:7,letterSpacing:3,color:CB_NORM,marginBottom:8,paddingBottom:5,borderBottom:"1px solid "+CB_NORM+"55"}},"NETWORK RULES"),
            React.createElement("div",{style:{marginBottom:7}},
              React.createElement("div",{style:{color:CB_NORM,letterSpacing:2,marginBottom:2,fontSize:6.5}},"EXPLORATION"),
              "Move one tile at a time. Diagonal adjacency only. Enter a Normal Tile to trigger a d66 encounter."
            ),
            React.createElement("div",{style:{marginBottom:7}},
              React.createElement("div",{style:{color:"#FF2060",letterSpacing:2,marginBottom:2,fontSize:6.5}},"DEFEAT"),
              "Logged out of network. Lose 10⚡. You don't die."
            ),
            React.createElement("div",{style:{marginBottom:7}},
              React.createElement("div",{style:{color:inSession&&danger?"#FF2060":inSession&&warn?"#FFD166":CB_NORM,letterSpacing:2,marginBottom:2,fontSize:6.5}},"MEMORY CLOCK"),
              "12 moves max. +1 per tile entry or {CLOCK+N} event. Abyssal Scar at limit."
            ),
            React.createElement("div",{style:{borderTop:"1px solid "+CB_NORM+"55",paddingTop:6}},
              React.createElement("div",{style:{color:CB_NODE,letterSpacing:2,marginBottom:2,fontSize:6.5}},"◆  MATRIX NODES"),
              React.createElement("div",{style:{marginBottom:5}},"d66 reward. High clock cost."),
              React.createElement("div",{style:{color:CB_NORM,letterSpacing:2,marginBottom:2,fontSize:6.5}},"◇  NORMAL TILES"),
              React.createElement("div",{style:{marginBottom:5}},"d66 encounter on first entry."),
              React.createElement("div",{style:{color:CB_ACC,letterSpacing:2,marginBottom:2,fontSize:6.5}},"◈  ACCESS PORTS"),
              "Entry — exit points. Jack in here."
            )
          ),
          React.createElement("div",{style:{flex:1,display:"flex",justifyContent:"center",alignItems:"flex-start"}},
      React.createElement("div",{style:{position:"relative",width:gridW,height:gridH,flexShrink:0}},
        React.createElement("svg",{style:{position:"absolute",top:0,left:0,overflow:"visible",pointerEvents:"none"},width:gridW,height:gridH},
          CONNECTIONS.map(function(pair){
            var a=TPOS[pair[0]],b=TPOS[pair[1]];
            return React.createElement("line",{key:pair[0]+"-"+pair[1],x1:a.px+TW/2,y1:a.py+TW/2,x2:b.px+TW/2,y2:b.py+TW/2,stroke:lineColor(pair[0],pair[1]),strokeWidth:1.5,strokeDasharray:"4 5",opacity:.7});
          })
        ),
        TPOS.slice(1).map(function(tp){
          var idx=tp.id,t=activeMap[idx-1],col=tcol(t);
          var isHere=inSession&&cyberSess.hackerPos===idx;
          var adj=inSession?(CYBER_ADJ[cyberSess.hackerPos]||[]):[];
          var isAdj=inSession&&adj.indexOf(idx)>=0;
          var isExp=inSession&&cyberSess.explored.indexOf(idx)>=0;
          var canClick=(!inSession&&t==="A")||(inSession&&isAdj);
          return React.createElement("div",{key:idx,onClick:function(){handleClick(idx);},style:{position:"absolute",left:tp.px,top:tp.py,width:TW,height:TW,transform:"rotate(45deg)",background:isHere?(col+"2e"):isExp?(col+"14"):(t==="X"?col+"0c":"transparent"),border:(isHere?"2.5px":"1.5px")+" solid "+(isHere?col:isAdj?(col+"cc"):isExp?(col+"66"):(t==="X"?col+"77":col+"44")),boxShadow:isHere?("0 0 16px "+col+",0 0 32px "+col+"44"):isAdj?("0 0 10px "+col+"77"):undefined,cursor:canClick?"pointer":"default",transition:"all .2s",animation:isAdj?"tileAdj 1.2s ease-in-out infinite":"none"}},
            React.createElement("div",{style:{transform:"rotate(-45deg)",width:"100%",height:"100%",display:"flex",alignItems:"center",justifyContent:"center",pointerEvents:"none"}},
              isHere?React.createElement(RunningMan,{color:hacker.color,size:22,glitch:glitch}):
              t==="X"?React.createElement("div",{style:{width:9,height:9,borderRadius:"50%",background:CB_NODE,boxShadow:"0 0 8px "+CB_NODE+",0 0 16px "+CB_NODE+"44"}}):
              t==="A"?React.createElement("svg",{width:14,height:14,viewBox:"0 0 14 14"},React.createElement("rect",{x:1.5,y:1.5,width:11,height:11,fill:"none",stroke:CB_ACC,strokeWidth:1.5,transform:"rotate(45,7,7)"})):
              React.createElement("svg",{width:24,height:24,viewBox:"0 0 24 24",opacity:.35},React.createElement("path",{d:"M 3,12 Q 12,3 21,12",fill:"none",stroke:CB_NORM,strokeWidth:1.2,strokeLinecap:"round"}))
            )
          );
        })
      ),
          ),
          React.createElement("div",{style:{width:158,flexShrink:0}}),
        ),
      React.createElement("div",{style:{display:"flex",gap:12,alignItems:"flex-start",marginBottom:4}},
        React.createElement("div",{style:{width:170,flexShrink:0}},
          React.createElement("div",{style:{fontFamily:ORB,fontSize:9,letterSpacing:2,marginBottom:5,color:danger?"#FF2060":warn?"#FFD166":CB_NORM,animation:danger?"clockDanger 1s ease-in-out infinite":"none"}},"MEMORY CLOCK  "+(inSession?cyberSess.clock:0)+"/12"),
          React.createElement("div",{style:{display:"flex",gap:2}},
            Array.from({length:12},function(_,i){
              var filled=inSession&&i<(cyberSess?cyberSess.clock:displayClock),d=i>=9,w=i>=6&&i<9;
              return React.createElement("div",{key:i,style:{flex:1,height:10,borderRadius:1,background:filled?(d?"#FF2060":w?"#FFD166":CB_NORM):(d?"#2a0a0a":w?"#1e1808":"#0d1f0d"),border:"1px solid "+(filled?(d?"#FF2060":w?"#FFD166":CB_NORM):(d?"#FF206066":w?"#FFD16655":CB_NORM+"55")),boxShadow:filled?(d?"0 0 5px #FF2060aa":w?"0 0 4px #FFD16699":"0 0 4px "+CB_NORM+"77"):undefined,transition:"all .3s"}});
            })
          )
        )
      )
    ),
    React.createElement("div",{style:{position:"relative",zIndex:3,flex:1,display:"flex",flexDirection:"column",minHeight:0,margin:"0 6px 6px"}},
      React.createElement(CyberTerminal,{gs:gs,cyberSess:cyberSess,onCharChange:onCharChange,onMabelSend:props.onMabelSend,onStatBoost:props.onStatBoost,setCyberSess:setCyberSess,onNetrunMemory:props.onNetrunMemory})
    ),
    React.createElement(JackOutModal,{stats:runStats,onClose:function(){setRunStats(null);}})
  );
}

// ── APP ────────────────────────────────────────────────────────────────────
function MapLegend(props){
  var gs=props.gameState||INIT,phase=props.phase||"outer";
  var rp=RING_PHASES.find(function(r){return r.id===phase;})||RING_PHASES[0];
  var ac=rp.c;
  var cm=gs.campaignMap;
  return React.createElement("div",{style:{position:"fixed",bottom:35,left:30,zIndex:20,
      background:"#06060fdd",border:"1px solid "+B3,borderRadius:6,padding:"10px 13px",maxWidth:234}},
    cm
      ?React.createElement("div",{style:{marginBottom:8,paddingBottom:8,borderBottom:"1px solid "+B3+"66"}},
          React.createElement("div",{style:{fontFamily:MONO,fontSize:7.5,color:ac+"88",letterSpacing:2.5,marginBottom:3}},"SYSTEM DOSSIER"),
          React.createElement("div",{style:{fontFamily:ORB,fontSize:11,color:ac,letterSpacing:2,marginBottom:5,lineHeight:1.3}},cm.name),
          React.createElement("div",{style:{fontFamily:RAJ,fontSize:11,color:"#99aacc",lineHeight:1.5}},cm.desc)
        )
      :React.createElement("div",{style:{marginBottom:8,paddingBottom:8,borderBottom:"1px solid "+B3+"66",
          fontFamily:MONO,fontSize:9,color:"#8899cc",letterSpacing:1.5}},
          "// NO MAP LOADED"),
    React.createElement("div",{style:{fontFamily:MONO,fontSize:9,color:"#99aabb",letterSpacing:2,marginBottom:5}},"LEGEND"),
    [[RING_PHASES[0].c,"◎ OUTER RING"],[RING_PHASES[1].c,"◎ MID RING"],[RING_PHASES[2].c,"◎ INNER RING"],
     ["#FF2060","▲ PLAYER SHIP"],[BARRIER_C,"⬡ BARRIER"],[BASE_C,"⬡ BASE"]
    ].map(function(row,i){
      return React.createElement("div",{key:i,style:{display:"flex",alignItems:"center",gap:7,marginBottom:3}},
        React.createElement("div",{style:{width:8,height:8,background:row[0],flexShrink:0,borderRadius:1,
          boxShadow:"0 0 4px "+row[0]+"55"}}),
        React.createElement("span",{style:{fontFamily:MONO,fontSize:8,color:"#99aabb",letterSpacing:1}},row[1])
      );
    })
  );
}
function MissionPanel(props){
  var gs=props.gameState||INIT,phase=props.phase||"outer",setPhase=props.setPhase||function(){};
  var colS=useState(false),setCol=colS[1];var col=colS[0];
  var rp=RING_PHASES.find(function(r){return r.id===phase;})||RING_PHASES[0];
  var ac=rp.c;
  var ship=gs.ship||mkS();
  var shipEntry=Object.entries(gs.hexMap||{}).find(function(e){var d=e[1];return d&&(d.type==="seance"||SHIP_COLORS[d.type]||d.ship);});
  var shipHex=shipEntry?shipEntry[0]:null;
  var shipHexData=shipEntry?shipEntry[1]:null;
  var shipHexLabel=shipHexData&&shipHexData.name?shipHexData.name:(shipHex?"HEX-"+String(shipHex).padStart(3,"0"):"UNKNOWN");
  var shipHexType=shipHexData&&shipHexData.type?(TYPE_LABELS[shipHexData.type]||shipHexData.type.toUpperCase()):"";
  var cm=gs.campaignMap;
  var hullC=ship.hull/ship.hullMax>0.5?"#00FFD0":ship.hull/ship.hullMax>0.25?"#FFD166":"#FF2060";
  var fuelC=ship.fuel/ship.fuelMax>0.5?"#aaaaff":ship.fuel/ship.fuelMax>0.25?"#FFD166":"#FF2060";
  var StatBar=function(label,val,max,c){
    return React.createElement("div",{style:{marginBottom:8}},
      React.createElement("div",{style:{display:"flex",justifyContent:"space-between",marginBottom:3}},
        React.createElement("span",{style:{fontFamily:MONO,fontSize:8,color:"#99aacc",letterSpacing:2}},label),
        React.createElement("span",{style:{fontFamily:MONO,fontSize:9,color:c}},val+"/"+max)
      ),
      React.createElement("div",{style:{height:4,background:"#1a1a2e",borderRadius:2,overflow:"hidden"}},
        React.createElement("div",{style:{width:Math.max(0,Math.min(100,(val/max)*100))+"%",height:"100%",background:c,borderRadius:2,transition:"width .4s",boxShadow:"0 0 5px "+c+"66"}})
      )
    );
  };
  var RADII=[34,22,10];
  var RingSVG=React.createElement("svg",{width:76,height:76,viewBox:"0 0 76 76",style:{flexShrink:0}},
    React.createElement("defs",null,
      React.createElement("filter",{id:"ringGlowF",x:"-40%",y:"-40%",width:"180%",height:"180%"},
        React.createElement("feGaussianBlur",{stdDeviation:"2.5",result:"blur"}),
        React.createElement("feMerge",null,React.createElement("feMergeNode",{in:"blur"}),React.createElement("feMergeNode",{in:"SourceGraphic"}))
      )
    ),
    RADII.map(function(r,i){
      var pid=["outer","mid","inner"][i];
      var active=phase===pid;
      var rc=RING_PHASES[i].c;
      return React.createElement("g",{key:i},
        React.createElement("circle",{cx:38,cy:38,r:r,fill:"none",stroke:active?rc+"77":rc+"1a",strokeWidth:1,strokeDasharray:"2 3",style:active?{filter:"drop-shadow(0 0 3px "+rc+"44)"}:{opacity:0.25}}),
        active&&React.createElement("g",{style:{transformOrigin:"38px 38px",animation:"ringOrbit "+(5+i*2)+"s linear infinite"}},React.createElement("polygon",{points:(42+r)+",38 "+(36+r)+",35 "+(36+r)+",41",fill:rc,style:{filter:"drop-shadow(0 0 6px "+rc+")"}}))
      );
    }),
    React.createElement("circle",{cx:38,cy:38,r:5,fill:"#FF4070",opacity:0.85,filter:"url(#ringGlowF)"}),
    React.createElement("circle",{cx:38,cy:38,r:2.5,fill:"#ff9090"})
  );
  return React.createElement("div",{style:{position:"absolute",left:12,top:12,width:col?160:252,zIndex:20,
      background:"rgba(7,7,18,0.96)",border:"1px solid "+ac+"44",borderRadius:8,
      boxShadow:"0 0 28px "+ac+"0c",transition:"width 0.25s",overflow:"hidden",animation:"missionIn 0.35s ease"}},
    React.createElement("div",{onClick:function(){setCol(!col);},
      style:{padding:"9px 11px",display:"flex",justifyContent:"space-between",alignItems:"center",
        cursor:"pointer",borderBottom:col?"none":"1px solid "+B2,background:ac+"07",gap:6}},
      React.createElement("div",{style:{display:"flex",alignItems:"center",gap:7}},
        React.createElement("div",{style:{width:6,height:6,borderRadius:"50%",background:ac,
          boxShadow:"0 0 6px "+ac,animation:"pulse 2s infinite",flexShrink:0}}),
        React.createElement("span",{style:{fontFamily:ORB,fontSize:8,color:ac,letterSpacing:3,whiteSpace:"nowrap"}},"MISSION STATUS")
      ),
      React.createElement("span",{style:{color:ac+"99",fontSize:9,fontFamily:MONO,flexShrink:0}},col?"▼":"▲")
    ),
    !col&&React.createElement("div",{style:{padding:"12px 13px"}},
      React.createElement("div",{style:{display:"flex",gap:10,alignItems:"center",marginBottom:10}},
        RingSVG,
        React.createElement("div",{style:{flex:1,display:"flex",flexDirection:"column",gap:2}},
          RING_PHASES.map(function(r){
            var a=r.id===phase;
            return React.createElement("div",{key:r.id,onClick:function(){setPhase(r.id);},
              style:{display:"flex",alignItems:"center",gap:5,padding:"3px 6px",borderRadius:3,cursor:"pointer",
                background:a?r.c+"18":"transparent",border:"1px solid "+(a?r.c+"40":"transparent"),transition:"all 0.15s"}},
              React.createElement("div",{style:{width:5,height:5,borderRadius:"50%",background:a?r.c:"#2a2a3a",
                boxShadow:a?"0 0 5px "+r.c:"none",flexShrink:0,transition:"all 0.15s"}}),
              React.createElement("span",{style:{fontFamily:MONO,fontSize:7.5,color:a?r.c:"#7788bb",letterSpacing:1.2,flex:1}},r.label),
              a&&React.createElement("span",{style:{fontFamily:MONO,fontSize:7,color:r.c+"77",letterSpacing:1}},"d"+r.die)
            );
          })
        )
      ),
      
      
      React.createElement("div",{style:{display:"flex",alignItems:"center",gap:6,marginBottom:9}},
        React.createElement("div",{style:{width:5,height:5,borderRadius:"50%",background:"#FF2060",
          boxShadow:"0 0 5px #FF2060",animation:"pulse 2.5s infinite"}}),
        React.createElement("span",{style:{fontFamily:ORB,fontSize:9,color:"#FF2060",letterSpacing:1.5,
          overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}},(ship.name||"THE INCONCEIVABLE"))
      ),
      StatBar("HULL",ship.hull,ship.hullMax,hullC),
      StatBar("FUEL",ship.fuel,ship.fuelMax,fuelC),
      React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",
          padding:"5px 8px",background:"#FFD16607",border:"1px solid #FFD16620",borderRadius:4,marginBottom:10}},
        React.createElement("span",{style:{fontFamily:MONO,fontSize:8,color:"#99aacc",letterSpacing:2}},"SCRAPS"),
        React.createElement("span",{style:{fontFamily:MONO,fontSize:12,color:"#FFD166"}},(ship.scraps||0)+"\u223f")
      ),
      React.createElement("div",{style:{padding:"7px 9px",background:shipHex?"#FF206007":"#ffffff03",
          border:"1px solid "+(shipHex?"#FF206028":B1),borderRadius:4}},
        React.createElement("div",{style:{fontFamily:MONO,fontSize:7.5,color:shipHex?"#FF206077":"#8899cc",letterSpacing:2.5,marginBottom:shipHex?3:0}},"CURRENT POSITION"),
        shipHex?React.createElement("div",null,
          React.createElement("div",{style:{fontFamily:MONO,fontSize:10,color:"#FF2060"}},shipHexLabel),
          shipHexType&&React.createElement("div",{style:{fontFamily:RAJ,fontSize:11,color:"#99aacc",marginTop:1}},shipHexType)
        ):React.createElement("div",{style:{fontFamily:MONO,fontSize:9,color:"#8899cc",letterSpacing:1}},"// UNKNOWN")
      )
    )
  );
}
// SAVE MANAGER
function SaveManager(props){
  var gs=props.gs,onLoad=props.onLoad,onClose=props.onClose,AC="#FF6EC7";
  var savesS=useState(function(){try{return JSON.parse(localStorage.getItem(SAVES_KEY)||"[]");}catch(e){return [];}}),setSaves=savesS[1];var saves=savesS[0];
  var nameS=useState(""),setName=nameS[1];var name=nameS[0];
  var confirmS=useState(null),setConfirm=confirmS[1];var confirm=confirmS[0];
  var msgS=useState(""),setMsg=msgS[1];var msg=msgS[0];
  var renamingS=useState(null),setRenaming=renamingS[1];var renaming=renamingS[0];
  var rvS=useState(""),setRv=rvS[1];var rv=rvS[0];
  var flash=function(m){setMsg(m);setTimeout(function(){setMsg("");},2000);};
  var doSave=function(n){
    if(!n.trim())return;
    var arr=saves.slice(),ix=arr.findIndex(function(s){return s.name===n.trim();});
    var slot={id:Date.now(),name:n.trim(),date:new Date().toLocaleString(),session:gs.session||0,cole:(gs.cole&&gs.cole.name)||"",ship:(gs.ship&&gs.ship.name)||"",state:JSON.parse(JSON.stringify(gs))};
    if(ix>=0)arr[ix]=slot;else arr.unshift(slot);
    if(arr.length>20)arr=arr.slice(0,20);
    localStorage.setItem(SAVES_KEY,JSON.stringify(arr));setSaves(arr);setName("");flash("SAVED — "+n.trim());
  };
  var doLoad=function(slot){onLoad(slot.state);flash("LOADED — "+slot.name);setTimeout(onClose,700);};
  var doDel=function(n){var arr=saves.filter(function(s){return s.name!==n;});localStorage.setItem(SAVES_KEY,JSON.stringify(arr));setSaves(arr);setConfirm(null);flash("DELETED");};
  var doRen=function(o,n){if(!n.trim())return;var arr=saves.map(function(s){return s.name===o?Object.assign({},s,{name:n.trim()}):s;});localStorage.setItem(SAVES_KEY,JSON.stringify(arr));setSaves(arr);setRenaming(null);setRv("");flash("RENAMED");};
  return React.createElement("div",{style:{position:"fixed",inset:0,background:"rgba(0,0,0,0.92)",zIndex:9100,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:MONO}},
    React.createElement("div",{style:{width:"100%",maxWidth:600,background:BG,border:"1px solid "+AC+"44",borderRadius:10,overflow:"hidden",maxHeight:"85vh",display:"flex",flexDirection:"column",boxShadow:"0 0 40px "+AC+"14"}},
      React.createElement("div",{style:{padding:"13px 18px",display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:"1px solid "+AC+"22",background:AC+"08"}},
        React.createElement("div",{style:{display:"flex",alignItems:"center",gap:9}},
          React.createElement("div",{style:{width:7,height:7,borderRadius:"50%",background:AC,boxShadow:"0 0 10px "+AC}}),
          React.createElement("span",{style:{fontFamily:ORB,fontSize:12,color:AC,letterSpacing:4}},"SAVE MANAGER")
        ),
        React.createElement("button",{onClick:onClose,style:{background:"none",border:"1px solid #333",color:"#99aacc",borderRadius:4,padding:"4px 12px",cursor:"pointer",fontFamily:MONO,fontSize:9}},"X CLOSE")
      ),
      React.createElement("div",{style:{padding:"11px 14px",borderBottom:"1px solid #111",display:"flex",gap:7}},
        React.createElement("input",{value:name,onChange:function(e){setName(e.target.value);},onKeyDown:function(e){if(e.key==="Enter")doSave(name);},placeholder:"Save name...",style:{flex:1,background:"#050510",border:"1px solid "+AC+"33",borderRadius:4,padding:"7px 11px",color:"#ddd",fontFamily:MONO,fontSize:10,outline:"none"}}),
        React.createElement("button",{onClick:function(){doSave(name);},disabled:!name.trim(),style:{padding:"7px 16px",background:name.trim()?AC+"22":"#111",border:"1px solid "+(name.trim()?AC+"55":"#222"),color:name.trim()?AC:"#444",borderRadius:4,cursor:name.trim()?"pointer":"not-allowed",fontFamily:MONO,fontSize:9,letterSpacing:2}},"SAVE")
      ),
      msg&&React.createElement("div",{style:{padding:"7px 18px",background:AC+"18",fontFamily:MONO,fontSize:9,color:AC,letterSpacing:2,textAlign:"center"}},msg),
      React.createElement("div",{style:{overflowY:"auto",flex:1,padding:"9px 12px",display:"flex",flexDirection:"column",gap:6}},
        saves.length===0&&React.createElement("div",{style:{fontFamily:MONO,fontSize:10,color:"#7788bb",textAlign:"center",padding:"36px 0",letterSpacing:2}},"NO SAVES"),
        saves.map(function(slot){
          var isRen=renaming===slot.name;
          return React.createElement("div",{key:slot.id,style:{background:"#050510",border:"1px solid #1a1a2e",borderRadius:5,padding:"10px 12px"}},
            React.createElement("div",{style:{display:"flex",alignItems:"center",gap:7,marginBottom:4}},
              isRen?React.createElement("div",{style:{display:"flex",gap:5,flex:1}},
                React.createElement("input",{value:rv,onChange:function(e){setRv(e.target.value);},autoFocus:true,onKeyDown:function(e){if(e.key==="Enter")doRen(slot.name,rv);if(e.key==="Escape"){setRenaming(null);setRv("");}},style:{flex:1,background:"#0a0a20",border:"1px solid "+AC+"44",borderRadius:3,padding:"3px 7px",color:"#ddd",fontFamily:MONO,fontSize:9,outline:"none"}}),
                React.createElement("button",{onClick:function(){doRen(slot.name,rv);},style:{padding:"3px 8px",background:AC+"18",border:"1px solid "+AC+"44",color:AC,borderRadius:3,cursor:"pointer",fontFamily:MONO,fontSize:8}},"OK"),
                React.createElement("button",{onClick:function(){setRenaming(null);setRv("");},style:{padding:"3px 8px",background:"none",border:"1px solid #333",color:"#666",borderRadius:3,cursor:"pointer",fontFamily:MONO,fontSize:8}},"X")
              ):React.createElement("span",{style:{fontFamily:ORB,fontSize:10,color:"#ccc",letterSpacing:2,flex:1}},slot.name),
              !isRen&&React.createElement("div",{style:{display:"flex",gap:4}},
                React.createElement("button",{onClick:function(){doLoad(slot);},style:{padding:"3px 9px",background:"#00FFD018",border:"1px solid #00FFD044",color:"#00FFD0",borderRadius:3,cursor:"pointer",fontFamily:MONO,fontSize:8,letterSpacing:1}},"LOAD"),
                React.createElement("button",{onClick:function(){setRenaming(slot.name);setRv(slot.name);},style:{padding:"3px 8px",background:"#FFD16614",border:"1px solid #FFD16633",color:"#FFD166",borderRadius:3,cursor:"pointer",fontFamily:MONO,fontSize:8}},"REN"),
                confirm===slot.name?React.createElement("button",{onClick:function(){doDel(slot.name);},style:{padding:"3px 9px",background:"#FF206033",border:"1px solid #FF2060",color:"#FF2060",borderRadius:3,cursor:"pointer",fontFamily:MONO,fontSize:8}},"CONFIRM?"):React.createElement("button",{onClick:function(){setConfirm(slot.name);setTimeout(function(){setConfirm(function(c){return c===slot.name?null:c;});},3000);},style:{padding:"3px 8px",background:"none",border:"1px solid #FF206033",color:"#FF206077",borderRadius:3,cursor:"pointer",fontFamily:MONO,fontSize:8}},"DEL")
              )
            ),
            React.createElement("div",{style:{display:"flex",gap:12,flexWrap:"wrap"}},
              React.createElement("span",{style:{fontFamily:MONO,fontSize:8,color:"#7788bb"}},"SESSION "+slot.session),
              slot.cole&&React.createElement("span",{style:{fontFamily:MONO,fontSize:8,color:"#7788bb"}},slot.cole),
              slot.ship&&React.createElement("span",{style:{fontFamily:MONO,fontSize:8,color:"#7788bb"}},slot.ship),
              React.createElement("span",{style:{fontFamily:MONO,fontSize:8,color:"#7788bb"}},slot.date)
            )
          );
        })
      )
    )
  );
}

function HexMap(props){
  var hexMap=props.hexMap,onUpdate=props.onUpdate,shipName=props.shipName||"THE INCONCEIVABLE",phase=props.phase||"outer",setPhase=props.setPhase||function(){},gsForPanel=props.gameState||INIT;
  var mapZoomS=useState(1),setMapZoom=mapZoomS[1];var mapZoom=mapZoomS[0];
  var handleWheel=function(e){e.preventDefault();setMapZoom(function(z){var next=z-(e.deltaY*0.001);return Math.min(Math.max(next,0.4),3);});};
  var edS=useState(null),setEd=edS[1];var ed=edS[0];
  var ctxS=useState(null),setCtx=ctxS[1];var ctx=ctxS[0];
  var hovS=useState(null),setHov=hovS[1];var hov=hovS[0];
  var hovPosS=useState({x:0,y:0}),setHovPos=hovPosS[1];var hovPos=hovPosS[0];
  var panS=useState({x:0,y:0}),setPan=panS[1];var pan=panS[0];
  var formS=useState({name:"",type:"",notes:"",ships:[]}),setForm=formS[1];var form=formS[0];
  var showIdsS=useState(false),setShowIds=showIdsS[1];var showIds=showIdsS[0];
  var confirmClearS=useState(false),setConfirmClear=confirmClearS[1];var confirmClear=confirmClearS[0];
  var cbS=useState(null),setCb=cbS[1];var cb=cbS[0];
  var selS=useState([]),setSel=selS[1];var sel=selS[0];
  var toastS=useState([]),setToast=toastS[1];var toast=toastS[0];
  var grpRef=useRef(null),dragRef=useRef(null),offRef=useRef({x:0,y:0}),movedRef=useRef(false);
  var svgRef=useRef(null),mapRef=useRef(null);
  var confirmClearS = useState(false), setConfirmClear = confirmClearS[1]; var confirmClear = confirmClearS[0];
  var addToast=function(msg,color){var id=Date.now();setToast(function(p){return p.concat([{id:id,msg:msg,color:color||"#00FFD0"}]);});setTimeout(function(){setToast(function(p){return p.filter(function(t){return t.id!==id;});});},2200);};
  useEffect(function(){
    var handler=function(e){
      if(!e.target||e.target.tagName==="INPUT"||e.target.tagName==="TEXTAREA")return;
      if((e.ctrlKey||e.metaKey)&&e.key==="c"){
        if(sel.length>0){var d=hexMap[sel[0]]||{};var mode=e.shiftKey?"tile":e.altKey?"token":"both";var clip={mode:mode,tile:(mode==="token")?null:(d.type||null),token:(mode==="tile")?[]:(d.ships||[])};setCb(clip);addToast("Copied ("+mode+")","#00FFD0");}e.preventDefault();
      }
      if((e.ctrlKey||e.metaKey)&&e.key==="x"){
        if(sel.length>0){var d2=hexMap[sel[0]]||{};var mode2=e.shiftKey?"tile":e.altKey?"token":"both";var clip2={mode:mode2,tile:(mode2==="token")?null:(d2.type||null),token:(mode2==="tile")?false:(d2.ship||false)};setCb(clip2);var m2=Object.assign({},hexMap);sel.forEach(function(id){var h=Object.assign({},m2[id]||{});if(mode2==="tile"||mode2==="both")delete h.type;if(mode2==="token"||mode2==="both")h.ships=[];m2[id]=h;});onUpdate(m2);addToast("Cut ("+mode2+")","#FFD166");}e.preventDefault();
      }
      if((e.ctrlKey||e.metaKey)&&e.key==="v"){
        if(cb&&sel.length>0){var m3=Object.assign({},hexMap);sel.forEach(function(id){var h3=Object.assign({},m3[id]||{});if(cb.mode==="tile"||cb.mode==="both"){if(cb.tile)h3.type=cb.tile;}if(cb.mode==="token"||cb.mode==="both"){h3.ships=cb.token;}m3[id]=h3;});onUpdate(m3);addToast("Pasted to "+sel.length+" hex"+(sel.length>1?"es":""),"#cc88ff");}e.preventDefault();
      }
    };
    window.addEventListener("keydown",handler);
    return function(){window.removeEventListener("keydown",handler);};
  },[cb,sel,hexMap]);
  var onMD=function(e){dragRef.current={sx:e.clientX-offRef.current.x,sy:e.clientY-offRef.current.y};movedRef.current=false;};
  var onMM=function(e){if(e.buttons===0){dragRef.current=null;return;}if(!dragRef.current)return;var nx=e.clientX-dragRef.current.sx,ny=e.clientY-dragRef.current.sy;if(Math.abs(nx-offRef.current.x)>3||Math.abs(ny-offRef.current.y)>3)movedRef.current=true;offRef.current={x:nx,y:ny};setPan({x:nx,y:ny});};
  var onMU=function(){dragRef.current=null;};
  var openHex=function(hex,e){
    e.stopPropagation();if(hex.isStar||movedRef.current)return;
    if(e.shiftKey){setSel(function(p){return p.includes(hex.id)?p.filter(function(x){return x!==hex.id;}):[].concat(p,[hex.id]);});return;}
    setSel([]);setCtx(null);
    var d=hexMap[hex.id]||{};
    setForm({name:d.name||"HEX-"+String(HEX_RB[hex.id]||hex.id).padStart(3,"0"),type:d.type||"",notes:d.notes||"",ships:d.ships||[]});
    setEd(hex.id);setConfirmClear(false);
  };
  var openCtx=function(hex,e){
    e.preventDefault();e.stopPropagation();if(hex.isStar||movedRef.current)return;
    var cz=1.3225;
    var px=e.clientX/cz+2;
    var py=e.clientY/cz+2;
    setCtx({hexId:hex.id,popX:px,popY:py});setEd(null);
  };
  var save=function(){var m=Object.assign({},hexMap);m[ed]=form;onUpdate(m);setEd(null);};
  var clear=function(){var m=Object.assign({},hexMap);delete m[ed];onUpdate(m);setEd(null);};
  var copyHex=function(hexId,mode){var d=hexMap[hexId]||{};setCb({mode:mode,tile:(mode==="token")?null:(d.type||null),token:(mode==="tile")?[]:(d.ships||[])});addToast("Copied ("+mode+")","#00FFD0");setCtx(null);};
  var cutHex=function(hexId,mode){var d=hexMap[hexId]||{};setCb({mode:mode,tile:(mode==="token")?null:(d.type||null),token:(mode==="tile")?[]:(d.ships||[])});var m=Object.assign({},hexMap);var h=Object.assign({},m[hexId]||{});if(mode==="tile"||mode==="both")delete h.type;if(mode==="token"||mode==="both")h.ships=[];m[hexId]=h;onUpdate(m);addToast("Cut ("+mode+")","#FFD166");setCtx(null);};
  var pasteHex=function(hexId){if(!cb)return;var m=Object.assign({},hexMap);var h=Object.assign({},m[hexId]||{});if(cb.mode==="tile"||cb.mode==="both"){if(cb.tile)h.type=cb.tile;}if(cb.mode==="token"||cb.mode==="both"){h.ships=cb.token;}m[hexId]=h;onUpdate(m);addToast("Pasted","#cc88ff");setCtx(null);};
  var clearHex=function(hexId,mode){var m=Object.assign({},hexMap);var h=Object.assign({},m[hexId]||{});if(mode==="tile"||mode==="both"){delete h.type;delete h.name;delete h.notes;}if(mode==="token"||mode==="both")h.ships=[];if(!h.type&&!(h.ships&&h.ships.length)&&!h.name&&!h.notes)delete m[hexId];else m[hexId]=h;onUpdate(m);addToast("Cleared ("+mode+")","#FF2060");setCtx(null);};
  var iS={width:"100%",background:"transparent",border:"1px solid "+B1,borderRadius:4,color:"#eee",fontFamily:RAJ,fontSize:14,padding:"7px 10px",outline:"none",boxSizing:"border-box",marginBottom:8};
  var ringColor=function(ring){return ring===1?"#CC662211":ring===2?"#BBAA4411":ring===3?"#CCCCCC11":"#111828";};
  var ringStroke=function(ring){return ring===1?"#CC6622aa":ring===2?"#BBAA44aa":ring===3?"#CCCCCCaa":"#3d4d6a";};
  var ctxData=ctx?(hexMap[ctx.hexId]||{}):null;
  var ctxAccent=ctxData&&ctxData.type&&IC[ctxData.type]?IC[ctxData.type]:ctxData&&SHIP_COLORS[ctxData.type]?SHIP_COLORS[ctxData.type]:"#00FFD0";
  var hovData=hov!==null?(hexMap[hov]||null):null;
  var hovAccent=hovData&&hovData.type&&IC[hovData.type]?IC[hovData.type]:hovData&&SHIP_COLORS[hovData.type]?SHIP_COLORS[hovData.type]:"#99aabb";
  return React.createElement("div",{ref:mapRef,style:{position:"relative",borderRadius:12,border:"1px solid "+B3,overflow:"hidden",background:"transparent",height:"calc(100vh / 1.15 - 300px)"},onClick:function(){setCtx(null);}},
    React.createElement(MissionPanel,{gameState:gsForPanel,phase:phase,setPhase:setPhase}),
React.createElement("div",{style:{position:"absolute",top:10,right:12,zIndex:30,display:"flex",gap:8}},
      React.createElement("button",{onClick:function(){setShowIds(!showIds);},style:{fontFamily:MONO,fontSize:10,padding:"5px 12px",background:showIds?"#7744cc33":"transparent",border:"1px solid "+(showIds?"#9966cc":B3),color:showIds?"#cc88ff":"#99aacc",borderRadius:4,cursor:"pointer",letterSpacing:2}},showIds?"HIDE IDs":"SHOW IDs"),React.createElement("button",{onClick:function(){setConfirmClear(true);},style:{padding:"5px 12px",background:"#FF206018",border:"1px solid #FF206055",color:"#FF2060",borderRadius:4,cursor:"pointer",fontFamily:MONO,fontSize:9,letterSpacing:1,animation:"dangerPulse 1.8s ease-in-out infinite"}},"⚠ CLEAR MAP"),
      sel.length>0&&React.createElement("div",{style:{fontFamily:MONO,fontSize:10,padding:"5px 12px",background:"#cc88ff22",border:"1px solid #cc88ff55",color:"#cc88ff",borderRadius:4,letterSpacing:1}},sel.length+" SELECTED")
    ),
    confirmClear&&React.createElement("div",{style:{position:"fixed",inset:0,background:"#00000088",zIndex:9999,display:"flex",alignItems:"center",justifyContent:"center"}},React.createElement("div",{style:{background:"#0d0d1a",border:"2px solid #FF206077",borderRadius:8,padding:"28px 36px",textAlign:"center",boxShadow:"0 0 40px #FF206033"}},React.createElement("div",{style:{fontFamily:ORB,fontSize:14,color:"#FF2060",letterSpacing:3,marginBottom:8}},"⚠ CLEAR MAP"),React.createElement("div",{style:{fontFamily:MONO,fontSize:10,color:"#99aacc",marginBottom:20,letterSpacing:1}},"This will wipe all hex data. Are you sure?"),React.createElement("div",{style:{display:"flex",gap:12,justifyContent:"center"}},React.createElement("button",{onClick:function(){onUpdate({});setConfirmClear(false);},style:{padding:"8px 20px",background:"#FF206033",border:"1px solid #FF2060",color:"#FF2060",borderRadius:4,cursor:"pointer",fontFamily:MONO,fontSize:10,letterSpacing:1}},"YES, WIPE IT"),React.createElement("button",{onClick:function(){setConfirmClear(false);},style:{padding:"8px 20px",background:"transparent",border:"1px solid "+B1,color:"#99aacc",borderRadius:4,cursor:"pointer",fontFamily:MONO,fontSize:10,letterSpacing:1}},"CANCEL")))),React.createElement("svg",{ref:svgRef,width:"100%",height:"calc(100%)",viewBox:"-310 -290 620 670",style:{display:"block",cursor:"grab"},onMouseDown:onMD,onMouseMove:onMM,onMouseUp:onMU,onMouseLeave:onMU},
      React.createElement("defs",null,React.createElement("pattern",{id:"hatch",width:"7",height:"7",patternUnits:"userSpaceOnUse",patternTransform:"rotate(45)"},React.createElement("line",{x1:"0",y1:"0",x2:"0",y2:"7",stroke:"#1e2a3a",strokeWidth:"1.3"}))),
      React.createElement("g",{transform:"translate("+pan.x+","+pan.y+") rotate(90) scale("+mapZoom+")"},
        HEXES.map(function(hex){
          if(hex.isStar){var sx=hex.x,sy=hex.y;return React.createElement("g",{key:"star"},React.createElement("defs",null,React.createElement("radialGradient",{id:"starGrad",cx:"50%",cy:"50%"},React.createElement("stop",{offset:"0%",stopColor:"#ffffff",stopOpacity:"1"}),React.createElement("stop",{offset:"20%",stopColor:"#FFE566",stopOpacity:"1"}),React.createElement("stop",{offset:"55%",stopColor:"#FF6B00",stopOpacity:".9"}),React.createElement("stop",{offset:"100%",stopColor:"#FF2020",stopOpacity:"0"}))),React.createElement("circle",{cx:sx,cy:sy,r:36,fill:"#FF4400",opacity:.07}),React.createElement("circle",{cx:sx,cy:sy,r:26,fill:"#FFD166",opacity:.11}),React.createElement("g",{style:{transformOrigin:sx+"px "+sy+"px",animation:"flarePulse 3s ease-in-out infinite"}},React.createElement("circle",{cx:sx,cy:sy,r:18,fill:"url(#starGrad)",filter:"drop-shadow(0 0 10px #FFD16688)"})),React.createElement("circle",{cx:sx,cy:sy,r:11,fill:"#FFE566",opacity:.95,filter:"drop-shadow(0 0 5px #FF6B00)"}),React.createElement("circle",{cx:sx,cy:sy,r:5,fill:"#ffffff",opacity:.92}));}
          var d=hexMap[hex.id]||{},isShip=!!(d.ships&&d.ships.length),isSel=ed===hex.id||(ctx&&ctx.hexId===hex.id)||sel.includes(hex.id);
          var isBarrier=d.type==="barrier",isBase=d.type==="base";
          var hasD=!!(d.notes&&d.notes.trim()||d.type);
          var hexFill=isBarrier?BARRIER_C+"18":isBase?BASE_C+"22":isShip?"#FF206022":hasD?ringColor(hex.ring):"#111828";
          var hexStroke=isSel?"#cc88ff":isBarrier?BARRIER_C:isBase?BASE_C:isShip?"#FF2060":hasD?ringStroke(hex.ring):"#3d4d6a";
          var strokeW=isBarrier||isBase?2.5:isSel||isShip?2:1.5;
          return React.createElement("g",{key:hex.id,
            onClick:function(e){openHex(hex,e);},
            onContextMenu:function(e){openCtx(hex,e);},
            onMouseEnter:function(e){if(!dragRef.current&&(d.type||(d.ships&&d.ships.length)||d.name||d.notes)){var cz2=1.3225;setHovPos({x:e.clientX/cz2+12,y:e.clientY/cz2+12});setHov(hex.id);}},
            onMouseLeave:function(){setHov(null);},
            style:{cursor:"pointer"}},
            React.createElement("polygon",{points:hPts(hex.x,hex.y),fill:hexFill,stroke:hexStroke,strokeWidth:strokeW}),
            d.type&&React.createElement("g",{transform:isShip&&!isBarrier?("translate("+hex.x+","+hex.y+") scale(0.58) translate("+(0-hex.x)+","+(0-hex.y)+")"):""},React.createElement(HexIcon,{t:d.type,x:hex.x,y:hex.y,hexId:hex.id})),
            isShip&&!isBarrier&&(d.ships||[]).map(function(sn,si){var xOff=d.ships.length===1?0:si===0?-8:si===1?8:0;var yOff=si>1?8:0;var sx=hex.x+xOff,sy=hex.y+yOff;return React.createElement("g",{key:sn+"-"+si,transform:"translate("+sx+","+sy+") scale(0.45) translate("+(0-sx)+","+(0-sy)+")",style:{cursor:"pointer",pointerEvents:"all"},onClick:function(e){e.stopPropagation();setGs(function(g){return Object.assign({},g,{shipPopup:{ship:sn,x:e.clientX,y:e.clientY}});});}},React.createElement(HexIcon,{t:sn,x:sx,y:sy,hexId:hex.id}));}),
            false&&!isBarrier&&!isBase&&React.createElement("text",{x:hex.x,y:hex.y-HS*.5,textAnchor:"middle",fontSize:11,fontFamily:"monospace",fill:"#FF2060",opacity:.9},"⍙"),
            showIds&&React.createElement("text",{x:hex.x+HS*.55,y:hex.y,textAnchor:"middle",dominantBaseline:"middle",fill:"#99aabb",fontSize:8,fontFamily:MONO,opacity:.9,transform:"rotate(-90,"+(hex.x+HS*.55)+","+hex.y+")"},String(HEX_RB[hex.id]||hex.id).padStart(3,"0"))
          );
        })
      )
    ),
    hov!==null&&hovData&&React.createElement("div",{style:{position:"fixed",left:Math.max(4,Math.min(hovPos.x,window.innerWidth/1.3225-234)),top:Math.max(4,Math.min(hovPos.y,window.innerHeight/1.3225-190)),width:224,background:"rgba(4,4,18,0.97)",border:"1px solid "+hovAccent+"55",borderRadius:8,padding:"10px 13px",zIndex:99998,pointerEvents:"none",boxShadow:"0 0 20px "+hovAccent+"18"}},
      React.createElement("div",{style:{fontFamily:MONO,fontSize:9,color:"#99aabb",letterSpacing:3,marginBottom:3}},"HEX-"+String(hov).padStart(3,"0")),
      
      hovData.type&&React.createElement("div",{style:{display:"inline-flex",alignItems:"center",background:hovAccent+"18",border:"1px solid "+hovAccent+"44",borderRadius:3,padding:"3px 8px",marginBottom:6}},React.createElement("span",{style:{fontFamily:MONO,fontSize:9,color:hovAccent,letterSpacing:1}},TYPE_LABELS[hovData.type]||hovData.type.toUpperCase())),
      hovData.type&&HEX_FLAVOR[hovData.type]&&React.createElement("div",{style:{fontFamily:RAJ,fontSize:12,color:"#777",lineHeight:1.6,fontStyle:"italic",marginBottom:hovData.notes?6:0}},HEX_FLAVOR[hovData.type]),
      hovData.notes&&hovData.notes.trim()&&React.createElement("div",{style:{fontFamily:RAJ,fontSize:12,color:"#bbb",lineHeight:1.6,borderTop:"1px solid "+B2,paddingTop:6,marginTop:2}},hovData.notes),
      hovData.ship&&React.createElement("div",{style:{fontFamily:MONO,fontSize:10,color:"#FF2060",marginTop:6,letterSpacing:1}},"▲ "+shipName)
    ),
    ctx&&React.createElement("div",{onClick:function(e){e.stopPropagation();},style:{position:"absolute",left:ctx.popX,top:ctx.popY,width:218,background:"rgba(6,6,20,0.97)",border:"1px solid "+ctxAccent+"55",borderRadius:10,padding:"10px 0",zIndex:60,boxShadow:"0 0 24px "+ctxAccent+"18"}},
      React.createElement("div",{style:{padding:"0 14px 8px",borderBottom:"1px solid "+B2,marginBottom:4}},
        React.createElement("div",{style:{fontFamily:MONO,fontSize:9,color:"#99aabb",letterSpacing:3,marginBottom:2}},"HEX-"+String(ctx.hexId).padStart(3,"0")),
        React.createElement("div",{style:{fontFamily:ORB,fontSize:11,color:ctxAccent,letterSpacing:1}},(ctxData&&ctxData.name)||"UNCHARTED"),
        ctxData&&ctxData.type&&React.createElement("div",{style:{fontFamily:MONO,fontSize:9,color:ctxAccent,opacity:.6,marginTop:1}},TYPE_LABELS[ctxData.type]||ctxData.type.toUpperCase())
      ),
      React.createElement("div",{onClick:function(){var d=hexMap[ctx.hexId]||{};setForm({name:d.name||"HEX-"+String(ctx.hexId).padStart(3,"0"),type:d.type||"",notes:d.notes||"",ships:d.ships||[]});setEd(ctx.hexId);setCtx(null);setConfirmClear(false);},style:{padding:"7px 14px",cursor:"pointer",fontFamily:MONO,fontSize:10,color:"#cc88ff",letterSpacing:2}},"✎  EDIT HEX"),
      React.createElement("div",{style:{height:1,background:B2,margin:"3px 0"}}),
      [["COPY TILE","tile","#00FFD0"],["COPY TOKEN","token","#00FFD0"],["COPY BOTH","both","#00FFD0"]].map(function(r){return React.createElement("div",{key:r[0],onClick:function(){copyHex(ctx.hexId,r[1]);},style:{padding:"6px 14px",cursor:"pointer",fontFamily:MONO,fontSize:10,color:r[2],letterSpacing:1}},r[0]);}),
      React.createElement("div",{style:{height:1,background:B2,margin:"3px 0"}}),
      [["CUT TILE","tile","#FFD166"],["CUT TOKEN","token","#FFD166"],["CUT BOTH","both","#FFD166"]].map(function(r){return React.createElement("div",{key:r[0],onClick:function(){cutHex(ctx.hexId,r[1]);},style:{padding:"6px 14px",cursor:"pointer",fontFamily:MONO,fontSize:10,color:r[2],letterSpacing:1}},r[0]);}),
      cb&&React.createElement("div",{onClick:function(){pasteHex(ctx.hexId);},style:{padding:"6px 14px",cursor:"pointer",fontFamily:MONO,fontSize:10,color:"#cc88ff",letterSpacing:1}},"PASTE"+(cb.tile?" ["+cb.tile.toUpperCase()+"]":"")),
      React.createElement("div",{style:{height:1,background:B2,margin:"3px 0"}}),
      [["CLEAR TILE","tile"],["CLEAR TOKEN","token"],["CLEAR BOTH","both"]].map(function(r){return React.createElement("div",{key:r[0],onClick:function(){clearHex(ctx.hexId,r[1]);},style:{padding:"6px 14px",cursor:"pointer",fontFamily:MONO,fontSize:10,color:"#FF2060",letterSpacing:1}},r[0]);}),
      React.createElement("div",{onClick:function(){setCtx(null);},style:{padding:"6px 14px 3px",cursor:"pointer",fontFamily:MONO,fontSize:10,color:"#8899cc",letterSpacing:1}},"CANCEL")
    ),
    ed!==null&&React.createElement("div",{style:{position:"absolute",top:12,right:12,width:268,background:BG,border:"1px solid "+B3,borderRadius:8,padding:16,zIndex:20}},
      React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}},
        React.createElement("span",{style:{fontFamily:ORB,fontSize:11,color:"#cc88ff",letterSpacing:2}},"SCAN REPORT"),
        React.createElement("button",{onClick:function(){setEd(null);setConfirmClear(false);},style:{background:"transparent",border:"none",color:"#99aacc",cursor:"pointer",fontSize:18,lineHeight:1,padding:0}},"✕")
      ),
      React.createElement("input",{value:form.name,onChange:function(e){setForm(function(p){return Object.assign({},p,{name:e.target.value});});},placeholder:"Hex designation",style:iS}),
      React.createElement(HexTypeSelect,{value:form.type,onChange:function(v){setForm(function(p){return Object.assign({},p,{type:v});});},shipName:shipName}),
      React.createElement("textarea",{value:form.notes,onChange:function(e){setForm(function(p){return Object.assign({},p,{notes:e.target.value});});},placeholder:"Sensor data / field notes...",rows:4,style:{width:"100%",background:"transparent",border:"1px solid "+B1,borderRadius:4,color:"#99aacc",fontFamily:RAJ,fontSize:14,padding:"9px 12px",outline:"none",resize:"none",boxSizing:"border-box",lineHeight:1.7,marginBottom:8}}),
      React.createElement("label",{style:{display:"flex",alignItems:"center",gap:8,marginBottom:14,cursor:"pointer"}},
        React.createElement("select",{value:(form.ships&&form.ships[0])||"",onChange:function(e){var v=e.target.value;setForm(function(p){return Object.assign({},p,{ships:v?[v]:[]});});},style:{background:"#080810",border:"1px solid #FF206055",color:"#FF2060",fontFamily:MONO,fontSize:9,borderRadius:3,padding:"2px 6px",outline:"none"}},React.createElement("option",{value:""},"— NO SHIP TOKEN —"),React.createElement("option",{value:"seance"},"THE INCONCEIVABLE"),React.createElement("option",{value:"twinrotor"},"TWINROTOR HAULER"),React.createElement("option",{value:"snowstorm"},"SNOWSTORM DELTA"),React.createElement("option",{value:"epsilon"},"EPSILON INTERCEPTOR"),React.createElement("option",{value:"voyager"},"A-1 VOYAGER"),React.createElement("option",{value:"orionmoth"},"ORION MOTH"),React.createElement("option",{value:"eclipsewarden"},"ECLIPSE WARDEN"),React.createElement("option",{value:"",disabled:true},"── CLASS B/C ──"),React.createElement("option",{value:"vectorace"},"VECTOR ACE FIGHTER"),React.createElement("option",{value:"duskwing"},"DUSKWING"),React.createElement("option",{value:"smuggler"},"SMUGGLER SPEEDER"),React.createElement("option",{value:"scarab"},"SCARAB INTERCEPTOR"),React.createElement("option",{value:"mantis"},"VECTOR-7 MANTIS"),React.createElement("option",{value:"beluga"},"BELUGA TRANSPORTER"),React.createElement("option",{value:"",disabled:true},"── HEAVY ──"),React.createElement("option",{value:"starpredator"},"STARPREDATOR"),React.createElement("option",{value:"shell4"},"SHELL-4 TRANSPORTER"),React.createElement("option",{value:"stingray"},"STINGRAY FRONTIER"),React.createElement("option",{value:"edgecharger"},"EDGECHARGER W"),React.createElement("option",{value:"",disabled:true},"── TITANS ──"),React.createElement("option",{value:"theclaw"},"THE CLAW"),React.createElement("option",{value:"tarrasque"},"TARRASQUE TITAN")),
        React.createElement("span",{style:{fontFamily:MONO,fontSize:12,color:"#ccc"}},"SHIP IS HERE")
      ),
      React.createElement("div",{style:{display:"flex",gap:8}},
        React.createElement("button",{onClick:clear,style:{flex:1,padding:"10px",background:confirmClear?"#FF206033":"#FF206018",border:"1px solid "+(confirmClear?"#FF2060":"#FF2060aa"),color:"#FF2060",borderRadius:4,cursor:"pointer",fontFamily:MONO,fontSize:12,letterSpacing:2}},confirmClear?"CONFIRM?":"CLEAR"),
        React.createElement("button",{onClick:save,style:{flex:2,padding:"10px",background:"#7744cc18",border:"1px solid #9966cc",color:"#cc88ff",borderRadius:4,cursor:"pointer",fontFamily:MONO,fontSize:12,letterSpacing:2}},"TRANSMIT")
      )
    ),
    React.createElement(MapLegend,{gameState:gsForPanel,phase:phase}),
    toast.length>0&&React.createElement("div",{style:{position:"absolute",top:10,left:"50%",transform:"translateX(-50%)",zIndex:70,display:"flex",flexDirection:"column",gap:5,pointerEvents:"none",alignItems:"center"}},
      toast.map(function(t){return React.createElement("div",{key:t.id,style:{background:"rgba(6,6,20,0.95)",border:"1px solid "+t.color+"55",borderRadius:6,padding:"6px 16px",fontFamily:MONO,fontSize:11,color:t.color,letterSpacing:2,animation:"in .2s ease"}},t.msg);})
    ),
    cb&&React.createElement("div",{style:{position:"absolute",top:54,left:12,background:"rgba(6,6,20,0.9)",border:"1px solid #cc88ff33",borderRadius:6,padding:"5px 12px",zIndex:30,fontFamily:MONO,fontSize:9,color:"#cc88ff88",letterSpacing:1}},
      "CLIP: "+(cb.tile?cb.tile.toUpperCase():"—")+" | "+((cb.token&&cb.token.length)?"SHIP":"—")
    )
  );
}

// ── APP ────────────────────────────────────────────────────────────────────

function SidePanelDual({gs,tab,ctBrief,onCharChange}){
  const [open,setOpen]=React.useState(true);
  const [activeTab,setActiveTab]=React.useState("netrunner");
  const [hackerSel,setHackerSel]=React.useState("vela");
  const showOn=["MAP","CYBER","COMMS"];
  if(!showOn.includes(tab))return null;

  const showNetrunner=tab==="CYBER";
  const combatActive=ctBrief&&ctBrief.active;
  const round=(ctBrief&&ctBrief.round)||1;
  const mode=(ctBrief&&ctBrief.mode)||"ground";
  const enemies=(ctBrief&&ctBrief.enemies)||[];
  const coleHP=ctBrief&&ctBrief.coleHP!=null?ctBrief.coleHP:gs.cole.hp;
  const velaHP=ctBrief&&ctBrief.velaHP!=null?ctBrief.velaHP:gs.vela.hp;
  const coleEN=ctBrief&&ctBrief.coleEN!=null?ctBrief.coleEN:gs.cole.en;
  const velaEN=ctBrief&&ctBrief.velaEN!=null?ctBrief.velaEN:gs.vela.en;

  const hackerData={
    vela:{name:(gs.vela&&gs.vela.name)||"VELA",en:gs.vela.en||0,enMax:gs.vela.enMax||20,hp:gs.vela.hp||0,hpMax:gs.vela.hpMax||20,color:CB_NODE,label:"VELA // NETRUNNER"},
    cole:{name:(gs.cole&&gs.cole.name)||"COLE",en:gs.cole.en||0,enMax:gs.cole.enMax||20,hp:gs.cole.hp||0,hpMax:gs.cole.hpMax||20,color:"#FFD166",label:"COLE // MUSCLE"}
  };
  const hacker=hackerData[hackerSel]||hackerData.vela;
  const charData=gs[hackerSel]||gs.vela;
  const adj=(key,d)=>{if(!onCharChange)return;const cur=charData[key]||0;const max=charData[key+"Max"]||20;onCharChange(hackerSel,key,Math.max(0,Math.min(max,cur+d)));};
  const memItems=(charData.memory||[]).filter(m=>m);
  const cyberItems=(charData.cybertech||[]).filter(c=>c);

  const CT_ACC="#FF6B35";
  const NET_ACC=hacker.color;
  const panelAcc=activeTab==="netrunner"?NET_ACC:CT_ACC;

  // Collapsed label bar
  const labelTxt = showNetrunner
    ? (open ? (activeTab==="netrunner"?hacker.label:"⚔ TACTICAL") + " ▸" : "⊕ ◂")
    : (open ? (combatActive ? ("⚔ R"+round) : "⚔ TACTICAL") + " ▸" : "⚔ ◂");

  return React.createElement("div",{style:{position:"fixed",right:0,top:"50%",transform:"translateY(-50%)",zIndex:20,display:"flex",alignItems:"stretch",pointerEvents:"auto"}},

    // ── collapse toggle bar ────────────────────────────────────
    React.createElement("div",{
      onClick:()=>setOpen(!open),
      style:{writingMode:"vertical-rl",background:panelAcc+"22",border:"1px solid "+panelAcc+(combatActive?"cc":"88"),borderRight:open?"none":"1px solid "+panelAcc+(combatActive?"cc":"88"),color:panelAcc,fontFamily:ORB,fontSize:7,letterSpacing:3,padding:"14px 7px",cursor:"pointer",userSelect:"none",display:"flex",alignItems:"center",justifyContent:"center",boxSizing:"border-box",textShadow:"0 0 8px "+panelAcc+(combatActive?"cc":"88"),boxShadow:combatActive?"-2px 0 12px "+panelAcc+"44":"none",transition:"all .3s"}
    },labelTxt),

    // ── expanded panel ────────────────────────────────────────
    open&&React.createElement("div",{style:{width:252,height:430,boxSizing:"border-box",background:"#03070cfa",border:"1px solid "+panelAcc+"cc",borderLeft:"none",display:"flex",flexDirection:"column",boxShadow:"inset 0 0 50px "+panelAcc+"0d, -4px 0 20px "+panelAcc+"22",transition:"border-color .3s",overflow:"hidden"}},

      // ── tab selector (CYBER only) ──────────────────────────
      showNetrunner&&React.createElement("div",{style:{display:"flex",borderBottom:"1px solid "+panelAcc+"44",flexShrink:0}},
        [["netrunner","NETRUNNER"],["tactical","TACTICAL"]].map(([id,label])=>{
          const a=activeTab===id;
          const acc=id==="netrunner"?NET_ACC:CT_ACC;
          return React.createElement("button",{key:id,onClick:()=>setActiveTab(id),style:{flex:1,padding:"6px 0",background:a?acc+"1a":"transparent",border:"none",borderBottom:a?"2px solid "+acc:"2px solid transparent",color:a?acc:"#8899cc",fontFamily:MONO,fontSize:8,letterSpacing:2,cursor:"pointer",transition:"all .2s"}},label);
        })
      ),

      // ── NETRUNNER pane ────────────────────────────────────
      (activeTab==="netrunner"&&showNetrunner)&&React.createElement("div",{style:{padding:"10px 12px",flex:1,overflowY:"auto",minHeight:0}},
        // hacker selector
        React.createElement("div",{style:{display:"flex",gap:4,marginBottom:10}},
          ["vela","cole"].map(k=>{
            const hd=hackerData[k],a=hackerSel===k;
            return React.createElement("button",{key:k,onClick:()=>setHackerSel(k),style:{flex:1,padding:"3px 0",background:a?hd.color+"22":"transparent",border:"1px solid "+(a?hd.color:hd.color+"44"),color:a?hd.color:hd.color+"55",fontFamily:ORB,fontSize:7,letterSpacing:2,cursor:"pointer",textShadow:a?"0 0 6px "+hd.color+"88":"none",transition:"all .2s"}},hd.name);
          })
        ),
        // label
        React.createElement("div",{style:{fontFamily:MONO,fontSize:7,letterSpacing:2,color:NET_ACC,textShadow:"0 0 10px "+NET_ACC+",0 0 22px "+NET_ACC+"55",paddingBottom:8,marginBottom:8,borderBottom:"1px solid "+NET_ACC+"55"}},hacker.label),
        // HP / EN bars
        ["hp","en"].map(key=>{
          const label=key==="hp"?"HEALTH":"ENERGY";
          const val=charData[key]||0,max=charData[key+"Max"]||20;
          const pct=Math.min(100,Math.round(100*val/max));
          const c=key==="hp"?CB_NORM:CB_ACC;
          return React.createElement("div",{key:key,style:{marginBottom:9}},
            React.createElement("div",{style:{display:"flex",justifyContent:"space-between",fontFamily:MONO,fontSize:7,color:c,marginBottom:3,letterSpacing:2,textShadow:"0 0 6px "+c+"99"}},
              React.createElement("span",null,label),React.createElement("span",null,val+"/"+max)
            ),
            React.createElement("div",{style:{height:3,background:NET_ACC+"1a",borderRadius:2,overflow:"hidden",marginBottom:5}},
              React.createElement("div",{style:{height:"100%",width:pct+"%",background:c,boxShadow:"0 0 8px "+c+",0 0 18px "+c+"55",borderRadius:2,transition:"width .3s"}})
            ),
            React.createElement("div",{style:{display:"flex",gap:3}},
              [-5,-1,1,5].map(d=>React.createElement("button",{key:d,onClick:()=>adj(key,d),style:{flex:1,padding:"3px 0",background:"transparent",border:"1px solid "+NET_ACC+"66",color:NET_ACC,fontFamily:MONO,fontSize:9,cursor:"pointer",borderRadius:2,textShadow:"0 0 5px "+NET_ACC+"99",transition:"all .15s"}},d>0?"+"+d:d))
            )
          );
        }),
        // memory
        memItems.length>0&&React.createElement("div",{style:{borderTop:"1px solid "+CB_NORM+"44",paddingTop:8,marginTop:4}},
          React.createElement("div",{style:{fontFamily:MONO,fontSize:7,letterSpacing:2,color:NET_ACC,marginBottom:5}},"MEMORY"),
          React.createElement("div",{style:{display:"flex",flexDirection:"column",gap:2}},memItems.map((m,i)=>{const s=m.indexOf(" — ")>-1?m.split(" — ")[0]:m;return React.createElement("div",{key:i,style:{fontFamily:MONO,fontSize:8,color:NET_ACC+"99",lineHeight:1.5}},s);}))
        ),
        // cybertech
        cyberItems.length>0&&React.createElement("div",{style:{borderTop:"1px solid "+CB_NORM+"44",paddingTop:8,marginTop:4}},
          React.createElement("div",{style:{fontFamily:MONO,fontSize:7,letterSpacing:2,color:"#cc88ff",marginBottom:5}},"CYBERTECH"),
          React.createElement("div",{style:{display:"flex",flexDirection:"column",gap:2}},cyberItems.map((c,i)=>{const s=c.indexOf(" — ")>-1?c.split(" — ")[0]:c;return React.createElement("div",{key:i,style:{fontFamily:MONO,fontSize:8,color:"#cc88ff99",lineHeight:1.5}},s);}))
        )
      ),

      // ── TACTICAL pane ────────────────────────────────────
      (activeTab==="tactical"||(activeTab==="netrunner"&&!showNetrunner)||(!showNetrunner))&&React.createElement("div",{style:{padding:"10px 12px",flex:1,overflowY:"auto",minHeight:0}},
        // header
        React.createElement("div",{style:{fontFamily:MONO,fontSize:7,letterSpacing:2,color:CT_ACC,textShadow:combatActive?"0 0 10px "+CT_ACC+",0 0 22px "+CT_ACC+"55":"none",paddingBottom:8,marginBottom:8,borderBottom:"1px solid "+CT_ACC+"55",display:"flex",justifyContent:"space-between",alignItems:"center"}},
          React.createElement("span",null,combatActive?("⚔ ROUND "+round):"⚔ TACTICAL"),
          React.createElement("span",{style:{fontSize:9,color:combatActive?"#FF2060":"#7788bb",animation:combatActive?"tactPulse 1.5s ease-in-out infinite":"none",letterSpacing:1}},combatActive?"LIVE":"IDLE")
        ),

        !combatActive&&React.createElement("div",{style:{fontFamily:MONO,fontSize:8,color:"#7788bb",textAlign:"center",padding:"20px 0",letterSpacing:1,lineHeight:2.2}},"NO ACTIVE\nCOMBAT\n\nGO TO COMBAT\nTAB TO BEGIN"),

        combatActive&&React.createElement(React.Fragment,null,
          // mode badge
          React.createElement("div",{style:{fontFamily:MONO,fontSize:7,color:CT_ACC+"aa",marginBottom:8,letterSpacing:1}},mode==="ship"?"⟁ SHIP COMBAT":"⚔ GROUND COMBAT"),
          // player HP bars
          [["COLE",coleHP,gs.cole.hpMax||20,coleEN,gs.cole.enMax||20,"#FFD166"],
           ["VELA",velaHP,gs.vela.hpMax||20,velaEN,gs.vela.enMax||20,"#FF2060"]].map(([n,hp,hpMax,en,enMax,c])=>{
            const hpPct=Math.max(0,Math.min(100,(hp||0)/hpMax*100));
            const enPct=Math.max(0,Math.min(100,(en||0)/enMax*100));
            const crit=hpPct<=25;
            return React.createElement("div",{key:n,style:{marginBottom:10,padding:"7px 8px",background:c+"0a",border:"1px solid "+c+(crit?"88":"44"),borderRadius:3}},
              React.createElement("div",{style:{display:"flex",justifyContent:"space-between",fontFamily:MONO,fontSize:7,color:crit?"#FF2060":c,marginBottom:4,letterSpacing:1}},
                React.createElement("span",{style:{textShadow:"0 0 6px "+c+"88"}},n),
                React.createElement("span",null,(hp||0)+"/"+hpMax)
              ),
              React.createElement("div",{style:{height:3,background:"#1a1a2e",borderRadius:2,overflow:"hidden",marginBottom:3}},
                React.createElement("div",{style:{width:hpPct+"%",height:"100%",background:crit?"#FF2060":c,boxShadow:"0 0 6px "+(crit?"#FF2060":c),transition:"width .3s"}})
              ),
              React.createElement("div",{style:{height:2,background:"#1a1a2e",borderRadius:1,overflow:"hidden"}},
                React.createElement("div",{style:{width:enPct+"%",height:"100%",background:"#aaaaff55",transition:"width .3s"}})
              )
            );
          }),
          // enemies
          enemies.length>0&&React.createElement("div",{style:{borderTop:"1px solid "+CT_ACC+"33",paddingTop:8,marginTop:4}},
            React.createElement("div",{style:{fontFamily:MONO,fontSize:7,letterSpacing:2,color:"#FF6080",marginBottom:6}},
              "ENEMIES ["+enemies.filter(e=>e.hp>0).length+"/"+enemies.length+"]"
            ),
            enemies.slice(0,5).map((e,i)=>{
              const pct=Math.max(0,Math.min(100,(e.hp||0)/(e.hpMax||10)*100));
              const dead=(e.hp||0)<=0;
              return React.createElement("div",{key:i,style:{marginBottom:5,opacity:dead?0.35:1}},
                React.createElement("div",{style:{fontFamily:MONO,fontSize:7,color:dead?"#FF2060":"#FF8080",marginBottom:2,letterSpacing:1}},
                  (e.name||"ENEMY")+(dead?" ✕":"")
                ),
                !dead&&React.createElement("div",{style:{height:3,background:"#1a1a2e",borderRadius:2,overflow:"hidden",boxShadow:pct<=25?"0 0 4px #FF206044":"none"}},
                  React.createElement("div",{style:{width:pct+"%",height:"100%",background:pct<=25?"#FF2060":"#FF4060",transition:"width .3s"}})
                )
              );
            })
          )
        )
      )
    )
  );
}



const FACTION_ICONS={
  corsair: (sz=16)=>React.createElement("svg",{width:sz,height:sz*1080/700,viewBox:"0 0 700 1080",fill:"currentColor",style:{display:"inline-block",flexShrink:0}},
    React.createElement("g",{transform:"translate(0,1080) scale(0.1,-0.1)"},
      React.createElement("path",{d:"M508 9592 l-28 -3 0 -3162 0 -3162 223 -201 c122 -110 623 -562 1112 -1005 1581 -1428 1677 -1514 1685 -1514 6 0 214 184 425 376 51 47 668 604 740 668 21 20 62 57 90 82 27 26 102 93 165 149 63 57 133 120 155 140 22 21 69 64 105 96 36 32 106 94 155 139 89 81 707 640 775 700 91 82 270 244 310 282 25 23 57 51 73 63 l27 21 0 3164 0 3163 -27 6 c-31 6 -5942 4 -5985 -2z"}),
      React.createElement("path",{d:"M3756 7371 c-4 -5 4 -7 16 -4 18 4 20 2 8 -5 -11 -8 -4 -13 33 -23 26 -6 47 -15 47 -19 0 -5 10 -6 23 -3 16 4 19 2 8 -5 -11 -8 -5 -13 25 -21 21 -6 45 -11 52 -11 7 0 10 -4 7 -10 -4 -6 1 -7 11 -3 11 4 15 3 10 -5 -4 -7 8 -15 34 -22 22 -6 38 -15 35 -20 -3 -5 13 -14 35 -20 22 -6 40 -15 40 -20 0 -5 11 -12 25 -16 14 -3 25 -10 25 -16 0 -5 5 -6 10 -3 6 3 10 2 10 -4 0 -6 11 -13 25 -17 14 -3 25 -11 25 -17 0 -6 3 -8 6 -4 6 6 24 -6 52 -35 9 -10 22 -18 29 -18 7 0 22 -8 32 -17 44 -40 49 -43 54 -30 3 7 6 4 6 -5 1 -10 8 -18 16 -18 8 0 15 -5 15 -12 0 -6 3 -9 6 -5 4 3 22 -10 40 -30 19 -20 34 -33 34 -29 0 4 7 0 16 -8 8 -9 23 -16 32 -16 15 0 15 -2 2 -10 -13 -9 -13 -10 0 -11 8 -1 18 -1 23 0 4 0 7 -6 7 -14 0 -8 7 -15 15 -15 8 0 15 -4 15 -10 0 -17 58 -70 64 -57 2 7 5 4 5 -5 1 -10 8 -18 16 -18 8 0 15 -7 15 -15 0 -8 5 -15 12 -15 6 0 8 -3 5 -7 -4 -3 5 -16 18 -29 14 -13 25 -28 25 -34 0 -5 4 -10 9 -10 5 0 13 -9 16 -21 4 -11 9 -18 12 -15 7 7 32 -17 26 -26 -2 -5 1 -8 6 -8 6 0 11 -7 11 -15 0 -8 5 -15 11 -15 5 0 7 -5 3 -12 -4 -6 -3 -9 2 -6 11 7 35 -17 27 -26 -4 -3 -1 -6 5 -6 7 0 12 -7 12 -15 0 -8 5 -15 11 -15 5 0 7 -4 4 -10 -3 -5 -1 -10 4 -10 6 0 11 -7 11 -15 0 -8 5 -15 11 -15 5 0 7 -4 4 -10 -3 -5 -2 -10 3 -10 6 0 13 -11 16 -25 4 -14 10 -25 15 -25 5 0 7 -10 3 -22 -3 -13 -1 -19 5 -15 6 4 13 0 17 -8 3 -8 1 -15 -5 -15 -6 0 -3 -7 5 -16 9 -8 16 -22 16 -30 0 -8 5 -14 11 -14 5 0 7 -4 4 -10 -3 -5 0 -10 7 -10 9 0 9 -3 -2 -10 -12 -8 -12 -10 -1 -10 8 0 11 -3 8 -7 -4 -3 -2 -12 4 -19 6 -8 9 -21 5 -29 -3 -8 -1 -15 4 -15 5 0 7 -9 5 -20 -2 -11 0 -20 6 -20 5 0 7 -11 3 -25 -4 -15 -2 -25 4 -25 7 0 8 -10 2 -30 -6 -21 -5 -30 3 -30 7 0 6 -4 -3 -10 -9 -6 -10 -10 -3 -10 8 0 9 -9 2 -32 -12 -42 -11 -57 1 -38 7 10 10 11 10 2 0 -7 -7 -15 -16 -19 -13 -5 -13 -7 -2 -14 10 -7 11 -9 0 -9 -7 0 -10 -4 -7 -10 3 -5 1 -10 -6 -10 -6 0 -9 -8 -6 -20 3 -11 1 -20 -3 -20 -5 0 -11 -14 -15 -31 -4 -17 -13 -33 -21 -36 -7 -2 -16 -13 -19 -24 -4 -11 -11 -17 -16 -14 -5 4 -9 -3 -9 -14 0 -12 -7 -21 -15 -21 -8 0 -15 -7 -15 -15 0 -8 -7 -15 -15 -15 -8 0 -15 -5 -15 -11 0 -5 -4 -7 -10 -4 -5 3 -10 1 -10 -4 0 -6 -7 -11 -15 -11 -8 0 -15 -5 -15 -11 0 -5 -4 -7 -10 -4 -5 3 -10 1 -10 -4 0 -6 -7 -11 -15 -11 -8 0 -15 -8 -15 -17 0 -15 -2 -16 -10 -3 -6 9 -10 10 -10 3 0 -6 -9 -10 -20 -8 -13 3 -18 0 -14 -7 5 -7 0 -9 -12 -6 -21 5 -47 -15 -36 -28 4 -5 1 -4 -6 2 -10 9 -25 8 -59 -2 -25 -8 -57 -12 -70 -10 -14 3 -21 1 -17 -6 4 -7 -4 -8 -25 -3 -17 4 -31 3 -31 -2 0 -4 -11 -8 -25 -8 -14 0 -25 5 -25 10 0 6 -5 3 -10 -5 -9 -13 -10 -13 -10 0 0 13 -1 13 -10 0 -5 -8 -10 -10 -10 -5 0 6 -11 10 -24 10 -13 0 -22 -3 -19 -7 2 -5 -3 -8 -12 -8 -9 0 -14 3 -12 8 3 4 -12 8 -33 8 -31 2 -36 -1 -27 -11 6 -6 19 -10 29 -7 10 2 18 -1 18 -7 0 -7 5 -9 10 -6 6 3 10 0 10 -7 0 -9 3 -9 10 2 7 11 10 11 10 2 0 -7 5 -10 10 -7 6 3 10 0 10 -7 0 -9 3 -9 10 2 5 8 10 10 10 5 0 -6 10 -11 23 -12 12 -1 59 -10 104 -22 45 -11 89 -18 96 -15 8 3 34 0 58 -5 24 -6 45 -6 47 -1 2 4 19 4 39 -2 27 -7 38 -7 44 4 5 7 9 8 9 2 0 -6 25 -10 64 -10 35 1 62 5 59 10 -3 4 9 5 26 1 19 -4 31 -3 31 4 0 6 7 8 16 4 9 -3 20 0 25 8 5 8 9 9 9 3 0 -13 143 23 148 37 2 5 8 7 13 3 5 -3 9 0 9 5 0 6 7 11 15 11 8 0 15 5 15 11 0 5 5 7 10 4 6 -3 10 -1 10 4 0 6 7 11 15 11 8 0 15 8 16 18 0 10 3 12 6 5 5 -14 73 47 73 66 0 7 4 10 9 6 5 -3 12 3 16 14 3 11 12 22 20 25 8 3 15 14 15 25 0 11 7 26 15 34 11 12 12 17 2 20 -6 3 -3 6 8 6 17 1 17 3 5 11 -11 7 -11 10 -2 10 7 0 10 5 7 10 -3 6 0 10 7 10 9 0 9 3 -2 10 -11 7 -11 10 -2 10 7 0 10 4 7 10 -3 5 -1 28 5 51 9 33 9 44 -2 50 -7 5 -8 9 -3 9 6 0 10 11 10 25 0 14 -3 25 -6 25 -4 0 -6 18 -5 40 0 23 -4 44 -10 48 -6 4 -10 15 -8 25 1 9 -2 17 -7 17 -4 0 -6 7 -3 15 4 8 1 21 -5 29 -6 7 -8 16 -4 19 3 4 1 7 -5 7 -6 0 -14 16 -18 35 -3 19 -10 35 -16 35 -5 0 -6 5 -2 12 4 7 3 8 -4 4 -8 -5 -12 0 -12 13 0 11 -7 26 -15 34 -8 8 -11 17 -8 20 3 3 -2 13 -11 22 -9 9 -16 23 -16 31 0 8 -4 14 -9 14 -5 0 -13 9 -16 20 -4 11 -10 18 -15 15 -4 -2 -10 9 -14 26 -3 17 -9 28 -13 26 -10 -6 -34 19 -26 27 4 3 1 6 -5 6 -7 0 -12 7 -12 15 0 8 -7 15 -15 15 -8 0 -15 7 -15 15 0 8 -5 15 -11 15 -5 0 -7 5 -4 10 3 6 1 10 -4 10 -6 0 -11 7 -11 15 0 8 -7 15 -15 15 -8 0 -15 5 -15 12 0 6 -22 33 -50 59 -27 26 -50 52 -50 58 0 6 -7 11 -15 11 -8 0 -15 5 -15 11 0 5 -3 8 -7 6 -10 -6 -34 19 -26 27 4 3 1 6 -5 6 -6 0 -24 14 -41 31 -17 17 -31 28 -31 24 0 -3 -6 0 -14 7 -8 7 -12 16 -10 20 2 4 -5 9 -16 13 -11 3 -20 12 -20 18 0 7 -4 6 -10 -3 -8 -13 -10 -12 -10 3 0 9 -7 17 -15 17 -8 0 -15 7 -15 15 0 14 -12 20 -33 16 -5 -1 -6 3 -2 9 3 5 -2 13 -11 17 -10 3 -25 14 -35 22 -42 38 -47 41 -52 28 -3 -7 -6 -4 -6 6 -1 9 -8 17 -16 17 -8 0 -15 5 -15 12 0 6 -3 9 -6 5 -6 -6 -24 6 -52 36 -9 9 -24 17 -34 17 -10 0 -18 5 -18 11 0 5 -4 7 -10 4 -5 -3 -10 -2 -10 4 0 6 -11 13 -25 17 -14 3 -25 10 -25 16 0 5 -4 6 -10 3 -5 -3 -10 -2 -10 4 0 6 -11 13 -25 17 -14 3 -25 10 -25 16 0 5 -4 6 -10 3 -5 -3 -10 0 -10 7 0 9 -3 9 -10 -2 -8 -13 -10 -12 -10 3 0 10 -8 17 -21 17 -13 0 -18 4 -13 13 4 6 4 9 0 5 -9 -7 -66 47 -66 62 0 6 -5 10 -12 10 -6 0 -8 3 -5 7 4 3 -5 17 -19 30 -14 12 -20 23 -14 23 7 0 5 7 -4 16 -9 8 -16 22 -16 30 0 8 -4 14 -10 14 -5 0 -6 7 -3 17 4 10 2 14 -4 10 -7 -4 -16 13 -23 44 -9 37 -15 47 -22 38 -6 -9 -7 -3 -3 19 4 21 3 32 -5 32 -6 0 -8 5 -5 10 3 6 1 10 -6 10 -6 0 -10 10 -7 23 2 13 -2 29 -10 36 -12 11 -12 15 0 22 8 5 9 9 2 9 -7 0 -20 32 -29 70 -13 51 -22 70 -34 70 -14 0 -14 -2 -1 -10z"}),
      React.createElement("path",{d:"M1910 6445 c0 -5 -15 -11 -32 -12 -69 -3 -98 -8 -98 -18 0 -5 -5 -3 -10 5 -6 9 -10 10 -10 3 0 -6 -9 -10 -20 -8 -13 3 -18 0 -14 -7 5 -7 0 -9 -14 -6 -12 4 -22 2 -22 -4 0 -6 -9 -8 -20 -5 -11 3 -20 1 -20 -4 0 -5 -7 -9 -15 -9 -8 0 -15 -5 -15 -11 0 -5 -4 -7 -10 -4 -5 3 -10 1 -10 -5 0 -6 -4 -9 -8 -6 -5 3 -20 -5 -33 -17 -13 -12 -25 -20 -26 -17 -1 3 -11 -3 -22 -12 -11 -9 -23 -13 -28 -10 -4 4 -5 3 -1 -2 4 -4 -9 -24 -29 -42 -20 -19 -32 -34 -28 -34 4 0 -4 -11 -18 -24 -18 -16 -22 -26 -14 -30 9 -3 8 -8 -4 -18 -34 -29 -73 -238 -44 -238 5 0 3 -5 -5 -10 -8 -5 -10 -10 -5 -10 6 0 10 -12 10 -27 0 -42 36 -173 47 -173 5 0 6 -4 3 -10 -3 -5 -1 -10 4 -10 6 0 11 -6 11 -14 0 -8 6 -17 13 -19 8 -4 8 -6 0 -6 -13 -1 6 -61 20 -61 4 0 5 -4 2 -10 -3 -5 -1 -10 4 -10 6 0 11 -7 11 -15 0 -8 5 -15 12 -15 6 0 9 -3 5 -6 -8 -8 16 -33 25 -27 4 2 5 -3 2 -11 -3 -9 1 -23 10 -31 9 -9 16 -23 16 -31 0 -8 5 -14 12 -14 6 0 8 -3 5 -7 -4 -3 5 -16 18 -29 14 -13 25 -28 25 -34 0 -5 4 -10 9 -10 5 0 13 -9 16 -20 4 -11 9 -18 13 -16 10 5 32 -20 25 -28 -4 -3 -1 -6 5 -6 7 0 12 -4 12 -10 0 -18 88 -101 93 -88 3 7 6 3 6 -10 1 -12 8 -25 16 -28 8 -4 15 -12 15 -20 0 -8 7 -14 15 -14 8 0 15 -8 16 -17 0 -10 3 -13 6 -6 3 10 7 10 18 0 7 -7 11 -15 8 -19 -2 -5 0 -8 6 -8 5 0 23 -14 40 -31 17 -17 31 -28 31 -24 0 4 16 -10 35 -31 19 -20 35 -34 35 -30 0 4 14 -6 31 -23 17 -17 40 -31 52 -32 21 0 21 -1 2 -9 -19 -8 -19 -9 2 -9 12 -1 35 -15 52 -32 17 -17 31 -28 31 -24 0 4 7 -1 16 -9 8 -9 24 -16 35 -16 11 0 18 -4 15 -9 -3 -5 8 -14 24 -21 17 -7 30 -16 30 -20 0 -4 11 -11 25 -14 14 -4 25 -11 25 -17 0 -6 5 -7 10 -4 6 3 10 1 10 -6 0 -6 8 -9 20 -6 11 3 18 2 16 -1 -2 -4 2 -13 10 -20 8 -7 14 -10 14 -7 0 4 7 -1 16 -9 8 -9 24 -16 35 -16 13 0 18 -4 13 -12 -4 -7 -4 -10 1 -6 4 4 14 0 23 -8 12 -13 16 -13 23 -2 6 9 9 10 9 1 0 -7 15 -17 33 -22 22 -6 26 -10 12 -11 -15 -1 -13 -4 10 -11 17 -6 38 -12 49 -14 10 -2 23 -10 30 -18 11 -14 105 -47 133 -47 8 0 12 -4 9 -9 -6 -9 76 -37 177 -62 26 -6 47 -15 47 -19 0 -5 9 -6 20 -3 12 3 20 0 20 -6 0 -7 5 -9 10 -6 6 3 10 0 10 -7 0 -9 3 -9 10 2 6 10 10 11 10 2 0 -6 3 -11 8 -11 4 1 9 0 12 -1 16 -6 50 -5 50 2 0 4 -6 8 -12 8 -10 0 -10 2 0 9 9 6 -1 12 -35 21 -26 7 -51 14 -55 15 -5 2 -13 3 -19 4 -5 0 -8 5 -4 11 5 8 -70 36 -87 32 -5 -1 -8 6 -8 15 0 15 -2 16 -10 3 -7 -10 -10 -11 -10 -2 0 7 -11 17 -25 22 -14 5 -25 15 -25 22 0 9 -3 8 -10 -2 -8 -12 -10 -12 -10 -1 0 8 -3 11 -7 8 -3 -4 -16 4 -29 18 -15 16 -24 20 -27 12 -4 -9 -6 -9 -6 1 -1 7 -5 10 -11 7 -5 -3 -10 -2 -10 4 0 5 -9 13 -20 16 -11 4 -18 11 -15 16 4 5 -3 9 -14 9 -12 0 -21 5 -21 12 0 6 -3 9 -6 5 -3 -3 -17 6 -30 20 -13 14 -24 23 -24 19 0 -4 -7 0 -16 8 -8 9 -25 16 -37 17 -21 0 -21 1 -2 9 19 8 19 9 -2 9 -12 1 -35 14 -51 31 -20 20 -32 26 -35 17 -4 -9 -6 -9 -6 1 -1 17 -38 52 -56 52 -8 0 -15 7 -15 15 0 8 -7 15 -15 15 -8 0 -15 7 -15 15 0 8 -7 15 -15 15 -8 0 -15 7 -15 15 0 8 -9 15 -20 15 -11 0 -20 7 -20 15 0 8 -7 15 -15 15 -8 0 -15 7 -15 15 0 8 -7 15 -15 15 -8 0 -15 7 -15 15 0 9 -10 15 -22 16 -13 0 -18 3 -11 6 13 5 -32 53 -50 53 -6 0 -7 3 -4 6 4 4 -9 22 -28 40 -19 18 -35 37 -35 43 0 6 -7 11 -15 11 -8 0 -15 7 -15 15 0 8 -5 15 -11 15 -5 0 -7 5 -4 10 3 6 1 10 -4 10 -6 0 -11 7 -11 15 0 8 -8 15 -17 15 -14 0 -15 2 -4 9 11 7 9 10 -8 16 -12 3 -19 11 -16 16 4 5 1 9 -4 9 -6 0 -11 7 -11 15 0 8 -5 15 -12 15 -6 0 -9 3 -5 6 8 8 -16 33 -25 27 -4 -2 -5 3 -2 11 3 9 -1 23 -10 31 -9 9 -16 23 -16 31 0 8 -5 14 -11 14 -5 0 -7 5 -4 10 3 6 1 10 -4 10 -6 0 -11 7 -11 15 0 8 -5 15 -11 15 -5 0 -7 5 -4 10 3 6 2 10 -4 10 -5 0 -8 9 -6 20 3 13 0 18 -7 14 -7 -5 -9 0 -6 14 4 12 3 22 -2 22 -4 0 -11 16 -14 35 -4 19 -10 35 -14 35 -6 0 -12 39 -16 108 0 12 -5 22 -11 22 -5 0 -3 5 5 10 9 6 10 10 3 10 -8 0 -9 9 -3 29 5 19 5 31 -2 33 -6 2 -6 19 3 48 13 47 17 61 22 83 10 38 20 57 28 52 5 -4 9 3 9 14 0 11 7 27 16 35 8 9 12 16 8 16 -3 0 17 23 45 50 28 28 58 50 66 50 8 0 15 4 15 10 0 5 11 12 25 16 14 3 25 10 25 16 0 5 5 6 10 3 6 -3 10 -2 10 4 0 6 16 13 35 17 19 3 35 10 35 16 0 5 5 6 12 2 7 -5 8 -3 3 6 -6 9 0 11 24 5 18 -4 31 -3 31 3 0 6 9 8 20 5 11 -3 20 -1 20 5 0 6 10 8 22 4 11 -3 19 -1 16 4 -4 5 9 9 28 9 19 0 34 -4 34 -10 0 -5 5 -3 10 5 5 8 10 11 10 5 0 -5 5 -3 10 5 9 13 10 13 10 0 0 -13 1 -13 10 0 5 8 10 11 10 5 0 -8 61 -12 80 -5 3 1 13 2 23 1 9 -1 17 4 17 12 0 10 -23 20 -65 31 -75 19 -78 19 -71 7 4 -5 -3 -7 -14 -4 -11 3 -20 9 -20 13 0 5 -9 6 -20 3 -12 -3 -20 0 -20 6 0 7 -4 9 -10 6 -5 -3 -34 1 -65 9 -34 9 -55 10 -55 4 0 -6 -11 -7 -27 -3 -45 12 -203 13 -203 1 0 -6 -5 -4 -10 4 -5 8 -10 11 -10 5z"})
    )
  ),
  // Placeholder icons for factions without SVGs yet — clean geometric shapes
  warg: (sz=16)=>React.createElement("svg",{width:sz,height:sz,viewBox:"0 0 16 16",fill:"currentColor",style:{display:"inline-block",flexShrink:0}},
    React.createElement("path",{d:"M8 1 L15 13 H1 Z M8 4 L12.5 12 H3.5 Z",fillRule:"evenodd"})
  ),
  medusa: (sz=16)=>React.createElement("svg",{width:sz,height:sz,viewBox:"0 0 20 20",fill:"none",stroke:"currentColor",style:{display:"inline-block",flexShrink:0}},
    React.createElement("ellipse",{cx:10,cy:11,rx:5,ry:6,strokeWidth:1.4}),
    React.createElement("ellipse",{cx:10,cy:10,rx:3,ry:2.5,fill:"currentColor",fillOpacity:0.2,strokeWidth:0}),
    React.createElement("circle",{cx:8.2,cy:10,r:0.9,fill:"currentColor",stroke:"none"}),
    React.createElement("circle",{cx:11.8,cy:10,r:0.9,fill:"currentColor",stroke:"none"}),
    React.createElement("path",{d:"M8.5 13 Q10 14.2 11.5 13",strokeWidth:1,strokeLinecap:"round"}),
    React.createElement("path",{d:"M7 5.5 Q6 3 7.5 2 Q6.5 4 8 4.5",strokeWidth:1,strokeLinecap:"round",fill:"none"}),
    React.createElement("path",{d:"M10 5 Q10 2.5 11 1.5 Q10.5 3.5 11.5 4.5",strokeWidth:1,strokeLinecap:"round",fill:"none"}),
    React.createElement("path",{d:"M13 5.5 Q14 3 12.5 2 Q13.5 4 12 4.5",strokeWidth:1,strokeLinecap:"round",fill:"none"}),
    React.createElement("path",{d:"M5.5 7 Q3.5 5.5 4 4 Q4.5 6 6 6.5",strokeWidth:1,strokeLinecap:"round",fill:"none"}),
    React.createElement("path",{d:"M14.5 7 Q16.5 5.5 16 4 Q15.5 6 14 6.5",strokeWidth:1,strokeLinecap:"round",fill:"none"}),
    React.createElement("path",{d:"M6 17.5 Q5 19 6.5 19.5",strokeWidth:1,strokeLinecap:"round",fill:"none"}),
    React.createElement("path",{d:"M14 17.5 Q15 19 13.5 19.5",strokeWidth:1,strokeLinecap:"round",fill:"none"})
  ),
  isf: (sz=16)=>React.createElement("svg",{width:sz,height:sz,viewBox:"0 0 16 16",fill:"currentColor",style:{display:"inline-block",flexShrink:0}},
    React.createElement("path",{d:"M8 1 L14 4 V8 C14 12 8 15 8 15 C8 15 2 12 2 8 V4 Z M8 3.5 L12 6 V8 C12 11 8 13.5 8 13.5 C8 13.5 4 11 4 8 V6 Z",fillRule:"evenodd"})
  ),
  synth: (sz=16)=>React.createElement("svg",{width:sz,height:sz,viewBox:"0 0 20 20",fill:"none",stroke:"currentColor",style:{display:"inline-block",flexShrink:0}},
    React.createElement("circle",{cx:10,cy:10,r:8,strokeWidth:1.6}),
    React.createElement("line",{x1:4.3,y1:4.3,x2:15.7,y2:15.7,strokeWidth:1.4}),
    React.createElement("line",{x1:15.7,y1:4.3,x2:4.3,y2:15.7,strokeWidth:1.4}),
    React.createElement("line",{x1:3.5,y1:3.5,x2:16.5,y2:16.5,strokeWidth:0.6,strokeOpacity:0.5}),
    React.createElement("line",{x1:16.5,y1:3.5,x2:3.5,y2:16.5,strokeWidth:0.6,strokeOpacity:0.5}),
    React.createElement("path",{d:"M3.5 10 Q10 4.5 16.5 10 Q10 15.5 3.5 10 Z",strokeWidth:1.4,fill:"currentColor",fillOpacity:0.15}),
    React.createElement("circle",{cx:10,cy:10,r:2.8,strokeWidth:1.2}),
    React.createElement("circle",{cx:10,cy:10,r:1.2,fill:"currentColor",stroke:"none"})
  ),
  alien: (sz=16)=>React.createElement("svg",{width:sz,height:sz,viewBox:"0 0 16 16",fill:"currentColor",style:{display:"inline-block",flexShrink:0}},
    React.createElement("path",{d:"M8 1 C4 1 2 4 2 7 C2 11 4 13 6 13.5 L6 15 L10 15 L10 13.5 C12 13 14 11 14 7 C14 4 12 1 8 1 Z M5.5 7 C5.5 5.9 6.1 5 7 5 C7.9 5 8.5 5.9 8.5 7 C8.5 8.1 7.9 9 7 9 C6.1 9 5.5 8.1 5.5 7 Z M9 7 C9 5.9 9.6 5 10.5 5 C11.4 5 12 5.9 12 7 C12 8.1 11.4 9 10.5 9 C9.6 9 9 8.1 9 7 Z",fillRule:"evenodd"})
  ),
  wanted: (sz=16)=>React.createElement("svg",{width:sz,height:sz,viewBox:"0 0 16 16",fill:"currentColor",style:{display:"inline-block",flexShrink:0}},
    React.createElement("path",{d:"M8 1 L9.5 5.5 L14 5.5 L10.5 8.5 L12 13 L8 10.5 L4 13 L5.5 8.5 L2 5.5 L6.5 5.5 Z"})
  ),
};

const ENEMY_DB={
  // ── CORSAIR SYNDICATE ──────────────────────────────────────
  "Looter":{faction:"corsair",hp:10,armor:0,vig:1,gra:1,min:0,tec:1,actions:1,difficulty:"easy",exp:1,
    moves:["1–5: Revolver [d6+VIG]","6–9: Flash Round — Stun for TEC turns","10: Steal 50⊙"]},
  "Space Pirate":{faction:"corsair",hp:15,armor:1,vig:0,gra:2,min:2,tec:0,actions:1,difficulty:"easy",exp:1,
    moves:["1: ShieldStim — remove Shock","2–6: Ignition Shotgun [d10+VIG]","7–9: Heat Bomb — Overheat","10: Zero-G Liquor — gain Advantage"]},
  "Mercenary":{faction:"corsair",hp:20,armor:2,vig:0,gra:3,min:2,tec:0,actions:1,difficulty:"medium",exp:3,
    skill:"Can't be Shocked",
    moves:["1: BurnPatch — remove Overheat","2–6: Ion Carbine [d10+GRA]","7–9: Flash Round — Stun","10: Tricillin Tablet — +1 all stats"]},
  "Bounty Hunter":{faction:"corsair",hp:25,armor:3,vig:0,gra:3,min:3,tec:0,actions:2,difficulty:"medium",exp:3,
    skill:"Can't be Shocked",
    moves:["1–2: Helix Wire [d8+VIG]","3–5: Pulse Rifle [2d6+VIG]","6–7: EMP Grenade — Silence","8–9: Flash Round — Stun","10: Tricillin Tablet"]},
  "Outer Ring Crime Boss":{faction:"corsair",hp:90,armor:4,vig:0,gra:5,min:2,tec:1,actions:2,difficulty:"boss",exp:6,isBoss:true,
    moves:["1–4: Laser Blaster — ignores armor","5–6: Flash Round — Stun","7–8: Frag Grenade","9: Zero-G Liquor — Advantage","10: Tricillin Tablet"]},
  // ── W.A.R.G. ──────────────────────────────────────────────
  "Edge-Worlder":{faction:"warg",hp:15,armor:0,vig:1,gra:0,min:0,tec:2,actions:1,difficulty:"easy",exp:1,
    moves:["1–2: Bandage Wounds — +d10 HP","3–6: Rocket Hammer [d10+VIG]","7–9: EMP Grenade — Silence","10: Scrap Mallet — next Rocket Hammer +2 dmg"]},
  "Bullseye Hunter":{faction:"warg",hp:20,armor:1,vig:0,gra:2,min:1,tec:2,actions:1,difficulty:"medium",exp:3,
    moves:["1–3: Bandage Wounds — +d10 HP","4–6: Gravity Rifle [d12+GRA]","7–9: Tracking Shot","10: Precision Shot"]},
  "Rebel Fighter":{faction:"warg",hp:20,armor:2,vig:0,gra:2,min:3,tec:0,actions:1,difficulty:"easy",exp:1,
    moves:["1–4: Carbon Dagger [d6+GRA]","5–9: Gauss SMG [d8+GRA] — +2 dmg if GRA higher","10: Frag Grenade"]},
  "Guerrilla Commander":{faction:"warg",hp:30,armor:3,vig:0,gra:2,min:4,tec:0,actions:2,difficulty:"hard",exp:6,
    moves:["1–3: Revolver [d6+VIG]","4–7: Pulse Rifle [2d6+VIG]","8–9: Heat Bomb — Overheat","10: Frag Grenade"]},
  "W.A.R.G. Major General":{faction:"warg",hp:80,armor:5,vig:0,gra:5,min:3,tec:2,actions:1,difficulty:"boss",exp:6,isBoss:true,
    moves:["1–4: Neon Blade [d12+VIG]","5–7: Mantis Scythes","8–9: HACK_Ignite — d12+MIN, Overheat","10: Frag Grenade"]},
  // ── MEDUSA SECTOR ─────────────────────────────────────────
  "Scientist":{faction:"medusa",hp:10,armor:0,vig:0,gra:0,min:2,tec:2,actions:1,difficulty:"easy",exp:1,
    moves:["1–4: Treat Wounds — +d8 HP","5–7: Gamma Gun [d8+TEC]","8–9: HACK_Kraken — Stun all 1 turn","10: Electroxyn Capsule — +1 TEC"]},
  "Drone Operator":{faction:"medusa",hp:15,armor:1,vig:0,gra:0,min:0,tec:2,actions:3,difficulty:"easy",exp:1,
    moves:["1–3: Wrench","4–6: EMP Relay — Silence 2 turns","7–9: Nano-Taser — Shock 2 turns","10: Electroxyn Capsule"]},
  "NetHacker":{faction:"medusa",hp:20,armor:0,vig:0,gra:1,min:3,tec:2,actions:1,difficulty:"medium",exp:3,
    moves:["1–2: Gauss SMG [d6+GRA]","3–5: HACK_Trojan — d6+MIN, +2 dmg vulnerability","6–9: HACK_Ignite — d12+MIN, Overheat","10: Stratogen Hormones — +1 MIN"]},
  "Cyber-Terrorist":{faction:"medusa",hp:30,armor:1,vig:0,gra:0,min:2,tec:4,actions:2,difficulty:"hard",exp:6,
    moves:["1–2: Carbon Dagger [d6+GRA]","3–5: HACK_Trojan","6–7: HACK_Counterspell — cancel next hack","8–9: HACK_Shadow — untargetable 1 turn","10: HACK_Shadow"]},
  "Medusa MasterHacker":{faction:"medusa",hp:95,armor:3,vig:0,gra:0,min:2,tec:5,actions:3,difficulty:"boss",exp:6,isBoss:true,
    moves:["1–3: HACK_Parasyte — d4 dmg per turn","4–5: HACK_Supernova — 3d6+MIN to all","6–7: HACK_Hydra","8–9: HACK_Mindsteal","10: HACK_Shadow"]},
  // ── ISF + NEUTRAL ─────────────────────────────────────────
  "Merchant":{faction:"isf",hp:10,armor:0,vig:0,gra:0,min:2,tec:2,actions:1,difficulty:"easy",exp:1,
    moves:["1–3: Carbon Dagger [d6+GRA]","4–9: HACK_Ember — d4+MIN, Overheat","10: HACK_Ignite"]},
  "ISF Soldier":{faction:"isf",hp:15,armor:3,vig:0,gra:2,min:0,tec:2,actions:1,difficulty:"easy",exp:1,
    moves:["1–2: Shock Shackles — Stun 2 turns","3–6: Plasma Shield [d8+VIG] +1 Armor","7–9: HACK_Counterspell","10: Call Reinforcements"]},
  "ISF Sentinel":{faction:"isf",hp:35,armor:2,vig:0,gra:2,min:1,tec:2,actions:1,difficulty:"medium",exp:3,
    moves:["1–2: Shock Shackles — Stun 2 turns","3–5: Pulse Rifle [2d6+VIG]","6–9: HACK_Ignite — d12+MIN","10: Reinforcements"]},
  "ISF Trade Baron":{faction:"isf",hp:99,armor:3,vig:0,gra:3,min:2,tec:3,actions:2,difficulty:"boss",exp:6,isBoss:true,
    moves:["1–2: Shock Shackles","3–5: Gravity Rifle [d12+GRA]","6–9: HACK_Ragnarok — d8+MIN, block highest action","10: Call Reinforcements"]},
  // ── SYNTH ARCH ────────────────────────────────────────────
  "Automaton Bot":{faction:"synth",hp:8,armor:5,vig:0,gra:1,min:0,tec:0,actions:2,difficulty:"easy",exp:1,
    moves:["1–2: Self-Repair — +d6 HP","3–7: Claw Grip — d8+TEC","8–9: Taser Shell — Shock","10: Defense Protocol — gain +2 Armor 2 turns"]},
  "Android Synth":{faction:"synth",hp:15,armor:3,vig:0,gra:1,min:0,tec:1,actions:3,difficulty:"easy",exp:1,
    moves:["1–2: Self-Repair","3–7: Gamma Gun [d8+TEC]","8–9: HACK_Blackout — Silence","10: Machine Learning — +1 TEC"]},
  "Cyborg":{faction:"synth",hp:20,armor:3,vig:0,gra:2,min:2,tec:0,actions:2,difficulty:"medium",exp:3,
    moves:["1: Malfunction — lose 1 action this turn","2–3: Metallic Strike [d6+VIG]","4–7: Atlas Hands [d10+VIG]","8–9: Chainsaw Arms [d10×VIG]","10: Chainsaw Arms"]},
  "Android Titan":{faction:"synth",hp:30,armor:3,vig:0,gra:3,min:0,tec:2,actions:3,difficulty:"hard",exp:6,
    moves:["1–2: Self-Repair","3–5: Shoulder Turrets [d8+TEC to all]","6–7: Claw Grip","8–9: Cyber Chromefist [Armor×3]","10: Defense Protocol"]},
  "Synth Apostle":{faction:"synth",hp:70,armor:7,vig:0,gra:2,min:5,tec:3,actions:3,difficulty:"boss",exp:6,isBoss:true,
    moves:["1: System Reset — remove all own conditions","2–3: HACK_Archangel — restore MIN×5 HP ally","4–5: HACK_Volt — d8+MIN, Shock","6–7: Mantis Scythes [d6×GRA]","8–10: HACK_Volt"]},
  // ── ALIENS ────────────────────────────────────────────────
  "Mutated Chimaera":{faction:"alien",hp:55,armor:0,vig:5,gra:4,min:0,tec:0,actions:1,difficulty:"hard",exp:6,
    moves:["1–2: Hardening Skin — +2 Armor","3–4: Straining Tail — Stun 1 turn","5–7: Gargantuan Bite [d12+VIG]","8–9: Gargantuan Bite","10: Feral Rage — +2 VIG 2 turns"]},
  "Void Crawler":{faction:"alien",hp:20,armor:0,vig:1,gra:2,min:0,tec:0,actions:1,difficulty:"easy",exp:1,
    moves:["1–5: Fuel Secretion — Shock 1 turn","6–9: Retractable Mandibles [d8+VIG]","10: Teleport — gain Advantage next turn"]},
  "Dust Wasp":{faction:"alien",hp:15,armor:0,vig:2,gra:3,min:0,tec:0,actions:1,difficulty:"easy",exp:1,
    moves:["1–4: Diptera Wings — Silence 1 turn","5–9: Poisonous Stinger [d6+VIG] — Overheat","10: Swarm — 3 attacks of d4"]},
  "Deepworm":{faction:"alien",hp:30,armor:0,vig:4,gra:1,min:2,tec:0,actions:1,difficulty:"medium",exp:3,
    moves:["1–4: Body Press [d10+VIG]","5–9: Abyssal Maw [d12+VIG]","10: Hardening Skin — +3 Armor 2 turns"]},
  "Glyphmoth Queen":{faction:"alien",hp:70,armor:0,vig:2,gra:4,min:3,tec:0,actions:1,difficulty:"boss",exp:6,isBoss:true,
    moves:["1–2: Chrysalis Shield — gain Immunity 2 turns","3–5: Hypnosis — Silence 2 turns","6–7: Penetrating Gaze","8–9: Penetrating Gaze [d8+MIN]","10: Mental Shock — Stun all"]},
  "Xhiroptera Predator":{faction:"alien",hp:65,armor:0,vig:4,gra:4,min:2,tec:0,actions:1,difficulty:"hard",exp:6,
    moves:["1–3: Echolocation — gain Advantage","4–6: Curved Fangs [d10+VIG]","7–9: Vampiric Bite [d8+VIG] — restore HP","10: Fast Claw — 2 attacks"]},
  // ── WANTED TARGETS ────────────────────────────────────────
  "Jürgen Bohr":{faction:"wanted",hp:55,armor:0,vig:0,gra:0,min:4,tec:4,actions:1,difficulty:"boss",exp:6,isBoss:true,
    skill:"Xenoform: swap MIN+TEC with VIG+GRA 2 turns",
    moves:["1–6: Syringe Shot [d6+TEC] — target half dmg 2 turns","7–8: Synthesis — ROLL MIN, restore d8+TEC HP","9–10: Xenoform — swap stats, Immune + d8+VIG to all"]},
  "ARCADIA 07812":{faction:"wanted",hp:30,armor:0,vig:3,gra:3,min:3,tec:3,actions:1,difficulty:"boss",exp:6,isBoss:true,
    skill:"Permanently Immune to all damage",
    moves:["1–3: Phaser Pistol [d6] — roll 6 = +10 dmg","4–7: CODE A — ROLL TEC, all enemies d8+TEC","8–9: CODE B — +3 all stats 3 turns","10: ERROR 404 — lose Immunity 1 turn"]},
  "Dexter D. Dice":{faction:"wanted",hp:65,armor:0,vig:4,gra:3,min:1,tec:1,actions:2,difficulty:"boss",exp:6,isBoss:true,
    skill:"Double all stats at 10 HP or lower",
    moves:["1–3: Harpoon Cannon [2d8] — no weapons 2 turns if higher VIG","4–7: Devil Drug — +1 all + restore d12 HP","8–9: Gomu Grip — d6+VIG to all, Silence 2 turns","10: High Gear — +1 extra Action next turn"]},
  "XxGothKittyxX":{faction:"wanted",hp:60,armor:0,vig:1,gra:2,min:5,tec:3,actions:1,difficulty:"boss",exp:6,isBoss:true,
    skill:"First 2 Hacks don't require a roll",
    moves:["1–4: Gauss SMG [d6+GRA] — +d4 per Hack if higher MIN","5–6: HACK_Kraken — Stun all 1 turn","7–9: HACK_Aegis — +TEC Armor for MIN turns","10: HACK_Ignite — d12+MIN, Overheat 2 turns"]},
  "Ogon Blaze":{faction:"wanted",hp:75,armor:0,vig:2,gra:4,min:0,tec:3,actions:2,difficulty:"boss",exp:6,isBoss:true,
    skill:"Takes 2 Actions per turn",
    moves:["1–3: Atlantic Pistol [d8+GRA] — +TEC if Overheated","4–7: Molotov — ROLL GRA, Overheat 3 turns","8–9: Mosh Pit — d6+VIG to all, Overheated also Shocked 2 turns","10: Encore — Immune 2 turns"]},
  "Syxtvs XVII":{faction:"wanted",hp:77,armor:0,vig:0,gra:2,min:3,tec:5,actions:1,difficulty:"boss",exp:6,isBoss:true,
    skill:"+1 VIG each time HP is restored",
    moves:["1–3: Laser Minigun [4d4+VIG] — roll base twice, keep highest","4–5: Lay on Hands — ROLL TEC, restore 2d6+TEC HP","6–9: Crown of Chains — Overheat + Silence + Shock all 2 turns","10: CPU Prayer — restore TEC HP, +1 MIN"]},
};
const ENEMY_NAMES=Object.keys(ENEMY_DB);
const FACTION_COLORS={corsair:"#FF2060",warg:"#FFD166",medusa:"#00FFD0",isf:"#aaaaff",synth:"#cc88ff",alien:"#FF6B35",wanted:"#FF6EC7"};
const DIFFICULTY_C={easy:"#00FFD0",medium:"#FFD166",hard:"#FF6B35",boss:"#FF2060"};

const STATUS_C_CT={BREACHED:"#00FFD0",SHOCKED:"#FFD166",STUNNED:"#cc88ff",OVERHEAT:"#FF6B35",BLINDED:"#aaaaaa"};
const CT_STATUSES=["BREACHED","SHOCKED","STUNNED","OVERHEAT","BLINDED"];
const MAX_ENEMIES=6;
const mkEnemy=(dbEntry)=>{
  if(!dbEntry)return {id:Date.now()+Math.random(),name:"",hp:10,hpMax:10,armor:0,baseArmor:0,vig:0,gra:0,min:0,tec:0,actions:1,actionsUsed:0,shield:false,statuses:[],difficulty:"easy",exp:1,isBoss:false,moves:[],faction:"",skill:""};
  const coop_hp=dbEntry.hp+5;
  const coop_act=dbEntry.isBoss?(dbEntry.actions+1):dbEntry.actions;
  return {id:Date.now()+Math.random(),name:dbEntry.name||"Enemy",hp:coop_hp,hpMax:coop_hp,armor:dbEntry.armor||0,baseArmor:dbEntry.armor||0,vig:dbEntry.vig||0,gra:dbEntry.gra||0,min:dbEntry.min||0,tec:dbEntry.tec||0,actions:coop_act,actionsUsed:0,shield:false,statuses:[],difficulty:dbEntry.difficulty||"easy",exp:dbEntry.exp||1,isBoss:dbEntry.isBoss||false,moves:dbEntry.moves||[],faction:dbEntry.faction||"",skill:dbEntry.skill||""};
};

function CombatTracker({gs,onCharChange,onShipChange,onCtUpdate,onSelectEnemy,onFire}){
  const WPN_COLOR={"laser blaster":"#00FFD0","particle cannon":"#00FFD0","particle cannons":"#00FFD0","g.r.e. missiles":"#FF6B35","gre missiles":"#FF6B35","ogre missiles":"#FF6B35","o.g.r.e. missiles":"#FF6B35","gamma gun":"#cc88ff","pulse rifle":"#FFD166","gravity rifle":"#aaddff","ignition shotgun":"#FF6B35","ion carbine":"#FF6EC7","gauss smg":"#88BBFF","revolver":"#FFD166","carbon dagger":"#FF2060","helix wire":"#FF2060","rocket hammer":"#FF6B35","neon blade":"#FF2060","plasma shield":"#aaaaff","halo discs":"#cc88ff"};
  const [active,setActive]=React.useState(false);
  const [mode,setMode]=React.useState("ground");
  const [round,setRound]=React.useState(1);
  const [enemies,setEnemies]=React.useState([]);
  const [combatLog,setCombatLog]=React.useState([]);
  const [shipShields,setShipShields]=React.useState(0);
  const [actionDice,setActionDice]=React.useState([]);
  const [coleHP,setColeHP]=React.useState(null);
  const [coleEN,setColeEN]=React.useState(null);
  const [velaHP,setVelaHP]=React.useState(null);
  const [velaEN,setVelaEN]=React.useState(null);
  const [coleSt,setColeSt]=React.useState([]);
  const [velaSt,setVelaSt]=React.useState([]);
  const [rollRes,setRollRes]=React.useState(null);
  const [rollChar,setRollChar]=React.useState("cole");
  const [rollWpnIdx,setRollWpnIdx]=React.useState(0);
  const [rollWpnSource,setRollWpnSource]=React.useState('char'); // 'char' | 'ship'
  const [rollShipModIdx,setRollShipModIdx]=React.useState(0);
  const [enemySearch,setEnemySearch]=React.useState("");
  const [showPicker,setShowPicker]=React.useState(false);
  const [manifestFlash,setManifestFlash]=React.useState(false);
  const [selectedEnemyId,setSelectedEnemyId]=React.useState(null);
  const [endMode,setEndMode]=React.useState(null);
  const [calibErr,setCalibErr]=React.useState(false);
  React.useEffect(()=>{if(onCtUpdate)onCtUpdate({active,round,mode,enemies,coleHP,velaHP,coleEN,velaEN,endMode,selectedEnemyId});},[active,round,mode,enemies,coleHP,velaHP,coleEN,velaEN,endMode,selectedEnemyId]);

  const addLog=(txt,c)=>setCombatLog(p=>p.concat([{id:Date.now()+Math.random(),txt,c:c||"#aaaacc"}]));

  const startCombat=()=>{
    if(enemies.length===0){setManifestFlash(true);setTimeout(()=>setManifestFlash(false),2200);return;}
    if(enemies.length===0){setCalibErr(true);return;}
    setCalibErr(false);
    setActive(true);setRound(1);if(enemies.length===1)setSelectedEnemyId(enemies[0].id);
    // Stamp the first enemy as leader — persists on the object, not position-based
    setEnemies(p=>p.map((e,i)=>i===0?Object.assign({},e,{isLeader:true}):e));
    setColeHP(gs.cole.hp);setColeEN(gs.cole.en);
    setVelaHP(gs.vela.hp);setVelaEN(gs.vela.en);
    setColeSt([]);setVelaSt([]);
    setCombatLog([{id:Date.now(),txt:"\u25b6 COMBAT INITIATED \u2014 ROUND 1",c:"#FF2060"}]);
    if(mode==="ship"){
      const eng=gs.ship.engines||"";
      const isOxy=eng.toLowerCase().includes("2d6");
      const hasShield=gs.ship.control&&gs.ship.control.toLowerCase().includes("1 shield");
      setShipShields(hasShield?1:0);
      const cnt=isOxy?3:2;
      const dice=Array.from({length:cnt},()=>({val:Math.ceil(Math.random()*6),used:false,id:Math.random()}));
      setActionDice(dice);
      addLog("\u2381 Ship engines: "+eng,"#00FFD0");
    }
  };

  const endCombat=()=>{
    if(onCharChange){
      if(coleHP!==null){onCharChange("cole","hp",coleHP);onCharChange("cole","en",coleEN);}
      if(velaHP!==null){onCharChange("vela","hp",velaHP);onCharChange("vela","en",velaEN);}
    }
    setActive(false);setRound(1);setEnemies([]);setEndMode(null);setSelectedEnemyId(null);
    setCombatLog([]);setShipShields(0);setActionDice([]);
    setRollRes(null);setColeSt([]);setVelaSt([]);setRollWpnSource("char");
  };

  const nextRound=()=>{
    const nr=round+1;setRound(nr);
    addLog("\u2500\u2500 ROUND "+nr+" \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500",mode==="ship"?"#FFD166":"#00FFD0");
    if(mode==="ship"){
      const eng=gs.ship.engines||"";
      const cnt=eng.toLowerCase().includes("2d6")?2:1;
      const dice=Array.from({length:cnt},()=>({val:Math.ceil(Math.random()*6),used:false,id:Math.random()}));
      setActionDice(dice);
      addLog("\u2381 New action dice: "+dice.map(d=>d.val).join(", "),"#00FFD0");
    }
  };

  const adjHP=(who,delta)=>{
    if(who==="cole")setColeHP(p=>Math.max(0,Math.min(gs.cole.hpMax||20,p+delta)));
    else setVelaHP(p=>Math.max(0,Math.min(gs.vela.hpMax||20,p+delta)));
  };
  const adjEN=(who,delta)=>{
    if(who==="cole")setColeEN(p=>Math.max(0,Math.min(gs.cole.enMax||20,p+delta)));
    else setVelaEN(p=>Math.max(0,Math.min(gs.vela.enMax||20,p+delta)));
  };

  const adjEHP=(eid,delta)=>setEnemies(p=>p.map(e=>e.id===eid?Object.assign({},e,{hp:Math.max(0,e.hp+delta)}):e));
  const toggleESt=(eid,st)=>setEnemies(p=>p.map(e=>{
    if(e.id!==eid)return e;
    const ss=e.statuses||[];
    return Object.assign({},e,{statuses:ss.includes(st)?ss.filter(s=>s!==st):ss.concat([st])});
  }));
  const setEField=(eid,key,val)=>setEnemies(p=>p.map(e=>e.id===eid?Object.assign({},e,{[key]:val}):e));

  const rollAttack=()=>{
    const char=rollChar==="cole"?gs.cole:gs.vela;
    // Resolve weapon — char slot or ship module
    var wpnName,wData;
    if(rollWpnSource==='ship'){
      var rawMod=(gs.ship.modules||[])[rollShipModIdx]||"";
      wpnName=rawMod.split("—")[0].trim();
      // Parse die from module string e.g. "Deal 8 damage" → d8, "Deal 3 damage" → d4
      var dmgMatch=rawMod.match(/Deal (\d+) damage/i);
      var baseDmg=dmgMatch?parseInt(dmgMatch[1]):4;
      wData={die:baseDmg,stat:"tech",cnt:1,isShipWpn:true};
    } else {
      var wpn=char.weapons&&char.weapons[rollWpnIdx];
      if(!wpn||!wpn.name){setRollRes({txt:"No weapon in slot "+(rollWpnIdx+1),c:"#FF2060"});return;}
      wpnName=wpn.name;
      wData=WEAPON_DB[wpnName.toLowerCase()];
      if(!wData){setRollRes({txt:"'"+wpnName+"' not in DB",c:"#FF2060"});return;}
    }
    const stat=char[wData.stat]||0;
    const rolls=Array.from({length:wData.cnt||1},()=>Math.ceil(Math.random()*wData.die));
    const best=Math.max(...rolls);
    const total=best+stat;
    const charName=rollChar==="cole"?"COLE":"VELA";
    const txt=charName+" \u25b8 "+wpn.name+" ["+rolls.join(", ")+"] \u2192 best "+best+"+"+wData.stat.slice(0,3).toUpperCase()+"("+stat+") = "+total;
    setRollRes({txt,c:"#FFD166"});
    addLog(txt,"#FFD166");
  };

  const selectEnemy=(id)=>{
    setSelectedEnemyId(id);
    if(onSelectEnemy)onSelectEnemy(id);
  };

  const fireAtTarget=()=>{
    if(!selectedEnemyId){addLog("// NO TARGET SELECTED","#FF2060");return;}
    const target=enemies.find(e=>e.id===selectedEnemyId);
    if(!target||target.hp<=0){addLog("// TARGET ALREADY DOWN","#FF2060");return;}
    const char=rollChar==="cole"?gs.cole:gs.vela;
    // Resolve weapon from source (char slot or ship module)
    var wpnName,wData;
    if(rollWpnSource==='ship'){
      var rawMod=(gs.ship.modules||[])[rollShipModIdx]||"";
      wpnName=rawMod.split("—")[0].trim();
      if(!wpnName){setRollRes({txt:"No ship module selected",c:"#FF2060"});return;}
      var dmgMatch=rawMod.match(/Deal (\d+) damage/i);
      var baseDmg=dmgMatch?parseInt(dmgMatch[1]):4;
      wData={die:baseDmg,stat:"tech",cnt:1};
    } else {
      var wpn=char.weapons&&char.weapons[rollWpnIdx];
      if(!wpn||!wpn.name){setRollRes({txt:"No weapon in slot "+(rollWpnIdx+1),c:"#FF2060"});return;}
      wpnName=wpn.name;
      wData=WEAPON_DB[wpnName.toLowerCase()];
      if(!wData){setRollRes({txt:"'"+wpnName+"' not in DB",c:"#FF2060"});return;}
    }
    const stat=char[wData.stat]||0;
    const rolls=Array.from({length:wData.cnt||1},()=>Math.ceil(Math.random()*wData.die));
    const best=Math.max(...rolls);
    let dmg=best+stat;
    const charName=rollChar==="cole"?"COLE":"VELA";
    // Shield check
    if(target.shield){
      const shieldTxt=charName+" ▸ "+wpnName+" → SHIELD ABSORBED! ["+rolls.join(",")+"] "+best+"+"+stat+"="+dmg;
      setRollRes({txt:shieldTxt,c:"#00FFD0"});
      addLog(shieldTxt,"#00FFD0");
      setEnemies(p=>p.map(e=>e.id===selectedEnemyId?Object.assign({},e,{shield:false}):e));
      if(onFire)onFire({type:"shield",enemyId:selectedEnemyId,dmg:0,rolls,total:dmg,wpnName:wpnName,charName,wpnColor:WPN_COLOR[(wpnName||"").toLowerCase()]||"#00FFD0"});
      return;
    }
    // Armor reduction
    const armorReduce=target.armor||0;
    const finalDmg=Math.max(0,dmg-armorReduce);
    const newHp=Math.max(0,target.hp-finalDmg);
    const destroyed=newHp<=0;
    const armorNote=armorReduce>0?" (ARM -"+armorReduce+")":"";
    const txt=charName+" ▸ "+wpnName+" ["+rolls.join(",")+"] → "+best+"+"+stat+"="+dmg+armorNote+" → "+finalDmg+" DMG"+(destroyed?" — DESTROYED!":"");
    setRollRes({txt,c:destroyed?"#FF2060":"#FFD166"});
    addLog(txt,destroyed?"#FF2060":"#FFD166");
    setEnemies(p=>p.map(e=>e.id===selectedEnemyId?Object.assign({},e,{hp:newHp}):e));
    if(onFire)onFire({type:destroyed?"destroy":"hit",enemyId:selectedEnemyId,dmg:finalDmg,rolls,total:dmg,wpnName:wpnName,charName,newHp,wpnColor:WPN_COLOR[(wpnName||"").toLowerCase()]||"#00FFD0"});
    if(destroyed){const remaining=enemies.filter(e=>e.id!==selectedEnemyId&&e.hp>0);const nextTarget=remaining.length>=1?remaining[0]:null;setSelectedEnemyId(nextTarget?nextTarget.id:null);setTimeout(()=>setEnemies(p=>p.filter(x=>x.id!==selectedEnemyId)),1400);}
  };

  const rollShipDice=()=>{
    const eng=gs.ship.engines||"";
    const cnt=eng.toLowerCase().includes("2d6")?2:1;
    const dice=Array.from({length:cnt},()=>({val:Math.ceil(Math.random()*6),used:false,id:Math.random()}));
    setActionDice(dice);
    addLog("\u2381 Action dice: "+dice.map(d=>d.val).join(", "),"#00FFD0");
  };
  const toggleDie=(did)=>setActionDice(p=>p.map(d=>d.id===did?Object.assign({},d,{used:!d.used}):d));

  const CC="#FF6B35";
  const btnBase={fontFamily:MONO,fontSize:10,letterSpacing:1,cursor:"pointer",border:"1px solid",borderRadius:3,padding:"5px 12px"};

  // ── SETUP SCREEN ──────────────────────────────────────────────────────────
  if(!active){
    return React.createElement("div",{style:{maxWidth:780,margin:"0 auto",animation:"ctIn .4s ease both"}},
      /* HEADER PANEL */
      React.createElement("div",{style:{background:"#05070d",border:"1px solid "+CC+"77",borderRadius:6,padding:"16px 20px",marginBottom:12,position:"relative",overflow:"hidden"}},
        React.createElement("div",{style:{pointerEvents:"none",position:"absolute",inset:0,background:"repeating-linear-gradient(0deg,transparent 0,transparent 3px,"+CC+"06 3px,"+CC+"06 4px)",animation:"tactScan .2s linear infinite",borderRadius:6}}),
        React.createElement("div",{style:{position:"relative",zIndex:1}},
          React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}},
            React.createElement("div",null,
              React.createElement("div",{style:{fontFamily:ORB,fontSize:17,fontWeight:900,color:CC,letterSpacing:4,textShadow:"0 0 28px "+CC+"55"}},"⚔  COMBAT SYSTEM"),
              React.createElement("div",{style:{fontFamily:MONO,fontSize:7,color:CC+"55",letterSpacing:2,marginTop:4}},"TCS-7  //  TACTICAL ENGAGEMENT COMPUTER  //  GHOST SIGNAL")
            ),
            React.createElement("div",{style:{textAlign:"right",lineHeight:1.9}},
              ["v2.77-β","BUILD 441","READY"].map((l,i)=>React.createElement("div",{key:i,style:{fontFamily:MONO,fontSize:8,color:i===2?CC+"99":"#8899cc",letterSpacing:1}},l))
            )
          ),
          React.createElement("div",{style:{height:1,background:"linear-gradient(90deg,transparent,"+CC+"88,transparent)",marginBottom:10}}),
          React.createElement("div",{style:{display:"flex",gap:16,alignItems:"center",flexWrap:"wrap"}},
            ...[
              {c:"#00FF88",d:"0s",dt:1.3,label:"SYS ONLINE"},
              {c:CC,d:"0.4s",dt:1.65,label:"WPN ARMED"},
              {c:"#00FFD0",d:"0.8s",dt:2.0,label:"SHIELDS STBY"},
              {c:"#FFD166",d:"1.2s",dt:1.45,label:"COMMS OK"}
            ].map(({c,d,dt,label})=>React.createElement("span",{key:label,style:{display:"inline-flex",alignItems:"center",gap:5}},
              React.createElement("span",{style:{width:7,height:7,borderRadius:"50%",background:c,boxShadow:"0 0 10px "+c,display:"inline-block",animation:"blink "+dt+"s step-end infinite",animationDelay:d}}),
              React.createElement("span",{style:{fontFamily:MONO,fontSize:8,color:c+"cc",letterSpacing:1.5}},label)
            )),
            React.createElement("div",{style:{marginLeft:"auto",fontFamily:MONO,fontSize:8,color:"#7788bb",letterSpacing:1}},"▸ "+(gs&&gs.ship&&gs.ship.name||"THE INCONCEIVABLE"))
          )
        )
      ),
      /* ENGAGEMENT TYPE */
      React.createElement("div",{style:{marginBottom:12}},
        React.createElement("div",{style:{fontFamily:MONO,fontSize:8,color:"#8899cc",letterSpacing:3,marginBottom:6,paddingLeft:2}},"// ENGAGEMENT TYPE"),
        React.createElement("div",{style:{display:"flex",gap:8}},
          ["ground","ship"].map(m=>React.createElement("button",{key:m,onClick:()=>setMode(m),style:Object.assign({},btnBase,{flex:1,padding:"14px 0",background:mode===m?"linear-gradient(135deg,"+CC+"22,"+CC+"0a)":"transparent",borderColor:mode===m?CC:B1+"55",color:mode===m?CC:"#8899cc",letterSpacing:3,fontSize:11,fontFamily:ORB,boxShadow:mode===m?"0 0 18px "+CC+"22,inset 0 0 14px "+CC+"0a":"none",textShadow:mode===m?"0 0 10px "+CC:"none",transition:"all .2s"})},m==="ground"?"⚔  GROUND COMBAT":"⎁  SHIP COMBAT"))
        )
      ),
      /* HOSTILE MANIFEST */
      React.createElement("div",{onClick:()=>setManifestFlash(false),style:{background:"#04060e",border:"1px solid "+(manifestFlash?"#FF2060aa":CC+"33"),borderRadius:6,padding:"14px 16px",marginBottom:12,animation:manifestFlash?"manifestAlert 0.55s ease-in-out 4":"none",transition:"border-color 0.3s ease"}},
        React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}},
          React.createElement("div",{style:{display:"flex",alignItems:"center",gap:10}},
            React.createElement("span",{style:{fontFamily:MONO,fontSize:9,color:CC,letterSpacing:3}},"HOSTILE MANIFEST"),
            enemies.length>0&&React.createElement("span",{style:{fontFamily:MONO,fontSize:8,color:CC+"aa",background:CC+"11",border:"1px solid "+CC+"33",padding:"1px 8px",borderRadius:10}},enemies.length+" UNIT"+(enemies.length!==1?"S":""))
          ),
          React.createElement("button",{onClick:()=>{if(enemies.length<MAX_ENEMIES)setShowPicker(!showPicker);},disabled:enemies.length>=MAX_ENEMIES&&!showPicker,style:Object.assign({},btnBase,{padding:"5px 12px",background:showPicker?CC+"22":enemies.length>=MAX_ENEMIES?"transparent":showPicker?"transparent":"transparent",borderColor:showPicker?CC:enemies.length>=MAX_ENEMIES?B1+"22":B1+"55",color:showPicker?CC:enemies.length>=MAX_ENEMIES?"#7788bb44":"#8899cc",fontSize:9,letterSpacing:2,cursor:enemies.length>=MAX_ENEMIES&&!showPicker?"not-allowed":"pointer"})},showPicker?"✕ CLOSE":enemies.length>=MAX_ENEMIES?"MAX (6/6)":"+ ADD FROM DATABASE")
        ),
        showPicker&&React.createElement("div",{style:{background:"#020408",border:"1px solid "+CC+"33",borderRadius:4,padding:"10px",marginBottom:10}},
          React.createElement("input",{placeholder:"// SEARCH ENEMY DATABASE...",value:enemySearch,onChange:ev=>setEnemySearch(ev.target.value),autoFocus:true,style:{width:"100%",background:"transparent",border:"1px solid "+B1+"44",borderRadius:3,color:"#ddd",fontFamily:MONO,fontSize:10,padding:"7px 10px",outline:"none",boxSizing:"border-box",marginBottom:8,caretColor:CC}}),
                    React.createElement("div",{style:{display:"flex",gap:8,minHeight:180}},
            React.createElement("div",{style:{flex:1,overflowY:"auto",display:"flex",flexDirection:"column",gap:2,maxHeight:210}},
              Object.entries(ENEMY_DB).filter(([k])=>!enemySearch||k.toLowerCase().includes(enemySearch.toLowerCase())).map(([k,en])=>{
                const fc=FACTION_COLORS[en.faction]||"#99aacc";
                const dc=DIFFICULTY_C[en.difficulty]||"#99aacc";
                const atMax=enemies.length>=MAX_ENEMIES;
                return React.createElement("div",{key:k,onClick:()=>{if(!atMax){setEnemies(p=>{const sameName=p.filter(x=>x.baseName===k||x.name===k||x.name.startsWith(k+" "));const displayName=sameName.length===0?k:k+" "+String(sameName.length+1).padStart(2,"0");const updated=sameName.length===1?p.map(x=>(x.baseName===k||x.name===k)?Object.assign({},x,{name:k+" 01"}):x):p;return updated.concat([Object.assign({},mkEnemy(en),{name:displayName,baseName:k})]);});if(enemies.length+1>=MAX_ENEMIES)setShowPicker(false);}},
                  style:{display:"flex",gap:6,alignItems:"center",padding:"4px 8px",cursor:atMax?"not-allowed":"pointer",borderRadius:2,background:"#0a0a16",border:"1px solid #ffffff06",opacity:atMax?0.4:1},
                  onMouseEnter:ev2=>{if(!atMax){ev2.currentTarget.style.background="#ffffff0d";ev2.currentTarget.style.borderColor=CC+"33";}},
                  onMouseLeave:ev2=>{ev2.currentTarget.style.background="#0a0a16";ev2.currentTarget.style.borderColor="#ffffff06";}},
                  React.createElement("span",{style:{width:6,height:6,borderRadius:"∞",background:fc,flexShrink:0}}),
                  React.createElement("span",{style:{fontFamily:MONO,fontSize:9,color:"#ddd",flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}},k),
                  React.createElement("span",{style:{fontFamily:MONO,fontSize:7,color:dc,flexShrink:0}},"HP "+(en.hp+5)),
                  React.createElement("span",{style:{fontFamily:MONO,fontSize:8,color:CC+"66",flexShrink:0}},"+")
                );
              })
            ),
            React.createElement("div",{style:{width:1,background:CC+"18",flexShrink:0}}),
            React.createElement("div",{style:{width:168,flexShrink:0,display:"flex",flexDirection:"column",gap:3,overflowY:"auto",maxHeight:210}},
              React.createElement("div",{style:{fontFamily:MONO,fontSize:6,color:CC+"44",letterSpacing:2,marginBottom:3,paddingBottom:3,borderBottom:"1px solid "+CC+"18"}},"MANIFEST  "+enemies.length+"/"+MAX_ENEMIES),
              enemies.length===0
                ? React.createElement("div",{style:{fontFamily:MONO,fontSize:8,color:"#7788bb",textAlign:"center",padding:"24px 0",opacity:0.5}},"// EMPTY")
                : enemies.map((en,idx)=>{
                    const fc=FACTION_COLORS[en.faction]||"#8899cc";
                    return React.createElement("div",{key:en.id,style:{display:"flex",gap:5,alignItems:"center",padding:"4px 6px",background:fc+"0a",border:"1px solid "+fc+"22",borderRadius:3}},
                      React.createElement("span",{style:{fontFamily:MONO,fontSize:7,color:CC+"44",flexShrink:0,minWidth:14}},String(idx+1).padStart(2,"0")),
                      React.createElement("span",{style:{width:5,height:5,borderRadius:"50%",background:fc,flexShrink:0}}),
                      React.createElement("span",{style:{fontFamily:MONO,fontSize:8,color:"#ccc",flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}},en.name),
                      React.createElement("button",{onClick:(ev)=>{ev.stopPropagation();setEnemies(p=>p.filter(x=>x.id!==en.id));},style:{background:"transparent",border:"none",color:"#FF206066",cursor:"pointer",fontFamily:MONO,fontSize:10,padding:"0 2px",lineHeight:1,flexShrink:0}},"×")
                    );
                  })
            )
          )
        ),
        enemies.length>0&&React.createElement("div",{style:{display:"flex",flexDirection:"column",gap:5}},
          enemies.map((en)=>{
            const fc=FACTION_COLORS[en.faction]||"#8899cc";
            const dc=DIFFICULTY_C[en.difficulty]||"#8899cc";
            return React.createElement("div",{key:en.id,style:{display:"flex",gap:8,alignItems:"center",padding:"8px 12px",background:"#06080f",border:"1px solid "+(en.isBoss?"#FF206033":dc+"22"),borderRadius:4}},
              React.createElement("span",{style:{fontFamily:MONO,fontSize:8,color:CC+"44"}},"\u25b8"),
              React.createElement("div",{style:{flex:1}},
                React.createElement("div",{style:{display:"flex",gap:6,alignItems:"center"}},
                  React.createElement("span",{style:{fontFamily:MONO,fontSize:10,color:en.isBoss?"#FF2060":"#ccc"}},(en.isBoss?"\ud83d\udc51 ":"")+en.name),
                  en.faction&&React.createElement("span",{style:{display:"inline-flex",alignItems:"center",gap:2,color:fc,background:fc+"18",padding:"1px 4px",borderRadius:2}},FACTION_ICONS[en.faction]&&FACTION_ICONS[en.faction](9),React.createElement("span",{style:{fontFamily:MONO,fontSize:7}},en.faction.toUpperCase())),
                  React.createElement("span",{style:{fontFamily:MONO,fontSize:7,color:"#7788bb"}},"HP "+en.hpMax+"  \u00b7  ARM "+en.armor)
                )
              ),
              React.createElement("div",{style:{display:"flex",gap:3,alignItems:"center",flexShrink:0}},
                FACTIONS.map(f=>React.createElement("button",{key:f.id||"none",onClick:(ev)=>{ev.stopPropagation();setEnemies(p=>p.map(x=>x.id===en.id?Object.assign({},x,{faction:f.id}):x));},title:f.label,style:{width:20,height:18,borderRadius:2,background:en.faction===f.id?f.c+"44":"transparent",border:"1px solid "+(en.faction===f.id?f.c:f.c+"33"),cursor:"pointer",padding:0,display:"flex",alignItems:"center",justifyContent:"center",boxShadow:f.id==="wanted"&&en.faction===f.id?"0 0 8px "+f.c+",0 0 16px "+f.c+"66":"none",animation:f.id==="wanted"&&en.faction===f.id?"reticlePulse 1.2s ease-in-out infinite":"none"}},
                  LETTER_MAP[f.id]
                  ? React.createElement("span",{style:{fontFamily:"'Orbitron',sans-serif",fontSize:8,fontWeight:900,color:en.faction===f.id?f.c:f.c+"88",lineHeight:1}},LETTER_MAP[f.id])
                  : React.createElement("span",{style:{fontFamily:"monospace",fontSize:f.id==="wanted"?8:9,fontWeight:900,color:f.id?f.c:"#8899cc",lineHeight:1,display:"block"}},f.id==="corsair"?"C":f.id==="warg"?"W":f.id==="medusa"?"M":f.id==="isf"?"I":f.id==="synth"?"S":f.id==="alien"?"A":f.id==="wanted"?"〒":"—")
                ))
              ),
              React.createElement("button",{onClick:()=>setEnemies(p=>p.filter(x=>x.id!==en.id)),style:{background:"transparent",border:"1px solid #FF206033",color:"#FF206066",cursor:"pointer",fontFamily:MONO,fontSize:10,padding:"3px 8px",borderRadius:3}},"✕")
            );
          })
        ),
        enemies.length===0&&!showPicker&&React.createElement("div",{style:{fontFamily:MONO,fontSize:9,color:"#7788bb",textAlign:"center",padding:"22px 0",letterSpacing:2,lineHeight:2.5}},
          "// NO HOSTILE UNITS DESIGNATED",React.createElement("br"),
          "// ACCESS DATABASE PICKER TO CONFIGURE MANIFEST",React.createElement("br"),
          React.createElement("span",{style:{animation:"blink 1.8s step-end infinite",color:CC+"aa"}},"\u25ae\u25ae\u25ae  AWAITING ORDERS  \u25ae\u25ae\u25ae")
        )
      ),
      /* CALIBRATION ERROR MODAL */
      calibErr&&React.createElement("div",{style:{background:"#0a0005",border:"1px solid #FF2060",borderRadius:6,padding:"16px 18px",marginBottom:12,animation:"ctFlash 1.5s ease-in-out 1"}},
        React.createElement("div",{style:{fontFamily:ORB,fontSize:10,color:"#FF2060",letterSpacing:3,marginBottom:8}},"⚠  TCS-7 CALIBRATION FAILURE"),
        React.createElement("div",{style:{fontFamily:MONO,fontSize:9,color:"#FF6060cc",letterSpacing:1,lineHeight:2}},"// HOSTILE MANIFEST: EMPTY",React.createElement("br"),"// MINIMUM CONTACT COUNT: 1",React.createElement("br"),"// CANNOT INITIATE WITHOUT CONFIRMED TARGETS"),
        React.createElement("button",{onClick:()=>setCalibErr(false),style:{marginTop:10,fontFamily:MONO,fontSize:9,letterSpacing:2,color:"#FF2060",background:"transparent",border:"1px solid #FF206055",borderRadius:3,padding:"5px 14px",cursor:"pointer"}},"✓ ACKNOWLEDGED")
      ),
      /* INITIATE COMBAT */
      React.createElement("button",{onClick:startCombat,style:{width:"100%",padding:"18px 0",background:"linear-gradient(135deg,"+CC+"22,"+CC+"0a)",border:"1px solid "+CC,color:CC,fontFamily:ORB,fontSize:13,fontWeight:900,letterSpacing:5,cursor:"pointer",borderRadius:6,boxShadow:"0 0 30px "+CC+"22,inset 0 0 20px "+CC+"08",textShadow:"0 0 20px "+CC+"88",display:"block"}},"▶  INITIATE COMBAT")
    );
  }

  // ── CHAR PANEL ────────────────────────────────────────────────────────────
  const charPanel=(who,hp,en,sts)=>{
    const char=gs[who];
    const hpMax=char.hpMax||20;
    const enMax=char.enMax||20;
    const accent=who==="cole"?"#FFD166":"#FF2060";
    const hpPct=Math.max(0,Math.min(100,hp/hpMax*100));
    const enPct=Math.max(0,Math.min(100,en/enMax*100));
    const crit=hpPct<=25;
    return React.createElement("div",{style:{background:BG,border:"1px solid "+(crit?"#FF206066":accent+"44"),borderRadius:8,padding:14,flex:1,minWidth:180,animation:crit?"dangerPulse 2s ease-in-out infinite":undefined}},
      React.createElement("div",{style:{fontFamily:ORB,fontSize:11,color:accent,letterSpacing:2,marginBottom:10}},char.name||(who==="cole"?"COLE":"VELA")),
      React.createElement("div",{style:{marginBottom:8}},
        React.createElement("div",{style:{display:"flex",justifyContent:"space-between",marginBottom:3}},
          React.createElement("span",{style:{fontFamily:MONO,fontSize:10,color:"#99aacc"}},"HP"),
          React.createElement("span",{style:{fontFamily:MONO,fontSize:11,color:crit?"#FF2060":accent}},hp+"/"+hpMax)
        ),
        React.createElement("div",{style:{height:6,background:"#1a1a2e",borderRadius:3,overflow:"hidden"}},
          React.createElement("div",{style:{width:hpPct+"%",height:"100%",background:crit?"#FF2060":accent,transition:"width .3s"}})
        ),
        React.createElement("div",{style:{display:"flex",gap:4,marginTop:5}},
          [-5,-1,1,5].map(d=>React.createElement("button",{key:d,onClick:()=>adjHP(who,d),style:{flex:1,padding:"3px 0",background:"transparent",border:"1px solid "+B1,color:"#bbb",borderRadius:2,cursor:"pointer",fontFamily:MONO,fontSize:10}},d>0?"+"+d:d))
        )
      ),
      React.createElement("div",{style:{marginBottom:10}},
        React.createElement("div",{style:{display:"flex",justifyContent:"space-between",marginBottom:3}},
          React.createElement("span",{style:{fontFamily:MONO,fontSize:10,color:"#99aacc"}},"EN"),
          React.createElement("span",{style:{fontFamily:MONO,fontSize:11,color:"#aaaaff"}},en+"/"+enMax)
        ),
        React.createElement("div",{style:{height:4,background:"#1a1a2e",borderRadius:3,overflow:"hidden"}},
          React.createElement("div",{style:{width:enPct+"%",height:"100%",background:"#aaaaff",transition:"width .3s"}})
        ),
        React.createElement("div",{style:{display:"flex",gap:4,marginTop:4}},
          [-3,-1,1,3].map(d=>React.createElement("button",{key:d,onClick:()=>adjEN(who,d),style:{flex:1,padding:"3px 0",background:"transparent",border:"1px solid "+B1,color:"#bbb",borderRadius:2,cursor:"pointer",fontFamily:MONO,fontSize:10}},d>0?"+"+d:d))
        )
      ),
      React.createElement("div",{style:{display:"flex",gap:3,flexWrap:"wrap"}},
        CT_STATUSES.map(st=>{
          const act=sts.includes(st);
          const sc=STATUS_C_CT[st]||"#99aacc";
          const set=who==="cole"?setColeSt:setVelaSt;
          return React.createElement("button",{key:st,onClick:()=>set(p=>p.includes(st)?p.filter(s=>s!==st):p.concat([st])),style:{padding:"2px 5px",background:act?sc+"22":"transparent",border:"1px solid "+(act?sc:B1),color:act?sc:"#7788bb",borderRadius:2,fontFamily:MONO,fontSize:8,cursor:"pointer",letterSpacing:1}},st);
        })
      )
    );
  };

  // ── ENEMY PANEL ───────────────────────────────────────────────────────────
  const enemyPanel=(e)=>{
    const hpPct=Math.max(0,Math.min(100,e.hp/(e.hpMax||10)*100));
    const dead=e.hp<=0;
    const crit=hpPct<=25&&!dead;
    const targeted=selectedEnemyId===e.id&&!dead;
    return React.createElement("div",{key:e.id,onClick:()=>{if(!dead)selectEnemy(targeted?null:e.id);},style:{background:dead?"#110008":targeted?"#FF6B3509":BG,border:"1px solid "+(dead?"#FF206033":targeted?CC:crit?"#FF206066":"#FF204044"),borderRadius:8,padding:14,flex:"0 0 auto",minWidth:160,maxWidth:200,opacity:dead?0.55:1,cursor:dead?"default":"pointer",boxShadow:targeted?"0 0 14px "+CC+"22,inset 0 0 10px "+CC+"0a":"none",transition:"border-color .15s,box-shadow .15s"}},
      React.createElement("div",{style:{fontFamily:ORB,fontSize:10,color:dead?"#FF2060":targeted?CC:"#FF6080",letterSpacing:1,marginBottom:8,display:"flex",justifyContent:"space-between",alignItems:"center"}},
        React.createElement("span",null,(targeted?"⊕ ":"")+(e.name||"ENEMY")),
        React.createElement("div",{style:{display:"flex",gap:4,alignItems:"center"}},
          targeted&&React.createElement("span",{style:{fontFamily:MONO,fontSize:7,color:CC,letterSpacing:2,animation:"blink 1s step-end infinite"}},"LOCKED"),
          dead&&React.createElement("span",{style:{fontSize:8,color:"#FF2060",letterSpacing:2}},"DOWN"),
          React.createElement("button",{onClick:(ev)=>{ev.stopPropagation();setEnemies(p=>p.filter(x=>x.id!==e.id));if(selectedEnemyId===e.id)setSelectedEnemyId(null);},title:"Remove enemy",style:{background:"transparent",border:"1px solid #FF206033",color:"#FF206055",cursor:"pointer",fontFamily:"monospace",fontSize:10,padding:"1px 5px",borderRadius:2,lineHeight:1}},"✕")
        )
      ),
      !dead&&React.createElement("div",null,
        React.createElement("div",{style:{display:"flex",justifyContent:"space-between",marginBottom:3}},
          React.createElement("span",{style:{fontFamily:MONO,fontSize:10,color:"#99aacc"}},"HP"),
          React.createElement("span",{style:{fontFamily:MONO,fontSize:11,color:crit?"#FF2060":"#FF8080"}},e.hp+"/"+(e.hpMax||10))
        ),
        React.createElement("div",{style:{height:5,background:"#1a1a2e",borderRadius:3,overflow:"hidden",marginBottom:6}},
          React.createElement("div",{style:{width:hpPct+"%",height:"100%",background:crit?"#FF2060":"#FF4060",transition:"width .3s"}})
        ),
        e.armor>0&&React.createElement("div",{style:{fontFamily:MONO,fontSize:9,color:"#99aacc",marginBottom:4}},"ARM: "+e.armor),
        e.shield&&React.createElement("div",{style:{fontFamily:MONO,fontSize:9,color:"#00FFD0",marginBottom:4}},"\u2295 SHIELD"),
        React.createElement("div",{style:{display:"flex",gap:3,marginBottom:6}},
          [-5,-2,-1,1].map(d=>React.createElement("button",{key:d,onClick:()=>adjEHP(e.id,d),style:{flex:1,padding:"3px 0",background:d<0?"#FF206011":"transparent",border:"1px solid "+(d<0?"#FF206044":B1),color:d<0?"#FF6080":"#bbb",borderRadius:2,cursor:"pointer",fontFamily:MONO,fontSize:9}},d>0?"+"+d:d))
        ),
        React.createElement("div",{style:{display:"flex",gap:3,flexWrap:"wrap"}},
          CT_STATUSES.map(st=>{
            const act=e.statuses&&e.statuses.includes(st);
            const sc=STATUS_C_CT[st]||"#99aacc";
            return React.createElement("button",{key:st,onClick:()=>toggleESt(e.id,st),style:{padding:"2px 4px",background:act?sc+"22":"transparent",border:"1px solid "+(act?sc:B1),color:act?sc:"#7788bb",borderRadius:2,fontFamily:MONO,fontSize:7,cursor:"pointer"}},st.slice(0,3));
          })
        )
      ),
      React.createElement("div",{style:{display:"flex",gap:3,flexWrap:"wrap",marginTop:8,paddingTop:6,borderTop:"1px solid #ffffff08"}},
        React.createElement("span",{style:{fontFamily:MONO,fontSize:7,color:"#7788bb",letterSpacing:1,alignSelf:"center",marginRight:2}},"FACTION"),
        FACTIONS.map(f=>React.createElement("button",{key:f.id||"none",onClick:(ev)=>{ev.stopPropagation();setEField(e.id,"faction",f.id);},title:f.label,style:{width:20,height:18,borderRadius:2,background:e.faction===f.id?f.c+"44":"transparent",border:"1px solid "+(e.faction===f.id?f.c:f.c+"33"),cursor:"pointer",padding:0,display:"flex",alignItems:"center",justifyContent:"center",boxShadow:f.id==="wanted"&&e.faction===f.id?"0 0 8px "+f.c+",0 0 16px "+f.c+"66":"none",animation:f.id==="wanted"&&e.faction===f.id?"reticlePulse 1.2s ease-in-out infinite":"none"}},
          LETTER_MAP[f.id]
          ? React.createElement("span",{style:{fontFamily:"'Orbitron',sans-serif",fontSize:8,fontWeight:900,color:e.faction===f.id?f.c:f.c+"88",lineHeight:1}},LETTER_MAP[f.id])
          : React.createElement("span",{style:{fontFamily:"monospace",fontSize:f.id==="wanted"?8:9,fontWeight:900,color:f.id?f.c:"#8899cc",lineHeight:1,display:"block"}},f.id==="corsair"?"C":f.id==="warg"?"W":f.id==="medusa"?"M":f.id==="isf"?"I":f.id==="synth"?"S":f.id==="alien"?"A":f.id==="wanted"?"〒":"—")
        ))
      ),
      dead&&React.createElement("button",{onClick:()=>setEnemies(p=>p.filter(x=>x.id!==e.id)),style:Object.assign({},btnBase,{width:"100%",padding:"4px 0",background:"transparent",borderColor:"#FF206033",color:"#FF206066",fontSize:9,marginTop:4,display:"block"}),"textAlign":"center"},"REMOVE")
    );
  };

  // ── SHIP PANEL ────────────────────────────────────────────────────────────
  const shipPanel=React.createElement("div",{style:{background:BG,border:"1px solid #00FFD044",borderRadius:8,padding:14,marginBottom:16}},
    React.createElement("div",{style:{fontFamily:ORB,fontSize:11,color:"#00FFD0",letterSpacing:2,marginBottom:10}},gs.ship.name||"THE INCONCEIVABLE"),
    React.createElement("div",{style:{display:"flex",gap:14,flexWrap:"wrap",marginBottom:12}},
      React.createElement("div",{style:{flex:1,minWidth:140}},
        React.createElement("div",{style:{display:"flex",justifyContent:"space-between",marginBottom:3}},
          React.createElement("span",{style:{fontFamily:MONO,fontSize:10,color:"#99aacc"}},"HULL"),
          React.createElement("span",{style:{fontFamily:MONO,fontSize:11,color:"#00FFD0"}},gs.ship.hull+"/"+gs.ship.hullMax)
        ),
        React.createElement("div",{style:{height:6,background:"#1a1a2e",borderRadius:3,overflow:"hidden"}},
          React.createElement("div",{style:{width:(gs.ship.hull/gs.ship.hullMax*100)+"%",height:"100%",background:"#00FFD0"}})
        ),
        React.createElement("div",{style:{fontFamily:MONO,fontSize:9,color:"#8899cc",marginTop:5}},gs.ship.control||""),
        React.createElement("div",{style:{overflow:"hidden",marginTop:6,height:12,background:"#00FFD008",borderRadius:2,borderTop:"1px solid #00FFD018"}},
          React.createElement("div",{style:{display:"inline-flex",gap:0,whiteSpace:"nowrap",animation:"tickerScroll 18s linear infinite",fontFamily:MONO,fontSize:7,color:"#00FFD044",letterSpacing:1}},
            ["SYS.HULL_INTEGRITY: 100%","  //  ","NAV.VECTOR: 174.3° AZIMUTH","  //  ","FUEL.OXIDIZER: NOMINAL","  //  ","SHIELD.CAP: CHARGED","  //  ","TCS.LOCK: STANDBY","  //  ","ENG.OUTPUT: 2×d6","  //  ","CARGO.MANIFEST: ENCRYPTED","  //  ","COMMS.FREQ: 447.82 MHz","  //  ","SYS.HULL_INTEGRITY: 100%","  //  ","NAV.VECTOR: 174.3° AZIMUTH","  //  ","FUEL.OXIDIZER: NOMINAL","  //  ","SHIELD.CAP: CHARGED","  //  ","TCS.LOCK: STANDBY","  //  ","ENG.OUTPUT: 2×d6","  //  ","CARGO.MANIFEST: ENCRYPTED","  //  ","COMMS.FREQ: 447.82 MHz"].map((t,i)=>React.createElement("span",{key:i},t))
          )
        )
      ),
      React.createElement("div",{style:{display:"flex",flexDirection:"column",alignItems:"center",gap:5}},
        React.createElement("div",{style:{fontFamily:MONO,fontSize:10,color:"#99aacc"}},"SHIELDS"),
        React.createElement("div",{style:{fontFamily:ORB,fontSize:20,color:shipShields>0?"#00FFD0":"#7788bb",lineHeight:1}},shipShields),
        React.createElement("div",{style:{display:"flex",gap:4,marginTop:2}},
          React.createElement("button",{onClick:()=>setShipShields(p=>Math.max(0,p-1)),style:Object.assign({},btnBase,{padding:"3px 10px",background:"transparent",borderColor:B1,color:"#bbb",fontSize:13})},"-"),
          React.createElement("button",{onClick:()=>setShipShields(p=>p+1),style:Object.assign({},btnBase,{padding:"3px 10px",background:"transparent",borderColor:B1,color:"#bbb",fontSize:13})},"+" )
        )
      ),
      React.createElement("div",{style:{flex:1}},
        React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}},
          React.createElement("span",{style:{fontFamily:MONO,fontSize:10,color:"#99aacc"}},"ACTION DICE"),
          React.createElement("button",{onClick:rollShipDice,style:Object.assign({},btnBase,{padding:"3px 8px",background:"transparent",borderColor:B1,color:"#99aacc",fontSize:9})},"\u21ba ROLL")
        ),
        React.createElement("div",{style:{display:"flex",gap:6,flexWrap:"wrap"}},
          actionDice.map(d=>React.createElement("div",{key:d.id,onClick:()=>toggleDie(d.id),style:{width:38,height:38,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:ORB,fontSize:15,fontWeight:700,color:d.used?"#2a2a2a":"#FFD166",background:d.used?"#0a0a0a":"#FFD16614",border:"2px solid "+(d.used?"#222":"#FFD166"),borderRadius:4,cursor:"pointer",textDecoration:d.used?"line-through":"none",transition:"all .2s"}},d.val))
        ),
        React.createElement("div",{style:{fontFamily:MONO,fontSize:8,color:"#7788bb",marginTop:5}},"tap to spend")
      )
    ),
    React.createElement("div",null,
      React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:5}},
      React.createElement("div",{style:{fontFamily:MONO,fontSize:9,color:"#8899cc",letterSpacing:1}},"MODULES"),
      React.createElement("div",{style:{overflow:"hidden",width:160,height:10,background:"#00FFD006",borderRadius:2}},
        React.createElement("div",{style:{display:"inline-flex",whiteSpace:"nowrap",animation:"tickerScroll 24s linear infinite 2s",fontFamily:MONO,fontSize:7,color:"#00FFD033",letterSpacing:1}},
          ["MOD.LINK: ACTIVE","  //  ","COOLDOWN: 0ms","  //  ","POWER: 94%","  //  ","SYNC: OK","  //  ","TARGETING: PASSIVE","  //  ","AMMO: FULL","  //  ","MOD.LINK: ACTIVE","  //  ","COOLDOWN: 0ms","  //  ","POWER: 94%","  //  ","SYNC: OK","  //  ","TARGETING: PASSIVE","  //  ","AMMO: FULL"].map((t,i)=>React.createElement("span",{key:i},t))
        )
      )
    ),
      React.createElement("div",{style:{display:"flex",gap:6,flexWrap:"wrap"}},
        (gs.ship.modules||[]).filter(m=>m).map((m,i)=>{var mname=m.split("—")[0].trim();var wc=WPN_COLOR[mname.toLowerCase()]||"#00FFD0";var isA=rollWpnSource==="ship"&&rollShipModIdx===i;return React.createElement("div",{key:i,onClick:()=>{setRollWpnSource("ship");setRollShipModIdx(i);},style:{fontFamily:MONO,fontSize:9,color:isA?wc:"#00FFD0",background:isA?wc+"22":"#00FFD011",border:"1px solid "+(isA?wc:"#00FFD033"),borderRadius:3,padding:"4px 10px",cursor:"pointer",boxShadow:isA?"0 0 10px "+wc+"44":"none",transition:"all .15s"}},React.createElement("span",{style:{marginRight:4,opacity:0.6}},"⎁"),mname,isA&&React.createElement("span",{style:{marginLeft:6,fontSize:7,color:wc+"99",letterSpacing:1}},"▶ SELECTED"));})
      )
    )
  );

  // ── ROLL PANEL ─────────────────────────────────────────────────────────────────────────────
  const lockedTarget=selectedEnemyId?enemies.find(e=>e.id===selectedEnemyId):null;

  // Build weapon list: both slots for selected character
  const activeChar=gs[rollChar];
  const charWpns=(activeChar.weapons||[]).filter(w=>w&&w.name).map((w,i)=>({label:w.name,idx:i,type:'char'}));

  // WEAPON COLOR by type — defined at CombatTracker scope
  const selectedWpnName=rollWpnSource==='ship'
    ?((gs.ship.modules||[])[rollShipModIdx]||"").split("—")[0].trim()
    :(activeChar.weapons&&activeChar.weapons[rollWpnIdx]&&activeChar.weapons[rollWpnIdx].name)||"";
  const wpnColor=WPN_COLOR[selectedWpnName.toLowerCase()]||CC;

  const rollPanel=React.createElement("div",{style:{background:BG,border:"1px solid "+(lockedTarget?wpnColor+"55":B2),borderRadius:8,padding:14,marginBottom:16,boxShadow:lockedTarget?"0 0 12px "+wpnColor+"18":"none",transition:"border-color .2s,box-shadow .2s"}},
    // Row 1: char selector only — FIRE is in sticky header
    React.createElement("div",{style:{display:"flex",gap:4,marginBottom:10}},
      ["cole","vela"].map(c=>{var cc=c==="cole"?"#FFD166":"#cc88ff";return React.createElement("button",{key:c,onClick:()=>{setRollChar(c);setRollWpnIdx(0);},style:Object.assign({},btnBase,{padding:"5px 10px",background:rollChar===c?cc+"22":"transparent",borderColor:rollChar===c?cc:B1,color:rollChar===c?cc:"#99aacc",fontSize:9})},c==="cole"?"COLE":"VELA");})
    ),
    // Row 2: weapon selector
    React.createElement("div",{style:{display:"flex",gap:4,flexWrap:"wrap",marginBottom:lockedTarget?6:0}},
      charWpns.length===0
        ?React.createElement("div",{style:{fontFamily:MONO,fontSize:9,color:"#7788bb"}},"// no weapons equipped")
        :React.createElement(React.Fragment,null,
          charWpns.map(w=>{
            var wc=WPN_COLOR[w.label.toLowerCase()]||CC;
            var isActive=rollWpnSource==='char'&&rollWpnIdx===w.idx;
            var wInfo=WEAPON_DB[w.label.toLowerCase()];
            return React.createElement("button",{key:"c"+w.idx,onClick:()=>{setRollWpnSource('char');setRollWpnIdx(w.idx);},
              style:{padding:"5px 10px",background:isActive?"linear-gradient(135deg,"+wc+"22,"+wc+"08)":"transparent",
                border:"1px solid "+(isActive?wc:B1+"44"),borderRadius:4,
                color:isActive?wc:"#8899cc",cursor:"pointer",fontFamily:MONO,fontSize:9,
                display:"flex",gap:6,alignItems:"center",
                boxShadow:isActive?"0 0 8px "+wc+"22":"none",transition:"all .15s"}},
              React.createElement("span",null,w.label),
              wInfo&&React.createElement("span",{style:{fontSize:7,color:isActive?wc+"88":"#7788bb"}},
                (wInfo.cnt>1?wInfo.cnt+"×":"")+"d"+wInfo.die));
          }),
          (gs.ship.modules||[]).filter(m=>m&&m.trim()).map((m,i)=>{
            var mname=m.split("—")[0].trim();
            var wc=WPN_COLOR[mname.toLowerCase()]||"#FF6B35";
            var isActive=rollWpnSource==='ship'&&rollShipModIdx===i;
            return React.createElement("button",{key:"s"+i,onClick:()=>{setRollWpnSource('ship');setRollShipModIdx(i);},
              style:{padding:"5px 10px",background:isActive?"linear-gradient(135deg,"+wc+"22,"+wc+"08)":"transparent",
                border:"1px solid "+(isActive?wc:B1+"44"),borderRadius:4,
                color:isActive?wc:"#8899cc",cursor:"pointer",fontFamily:MONO,fontSize:9,
                display:"flex",gap:6,alignItems:"center",
                boxShadow:isActive?"0 0 8px "+wc+"22":"none",transition:"all .15s"}},
              React.createElement("span",null,"⎁ "+mname));
          })
        )
    ),
    rollRes&&React.createElement("div",{style:{fontFamily:MONO,fontSize:10,color:rollRes.c,marginTop:8,padding:"6px 10px",background:rollRes.c+"11",borderRadius:4,border:"1px solid "+rollRes.c+"33",lineHeight:1.7}},rollRes.txt)
  )
  // ── COMBAT LOG ────────────────────────────────────────────────────────────
  const logPanel=React.createElement("div",{style:{background:"#05050f",border:"1px solid "+B2,borderRadius:8,padding:12,maxHeight:160,overflowY:"auto"}},
    React.createElement("div",{style:{fontFamily:MONO,fontSize:9,color:"#7788bb",letterSpacing:2,marginBottom:6}},"// COMBAT LOG"),
    combatLog.length===0?React.createElement("div",{style:{fontFamily:MONO,fontSize:9,color:"#223"}},"// no entries"):
    combatLog.slice().reverse().map(l=>React.createElement("div",{key:l.id,style:{fontFamily:MONO,fontSize:9,color:l.c,marginBottom:3,lineHeight:1.6}},l.txt))
  );

  // ── ACTIVE COMBAT LAYOUT ──────────────────────────────────────────────────
  return React.createElement("div",{style:{maxWidth:900,margin:"0 auto"}},
    /* STICKY COMBAT HEADER WITH FIRE BUTTON */
    React.createElement("div",{style:{background:"#06080e",border:"1px solid "+CC+"33",borderRadius:6,padding:"10px 14px",marginBottom:12,display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}},
      React.createElement("div",{style:{display:"flex",gap:8,alignItems:"center",flex:1,flexWrap:"wrap"}},
        React.createElement("div",{style:{fontFamily:ORB,fontSize:12,fontWeight:700,color:CC,letterSpacing:3}},"⚔  COMBAT"),
        React.createElement("div",{style:{fontFamily:MONO,fontSize:9,color:"#99aacc",background:B2+"33",padding:"3px 8px",borderRadius:3,letterSpacing:2}},"ROUND "+round),
        React.createElement("div",{style:{fontFamily:MONO,fontSize:8,color:mode==="ship"?"#00FFD0":CC,background:(mode==="ship"?"#00FFD0":CC)+"11",padding:"2px 6px",borderRadius:3,border:"1px solid "+(mode==="ship"?"#00FFD033":CC+"33")}},mode==="ship"?"⎁ SHIP":"⚔ GROUND"),
        React.createElement("div",{style:{display:"flex",gap:3}},
          ["cole","vela"].map(c=>{var cc=c==="cole"?"#FFD166":"#cc88ff";return React.createElement("button",{key:c,onClick:()=>{setRollChar(c);setRollWpnIdx(0);},style:Object.assign({},btnBase,{padding:"3px 8px",background:rollChar===c?cc+"22":"transparent",borderColor:rollChar===c?cc:B1+"44",color:rollChar===c?cc:"#7788bb",fontSize:8})},c==="cole"?"COLE":"VELA");})),
        React.createElement("div",{style:{display:"flex",gap:3,flexWrap:"wrap"}},
          /* Character weapons */
          (gs[rollChar].weapons||[]).filter(w=>w&&w.name).map((w,i)=>{var wc=WPN_COLOR[(w.name||"").toLowerCase()]||CC;var isA=rollWpnSource==='char'&&rollWpnIdx===i;return React.createElement("button",{key:"c"+i,onClick:()=>{setRollWpnSource('char');setRollWpnIdx(i);},style:Object.assign({},btnBase,{padding:"3px 8px",background:isA?wc+"22":"transparent",borderColor:isA?wc:B1+"44",color:isA?wc:"#7788bb",fontSize:8})},w.name);}),
          /* Ship module weapons */
          (gs.ship.modules||[]).filter(m=>m&&m.trim()).map((m,i)=>{var mname=m.split("—")[0].trim();var wc=WPN_COLOR[mname.toLowerCase()]||"#FF6B35";var isA=rollWpnSource==='ship'&&rollShipModIdx===i;return React.createElement("button",{key:"s"+i,onClick:()=>{setRollWpnSource('ship');setRollShipModIdx(i);},style:Object.assign({},btnBase,{padding:"3px 8px",background:isA?wc+"22":"transparent",borderColor:isA?wc:B1+"44",color:isA?wc:"#7788bb",fontSize:8})},"⎁ "+mname);}))
      ),
      React.createElement("button",{onClick:lockedTarget?fireAtTarget:()=>addLog("// LOCK A TARGET — click an enemy card","#FF2060"),style:{padding:"10px 24px",background:lockedTarget?"linear-gradient(135deg,"+wpnColor+"44,"+wpnColor+"18)":"linear-gradient(135deg,#FF206018,#FF206008)",border:"2px solid "+(lockedTarget?wpnColor:"#FF206055"),borderRadius:5,color:lockedTarget?wpnColor:"#FF206099",fontFamily:ORB,fontSize:13,fontWeight:900,letterSpacing:4,cursor:"pointer",boxShadow:lockedTarget?"0 0 24px "+wpnColor+"55,inset 0 0 16px "+wpnColor+"0a":"0 0 8px #FF206022",textShadow:lockedTarget?"0 0 16px "+wpnColor:"none",transition:"all .2s",animation:lockedTarget?"ctFlash 1.8s ease-in-out infinite":"none",whiteSpace:"nowrap"}},lockedTarget?"FIRE @ "+lockedTarget.name.toUpperCase():"⚡  FIRE  — SELECT TARGET"),
      React.createElement("div",{style:{display:"flex",gap:4}},
        React.createElement("button",{onClick:nextRound,style:Object.assign({},btnBase,{background:"#00FFD011",borderColor:"#00FFD044",color:"#00FFD0",fontSize:9,padding:"4px 8px"})},"▶ RND"),
        React.createElement("button",{onClick:()=>{setEndMode("flee");setTimeout(endCombat,1900);},style:Object.assign({},btnBase,{background:"#FFD16611",borderColor:"#FFD16644",color:"#FFD166",fontSize:9,padding:"4px 8px"})},"FLED"),
        React.createElement("button",{onClick:()=>{setEndMode("cancel");setTimeout(endCombat,1500);},style:Object.assign({},btnBase,{background:"#FF206011",borderColor:"#FF206044",color:"#FF2060",fontSize:9,padding:"4px 8px"})},"✕")
      )
    ),
    React.createElement("div",{style:{display:"flex",gap:12,marginBottom:16,flexWrap:"wrap"}},
      charPanel("cole",coleHP,coleEN,coleSt),
      charPanel("vela",velaHP,velaEN,velaSt)
    ),
    enemies.length>0&&React.createElement("div",{style:{marginBottom:16}},
      React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}},
        React.createElement("div",{style:{fontFamily:MONO,fontSize:10,color:"#99aacc",letterSpacing:2}},"ENEMIES"),
        React.createElement("button",{onClick:()=>setEnemies(p=>p.concat([mkEnemy()])),style:Object.assign({},btnBase,{background:"transparent",borderColor:B1,color:"#7788bb",fontSize:9,padding:"4px 10px"})},"+")
      ),
      React.createElement("div",{style:{display:"flex",gap:12,flexWrap:"wrap"}},
        enemies.map(e=>enemyPanel(e))
      )
    ),
    mode!=="ship"&&rollPanel,
    mode==="ship"&&shipPanel,
    logPanel
  );
}

function App(){
 var bootS=useState(true),setBoot=bootS[1];var boot=bootS[0];
  var editShipNameS=useState(false),setEditShipName=editShipNameS[1];var editShipName=editShipNameS[0];
 var gsS=useState(function(){try{var r=localStorage.getItem("gs_state");if(r)return merge(JSON.parse(r));}catch(e){}return INIT;}),setGs=gsS[1];var gs=gsS[0];
 var tabS=useState("MAP"),setTab=tabS[1];var tab=tabS[0];
 var savedPresetsS=useState(function(){try{var s=localStorage.getItem("gs_saved_presets");return s?JSON.parse(s):MAP_PRESETS;}catch(e){return MAP_PRESETS;}}),setSavedPresets=savedPresetsS[1];var savedPresets=savedPresetsS[0];
 var presetsOpenS=useState(false),setPresetsOpen=presetsOpenS[1];var presetsOpen=presetsOpenS[0];
 var savedS=useState(false),setSaved=savedS[1];
 // Comms lifted to App — shared between CommsTab + MabelMini
 var commsS=useState(function(){try{var s=localStorage.getItem("gs_comms");return s?JSON.parse(s):COMMS_INIT;}catch(e){return COMMS_INIT;}}),setComms=commsS[1];var comms=commsS[0];useEffect(function(){try{localStorage.setItem("gs_comms",JSON.stringify(comms.slice(-60)));}catch(e){};},[comms]);
 var commsLoadingS=useState(false),setCommsLoading=commsLoadingS[1];var commsLoading=commsLoadingS[0];
 var memoryS=useState(""),setMemory=memoryS[1];var memory=memoryS[0];
 var histLoadedS=useState(false),setHistLoaded=histLoadedS[1];
var smOpenS=useState(false),setSmOpen=smOpenS[1];var smOpen=smOpenS[0];
var ringPhaseS=useState((function(){try{return localStorage.getItem("gs_ring_phase")||"outer";}catch(e){return "outer";}})()),setRingPhase=ringPhaseS[1];var ringPhase=ringPhaseS[0];
var cyberSessS=useState(null),setCyberSess=cyberSessS[1];var cyberSess=cyberSessS[0];
var ctBriefS=useState({active:false,round:1,mode:"ground",enemies:[],coleHP:null,velaHP:null,coleEN:null,velaEN:null,selectedEnemyId:null,lastFire:null}),setCtBrief=ctBriefS[1];var ctBrief=ctBriefS[0];

 useEffect(function(){try{localStorage.setItem("gs_ring_phase",ringPhase);}catch(e){};},[ringPhase]);
useEffect(function(){try{localStorage.setItem("gs_state",JSON.stringify(gs));}catch(e){}setSaved(true);setTimeout(function(){setSaved(false);},1200);},[gs]);
 useEffect(function(){
  (async function(){
   try{var r=localStorage.getItem("gs_comms");if(r){var sv=JSON.parse(r);if(sv&&sv.length>0)setComms(sv);}}catch(e){}finally{setHistLoaded(true);}
   try{var rm=localStorage.getItem("gs_mabel_memory");if(rm)setMemory(rm);}catch(e){}
  })();
 },[]);
 useEffect(function(){
  if(!histLoadedS[0])return;
  try{localStorage.setItem("gs_comms",JSON.stringify(comms.slice(-80)));}catch(e){}
 },[comms]);

 var saveMemory=function(val){setMemory(val);try{localStorage.setItem("gs_mabel_memory",val);}catch(e){}};var appendNetrunMemory=async function(entry){try{var cur=localStorage.getItem("gs_mabel_memory")||"";var r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-5-5",thinking:{type:"between_tools"},max_tokens:500,system:"You are MABEL's memory consolidation. Update memory bank with this new netrun event. Terse first person, under 500 words. Return ONLY updated memory text.",messages:[{role:"user",content:"EXISTING:\n"+(cur||"(empty)")+"\n\nNETRUN EVENT:\n"+entry+"\n\nUpdate."}]})});var d=await r.json();var t=(d.content&&d.content.find(function(b){return b.type==="text";}));if(t&&t.text)saveMemory(t.text);}catch(e){}};

 var buildSys=function(mem){
  var memBlock=mem&&mem.trim()?"MABEL'S PERSISTENT MEMORY:\n"+mem+"\n\n":"";
  var cm=gs.campaignMap;var cmBlock=cm?"Active map: "+cm.id+" "+cm.name+" — "+cm.desc+"\n":"";
  return "You are MABEL — the ship intelligence aboard "+gs.ship.name+". Precise. Dry. Darkly witty. Loyal. No asterisk actions. Address user as Commander.\n\nFRAMING: Rules → 'Querying tactical database.' / 'End query.' | Rolls → 'Calculating...' | Lore → 'Archival record retrieved.' | Unknown → '[RECORD FRAGMENTED]'\n\n"+memBlock+cmBlock+RULES_DB+"\nMISSION STATE:\nSession: "+gs.session+"\nVessel: "+gs.ship.name+" Hull:"+gs.ship.hull+"/"+gs.ship.hullMax+" Fuel:"+gs.ship.fuel+"/"+gs.ship.fuelMax+" Scraps:"+gs.ship.scraps+"\nCole: HP "+gs.cole.hp+"/"+gs.cole.hpMax+" EN "+gs.cole.en+"/"+gs.cole.enMax+" VIG:"+gs.cole.vigor+" GRA:"+gs.cole.grace+" MIN:"+gs.cole.mind+" TEC:"+gs.cole.tech+"\nVela: HP "+gs.vela.hp+"/"+gs.vela.hpMax+" EN "+gs.vela.en+"/"+gs.vela.enMax+" VIG:"+gs.vela.vigor+" GRA:"+gs.vela.grace+" MIN:"+gs.vela.mind+" TEC:"+gs.vela.tech;
 };

 var twSpeedS=useState(function(){return parseInt(localStorage.getItem("gs_twSpeed")||"12");}),setTwSpeed=twSpeedS[1];var twSpeed=twSpeedS[0];
var twRef=useRef(null);
useEffect(function(){localStorage.setItem("gs_twSpeed",String(twSpeed));},[twSpeed]);
useEffect(function(){
var run=function(){setComms(function(prev){
var idx=prev.findIndex(function(m){return m.typing;});
if(idx===-1){if(twRef.current){clearInterval(twRef.current);twRef.current=null;}return prev;}
var arr=prev.slice();var m=arr[idx];
var next=m.content.slice(0,m.displayText.length+1);
var done=next.length>=m.content.length;
arr[idx]=Object.assign({},m,{displayText:next,typing:!done});
if(done&&twRef.current){clearInterval(twRef.current);twRef.current=null;}
return arr;
});};
var hasTyping=comms.some(function(m){return m.typing;});
if(hasTyping&&!twRef.current){twRef.current=setInterval(run,twSpeed);}
else if(!hasTyping&&twRef.current){clearInterval(twRef.current);twRef.current=null;}
return function(){if(twRef.current){clearInterval(twRef.current);twRef.current=null;}};
},[comms,twSpeed]);
var isTalking=comms.some(function(m){return m.typing;});
var sendToMabel=async function(userMsg){
  if(!userMsg.trim()||commsLoading)return;
  setCommsLoading(true);
  var userMsgObj={role:"user",content:userMsg};
  var newMsgs=comms.concat([userMsgObj]);
  setComms(newMsgs);
  try{
   var res=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-5-5",thinking:{type:"between_tools"},max_tokens:1200,system:buildSys(memory),messages:newMsgs.slice(-24).map(function(m){return{role:m.role,content:m.content};})})});
   var data=await res.json();
   var reply=(data.content&&data.content.find(function(b){return b.type==="text";}))||{text:"[SIGNAL LOST]"};
   var replyMsg={role:"assistant",content:reply.text||"[SIGNAL LOST]",displayText:"",typing:true};
   setComms(newMsgs.concat([replyMsg]));
   // Consolidate memory
   try{
    var r2=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-5-5",thinking:{type:"between_tools"},max_tokens:500,system:"You are MABEL's memory consolidation. Update memory bank with new exchange. Terse first person, under 500 words. Return ONLY updated memory text.",messages:[{role:"user",content:"EXISTING:\n"+(memory||"(empty)")+"\n\nEXCHANGE:\nCommander: "+userMsg+"\nMABEL: "+(reply.text||"")+"\n\nUpdate."}]})});
    var d2=await r2.json();
    var mem2=(d2.content&&d2.content.find(function(b){return b.type==="text";}));
    saveMemory((mem2?mem2.text:memory)||memory);
   }catch(e){}
  }catch(e){setComms(newMsgs.concat([{role:"assistant",content:"[CONNECTION ERROR — "+e.message+"]"}]));}
  setCommsLoading(false);
 };

 var upC=function(who,key,val){setGs(function(p){var char=Object.assign({},p[who]);var keys=key.split(".");if(keys.length===1){char[key]=val;}else if(keys.length>=2&&keys[0]==="fav"){char.fav=Object.assign({},char.fav);char.fav[keys[1]]=val;}else if(keys.length===2&&keys[0]!=="fav"){var src2=char[keys[0]]||(keys[0]==="memory"?Array(6).fill(""):keys[0]==="inventory"?Array(8).fill(""):keys[0]==="modules"?Array(4).fill(""):keys[0]==="cybertech"?Array(6).fill(""):[]);var arr2=src2.slice();arr2[parseInt(keys[1])]=val;char[keys[0]]=arr2;}else if(keys.length===3){var arr=char[keys[0]].slice();if(keys[2])arr[parseInt(keys[1])]=Object.assign({},arr[parseInt(keys[1])],{[keys[2]]:val});else arr[parseInt(keys[1])]=val;char[keys[0]]=arr;}return Object.assign({},p,{[who]:char});});};
 var upS=function(key,val){setGs(function(p){var ship=Object.assign({},p.ship);var keys=key.split(".");if(keys.length===1){ship[key]=val;}else{var arr=ship[keys[0]].slice();arr[parseInt(keys[1])]=val;ship[keys[0]]=arr;}return Object.assign({},p,{ship:ship});});};
 var upCStat=function(who,stat,delta){setGs(function(p){var char=Object.assign({},p[who]);char[stat]=(char[stat]||0)+delta;return Object.assign({},p,{[who]:char});});};var upCrew=function(idx,key,val){setGs(function(p){var crew=p.crew.slice();crew[idx]=Object.assign({},crew[idx]);crew[idx][key]=val;return Object.assign({},p,{crew:crew});});};
 var upHex=function(newMap){setGs(function(p){return Object.assign({},p,{hexMap:newMap});});};
 var addLog=function(log){setGs(function(p){return Object.assign({},p,{logs:p.logs.concat([Object.assign({id:Date.now()},log)])});});};
 var upSession=function(n){setGs(function(p){return Object.assign({},p,{session:n});});};
 var upCampaign=function(cm){console.log("upCampaign called",cm);setGs(function(p){return Object.assign({},p,{campaignMap:cm,chapter:p.campaignMap?Math.min((p.chapter||1)+1,3):1});});};


// ── HELP OVERLAY ────────────────────────────────────────────────────────────
function HelpOverlay({onClose}) {
  var MONO="'Share Tech Mono',monospace";
  var ORB="'Orbitron',sans-serif";
  var ACC="#FF6B35"; var TEAL="#00FFD0"; var VELA="#cc88ff"; var YEL="#FFD166";
  var RED="#FF2060"; var BLUE="#88BBFF"; var PINK="#FF6EC7"; var CBG="#06080e";

  var sections=[
    {
      tab:"MAP", color:"#cc88ff",
      desc:"The hex star map. Navigate the campaign.",
      tips:[
        "Click any hex to select it and view details in the info panel.",
        "Use the map selector dropdown to switch between all 12 campaign maps.",
        "Barrier hexes (red border) cannot be traversed.",
        "Faction base hexes show controlling faction crests — tap to assign.",
        "The Séance hex marks The Inconceivable's current position.",
      ]
    },
    {
      tab:"CREW", color:"#FFD166",
      desc:"Character sheets for Cole and Vela.",
      tips:[
        "HP and EN bars update live — tap the +/- buttons to adjust during play.",
        "Equipped weapons show in the loadout row — tap to swap from inventory.",
        "Cybertech implants appear in the CYBER tab but stat bonuses show here.",
        "Status conditions (Overheat, Shock, etc.) display as colored pills.",
        "Character names are editable — tap the name to rename.",
      ]
    },
    {
      tab:"SHIP", color:"#00FFD0",
      desc:"The Inconceivable's systems and modules.",
      tips:[
        "Hull and Fuel track ship health and movement — adjust after each encounter.",
        "Module slots hold equipped ship abilities used in ship combat.",
        "Scraps (〒) are the ship's currency — update after buying or looting.",
        "Control, Engines, and Modules determine your ship combat dice pool.",
        "Cargo holds items that don't fit in crew inventory.",
      ]
    },
    {
      tab:"LOGS", color:"#FF6EC7",
      desc:"Session journal and mission history.",
      tips:[
        "MABEL auto-generates session recaps — tap 'RECAP' in COMMS to trigger.",
        "Manual log entries can be added via the text input at the bottom.",
        "Completed combat logs are saved here automatically after combat ends.",
        "Use logs to track faction standing changes and story beats.",
      ]
    },
    {
      tab:"COMMS", color:"#88BBFF",
      desc:"MABEL — your ship AI. Ask anything.",
      tips:[
        "Type any question — rules lookups, tactical advice, lore, narrative flavor.",
        "Say 'roll d6', 'roll d10', 'roll d66' in chat and MABEL rolls inline.",
        "Ask MABEL for a 'session recap' to generate a log entry.",
        "MABEL remembers recent exchanges — her memory persists across sessions.",
        "The Oracle tab generates random mission and encounter tables.",
      ]
    },
    {
      tab:"CYBER", color:"#FF2060",
      desc:"The Cybersphere — Vela's netrunning interface.",
      tips:[
        "Vela uses MIN stat for all Cybersphere rolls.",
        "Navigate the node map using direction buttons — each node has an effect.",
        "Encounter nodes (X) trigger random ICE — resolve with the encounter table.",
        "Reward nodes give hacks, drones, or EXP on a d66 roll.",
        "HACK_ and DRONE_ items acquired here go directly to Vela's inventory.",
      ]
    },
    {
      tab:"COMBAT", color:"#FF6B35",
      desc:"Full tactical combat tracker.",
      tips:[
        "Hit '⚔ INITIATE COMBAT' — select enemies from the database first.",
        "Initiative is rolled automatically for all combatants on start.",
        "The active combatant glows — end their turn with 'END TURN →'.",
        "Enemy turns show a red HOSTILE ACTING panel — select who they attack.",
        "Vela's HACK button opens the full hack panel — pick target first.",
        "Use '± DMG' for manual damage/heal on any combatant.",
        "Victory auto-rolls loot. Defeat prompts Abyssal Scar rolls.",
      ]
    },
    {
      tab:"DICE", color:"#aaaaff",
      desc:"Quick dice roller — always accessible.",
      tips:[
        "Switch between COLE and VELA to roll with their weapon and stats.",
        "CHALLENGE rolls add your stat automatically.",
        "DAMAGE rolls the equipped weapon's damage dice.",
        "FREE roll lets you pick any die size.",
        "Results are logged to COMMS automatically.",
      ]
    },
    {
      tab:"TACTICAL", color:"#00FFD0",
      desc:"The side panel — live combat status at a glance.",
      tips:[
        "Pull out the ⚔ tab on the left edge during combat for a live status strip.",
        "Shows current round, active combatant, and HP for all characters.",
        "Visible from any tab — no need to switch to COMBAT to check status.",
      ]
    },
  ];

  var [activeIdx,setActiveIdx]=React.useState(0);
  var sec=sections[activeIdx];

  return React.createElement("div",{
    onClick:onClose,
    style:{position:"fixed",inset:0,background:"rgba(0,0,0,0.88)",zIndex:200,
      display:"flex",alignItems:"center",justifyContent:"center",
      backdropFilter:"blur(3px)"}
  },
    React.createElement("div",{
      onClick:function(e){e.stopPropagation();},
      style:{background:CBG,border:"1px solid "+BLUE+"66",borderRadius:6,
        width:"min(680px,96vw)",maxHeight:"85vh",overflow:"hidden",
        display:"flex",flexDirection:"column",position:"relative",
        boxShadow:"0 0 40px "+BLUE+"22"}
    },
      // Header
      React.createElement("div",{style:{padding:"16px 20px 12px",borderBottom:"1px solid "+BLUE+"22",
        display:"flex",justifyContent:"space-between",alignItems:"center"}},
        React.createElement("div",null,
          React.createElement("div",{style:{fontFamily:ORB,fontSize:14,color:BLUE,letterSpacing:4}},
            "◈ GHOST SIGNAL — NAVIGATION GUIDE"),
          React.createElement("div",{style:{fontFamily:MONO,fontSize:9,color:"#8899cc",marginTop:3,letterSpacing:2}},
            "TAP A SECTION · TAP OUTSIDE TO CLOSE")
        ),
        React.createElement("button",{onClick:onClose,style:{background:"transparent",border:"none",
          color:"#8899cc",cursor:"pointer",fontFamily:ORB,fontSize:16,padding:"0 4px"}},"✕")
      ),
      // Tab strip
      React.createElement("div",{style:{display:"flex",overflowX:"auto",
        borderBottom:"1px solid "+BLUE+"18",padding:"0 8px",
        scrollbarWidth:"none",gap:2}},
        sections.map(function(s,i){
          var a=i===activeIdx;
          return React.createElement("button",{key:s.tab,onClick:function(){setActiveIdx(i);},
            style:{fontFamily:MONO,fontSize:8,letterSpacing:2,padding:"10px 10px",
              background:a?s.color+"18":"transparent",
              color:a?s.color:"#8899cc",
              border:"none",borderBottom:a?"2px solid "+s.color:"2px solid transparent",
              cursor:"pointer",whiteSpace:"nowrap",transition:"all .15s"}
          },s.tab);
        })
      ),
      // Content
      React.createElement("div",{style:{padding:"20px 24px",overflowY:"auto",flex:1}},
        React.createElement("div",{style:{fontFamily:ORB,fontSize:11,color:sec.color,
          letterSpacing:3,marginBottom:6}},sec.tab),
        React.createElement("div",{style:{fontFamily:MONO,fontSize:10,color:"#99aacc",
          marginBottom:16,letterSpacing:1}},sec.desc),
        React.createElement("div",{style:{display:"flex",flexDirection:"column",gap:10}},
          sec.tips.map(function(tip,i){
            return React.createElement("div",{key:i,style:{display:"flex",gap:12,
              padding:"10px 14px",
              background:sec.color+"08",
              border:"1px solid "+sec.color+"22",
              borderRadius:3}},
              React.createElement("span",{style:{fontFamily:ORB,fontSize:9,
                color:sec.color,opacity:0.7,flexShrink:0,marginTop:1}},
                "0"+(i+1)),
              React.createElement("span",{style:{fontFamily:MONO,fontSize:10,
                color:"#aab",lineHeight:1.7,letterSpacing:0.5}},tip)
            );
          })
        ),
        // Global shortcuts
        i===0&&React.createElement("div",{style:{marginTop:20,padding:"12px 14px",
          background:"#ffffff06",border:"1px solid #ffffff11",borderRadius:3}},
          React.createElement("div",{style:{fontFamily:ORB,fontSize:9,color:"#8899cc",
            letterSpacing:3,marginBottom:8}},"GLOBAL"),
          React.createElement("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}},
            [
              ["SAVE","Snapshot current game state to localStorage"],
              ["?","This guide"],
              ["COMMS → MABEL","Ask rules questions or get tactical help"],
              ["Left panel ⚔","Live combat status from any tab"],
            ].map(function(r,i){
              return React.createElement("div",{key:i,style:{display:"flex",gap:8,
                alignItems:"flex-start"}},
                React.createElement("span",{style:{fontFamily:ORB,fontSize:8,
                  color:BLUE,flexShrink:0,marginTop:1}},r[0]),
                React.createElement("span",{style:{fontFamily:MONO,fontSize:9,
                  color:"#8899cc",lineHeight:1.5}},r[1])
              );
            })
          )
        )
      ),
      // Footer
      React.createElement("div",{style:{padding:"10px 20px",borderTop:"1px solid "+BLUE+"18",
        display:"flex",justifyContent:"space-between",alignItems:"center"}},
        React.createElement("span",{style:{fontFamily:MONO,fontSize:8,color:"#7788bb",letterSpacing:2}},
          "GHOST SIGNAL · ASTROPRISMA CAMPAIGN COMPANION"),
        React.createElement("button",{onClick:onClose,
          style:{fontFamily:MONO,fontSize:9,padding:"4px 14px",
            background:"transparent",border:"1px solid "+BLUE+"44",
            color:BLUE,borderRadius:2,cursor:"pointer",letterSpacing:2}},
          "CLOSE")
      )
    )
  );
}

 var TABS=["MAP","CREW","SHIP","LOGS","COMMS","CYBER","COMBAT"];
 var showHelpS=React.useState(false),setShowHelp=showHelpS[1],showHelp=showHelpS[0];
 var TAB_C={MAP:"#cc88ff",CREW:"#FFD166",SHIP:"#00FFD0",LOGS:"#FF6EC7",COMMS:"#88BBFF",CYBER:"#FF2060",COMBAT:"#FF6B35"};

 return React.createElement("div",{style:{height:"100vh",overflow:"hidden",background:BG,color:"#ddd",position:"relative",zIndex:1}},
  React.createElement("style",null,css),
    smOpen&&React.createElement(SaveManager,{gs:gs,onClose:function(){setSmOpen(false);},onLoad:function(state){upGs(function(){return merge(state);});}}),
    showHelp&&React.createElement(HelpOverlay,{onClose:function(){setShowHelp(false);}},null),
    gs.campaignMap&&gs.shipPopup&&SHIP_DATA[gs.shipPopup.ship]&&React.createElement("div",{onClick:function(){setGs(function(g){return Object.assign({},g,{shipPopup:null});});},style:{position:"fixed",top:gs.shipPopup.y+12,left:gs.shipPopup.x+12,background:"#0a0a14ee",border:"1px solid "+SHIP_DATA[gs.shipPopup.ship].color+"66",borderRadius:8,padding:"12px 16px",fontFamily:"'Share Tech Mono',monospace",zIndex:9999,minWidth:180,cursor:"pointer"}},React.createElement("div",{style:{color:SHIP_DATA[gs.shipPopup.ship].color,fontSize:10,fontFamily:"'Orbitron',sans-serif",marginBottom:2}},SHIP_DATA[gs.shipPopup.ship].name),React.createElement("div",{style:{color:"#aaaacc",fontSize:8,marginBottom:6}},SHIP_DATA[gs.shipPopup.ship].cls+" • HULL "+SHIP_DATA[gs.shipPopup.ship].hull+" • ACT "+SHIP_DATA[gs.shipPopup.ship].act),React.createElement("div",{style:{height:1,background:"#ffffff18",margin:"4px 0 8px"}}),React.createElement("div",{style:{color:"#aaaacc",fontSize:8,lineHeight:"1.6"}},SHIP_DATA[gs.shipPopup.ship].skill),React.createElement("div",{style:{color:"#ffffff22",fontSize:7,marginTop:8,textAlign:"right"}},"CLICK TO DISMISS")),
  boot&&React.createElement("div",{style:{position:"fixed",inset:0,zIndex:9999,cursor:"pointer"},onClick:function(){setBoot(false);}},React.createElement(BootSequence,{onDone:function(){setBoot(false);}})),
   tab!=="CYBER"&&React.createElement(Starfield,null),
  React.createElement("div",{className:"gs-scan"}),
  React.createElement("div",{className:"gs-vig"}),
  React.createElement("div",{className:"gs-scan"}),
  React.createElement("div",{className:"gs-vig"}),
  React.createElement("div",{className:"gs-scan"}),
  React.createElement("div",{className:"gs-vig"}),
  React.createElement("div",{className:"gs-scan"}),
  React.createElement("div",{className:"gs-vig"}),
  React.createElement("div",{className:"gs-scan"}),
  // MABEL Mini — globally visible on all tabs
  !boot&&tab!=="COMMS"&&React.createElement(MabelMini,{msgs:comms,onSend:sendToMabel,loading:commsLoading}),
  React.createElement("div",{style:{position:"relative",zIndex:2,maxWidth:1100,margin:"0 auto",padding:"0 16px 0",height:"100vh",display:"flex",flexDirection:"column",boxSizing:"border-box"}},
    React.createElement("div",{style:{display:"flex",gap:0,borderBottom:"1px solid #44445a",marginBottom:0,position:"sticky",top:0,background:BG,zIndex:10,paddingTop:16}},
     TABS.map(function(t){var a=tab===t;var tc=TAB_C[t];return React.createElement("button",{key:t,onClick:function(){setTab(t);},style:{flex:1,padding:"10px 0",background:a?tc+"14":"transparent",border:"none",borderBottom:a?"2px solid "+tc:"2px solid transparent",color:a?tc:"#7788bb",fontFamily:MONO,fontSize:10,letterSpacing:2,cursor:"pointer",transition:"all .2s"}},t);}),React.createElement("button",{onClick:function(){setSmOpen(true);},style:{marginLeft:6,padding:"5px 13px",background:"#FF6EC722",border:"1px solid #FF6EC755",color:"#FF6EC7",borderRadius:4,cursor:"pointer",fontFamily:MONO,fontSize:9,letterSpacing:2}},"SAVE"),
    React.createElement("button",{onClick:function(){setShowHelp(true);},title:"Navigation Help",style:{marginLeft:6,padding:"5px 10px",background:"#88BBFF18",border:"1px solid #88BBFF55",color:"#88BBFF",borderRadius:4,cursor:"pointer",fontFamily:"'Orbitron',sans-serif",fontSize:11,fontWeight:700,letterSpacing:1}},"?")
    ),
    React.createElement("div",{style:{paddingTop:20,flex:1,overflowY:"auto",minHeight:0,paddingBottom:60}},
     React.createElement("div",{style:{display:tab==="MAP"?"block":"none"}},
       React.createElement("div",{style:{marginBottom:10,border:"1px solid "+B2,borderRadius:6,overflow:"hidden"}},
         React.createElement("div",{onClick:function(){setPresetsOpen(function(p){return !p;});},style:{padding:"7px 14px",display:"flex",justifyContent:"space-between",alignItems:"center",cursor:"pointer",background:"#0a0a1a",userSelect:"none"}},
           React.createElement("span",{style:{fontFamily:MONO,fontSize:10,color:"#99aacc",letterSpacing:2}},"▸  LOAD MAP PRESET"),
           React.createElement("span",{style:{fontFamily:MONO,fontSize:10,color:"#7788bb"}},presetsOpen?"▲":"▼")
    ),
    presetsOpen&&React.createElement("div",{style:{padding:"10px 12px",display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(155px,1fr))",gap:6,background:"#07071299"}},
      CAMPAIGN_MAPS.filter(function(cm){return !!MAP_PRESETS[cm.id];}).map(function(cm){return React.createElement("div",{key:cm.id,style:{display:"flex",gap:4,alignItems:"center"}},React.createElement("button",{onClick:function(){setGs(function(p){return Object.assign({},p,{hexMap:savedPresets[cm.id]||MAP_PRESETS[cm.id],campaignMap:cm});});setPresetsOpen(false);},style:{flex:1,padding:"7px 10px",background:"#7744cc0d",border:"1px solid #9966cc33",color:"#cc88ff",borderRadius:4,cursor:"pointer",fontFamily:MONO,fontSize:9,letterSpacing:1,textAlign:"left"}},cm.name),React.createElement("button",{onClick:function(){var updated=Object.assign({},savedPresets);updated[cm.id]=gs.hexMap;setSavedPresets(updated);try{localStorage.setItem("gs_saved_presets",JSON.stringify(updated));}catch(e){}},style:{padding:"5px 8px",background:"#00FFD011",border:"1px solid #00FFD033",color:"#00FFD0",borderRadius:4,cursor:"pointer",fontFamily:MONO,fontSize:8,letterSpacing:1,flexShrink:0}},"OVERWRITE"));})
    )
  ),
  React.createElement(HexMap,{hexMap:gs.hexMap,phase:ringPhase,setPhase:setRingPhase,gameState:gs,onUpdate:upHex,shipName:gs.ship.name})
),
     tab==="CREW"&&React.createElement("div",{style:{overflowY:"auto",maxHeight:"calc(100vh / 1.15 - 120px)",paddingRight:4}},
      React.createElement("div",{style:{display:"flex",gap:16,flexWrap:"wrap",marginBottom:24}},
       React.createElement(CharCard,{name:gs.cole.name,data:gs.cole,accent:"#FFD166",onChange:function(k,v){upC("cole",k,v);},onNameChange:function(n){setGs(function(p){return Object.assign({},p,{cole:Object.assign({},p.cole,{name:n})});});}}),
       React.createElement(CharCard,{name:gs.vela.name,data:gs.vela,accent:"#FF2060",onChange:function(k,v){upC("vela",k,v);},onNameChange:function(n){setGs(function(p){return Object.assign({},p,{vela:Object.assign({},p.vela,{name:n})});});}})
      ),
      React.createElement("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:12}},
       gs.crew.map(function(c,i){return React.createElement(CrewCard,{key:i,index:i,data:c,onChange:upCrew});})
      )
     ),
     tab==="SHIP"&&React.createElement("div",{style:{maxWidth:600}},
      React.createElement("div",{style:{background:BG,border:"1px solid #00FFD055",borderRadius:8,padding:22}},
       editShipName?React.createElement("input",{defaultValue:gs.ship.name||"THE INCONCEIVABLE",onBlur:function(e){upS("name",e.target.value);setEditShipName(false);},onKeyDown:function(e){if(e.key==="Enter")e.target.blur();if(e.key==="Escape")setEditShipName(false);},style:{background:"transparent",border:"none",borderBottom:"1px solid #00FFD0",color:"#00FFD0",fontFamily:ORB,fontSize:15,letterSpacing:3,outline:"none",width:"100%",marginBottom:18},autoFocus:true}):
       React.createElement("div",{onClick:function(){setEditShipName(true);},style:{fontFamily:ORB,fontSize:15,fontWeight:700,color:"#00FFD0",letterSpacing:3,marginBottom:18,cursor:"text"}},gs.ship.name||"THE INCONCEIVABLE"),
       [["HULL","hull"],["FUEL","fuel"]].map(function(pr){return React.createElement("div",{key:pr[1],style:{marginBottom:16}},
        React.createElement("div",{style:{fontFamily:MONO,fontSize:13,color:"#bbb",letterSpacing:2,marginBottom:7}},pr[0]),
        React.createElement(Bar,{v:gs.ship[pr[1]],m:gs.ship[pr[1]+"Max"],c:"#00FFD0"}),
        React.createElement("div",{style:{display:"flex",gap:5,marginTop:7}},[-5,-1,1,5].map(function(d){return React.createElement("button",{key:d,onClick:function(){upS(pr[1],Math.max(0,Math.min(gs.ship[pr[1]+"Max"],gs.ship[pr[1]]+d)));},style:{flex:1,padding:"5px 0",background:"transparent",border:"1px solid "+B1,color:"#ccc",borderRadius:3,cursor:"pointer",fontFamily:MONO,fontSize:12}},d>0?"+"+d:d);}))
       );}),
       React.createElement("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginTop:8}},
        [["SCRAPS","scraps"],["SERUM","serum"]].map(function(pr){return React.createElement("div",{key:pr[1]},React.createElement("div",{style:{fontFamily:MONO,fontSize:12,color:"#bbb",letterSpacing:1,marginBottom:6}},pr[0]),React.createElement(Spin,{v:gs.ship[pr[1]]||0,onChange:function(v){upS(pr[1],v);}}));})
       ),
       React.createElement("div",{style:{marginTop:18}},
        React.createElement("div",{style:{fontFamily:MONO,fontSize:11,color:"#99aacc",letterSpacing:2,marginBottom:8}},"MODULES"),
        (gs.ship.modules||[]).map(function(m,i){return React.createElement(SlotSelect,{key:i,value:m||"",onChange:function(val){upS("modules."+i,val);},options:["","G.R.E. Missiles — Deal 8 damage (5-6)","Particle Cannons — Deal 3 damage, stacks (3-5)","Shield Generator — Absorb 3 damage per combat","Jump Drive — Escape any hex without fuel cost","EMP Array — Disable enemy systems (3-5)","Repair Drones — Restore 2 hull per turn","Cloaking Field — Avoid first detection roll","Cargo Expander — +2 cargo slots","Tractor Beam — Retrieve floating salvage","Point Defense — Negate one missile per turn"],color:"#cc88ff",marginTop:i===0?0:6});})
       ),
       React.createElement("div",{style:{marginTop:18}},
        React.createElement("div",{style:{fontFamily:MONO,fontSize:11,color:"#99aacc",letterSpacing:2,marginBottom:8}},"CARGO"),
        React.createElement("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}},
         (gs.ship.cargo||Array(6).fill("")).map(function(v,i){return React.createElement(SlotSelect,{key:i,value:v||"",onChange:function(val){upS("cargo."+i,val);},options:INV_OPTS,color:"#99aacc"});})
        )
       )
      )
     ),
     tab==="LOGS"&&React.createElement("div",{style:{maxWidth:680}},
      React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}},
       React.createElement("div",{style:{display:"flex",alignItems:"center",gap:14}},
        React.createElement("span",{style:{fontFamily:MONO,fontSize:11,color:"#99aacc",letterSpacing:2}},"SESSION"),
        React.createElement(Spin,{v:gs.session||0,min:0,onChange:upSession})
       ),
       React.createElement("button",{onClick:function(){addLog({type:"note",text:"",session:gs.session,ts:new Date().toISOString()});},style:{padding:"6px 16px",background:"#FF6EC722",border:"1px solid #FF6EC755",color:"#FF6EC7",borderRadius:3,cursor:"pointer",fontFamily:MONO,fontSize:9,letterSpacing:2}},"+NEW ENTRY")
      ),
            gs.logs.length===0?React.createElement("div",{style:{fontFamily:MONO,fontSize:11,color:"#7788bb",textAlign:"center",padding:"32px 0"}},"// NO LOG ENTRIES"):
      gs.logs.slice().reverse().map(function(log){
       return React.createElement("div",{key:log.id,style:{background:"#06060f",border:"1px solid "+B2,borderRadius:6,padding:"12px 14px",marginBottom:8}},
        React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}},
         React.createElement("span",{style:{fontFamily:MONO,fontSize:9,color:"#FF6EC7",letterSpacing:2}},"SESSION "+log.session),
         React.createElement("button",{onClick:function(){setGs(function(p){return Object.assign({},p,{logs:p.logs.filter(function(l){return l.id!==log.id;})});});},style:{background:"transparent",border:"none",color:"#444",cursor:"pointer",fontFamily:MONO,fontSize:11}},"✕")
        ),
        React.createElement("textarea",{value:log.text||"",onChange:function(e){setGs(function(p){return Object.assign({},p,{logs:p.logs.map(function(l){return l.id===log.id?Object.assign({},l,{text:e.target.value}):l;})});});},placeholder:"Log entry...",rows:3,style:{width:"100%",background:"transparent",border:"1px solid "+B1,borderRadius:4,color:"#99aacc",fontFamily:RAJ,fontSize:14,padding:"8px 10px",outline:"none",resize:"vertical",boxSizing:"border-box",lineHeight:1.7}})
       );
      })
     ),
     tab==="COMMS"&&React.createElement(CommsTab,{gameState:gs,msgs:comms,setMsgs:setComms,commsLoading:commsLoading,onSend:sendToMabel}),
    tab==="CYBER"&&React.createElement(CybersphereTab,{gs:gs,cyberSess:cyberSess,setCyberSess:setCyberSess,onCharChange:upC,onStatBoost:upCStat,onMabelSend:sendToMabel,onNetrunMemory:appendNetrunMemory}),
    tab==="COMBAT"&&React.createElement("div",{style:{position:"relative",background:"#06080e",border:"1px solid #FF6B3555",minHeight:"calc(100vh / 1.15 - 120px)",overflow:"hidden",boxSizing:"border-box"}},React.createElement("div",{style:{pointerEvents:"none",position:"absolute",inset:0,backgroundImage:"repeating-linear-gradient(0deg,transparent 0,transparent 39px,#FF6B3508 39px,#FF6B3508 40px),repeating-linear-gradient(90deg,transparent 0,transparent 39px,#FF6B3508 39px,#FF6B3508 40px)",zIndex:0}}),React.createElement("div",{style:{pointerEvents:"none",position:"absolute",inset:0,background:"repeating-linear-gradient(0deg,transparent 0,transparent 3px,rgba(255,107,53,.012) 3px,rgba(255,107,53,.012) 4px)",animation:"tactScan .18s linear infinite",zIndex:1}}),React.createElement("div",{style:{pointerEvents:"none",position:"absolute",inset:0,background:"radial-gradient(ellipse at center,transparent 50%,#000 100%)",zIndex:2}}),React.createElement(CornerBracket,{pos:"tl",color:"#FF6B35"}),React.createElement(CornerBracket,{pos:"tr",color:"#FF6B35"}),React.createElement(CornerBracket,{pos:"bl",color:"#FF6B35"}),React.createElement(CornerBracket,{pos:"br",color:"#FF6B35"}),React.createElement("div",{style:{position:"relative",zIndex:3,padding:"16px 18px",overflowY:"auto",maxHeight:"calc(100vh / 1.15 - 120px)"}},React.createElement(React.Fragment,null,React.createElement(CombatBattleScreen,{ctBrief:ctBrief,gs:gs,tab:tab,onSelectEnemy:function(id){setCtBrief(function(p){return Object.assign({},p,{selectedEnemyId:id});});},onFire:function(fire){setCtBrief(function(p){return Object.assign({},p,{lastFire:fire});});}}),React.createElement(CombatTracker,{gs:gs,onCharChange:upC,onShipChange:upS,onCtUpdate:function(update){setCtBrief(function(p){return Object.assign({},p,update);});},onSelectEnemy:function(id){setCtBrief(function(p){return Object.assign({},p,{selectedEnemyId:id});});},onFire:function(fire){setCtBrief(function(p){return Object.assign({},p,{lastFire:fire});});}}))))
    ),
   !boot&&React.createElement(SidePanelDual,{gs:gs,tab:tab,ctBrief:ctBrief,onCharChange:upC})
   ),
   !boot&&React.createElement(DiceRoller,{gameState:gs})
  );
 }

var root=ReactDOM.createRoot(document.getElementById("root"));
root.render(React.createElement(App,null));