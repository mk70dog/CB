global.MAPDATA=require('/home/claude/cb/mapdata_node.js');const E=require('/home/claude/cb/engine.js');
const [,,k,n,smart,verb]=process.argv;const res={},why={};let T=0,err=0,ck=0;
for(let g=0;g<+n;g++){const st=E.scenario(k);st.seed=1000+g;const R=E.rng(g*31+7);try{while(!st.over){const p={};
 for(const u of st.units)p[u.id]=smart==='1'?E.aiSmart(st,u,R,{fixed:p}):E.aiPlan(st,u,R);
 const r=E.resolveTurn(st,p,{react:(s,u,v)=>E.aiReact(s,u,v)});if(verb&&g<+verb){console.log('T'+(st.turn-1),st.units.map(u=>u.short+(u.esc?'逃':u.out?'×':E.idOf(u.i)+(st.kind==='teradaya'?(u.fl===12?'上':'下'):'')+'/'+u.life)).join(' '));console.log('  ',r.ev.filter(e=>['hit','esc','see','down'].includes(e.kind)||/倒/.test(e.t)).map(e=>e.t).join('|').slice(0,300));}}}catch(e){err++;if(err<3)console.log(e.stack)}
const w=st.over?st.over.win:'?';res[w]=(res[w]||0)+1;const y=st.over?st.over.why:'?';why[y]=(why[y]||0)+1;T+=st.turn-1;if(k==='abura'&&st.over){st.units.forEach(u=>{})}}
console.log(res,(T/n).toFixed(1),why,'err',err);
