global.MAPDATA=require(__dirname + '/../mapdata_node.js');const E=require(__dirname + '/../engine.js');
const runs=+process.argv[2]||20;
for(const m of (process.argv[3]||'kawara,sakura,yagi').split(',')) for(const cfg of [{tosa:['ryoma'],mima:['sasaki']},{tosa:['okita','kondo','hijikata'],mima:['izo','gensai','hanjiro']},{tosa:['ryoma','okita','izo','kondo','saito'],mima:['sasaki','iba','tesshu','otani','sakakibara']}]){
 const res={};let turns=0,err=0;
 for(let g=0;g<runs;g++){try{const st=E.scenario('duel',Object.assign({map:m},cfg));st.seed=1000+g;const R=E.rng(st.seed);
  while(!st.over&&st.turn<=20){E.useOpen(st);const plans={};for(const u of st.units)plans[u.id]=E.aiPlan(st,u,R);E.resolveTurn(st,plans,{react:(s,u,v)=>E.aiReact(s,u,v)});E.checkOver&&E.checkOver(st)}
  const w=st.over?st.over.win:'none';res[w]=(res[w]||0)+1;turns+=st.turn}catch(e){err++;if(err<2)console.log(e.stack.split('\n').slice(0,3).join(' | '))}}
 console.log(m,cfg.tosa.length+'v'+cfg.mima.length,JSON.stringify(res),'turns',(turns/runs).toFixed(1),'err',err)}
