// Dessine le tympan une seule fois, en millimètres (centre 0,0 ; y vers le haut). Sert à l'écran (SVG) et au PDF.
const C=window.Calcul||Calcul;
const STYLES={couleur:{ciel:'#fdeab2',cache:'#ccdaf1',jante:'#d9a441',encre:'#4a2f10',trait:'#b07a2a',aube:'#5b3fb0',nuit:'#5b3fb0',asr:'#b0431a',mecque:'#0b7a4b'},
  eco:{ciel:'#e6f0fb',cache:'#ffffff',jante:'#ffffff',encre:'#222222',trait:'#888888',aube:'#5b3fb0',nuit:'#5b3fb0',asr:'#b0431a',mecque:'#0b7a4b'}};
function tympan(v,o){
  const S=STYLES[o.style],ops=[],L=v.lat,Rt=C.R,add=(...x)=>ops.push(x);
  const arc=(y,r,n=360)=>{const p=[];for(let i=0;i<=n;i++){const t=(i/n*360-90)*C.D;p.push([r*Math.cos(t),y+r*Math.sin(t)])}return p};
  // garde les morceaux de courbe qui sont dans le disque
  const dedans=(p,rm=Rt)=>{const out=[];let cur=[];const coupe=(a,b)=>{let u=0,w=1;for(let i=0;i<30;i++){const m=(u+w)/2,x=a[0]+(b[0]-a[0])*m,y=a[1]+(b[1]-a[1])*m;Math.hypot(x,y)<=rm?u=m:w=m}return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]};
    p.forEach((q,i)=>{const d=Math.hypot(...q)<=rm,a=p[i-1],da=a&&Math.hypot(...a)<=rm;if(d){if(a&&!da)cur.push(coupe(q,a));cur.push(q)}else if(da){cur.push(coupe(a,q));out.push(cur);cur=[]}});if(cur.length)out.push(cur);return out};
  add('disque',0,0,71.5,S.jante);add('disque',0,0,Rt,S.cache);
  const hz=C.hauteur(L,0);{const p=arc(hz.y,hz.r,720).map(([x,y])=>{const d=Math.hypot(x,y);return d>Rt?null:[x,y]});
    // zone du ciel visible : points du disque du haut + courbe d'horizon
    const z=[];for(let i=0;i<=720;i++){const t=i/2*C.D,x=Rt*Math.cos(t),y=Rt*Math.sin(t);if(Math.hypot(x,y-hz.y)<=hz.r)z.push([x,y])}
    const cb=p.filter(Boolean);const tout=[...z,...cb],m=[0,tout.reduce((a,q)=>a+q[1],0)/tout.length];tout.sort((a,b)=>Math.atan2(a[1]-m[1],a[0])-Math.atan2(b[1]-m[1],b[0]));add('plein',tout,S.ciel)}
  add('ligne',-Rt,0,Rt,0,S.trait,.15);add('ligne',0,-Rt,0,Rt,S.trait,.15);
  for(const[r,d]of[[C.RE,[1.4,1]],[C.RK,[.6,.8]]])add('trace',arc(0,r),S.trait,.2,d);
  const etiq=(x,y,t,h,coul,gras,fond,ancre='m')=>add('mot',x,y,t,h,coul,gras,fond,ancre);
  for(let a=10;a<=80;a+=10){const c=C.hauteur(L,a);for(const m of dedans(arc(c.y,c.r)))add('trace',m,S.encre,.18)}
  for(const m of dedans(arc(hz.y,hz.r)))add('trace',m,S.encre,.75);
  const noms=[];
  if(o.prieres){
    const n=C.hauteur(L,-o.angle);for(const m of dedans(arc(n.y,n.r,720)))for(const g of[-1,1]){const q=m.filter(p=>p[0]*g>=0);if(q.length>3)add('trace',q,S.aube,.55,[2.2,1.1])}
    const cote=(g)=>{let b=null;for(const p of arc(n.y,n.r,720))if(p[0]*g>18&&Math.hypot(...p)<60&&(!b||Math.abs(p[0])>Math.abs(b[0])))b=p;return b};
    const g=cote(-1),d=cote(1);if(g)noms.push([g[0],g[1],'aube',S.aube]);if(d)noms.push([d[0],d[1],'nuit',S.nuit]);
    const asr=[];for(let e=-C.EPS;e<=C.EPS+.01;e+=C.EPS/40){const a=C.hauteurAsr(L,e,o.ombre),c=(Math.sin(a*C.D)-Math.sin(L*C.D)*Math.sin(e*C.D))/(Math.cos(L*C.D)*Math.cos(e*C.D));if(Math.abs(c)<=1)asr.push(C.point(e,Math.acos(c)/C.D))}
    add('trace',asr,S.asr,.55,[.5,.9]);const k=asr[Math.round(asr.length*.42)];noms.push([k[0],k[1],'après-midi',S.asr]);
    const q=C.mecque(L,v.lon),trait=(az)=>{const p=[];for(let a=0;a<=89.9;a+=.5)p.push(C.point(...C.versEquatorial(L,a,az)));return dedans(p)};
    let lieu=null;for(const m of trait(q)){add('trace',m,S.mecque,.8);const i=m[Math.round(m.length*.42)];lieu=lieu||i}
    for(const m of trait(q+180))add('trace',m,S.mecque,.4,[1.2,1.2]);
    if(lieu)noms.push([lieu[0],lieu[1],'La Mecque',S.mecque]);
  }
  for(let a=10;a<=70;a+=10){const c=C.hauteur(L,a),b=C.hauteur(L,a+10),e=Math.min(2.1,(c.r-Math.sqrt(Math.max(0,b.r**2-(c.y-b.y)**2)))*.42);
    for(const g of[-1,1]){const x=g*(c.r-.2),t=a+'°';const px=x-g*(.5+e*.95);if(Math.hypot(x,c.y)<Rt-2&&!noms.some(q=>Math.abs(q[0]-px)<q[2].length*1.25+2.2&&Math.abs(q[1]-c.y)<3.6))etiq(x-g*(.5+e*.95),c.y,t,e,S.encre,false,S.ciel)}
    const y=c.y-c.r;etiq(1.4,y+1.4,a+'°',1.75,S.encre,false,null,'d')}
  const z=C.hauteur(L,90).y,h8=C.hauteur(L,80);add('disque',0,z,.95,S.encre);etiq(0,h8.y+h8.r+1.6,'zénith',2,S.encre,false,S.ciel);
  add('rond',0,0,1.2,S.encre,.3);
  etiq(2,hz.y-hz.r-3.6,'horizon',2.3,S.encre,true,S.cache,'d');
  const ciel=(x,y)=>Math.hypot(x,y-hz.y)<hz.r?S.ciel:S.cache;
  etiq(1.6,63,'SUD',2.7,'#000000',true,ciel(4,63),'d');etiq(1.6,-63.5,'NORD',2.7,'#000000',true,S.cache,'d');
  etiq(-65.5,2.6,'EST',2.7,'#000000',true,ciel(-62,2.6),'d');etiq(65.5,2.6,'OUEST',2.7,'#000000',true,ciel(60,2.6),'g');
  for(const[x,y,t,c]of noms)etiq(x,y,t,2.5,c,true,ciel(x,y));
  add('rond',0,0,Rt,S.encre,.4);add('rond',0,0,71.5,'#d91a1a',.45);
  return ops}

