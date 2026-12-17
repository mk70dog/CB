// 作戦会議：近江屋の作戦をためす。node tools/strat_omiya.js
global.MAPDATA=require('../mapdata_node.js');const E=require('../engine.js');
function run(strat,n=200){const w={tosa:0,mima:0},why={};let noise=0,stair=0;
 for(let g=0;g<n;g++){const st=E.scenario();st.seed=5000+g;st.__strat=strat;const R=E.rng(g*31+7);
  while(!st.over){const plans={};for(const u of st.units)plans[u.id]=E.aiPlan(st,u,R);const r=E.resolveTurn(st,plans,{react:(s,u,v)=>E.aiReact(s,u,v)});
   for(const e of r.ev){if(/足音を聞いた/.test(e.t)&&/土佐側/.test(e.t))noise++;if(/道をふさがれて/.test(e.t)&&/(佐々木|今井|桂|渡辺)/.test(e.t))stair++;}}
  w[st.over.win]=(w[st.over.win]||0)+1;why[st.over.why]=(why[st.over.why]||0)+1;}
 return {w,why,土佐が足音を聞いた:noise,見廻組が道をふさがれた:stair};}
for(const [n,s] of [['v263',{}],['1 中岡が構えを読む',{nread:1}],['2 気攻めしてから突く',{seme:1}],['3 見廻組は中岡の横へ',{flankN:1}],['5 中岡は間に合わなければその場で受ける',{nhold:1}],['5＋1',{nhold:1,nread:1}],['5＋1＋3',{nhold:1,nread:1,flankN:1}]])console.log(n,JSON.stringify(run(s)));
