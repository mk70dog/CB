// 近江屋を、アプリと同じ AI（土佐＝aiSmart、見廻組＝aiPlan）で何局も流す：node tools/omiya_side_test.js . 局数 [作戦JSON か null] [種のはじめ]　OMIYA_MODE=hide|back|ai
const D=process.argv[2],runs=+process.argv[3],plan=JSON.parse(process.argv[4]||'null'),off=+(process.argv[5]||0);global.MAPDATA=require(require("path").resolve(D)+'/mapdata_node.js');const E=require(require("path").resolve(D)+'/engine.js'),ORD=require(require("path").resolve(D)+'/orders.js')(E);E.setTemax(4);
const w={},why={},wh={};let T=0;const t0=Date.now();
for(let g=off;g<off+runs;g++){const st=E.scenario('omiya');st.seed=900+g;st.temax=4;st.judge='fuda';const A=E.rng(st.seed*17+3),B=E.rng(st.seed*7+11);
 while(!st.over&&st.turn<=E.turnMax(st)){E.useOpen(st);const pl={},fixed={};for(const u of st.units)if(u.side==='mima'&&!u.out){pl[u.id]=E.aiPlan(st,u,A);}
  const O=plan?Object.assign({},...plan.filter(d=>d.at<=st.turn).map(d=>d.o)):{};
  for(const u of st.units)if(u.side==='tosa'&&!u.out){pl[u.id]=ORD.plan(st,u,O[u.short],v=>E.aiSmart(st,v,B,{fixed}));fixed[u.id]=pl[u.id]}
  E.resolveTurn(st,pl,{react:(s,u,v)=>E.aiReact(s,u,v)});E.checkOver(st)}
 const x=st.over?st.over.win:'draw';w[x]=(w[x]||0)+1;T+=st.turn;const r=st.units[0],z=r.fl+E.idOf(r.i);wh[z]=(wh[z]||0)+1}
console.log('土佐',w.tosa||0,'/',runs,'分',w.draw||0,'巡',(T/runs).toFixed(1),Object.entries(wh).sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>x.join('×')).join(' '),((Date.now()-t0)/1000/runs).toFixed(2)+'s/局',(process.argv[4]||'AI').slice(0,170));
