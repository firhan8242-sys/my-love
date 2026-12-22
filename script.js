// ✏️ Change your message here
const MESSAGE = "A little something for you :3";

const c = document.getElementById('c'), x = c.getContext('2d');
const R = (a,b) => a + Math.random()*(b-a);
const pick = a => a[Math.random()*a.length|0];
const W = 76, H = 74;            // size of the text grid
let cells = new Map(), start = 0;
const put = (col,row,ch,color,at) =>
  cells.set(Math.round(col)+','+Math.round(row), {col:Math.round(col),row:Math.round(row),ch,color,at});

function build(){
  cells = new Map();
  // wrapping paper (a cone)
  for(let r=30;r<50;r++){
    const half = (50-r)*0.75+2;
    for(let i=-half;i<=half;i++){
      const edge = Math.abs(i)>half*0.55;
      put(38+i, r, edge?pick('==-+'):pick(':.-:'), edge?(r>43?'#4da3ff':'#e59a62'):'#8a6a58', 0.3+(50-r)*0.04);
    }
  }
  // leaves
  [[20,30,11,4],[56,30,11,4],[29,35,8,3],[47,35,8,3],[38,29,9,4]].forEach(([cx,cy,a,b])=>{
    for(let dy=-b;dy<=b;dy++) for(let dx=-a;dx<=a;dx++)
      if((dx/a)**2+(dy/b)**2<1 && Math.random()<.85)
        put(cx+dx,cy+dy,pick('%%%='),pick(['#6fe08a','#a8f0b0','#4cc47a']),R(1,1.8));
  });
  // flowers: x, y, radius, petal colour
  [[38,9,9,'#f4f8ff'],[24,17,8,'#8fc4ff'],[52,17,8,'#3f8cff'],[38,21,8,'#dfe9ff'],
   [15,26,7,'#3f8cff'],[61,25,7,'#f4f8ff'],[29,27,6,'#8fc4ff'],[48,28,6,'#3f8cff']]
  .forEach(([cx,cy,rad,col],n)=>{
    for(let dy=-rad;dy<=rad;dy++) for(let dx=-rad;dx<=rad;dx++){
      const d = Math.hypot(dx/1.15,dy*1.25), a = Math.atan2(dy,dx);
      if(d > rad*(.78+.22*Math.abs(Math.cos(a*2.5+n)))) continue;
      const ch = d<1.3?'@': d<2.3?'o': d<rad*.55?pick('**+.'): pick('##%*');
      put(cx+dx,cy+dy,ch, d<2.3?(n%2?'#ffb347':'#ffe14d'):col, 1.6+n*.3+d*.07);
    }
  });
  // stem and ribbon
  for(let r=50;r<58;r++) [-2,-1,1].forEach((i,k)=>put(38+i,r,'+|:'[k],'#6fe08a',.1));
  "*****+++===--".split('').forEach((ch,i)=>put(32+i,50,ch,'#5fd0ff',.5));
  // the little cat
  [["    .-'''-.    ",58],
   ["  (         )  ",59],
   [" (   /\\_/\\   ) ",60],
   [" (  ( o.o )  ) ",61],
   [" (   > ^ <   ) ",62],
   ["  '-._____.-'  ",63],
   ["    /  <3 \\    ",64],
   ["    \\_____/    ",65],
   ["    (_) (_)    ",66]].forEach(([line,row])=>
    [...line].forEach((ch,i)=>{ if(ch!==' ') put(31+i,row,ch, ch==='<'||ch==='3'?'#ff8fc0':'#eef2ff', .2); }));
}

const stars = Array.from({length:110},()=>({x:Math.random(),y:Math.random(),p:R(0,7),
  ch:pick(['.','.','*','+','o','x','<3','(@)']),color:pick(['#fff','#8fd8ff','#ffe58a','#ff9ecb'])}));
const BIG = ["/\\ /\\","\\ V /"," \\ / ","  V  "];
const hearts = Array.from({length:8},()=>({x:Math.random(),y:Math.random(),v:R(.015,.04),p:R(0,7)}));

function frame(now){
  const t = (now-start)/1000, w = c.clientWidth, h = c.clientHeight, dpr = devicePixelRatio||1;
  if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}
  x.setTransform(dpr,0,0,dpr,0,0);
  x.fillStyle='#070a1a'; x.fillRect(0,0,w,h);
  const cw = Math.min(w/W, h/H*.62), ch = cw*1.55;
  const ox = (w-cw*W)/2, oy = (h-ch*H)/2;
  x.textAlign='center'; x.textBaseline='middle';
  x.font = `bold ${cw*1.6}px ui-monospace,Menlo,Consolas,monospace`;

  stars.forEach(s=>{
    x.globalAlpha = Math.min(1,t/3)*(.35+.65*Math.abs(Math.sin(t*1.5+s.p)));
    x.fillStyle=s.color; x.fillText(s.ch,s.x*w,s.y*h);
  });
  x.globalAlpha = Math.max(0,Math.min(1,(t-3)/2)); x.fillStyle='#ff9ecb';
  hearts.forEach(o=>{
    const y = (((o.y-t*o.v)%1)+1)%1*h;
    BIG.forEach((l,i)=>x.fillText(l,o.x*w+Math.sin(t+o.p)*10,y+i*ch));
  });

  cells.forEach(k=>{
    if(t<k.at) return;
    x.globalAlpha = Math.min(1,(t-k.at)*3);
    x.fillStyle = Math.random()<.002 ? '#fff' : k.color;
    const sway = k.row<50 ? Math.sin(t*1.2)*(50-k.row)*.012*cw : 0;
    x.fillText(k.ch, ox+k.col*cw+sway, oy+k.row*ch);
  });

  x.globalAlpha=1; x.fillStyle='#8fd8ff';
  const typed = MESSAGE.slice(0, Math.max(0,(t-4.5)*14|0));
  x.font = `bold ${Math.min(cw*2.2, w/(MESSAGE.length*.66))}px ui-monospace,Menlo,Consolas,monospace`;
  x.fillText(typed, w/2, oy+70.5*ch);
  requestAnimationFrame(frame);
}

function restart(){ build(); start = performance.now() - (matchMedia('(prefers-reduced-motion: reduce)').matches?9000:0); }
c.onclick = restart;
restart(); requestAnimationFrame(frame);
