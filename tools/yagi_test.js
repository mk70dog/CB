// 八木邸の AI 対戦。node tools/yagi_test.js [回数] [smart]
global.MAPDATA=require('../mapdata_node.js');const E=require('../engine.js');
const n=+process.argv[2]||40, smart=process.argv[3]==='smart';
let wins={tosa:0,mima:0},turns=0,why={},err=0;
for(let g=0;g<n;g++){const st=E.scenario(process.env.K||'yagi');st.seed=1000+g;const R=E.rng(g*31+7);
 try{ while(!st.over){const plans={};for(const u of st.units)plans[u.id]=smart&&u.side==='tosa'?E.aiSmart(st,u,R,{n:8,k:3}):E.aiPlan(st,u,R);
  for(const u of st.units)if(E.planTime(plans[u.id])>5)throw 'time '+u.name+' d'+u.delay+' '+JSON.stringify(plans[u.id])+' t'+st.turn;
  const r=E.resolveTurn(st,plans,{react:(s,u,v)=>E.aiReact(s,u,v)});
  if(g===0&&process.argv[4])console.log('T'+(st.turn-1),r.ev.map(e=>e.seg+':'+e.t).join(' | '));
 }}catch(e){err++;console.log('ERR',e.stack||e);continue;}
 wins[st.over.win]++;turns+=st.turn-1;why[st.over.why]=(why[st.over.why]||0)+1;}
console.log(wins,(turns/n).toFixed(1),why,'err',err);
