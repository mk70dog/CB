const D=process.argv[2],n=+process.argv[3],k=process.argv[4],s0=+process.argv[5];global.MAPDATA=require(D+'/mapdata_node.js');const E=require(D+'/engine.js');E.setTemax(4);const w={},ex={};
for(let g=0;g<n;g++){const st=E.scenario(k);st.seed=s0+g*7919;st.temax=4;st.judge='fuda';const R=E.rng(st.seed);
 while(!st.over&&st.turn<=E.turnMax(st)){E.useOpen(st);const pl={};for(const sd of ["tosa","mima"]){const fixed={};for(const u of st.units)if(!u.out&&u.side===sd)fixed[u.id]=pl[u.id]=E.aiSmart(st,u,R,{fixed});}E.resolveTurn(st,pl,{react:(s,u,v)=>E.aiReact(s,u,v)});E.checkOver(st)}
 const x=st.over?st.over.win:'draw';w[x]=(w[x]||0)+1;console.log(g,x,st.turn,st.over&&st.over.why)}
console.log(D.includes('pold')?'前':'後',k,JSON.stringify(w))
