global.MAPDATA=require('/home/claude/cb/mapdata_node.js');const E=require('/home/claude/cb/engine.js'),O=require('/home/claude/cb/orders.js')(E),fs=require('fs');
const B=JSON.parse(fs.readFileSync(process.argv[2]));
const base=()=>{const st=E.scenario(B.st.kind);Object.assign(st,JSON.parse(JSON.stringify(B.st)));if(st.kd)for(const sd of['tosa','mima'])if(!st.kd[sd])st.kd[sd]=Object.assign({},st.kd[sd==='tosa'?'mima':'tosa']);if(st.obs)E.setObs(st.obs);
 for(const u of st.units)if(u.side!=='mima'&&!(u.i>=0)){const l=st.last['mima'+u.id];const z=E.scenario(B.st.kind).units[u.id];Object.assign(u,{fl:l.fl,i:l.i,stance:'中段',dir:z.dir,hidden:false})}return st};
const id=s=>{const m=s.match(/^([A-Z]+)(\d+)$/);let r=0;for(const c of m[1])r=r*26+c.charCodeAt(0)-64;return(r-1)*31+ +m[2]-1};
const L=JSON.parse(fs.readFileSync(0));
const FP=JSON.parse(process.argv[3]);
for(const [name,P] of L){const c={};let n=0;for(let d=0;d<+(process.argv[4]||20);d++){const st=base();st.seed=11+d*77;const p={...P,...FP};let r=E.resolveTurn(st,p,{react:(s,u,v)=>E.aiReact(s,u,v)});n++;if(process.argv[5]&&d<2)r.ev.forEach(e=>e.t&&console.log('  ',e.seg,e.t));
for(const u of st.units){const k=u.short||u.name;const l=(B.st.units[u.id].life||0)-u.life;if(u.out&&!B.st.units[u.id].out)c['倒'+k]=(c['倒'+k]||0)+1;if(l>0)c['傷'+k]=(c['傷'+k]||0)+l}}
console.log(name,n,Object.entries(c).map(([k,v])=>k+(v/n).toFixed(2)).join(' '))}