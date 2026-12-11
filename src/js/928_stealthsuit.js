// ============================================================ the stealth suit (Matt, 11 Dec 2026)
// "Add a stealthsuit armor to the game, even lighter than light armor but you can't be detected unless you do something to trigger
// detection (i.e. kill someone fire a weapon trip an alarm)" · "Also expensive". An armour like the others (bought at arms vendors,
// rare: Ostrova's house and the black market; set in the locker). While it is on and quiet, no guard, robot or camera sees you and
// your footsteps make no sound (stlSees, stlHear, and the fight's own sight, bdSeeAny for you). Firing any weapon or a foe killed
// shows you for SUIT.reveal s (each one starts it again); a raised alarm shows you until the run ends. A knockout is quiet. Doors,
// the torch and hacks still make their own noise. UNTUNED.
const SUIT={reveal:8,price:6000};
BRD.armorT.ghost={name:'Stealth suit',armor:15,abs:.25,spd:1.12,trait:'unseen and unheard until you fire, kill or trip the alarm'};
VND.armor.ghost=SUIT.price;VND.rare['a:ghost']='ostrova';
function suitOn(H){const B=H&&H.bd;return!!(B&&B.arm==='ghost'&&!H.mirror)}
function suitHid(H){const B=H&&H.bd;return suitOn(H)&&!B.alarm&&!B.down&&W.t>=(B.suitT||0)}
function suitShow(H,why){const B=H.bd;if(!suitOn(H))return;const was=suitHid(H);B.suitT=W.t+SUIT.reveal;B.suitMsg=1;if(was)bdSay(B,`Stealth suit: ${why}, you can be seen for ${SUIT.reveal} s`)}
{const o=stlSees;stlSees=function(H){if(suitHid(H))return null;return o.apply(this,arguments)}}
{const o=stlHear;stlHear=function(H,x,z,R,loud){if(suitHid(H)&&!loud&&Math.hypot(x-H.x,z-H.z)<.5)return;return o.apply(this,arguments)}}
{const o=bdSeeAny;bdSeeAny=function(H,from,u,me){if(!u&&me&&suitHid(H))return false;return o.apply(this,arguments)}}
{const o=bdShoot;bdShoot=function(H){const B=H&&H.bd,s0=B&&B.shots;const r=o.apply(this,arguments);try{if(B&&B.shots>s0)suitShow(H,'you fired')}catch(e){lrErr(e)}return r}}
{const o=bdDie;bdDie=function(u,H){const r=o.apply(this,arguments);try{if(H&&H.bd&&u&&H.bd.foes&&H.bd.foes.includes(u)&&!u.ko)suitShow(H,'a kill')}catch(e){lrErr(e)}return r}}
{const o=bdAlarm;bdAlarm=function(H){const was=H&&H.bd&&H.bd.alarm;const r=o.apply(this,arguments);try{if(!was&&suitOn(H))bdSay(H.bd,'Stealth suit: the alarm is up, they can see you now')}catch(e){lrErr(e)}return r}}
// back to unseen: a word when it settles
{const d=BD_SHIP.def,o=d.bdTick;d.bdTick=function(H,dt){const r=o.apply(this,arguments);try{const B=H&&H.bd;if(B&&B.suitMsg&&suitHid(H)){B.suitMsg=0;bdSay(B,'Stealth suit: unseen again')}}catch(e){lrErr(e)}return r}}
{const d=BD_WRK.def,o=d.bdTick;d.bdTick=function(H,dt){const r=o.apply(this,arguments);try{const B=H&&H.bd;if(B&&B.suitMsg&&suitHid(H)){B.suitMsg=0;bdSay(B,'Stealth suit: unseen again')}}catch(e){lrErr(e)}return r}}
