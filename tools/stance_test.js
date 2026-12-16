global.MAPDATA=require(__dirname + '/../mapdata_node.js');const E=require(__dirname + '/../engine.js');
const N=+process.argv[2]||100, map=process.argv[3]||'kawara';
const S=['上段','中段','下段'];
function game(sa,sb,seed){const st=E.scenario('duel',{map,tosa:['iba'],mima:['iba']});st.seed=seed;const R=E.rng(seed);const lock={tosa:sa,mima:sb};
 st.units.forEach(u=>u.stance=lock[u.side]);
 while(!st.over&&st.turn<=12){E.useOpen(st);const plans={};for(const u of st.units){let p=E.aiPlan(st,u,R);p=p.map(a=>a.c==='stance'?{c:'stance',s:lock[u.side]}:a);plans[u.id]=p}
  E.resolveTurn(st,plans,{react:(s,u,v)=>E.aiReact(s,u,v)});}
 return st.over?st.over.win:'draw'}
console.log(map,'row=東の構え col=西の構え, 東の勝ち%');
for(const a of S){const row=[];for(const b of S){let w=0,l=0;for(let g=0;g<N;g++){const r=game(a,b,5000+g);if(r==='tosa')w++;else if(r==='mima')l++}row.push(`${b}:${Math.round(100*w/N)}/${Math.round(100*l/N)}`)}console.log(a,row.join('  '))}
