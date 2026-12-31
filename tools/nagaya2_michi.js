// 新しい長屋で、浪人の AI が米びつと木戸まで詰まらずに行けるか（用心棒は動かない。対局ではない）：node tools/nagaya2_michi.js 種 巡 AI29,AF29,AC29
global.MAPDATA=require('../mapdata_node.js');const E=require('../engine.js');const seed=+process.argv[2]||7,T=+process.argv[3]||30;const st=E.scenario('sannin');st.seed=seed;st.temax=4;st.judge='fuda';E.prep(st);if(E.deploy)E.deploy(st,'mima',E.rng(seed*31+5));st.deployed=true;const R=E.rng(seed*17+3);
if(process.argv[4])process.argv[4].split(',').forEach((a,k)=>{st.units[k].i=E.L2I(a)});if(process.argv[5]==='out'){st.units[0].out=true;st.units[0].life=0}
console.log('箱',st.wn.box.map(b=>b.nm+b.c),JSON.stringify(E.wnGet(st.wn).t));
while(!st.over&&st.turn<=T){const P={};for(const u of st.units)P[u.id]=u.side==='tosa'?[{c:'wait'}]:(E.aiSmart||E.aiPlan)(st,u,R);const t=st.turn;E.resolveTurn(st,P,R);console.log(t,st.units.filter(u=>u.side==='mima').map(u=>u.short+(u.out?'×':E.idOf(u.i)+(u.alt?'a'+u.alt:'')+(u.delay?'遅'+u.delay:''))).join(' '),'金',st.wn.by,st.wn.at,st.wn.box.map(b=>b.op).join(''));}
console.log(st.over);