// ---- à l'écran
function enSVG(ops,titre){const n='http://www.w3.org/2000/svg',f=x=>(+x).toFixed(2),svg=document.createElementNS(n,'svg');svg.setAttribute('viewBox','-73 -73 146 146');svg.setAttribute('role','img');svg.setAttribute('aria-label',titre);
  const el=(k,a)=>{const e=document.createElementNS(n,k);for(const i in a)e.setAttribute(i,a[i]);svg.append(e);return e},ch=p=>p.map((q,i)=>(i?'L':'M')+f(q[0])+' '+f(-q[1])).join('');
  for(const[k,...a]of ops){if(k==='disque')el('circle',{cx:a[0],cy:-a[1],r:a[2],fill:a[3]});
    else if(k==='rond')el('circle',{cx:a[0],cy:-a[1],r:a[2],fill:'none',stroke:a[3],'stroke-width':a[4]});
    else if(k==='ligne')el('line',{x1:a[0],y1:-a[1],x2:a[2],y2:-a[3],stroke:a[4],'stroke-width':a[5]});
    else if(k==='plein')el('path',{d:ch(a[0])+'Z',fill:a[1]});
    else if(k==='trace')el('path',{d:ch(a[0]),fill:'none',stroke:a[1],'stroke-width':a[2],...(a[3]?{'stroke-dasharray':a[3].join(' ')}:{})});
    else{const[x,y,t,h,c,g,fond,an]=a,s=h/.73,w=t.length*s*(g?.68:.6);if(fond)el('rect',{x:an==='m'?x-w/2-.3:an==='d'?x-.3:x-w-.3,y:-y-h*.72,width:w+.6,height:h*1.44,fill:fond});
      const e=el('text',{x,y:-y+h/2,'font-size':s,fill:c,'font-family':'Dv,"DejaVu Sans",Verdana,sans-serif','font-weight':g?700:400,'text-anchor':an==='m'?'middle':an==='d'?'start':'end'});e.textContent=t}}
  return svg}

// ---- dans le PDF
function enPDF(d,ops,cx,cy){const X=x=>cx+x,Y=y=>cy-y,PT=72/25.4;
  const tirets=a=>d.setLineDashPattern(a||[],0);d.setLineCap('butt');
  for(const[k,...a]of ops){if(k==='disque'){d.setFillColor(a[3]);d.circle(X(a[0]),Y(a[1]),a[2],'F')}
    else if(k==='rond'){tirets();d.setDrawColor(a[3]);d.setLineWidth(a[4]);d.circle(X(a[0]),Y(a[1]),a[2],'S')}
    else if(k==='ligne'){tirets();d.setDrawColor(a[4]);d.setLineWidth(a[5]);d.line(X(a[0]),Y(a[1]),X(a[2]),Y(a[3]))}
    else if(k==='plein'||k==='trace'){const p=a[0];if(p.length<2)continue;const l=p.slice(1).map((q,i)=>[q[0]-p[i][0],-(q[1]-p[i][1])]);
      if(k==='plein'){d.setFillColor(a[1]);d.lines(l,X(p[0][0]),Y(p[0][1]),[1,1],'F',true)}else{tirets(a[3]);d.setDrawColor(a[1]);d.setLineWidth(a[2]);d.lines(l,X(p[0][0]),Y(p[0][1]),[1,1],'S',false)}}
    else{const[x,y,t,h,c,g,fond,an]=a;d.setFont('Dv',g?'bold':'normal');d.setFontSize(h/.73*PT);const w=d.getTextWidth(t);if(fond){d.setFillColor(fond);d.rect(X(an==='m'?x-w/2-.3:an==='d'?x-.3:x-w-.3),Y(y)-h*.72,w+.6,h*1.44,'F')}
      d.setTextColor(c);d.text(t,X(an==='m'?x-w/2:an==='d'?x:x-w),Y(y)+h/2)}}
  tirets()}
