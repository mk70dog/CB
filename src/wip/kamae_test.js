global.MAPDATA=require('/home/claude/cb/mapdata_node.js');const E=require('/tmp/es.js');const [A,B,n,off]=[process.argv[2],process.argv[3],+process.argv[4],+(process.argv[5]||0)];
let w={a:0,b:0,d:0},use={},T=0;for(let g=off;g<off+n;g++){const st=E.scenario('duel');st.seed=g*11+3;st.temax=4;const R=E.rng(g*17+1),sw=g%2;const U=st.units;
 U.forEach((u,k)=>{const o=(k^sw)?B:A;u.only=o==='free'?null:o;u.atk=5;u.def=4;u.mor=u.life=6;u.sp=[];u.tr=[];u.stance=o==='free'?'中段':o;if(o!=='free'&&o!=='中段')u.delay=1});
 while(!st.over){const p={};for(const u of U)p[u.id]=E.aiSmart(st,u,R,{k:6,n:10,depth:1,rob:.2,mut:1});for(const u of U)if((u.id^sw)===0){use[u.stance]=(use[u.stance]||0)+1}E.resolveTurn(st,p,{});T++}
 const x=st.over.win==='draw'?'d':((st.over.win==='tosa'?0:1)^sw)?'b':'a';w[x]++}
console.log(`${A} 対 ${B}  勝${w.a} 負${w.b} 分${w.d}  巡${(T/n).toFixed(1)}  ${JSON.stringify(use)}`);
