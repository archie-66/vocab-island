// 存檔模擬：好幾台裝置隨機買東西、斷線、關網頁，最後對帳
// node savecheck.js [index.html] [次數] [選項]
const fs=require('fs'),vm=require('vm');const src=fs.readFileSync(process.argv[2]||require('path').join(__dirname,'../../index.html'),'utf8');
const i=src.indexOf('const DEF=()=>({v:1'),j=src.indexOf('async function authInit(){');let code=src.slice(i,j);
code+='\n;globalThis.API={get S(){return S},set S(v){S=v},save,flush,cloudPull,saveLocal,mergeStates,get DB(){return DB},login(u,fb){USER=u;FB=fb;return cloudPull(u,true)},get saving(){return saving},redeem(n,k){if(S.gifts&&S.gifts[k])return false;S.gifts=Object.assign({},S.gifts,{[k]:1});S.coins+=n;save();return true}}';
let T=1.8e12,Q=[],seq=0,rng;const mul=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const at=(ms,f,own)=>{const e={t:T+ms,n:seq++,f,own};Q.push(e);return e};
const micro=()=>new Promise(r=>setImmediate(r));
async function run(ms){const end=T+ms;for(;;){await micro();Q.sort((a,b)=>a.t-b.t||a.n-b.n);if(!Q.length||Q[0].t>end)break;const e=Q.shift();T=e.t;if(!e.own||e.own.alive)e.f()}T=end;await micro()}
class Cloud{constructor(){this.v=null;this.ver=0;this.log=[]}}
const err=console.error;
function tab(dev){const me={alive:true,dev,L:[]};const ls=dev.ls;
 const st={getItem:k=>k in ls?ls[k]:null,setItem:(k,v)=>{v=String(v);if(dev.quota&&Object.entries(ls).reduce((a,[x,y])=>a+(x===k?0:y.length),0)+v.length>dev.quota)throw new Error('quota');ls[k]=v;for(const o of dev.tabs)if(o!==me&&o.alive)at(rng()*30,()=>o.L.filter(x=>x[0]==='storage').forEach(x=>x[1]({key:k,newValue:v})),o)},removeItem:k=>{delete ls[k]}};
 const doc={hidden:false,addEventListener:(e,f)=>me.L.push([e,f])};me.doc=doc;
 const g={localStorage:st,console:{log(){},warn(){},error(){}},document:doc,addEventListener:(e,f)=>me.L.push([e,f]),location:{hostname:'archie-66.github.io',protocol:'https:'},setTimeout:(f,ms)=>at(ms||0,f,me),clearTimeout:h=>{if(h&&h.f)h.f=()=>{}},
  now:()=>Math.floor(T+dev.skew),today:()=>'2026-12-31',$:()=>({hidden:true,textContent:''}),SS:null,FC:null,MG:null,placing:null,ONB:false,closeOv(){},CW:{},E3:{},applyIsl(){},renderTop(){},renderView(){},toast(){},sfx(){},openSheet(){},closeSheet(){},esc:x=>x,lexSweep(){},SHOP:[['lamp','',100],['tent','',200]],FURN:[['sofa','',150]],RODS:[['wood'],['a'],['b'],['c']],Date:class extends Date{constructor(...a){a.length?super(...a):super(T+dev.skew)}static now(){return Math.floor(T+dev.skew)}},Math:Object.assign(Object.create(Math),{random:()=>rng()})};
 for(const k of Object.getOwnPropertyNames(Math))if(k!=='random')g.Math[k]=Math[k];
 g.window=g;g.globalThis=g;const cx=vm.createContext(g);vm.runInContext(code,cx);me.api=g.API;me.die=()=>{me.alive=false};return me}
