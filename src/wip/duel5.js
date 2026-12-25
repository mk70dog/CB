global.MAPDATA=require('/home/claude/cb/mapdata_node.js');const E=require(process.env.ENG||'/home/claude/cb/engine.js'),fs=require('fs');
const F='/tmp/d5.json',M=fs.existsSync(F)?JSON.parse(fs.readFileSync(F)):[[],[],[],[],[]];
const CF=JSON.parse(fs.readFileSync('/tmp/d5cfg.json'));
const P={fl:{c:'fwd',s:'l'},fr:{c:'fwd',s:'r'},run:{c:'run'},bl:{c:'back',s:'l'},br:{c:'back',s:'r'},tl:{c:'tl'},tr:{c:'tr'},ab:{c:'about'},'上':{c:'stance',s:'上段'},'中':{c:'stance',s:'中段'},'下':{c:'stance',s:'下段'},'面':{c:'cut',t:'面'},'袈':{c:'cut',t:'袈裟'},'逆':{c:'cut',t:'逆袈裟'},'胴':{c:'cut',t:'胴'},'手':{c:'cut',t:'小手'},'突':{c:'thrust'},'受':{c:'block'},'払':{c:'parry'},w:{c:'wait'},sl:{c:'stepl'},sr:{c:'stepr'},pl:{c:'fumi',s:'l'},pr:{c:'fumi',s:'r'},iki:{c:'iki'},'取':{c:'take'}};
const arg=process.argv.slice(2);// 各局の手 "上,w,w" ; '-'=打たない
arg.forEach((a,g)=>{if(a&&a!=='-')M[g].push(a)});fs.writeFileSync(F,JSON.stringify(M));
if(process.env.SEED)0;M.forEach((mv,g)=>{const c=CF[g],st=E.scenario('duel',{map:c.map,tosa:[c.me],mima:[c.ai]});st.seed=800+g;st.temax=4;st.judge='fuda';const R=E.rng(900+g*7),U=st.units,me=U[0],ai=U[1];let last,bad='';
 for(const s of mv){if(st.over)break;const ap=E.aiSmart(st,ai,R),pl=[];bad='';for(const x of s.split(',')){const a=x==='見'?{c:'misue',v:1}:P[x];if(!a||!E.canAdd(st,me,pl,a)){bad+=' ×'+x;continue}pl.push(a)}
  last=E.resolveTurn(st,{0:pl,1:ap},{})}
 const rel=(u,v)=>Math.round(E.relA(u.i,u.dir,v.i));
 if(st.over&&!arg[g]&&process.env.ALL!=='1')return;
 console.log(`【${g+1}局】${me.short}(攻${me.atk}守${me.def}) 対 ${ai.short}(攻${ai.atk}守${ai.def}) ${st.over?'終:'+st.over.why:'巡'+st.turn}${bad}`);
 if(last)console.log('  '+last.ev.filter(e=>!/足音/.test(e.t)).map(e=>e.seg+e.t.replace(me.name,'私').replace(ai.name,'敵')).join('／'));
 console.log(`  間${E.dist(me.i,ai.i)} 私${me.stance}胆${me.life}/${me.mor}遅${me.delay}気${me.ki}向き→敵${rel(me,ai)}° 敵${ai.stance}胆${ai.life}/${ai.mor}遅${ai.delay}気${ai.ki}→私${rel(ai,me)}°  札${st.fuda?JSON.stringify((st.fuda[0]||st.fuda.h&&st.fuda.h[0]||'')).slice(0,60):''}`)});
