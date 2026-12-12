global.MAPDATA=require('../mapdata_node.js');const E=require('../engine.js');
let wins={tosa:0,mima:0},turns=0,why={};
for(let g=0;g<40;g++){const st=E.scenario();st.seed=1000+g;const R=E.rng(g*31+7);
 if(g===0)console.log(st.units.map(u=>[u.short,u.fl,E.idOf(u.i)].join(':')).join(' '));
 while(!st.over){const plans={};for(const u of st.units)plans[u.id]=E.aiPlan(st,u,R);
  for(const u of st.units)if(E.planTime(plans[u.id])>5)throw 'time';
  const r=E.resolveTurn(st,plans,{react:(s,u,v)=>E.aiReact(s,u,v)});
  if(g===0&&st.turn<=4)console.log('T'+(st.turn-1),r.ev.map(e=>e.seg+':'+e.t).join(' | '));
 }
 wins[st.over.win]++;turns+=st.turn-1;why[st.over.why]=(why[st.over.why]||0)+1;}
console.log(wins,turns/40,why);