function fbFor(me,cl){const dev=me.dev;const net=async()=>{await new Promise(r=>at(20+rng()*400,r,me));if(!dev.online)throw new Error('offline')};
 const snap=()=>{const v=cl.v;return{exists:()=>!!v,data:()=>JSON.parse(v),metadata:{}}};const put=(d)=>{cl.v=JSON.stringify(d);cl.ver++};
 return{db:{},F:{doc:()=>({}),getDoc:async()=>{await net();return snap()},setDoc:async(r,d)=>{await net();put(d)},
  runTransaction:async(db,fn)=>{for(let k=0;k<5;k++){await net();const ver=cl.ver;let w=null;await fn({get:async()=>snap(),set:(r,d)=>{w=d}});
   /* 送出：可能到了但沒回覆，也可能沒到 */const fate=rng();const p=new Promise((res,rej)=>at(20+rng()*300,()=>{if(cl.ver!==ver)return res('retry');if(!dev.online||fate<.12)return rej(new Error('lost'));put(w);if(fate<.24)return;/* 有寫入、沒回覆 */res('ok')}));/* 這個計時器不屬於分頁：分頁關掉後，已送出的還是會到 */if(await p==='ok')return}throw new Error('contention')}}}}
async function sim(seed,opt={}){rng=mul(seed);Q=[];const cl=new Cloud(),devs=[];const led={coins:0,bait:0,fish:0,rice:0,lamp:0,sofa:0,dish:0};const U={uid:'u',displayName:'x'};
 const open=async d=>{const t=tab(d);d.tabs.push(t);t.api.login(U,fbFor(t,cl)).catch(e=>{throw e});return t};
 const ND=opt.nd||1+Math.floor(rng()*3);for(let k=0;k<ND;k++)devs.push({id:k,ls:{},tabs:[],online:true,skew:opt.noskew?0:(rng()-.5)*6e5,quota:rng()<.2?60000:0});
 for(const d of devs){await open(d);await run(90000)}
 const X=S=>[(((S.cook||{}).pan)||{}).rice||0,((S.fbag||{}).koi||{}).n||0,'M',JSON.stringify([((S.ecoBaseM||{}).pan||{}).rice,((S.ecoBaseM||{}).fbag||{}).koi])].join(' ');const TR=(...a)=>{if(opt.trace)console.log((T-1.8e12)/1000|0,...a)};if(opt.trace){const pv=Object.getOwnPropertyDescriptor(cl,'v');let vv=cl.v;Object.defineProperty(cl,'v',{get:()=>vv,set:x=>{vv=x;const q=JSON.parse(JSON.parse(x).state);TR('   CLOUD',q.coins,q.ecoT%1e6,'x',X(q))}})}
 const act=t=>{const c0=t.api.S.coins;act0(t);TR('act dev',t.dev.id+'.'+t.dev.tabs.indexOf(t),c0,'->',t.api.S.coins,'online',t.dev.online,'T',t.api.S.ecoT%1e6,'base',t.api.S.ecoBase%1e6,t.api.S.ecoBaseC,'pend',(t.api.S.ecoPend||[]).length,'x',X(t.api.S),'led',led.coins,led.rice,led.fish)};
 const act0=t=>{const S=t.api.S,r=rng();const C=S.cook=S.cook||{};C.pan=C.pan||{};C.dish=C.dish||{};S.fbag=S.fbag||{};S.room=S.room||{items:[],inv:{}};S.room.inv=S.room.inv||{};
  if(opt.zero&&r<.12){if(S.coins>0||typeof S.coins!=='number'){led.coins-=typeof S.coins==='number'?S.coins:0;S.coins=0}const k=S.bait||0;S.bait=0;led.bait-=k}
  else if(r<.25){const n=Math.ceil(rng()*500);S.coins+=n;led.coins+=n}
  else if(r<.45){const n=Math.ceil(rng()*Math.min(200,S.coins*.05));if(S.coins>3000&&n>0){S.coins-=n;led.coins-=n;S.inv.lamp=(S.inv.lamp||0)+1;led.lamp++}}
  else if(r<.55){S.bait=(S.bait||0)+5;led.bait+=5}else if(r<.6){if(S.bait>20){S.bait--;led.bait--}}
  else if(r<.7){const e=S.fbag.koi=S.fbag.koi||{n:0,v:0};e.n++;e.v+=10;led.fish++}
  else if(r<.75){const e=S.fbag.koi;if(e&&e.n>15){e.n-=2;e.v-=20;led.fish-=2;S.coins+=20;led.coins+=20}}
  else if(r<.85){C.pan.rice=(C.pan.rice||0)+1;led.rice++}
  else if(r<.9){const a=C.dish.soup=C.dish.soup||[0,0,0];a[1]++;led.dish++}
  else{S.room.inv.sofa=(S.room.inv.sofa||0)+1;led.sofa++}
  t.api.save()};
 let vis=null;const focus=t=>{for(const d of devs)for(const o of d.tabs)if(o.alive&&d===t.dev&&o!==t&&!o.doc.hidden){o.doc.hidden=true;o.L.filter(x=>x[0]==='visibilitychange').forEach(x=>x[1]())}if(t.doc.hidden){t.doc.hidden=false;t.L.filter(x=>x[0]==='visibilitychange').forEach(x=>x[1]())}t.api.cloudPull(U,false)};
 /* 起始資金 */const t0=devs[0].tabs[0];t0.api.redeem(20000,'g1');led.coins+=20000;await run(90000);
 for(let n=0;n<(opt.steps||60);n++){const d=devs[Math.floor(rng()*devs.length)];let live=d.tabs.filter(t=>t.alive);const r=rng();
  if(r<.08){d.online=!d.online}
  else if(r<.2&&live.length){live[Math.floor(rng()*live.length)].die()}
  else if(r<.25&&live.length<2&&!opt.onetab){const o=live[0];if(o){o.doc.hidden=true;o.L.filter(x=>x[0]==='visibilitychange').forEach(x=>x[1]())}await run(60);await open(d)}
  else{if(!live.length)await open(d);live=d.tabs.filter(t=>t.alive);const t=live[Math.floor(rng()*live.length)];await run(60);focus(t);if(rng()<.7)await run(rng()*1500);act(t);if(rng()<.5){await run(rng()*300);act(t)}}
  await run(rng()<.5?rng()*400:rng()*6000)}
 for(const d of devs)d.online=true;for(const d of devs)if(!d.tabs.some(t=>t.alive))await open(d);
 for(let k=0;k<4;k++){for(const d of devs)for(const t of d.tabs)if(t.alive){t.api.cloudPull(U,false);await run(25000)}}
 await run(60000);const bad=[];const view=S=>({coins:typeof S.coins==='number'?S.coins:'壞掉:'+String(S.coins),bait:S.bait||0,fish:((S.fbag||{}).koi||{}).n||0,rice:(((S.cook||{}).pan)||{}).rice||0,lamp:(S.inv||{}).lamp||0,sofa:(((S.room||{}).inv)||{}).sofa||0,dish:((((S.cook||{}).dish)||{}).soup||[0,0])[1]});
 const all=[];for(const d of devs)for(const t of d.tabs)if(t.alive)all.push(view(t.api.S));all.push(view(JSON.parse(JSON.parse(cl.v).state)));
 const diverge=all.some(v=>JSON.stringify(v)!==JSON.stringify(all[0]));const diff={};for(const k in led)if(all[0][k]!==led[k])diff[k]=all[0][k]-led[k];return{seed,ND,diverge,diff,led,all}}
const LIM=o=>({coins:o,bait:o,fish:o,rice:o,lamp:o,sofa:o,dish:o});
(async()=>{process.on('unhandledRejection',e=>{});const N=+process.argv[3]||300,opt=JSON.parse(process.argv[4]||'{}');const S0=+process.argv[5]||1;let sum={},dv=0,ex=[];for(let k=S0;k<S0+N;k++){let r;try{r=await sim(k,opt)}catch(e){err('EXC',k,e.stack.slice(0,400));break}if(r.diverge){dv++;ex.push(r)}for(const q in r.diff){const s=sum[q]=sum[q]||{less:0,more:0};r.diff[q]<0?s.less++:s.more++;if(ex.length<5)ex.push(r)}}
 console.log('runs',N,'diverge',dv,JSON.stringify(sum));{const w=Math.max(0,...Object.values(sum).map(x=>x.less+x.more));if(dv||w>(opt.nd===1?0:Math.max(2,N*.02))){console.log('存檔檢查沒過');process.exitCode=1}}for(const r of ex.slice(0,3))console.log(r.seed,'dev',r.ND,JSON.stringify(r.diff),r.diverge?JSON.stringify(r.all):'')})();
