// 芹沢側の置き方：A=いま B=自分の部屋の中 C=家の中どの部屋でも（奥の間・中の間・西の部屋・四の部屋）。刀は枕元（すぐそばのマス）へ
const D='/home/claude/cb',mode=process.argv[2],n=+process.argv[3],s0=+process.argv[4];global.MAPDATA=require(D+'/mapdata_node.js');const E=require(D+'/engine.js');E.setTemax(4);
const idx=id=>{for(let i=0;i<E.N;i++)if(E.idOf(i)===id)return i};
function flood(s,lim){const S=new Set([s]),q=[s];while(q.length){const i=q.shift();for(let d=0;d<6;d++){const t=E.stepTo(3,i,d);if(!t||t[0]!==3||S.has(t[1]))continue;if(E.openShoji&&E.SHO&&0)continue;S.add(t[1]);q.push(t[1])}}return S}
module.exports={E,idx};
if(require.main===module){const row=i=>Math.floor(i/31),col=i=>i%31+1;
 const box=(r0,r1,c0,c1)=>[...Array(E.N).keys()].filter(i=>row(i)>=r0&&row(i)<=r1&&col(i)>=c0&&col(i)<=c1&&E.inFl(3,i)&&[0,1,2,3,4,5].some(d=>E.stepTo(3,i,d)));
 const A=c=>c.charCodeAt(0)-65,OKU=box(A('H'),A('L'),10,14),NAKA=box(A('N'),A('Q')-0,10,14),NISHI=box(A('H'),A('L'),6,8),SHI=box(A('M'),A('P'),7,8);
 if(process.argv[5])console.log([OKU,NAKA,NISHI,SHI].map(z=>z.length+':'+z.map(E.idOf).join(' ')).join('\n'));
 const w={},T=[];for(let g=0;g<n;g++){const st=E.scenario('yagi');st.seed=s0+g*7919;st.temax=4;st.judge='fuda';const R=E.rng(st.seed);E.deploy(st,'mima',E.rng(st.seed*31+7>>>0));
  if(mode!=='A'){const U=st.units,used=new Set();U.slice(0,3).forEach((u,k)=>{const Z=mode==='B'?(k<2?OKU:NAKA):[OKU,NAKA,NISHI,SHI][Math.floor(R()*4)];let i;do i=Z[Math.floor(R()*Z.length)];while(used.has(i));used.add(i);u.i=i;u.dir=Math.floor(R()*6);const nb=Z.filter(j=>E.dist(i,j)===1&&!used.has(j));st.items[k].i=nb.length?nb[Math.floor(R()*nb.length)]:i;});}
  while(!st.over&&st.turn<=E.turnMax(st)){E.useOpen(st);const pl={};for(const sd of['tosa','mima']){const fixed={};for(const u of st.units)if(!u.out&&u.side===sd)fixed[u.id]=pl[u.id]=E.aiSmart(st,u,R,{fixed})}E.resolveTurn(st,pl,{react:(s,u,v)=>E.aiReact(s,u,v)});E.checkOver(st)}
  const x=st.over?st.over.win:'draw';w[x]=(w[x]||0)+1;T.push(st.turn);process.stderr.write(x[0]+st.turn+' ')}
 console.log(mode,JSON.stringify(w),'平均巡',(T.reduce((a,b)=>a+b,0)/n).toFixed(1))}
