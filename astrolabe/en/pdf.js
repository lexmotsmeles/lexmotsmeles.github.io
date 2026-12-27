// Fabrique le guide complet sur l'appareil du visiteur : rien n'est envoyé.
// guide.pdf contient les pages qui ne changent pas ; ce programme dessine le tympan et les pages de la ville, puis assemble tout.
const MOIS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const hm=(h,pas=5)=>{if(h===null)return'–';const m=Calcul.mod(Math.round(h*60/pas)*pas,1440);const u=Math.floor(m/60);return(u%12||12)+':'+String(m%60).padStart(2,'0')+(u<12?' am':' pm')};
const duree=a=>a>=60?Math.floor(a/60)+' h'+(a%60?' '+a%60+' min':''):a+' min';
const plus=m=>{const r=Math.round(m/5)*5;return r===0?'nothing':(r<0?'take away ':'add ')+duree(Math.abs(r))};
const VENT=['north','north-east','east','south-east','south','south-west','west','north-west'],heureMontre=t=>(Math.floor(t)%12||12)+(t%1?':30':'')+' pm';
const QUART=q=>['in the north','in the north-east','in the east','in the south-east','in the south','in the south-west','in the west','in the north-west'][Math.round(q/45)%8];
const sud=v=>v.lat<0;
const lat1=v=>Math.abs(v.lat).toFixed(1)+(sud(v)?'° S':'° N');
const K={fond:'#fffaf0',or:'#d9a441',violet:'#5a2d91',orange:'#e5533d',encre:'#1f1a17',pied:'#8a6d3f',tete:'#efe3ff',raie:'#fbf3e0',trait:'#b9a47a'};

// Les étoiles à chercher, mois par mois, dans la ville choisie (fiche 2, page 6). Seulement des étoiles de l'araignée, expliquées par les dessins de la page.
const CIEL={'Rigel':[78.63,-8.2],'Betelgeuse':[88.79,7.41],'Sirius':[101.29,-16.72],'Arcturus':[213.92,19.18],'Vega':[279.23,38.78],'Altair':[297.7,8.87],'Deneb':[310.36,45.28],'Acrux':[186.65,-63.1],'Rigil Kentaurus':[219.9,-60.83]};
const CHOIX=z=>z?['Sirius','Acrux','Altair','Rigel','Rigil Kentaurus','Betelgeuse']:['Rigel','Arcturus','Altair','Vega','Betelgeuse'];
// Le 15 du mois : la première demi-heure de nuit (à partir de 19 h) où une étoile est bien placée pour viser, entre 2 et 6 poings
function etoilesDuSoir(v,an){let avant='';return Array.from({length:12},(_,m)=>{const j=new Date(Date.UTC(an,m,15,12)),s=soleil(j),aj=(decalage(v.tz,j)-4*v.lon-s.eq)/60;
  const ciel=(t,large)=>{const h=15*(t-aj-12),a=(ra,de)=>versHorizon(v.lat,de,h+s.ra-ra);return{nuit:versHorizon(v.lat,s.dec,h)[0]<=-7,vues:[...CHOIX(v.lat<0),...(large&&v.lat>=0?['Deneb']:[])].map((n,i)=>[n,...a(...CIEL[n]),i])}};
  for(const[bas,haut,large]of[[20,62,0],[15,72,1]]){let deb=null;for(let t=19;t<=23.5;t+=.5){const c=ciel(t,large);if(!c.nuit)continue;if(deb===null)deb=t;if(t>Math.max(22.5,deb))break;
    const q=c.vues.filter(x=>x[1]>=bas&&x[1]<=haut);if(!q.length)continue;
    const note=x=>Math.abs(x[1]-38)+x[3]*3-(x[0]===avant?12:0);q.sort((a,b)=>note(a)-note(b));avant=q[0][0];return{nom:avant,t,haut:q[0][1],az:q[0][2]}}
   if(deb===null)return null}return{nom:null}})}

function pagesVille(v,o){
  const d=new window.jspdf.jsPDF({unit:'mm',format:'a4',compress:true});
  for(const[f,s,p]of[['n','normal',POLICE_N],['b','bold',POLICE_B]]){d.addFileToVFS(f+'.ttf',p);d.addFont(f+'.ttf','Dv',s)}d.addFileToVFS('l.ttf',POLICE_L);d.addFont('l.ttf','Lil','normal');
  const Z=sud(v),an=new Date().getFullYear(),date=(m,j)=>new Date(Date.UTC(an,m-1,j,12));let y=0;
  const ecrire=(t,x,yy,s=10,g=false,c=K.encre,l=0)=>{d.setFont('Dv',g?'bold':'normal');d.setFontSize(s);d.setTextColor(c);const q=l?d.splitTextToSize(t,l):[t];d.text(q,x,yy,{lineHeightFactor:1.35});return yy+q.length*s*1.35*25.4/72};
  const titre=(t,yy,s=24,c=K.violet)=>{d.setFont('Lil','normal');d.setFontSize(s);const w=d.getTextWidth(t);if(w>181)d.setFontSize(s*181/w);d.setTextColor(c);d.text(t,14.5,yy)};
  const cadre=(pied)=>{d.setFillColor(K.fond);d.rect(0,0,210,297,'F');d.setDrawColor(K.or);d.setLineWidth(.56);d.roundedRect(6.5,6.5,197,284,3.5,3.5,'S');d.setFont('Dv','normal');d.setFontSize(7.5);d.setTextColor(K.pied);d.text('Make your astrolabe · LEX – Word Search · '+pied,105,287.6,{align:'center'})};
  const table=(x0,cols,lignes,h=6.1,t0=9)=>{const lw=cols.reduce((a,c)=>a+c[1],0),haut=y;d.setFillColor(K.tete);d.rect(x0,y,lw,h+.8,'F');let x=x0;for(const[t,w]of cols){d.setFont('Dv','bold');d.setFontSize(t0-.4);d.setTextColor(K.encre);d.text(t,x+w/2,y+h*.7+.3,{align:'center'});x+=w}y+=h+.8;
    lignes.forEach((l,i)=>{d.setFillColor(i%2?K.raie:'#ffffff');d.rect(x0,y,lw,h,'F');x=x0;l.forEach((t,j)=>{d.setFont('Dv',j?'normal':'bold');d.setFontSize(t0);d.setTextColor(K.encre);d.text(t,x+cols[j][1]/2,y+h*.68,{align:'center'});x+=cols[j][1]});y+=h});
    d.setDrawColor(K.trait);d.setLineWidth(.2);x=x0;for(let i=0;i<=cols.length;i++){d.line(x,haut,x,y);if(cols[i])x+=cols[i][1]}for(let i=0;i<=lignes.length;i++)d.line(x0,y-i*h,x0+lw,y-i*h);d.line(x0,haut,x0+lw,haut)};
  const boite=(t,texte)=>{d.setFont('Dv','normal');d.setFontSize(9.6);const q=d.splitTextToSize(texte,170),h=12+q.length*4.6;d.setFillColor('#fff1c2');d.setDrawColor(K.encre);d.setLineWidth(.4);d.roundedRect(14.5,y,181,h,2.5,2.5,'FD');d.setFont('Lil','normal');d.setFontSize(12.5);d.setTextColor(K.encre);d.text(t,19,y+6.6);d.setFont('Dv','normal');d.setFontSize(9.6);d.text(q,19,y+12,{lineHeightFactor:1.35});y+=h+6};

  // A. le tympan, taille réelle (fiche 1, page 10)
  d.setFont('Dv','normal');d.setFontSize(7.5);d.setTextColor('#555555');d.text('part 1: building it · page 10 of 12',195,7.4,{align:'right'});
  {const t='2 · The plate: '+v.nom+' ('+lat1(v)+')';d.setFont('Dv','bold');d.setFontSize(16);const w=d.getTextWidth(t);ecrire(t,15,16,w>180?16*180/w:16,true,'#000000')}
  ecrire('Glue onto card and cut along the red line. Fix it on the mater, the word '+(Z?'NORTH':'SOUTH')+' next to the ring.',15,22.5,8.5,false,'#555555');
  enPDF(d,tympan(v,o),105,o.prieres?115:140);y=o.prieres?196:222;
  if(o.prieres){const S=STYLES[o.style],lg=(c,w,t,m)=>{d.setDrawColor(c);d.setLineWidth(w);d.setLineDashPattern(t||[],0);d.line(20,y-1.2,34,y-1.2);d.setLineDashPattern([],0);y=ecrire(m,38,y,9,false,'#222222',155)+1.6},q=Calcul.mecque(v.lat,v.lon);
    lg(S.mecque,.8,null,'Mecca: a star or the Sun on this line is in its direction, '+QUART(q)+' ('+Math.round(q)+'° from north).');
    lg(S.mecque,.4,[1.2,1.2],'The opposite direction: Mecca is then behind you.');
    lg(S.aube,.55,[2.2,1.1],(Z?'Dawn (on the right) and night (on the left)':'Dawn (on the left) and night (on the right)')+': the Sun is '+o.angle+'° below the horizon.');
    lg(S.asr,.55,[.5,.9],'Afternoon: since noon, a stick’s shadow has grown by '+(o.ombre===2?'twice ':'')+'the stick’s height.')}
  else{d.setFont('Dv','normal');d.setFontSize(8.5);d.setTextColor('#555555');d.text(o.style==='eco'?'In light blue: the sky you can see. In white: the sky hidden under the Earth.':'In gold: the sky you can see. In blue: the sky hidden under the Earth.',105,y,{align:'center'})}
  d.setDrawColor('#000000');d.setLineWidth(.4);d.line(15,272,65,272);for(let i=0;i<=5;i++)d.line(15+i*10,270.6,15+i*10,273.4);
  ecrire('check: this line must measure 5 cm (print at 100%, without “fit to page”)',69,273,7.5,false,'#555555');

  // B. fiche 2, page 5 : les réponses de la ville
  d.addPage();cadre('part 2: using it · page 5 of 9');titre('The answers for '+v.nom,21,25);
  y=ecrire('Your astrolabe shows Sun time: at noon, the Sun is at its highest in the sky. Your watch shows the time in your country. To go from one to the other, look at the last column.',14.5,29,10.4,false,K.encre,181)+1;
  y=ecrire('Put the date point exactly on the mark for a month: this is the 1st of the month. Do mission 1. You get these times, to within 10 minutes? Well done: your astrolabe is right!',14.5,y+2,10.4,false,K.encre,181)+1.5;
  const H=MOIS.map((m,i)=>heures(v,date(i+1,1),o));
  table(14.5,[['On the 1st of',35],['Sunrise',43],['Sunset',43],['For your watch',60]],H.map((h,i)=>[MOIS[i],hm(h.lever),hm(h.coucher),plus(h.ajout)]));
  y=ecrire('Do the clocks change during the month in your country? After the change, use the line for the next month.',14.5,y+5,8.8,false,'#555555',181)+7;
  titre('The examples from the guide, in your city',y,18);y+=5;
  const n=heures(v,date(12,25),o),e=heures(v,date(6,21),o),r=Z?Calcul.sirius(v,an,32):Calcul.rigel22(v,an),m=(h)=>h===null?'–':hm(h+n.ajout/60);
  table(14.5,[['The example',85],['Sun time',48],['Time on your watch',48]],[['Sunrise on 25 December',hm(n.lever),m(n.lever)],['Sunset on 25 December',hm(n.coucher),m(n.coucher)],[(Z?'Sirius at 32°':'Rigel at 22°')+', East side, on 25 December',r===null?'never that high':hm(r),r===null?'–':m(r)],['Sunrise on 21 June',hm(e.lever),hm(e.lever+e.ajout/60)],['Sunset on 21 June',hm(e.coucher),hm(e.coucher+e.ajout/60)]],6.6);
  y+=7;boite('Did you know?','The Sun does not rise everywhere at the same moment. In places that share the same clock time, it rises first in the cities to the east. Is there a quarter of an hour’s difference with your watch? That is normal: your astrolabe is made of card.');
  // de 0 à 10° nord : guide du nord, mais l'étoile Polaire y est trop basse
  if(!Z&&v.lat<10){const p=Math.round(v.lat);boite('You live near the equator','Where you live, the North Star is very low: '+(p<1?'it almost touches the horizon':p+'° above the horizon')+'. It is hard to see. For the sky test (page 9), do mission 3 with another star instead. You get the time on your watch, to within 15 minutes? Your astrolabe is right! To find south (page 6), see where the Sun sets: that is west, more or less. Keep it on your right: you are facing south.')}

  // C. le supplément : les lignes des anciens
  if(o.prieres){
    d.addPage();cadre('extra pages · page 1 of 2');titre('The lines of long ago',21,25);titre('Prayer times and the direction of Mecca',29,14,K.orange);
    y=ecrire('More than a thousand years ago, scholars added lines to the astrolabe. Yours are on your plate. Here is how to read them.',14.5,38,10.4,false,K.encre,181)+6;
    const bloc=(t,l)=>{titre(t,y,16);y+=7.5;l.forEach((s,i)=>{d.setDrawColor(K.encre);d.setFillColor('#ffffff');d.setLineWidth(.35);d.circle(18,y-1.3,2.9,'FD');d.setFont('Dv','bold');d.setFontSize(9);d.setTextColor(K.encre);d.text(String(i+1),18,y-.1,{align:'center'});y=ecrire(s,24,y,10.2,false,K.encre,171)+2.4});y+=5};
    bloc('Find the direction of Mecca',['Find the date point on the path of the Sun.','Turn the rete: bring the date point onto the solid green line.','Put the rule on the date point and read the Sun time. Page 5 gives you the time on your watch.','At that time, go outside, turn your back to the Sun and look at your shadow. Mecca is in the opposite direction to your shadow. Never look at the Sun!','At night, a star does the same: when its dot touches the green line, it is in the direction of Mecca.']);
    bloc('Find the prayer times',['Dawn: bring the date point onto the purple line, on the '+(Z?'right':'left')+'. Put the rule on it and read the time.','Noon: this is XII, when the Sun is at its highest. The prayer time starts just after.','Afternoon: bring the date point onto the dotted orange line, on the '+(Z?'left':'right')+'.','Sunset: bring the date point onto the horizon, on the '+(Z?'left':'right')+'.','Night: bring the date point onto the purple line, on the '+(Z?'left':'right')+'.']);
    boite('Good to know','These lines show the method used long ago. A paper astrolabe can be a few minutes wrong, and dawn and night are worked out differently from country to country. For praying, follow the times given by your mosque.');
    d.addPage();cadre('extra pages · page 2 of 2');titre('Check your lines',21,25);titre(v.nom+' · Sun times on the 1st of the month',29,14,K.orange);y=36;let vide=false,opp=false;
    table(14.5,[['On the 1st of',35],['Dawn',28],['Mecca',32],['Afternoon',30],['Sunset',28],['Night',28]],H.map((h,i)=>{let q=hm(h.mecque);if(h.mecque===null&&h.oppose!==null){q=hm(h.oppose)+' *';opp=true}if(q==='–'||h.aube===null)vide=true;return[MOIS[i],hm(h.aube),q,hm(h.asr),hm(h.coucher),hm(h.nuit)]}));y+=6;
    if(opp)y=ecrire('* At that time, the Sun is in the opposite direction: Mecca is on the same side as your shadow.',14.5,y,9.6,false,K.encre,181)+3;
    if(vide)y=ecrire(Z?'– On that day, the Sun does not touch this line. In summer, far from the equator, it does not go low enough at night. And on some days, it does not pass the direction of Mecca: use a star instead.':'– On that day, the Sun does not touch this line. In summer, in northern countries, it does not go low enough at night. In winter, it sometimes rises after passing the direction of Mecca: use a star instead.',14.5,y,9.6,false,K.encre,181)+3;
    y=ecrire('These are Sun times. For your watch, see page 5 of part 2.',14.5,y,9.6,false,K.encre,181)}
  // D. le tableau des étoiles : une page transparente, posée ensuite sur la page 6 de la fiche 2 (toujours la dernière page ici)
  d.addPage();{const E=etoilesDuSoir(v,an),L=E.map((e,i)=>e&&e.nom?[MOIS[i],e.nom,heureMontre(e.t),VENT[Math.round(e.az/45)%8],Math.round(e.haut/10)+' fists']:[MOIS[i],'–','–','–','–']),c=[['Month',19.8],['Star',23.4],['Time',15.4],['Where?',18.2],['Height',12.2]];
    for(const k of[0,6]){y=62.4;table(k?106.5:14.5,c,L.slice(k,k+6),5.6,8.2)}
    if(E.includes(null))ecrire('– : that month, the night is not dark enough.',14.5,y+3.4,7.2,false,'#555555')}
  return d.output('arraybuffer')}

const bases={};
async function creerPDF(v,o){
  const{PDFDocument}=window.PDFLib;
  const nomG=sud(v)?'guide-sud.pdf':'guide.pdf',base=bases[nomG]=bases[nomG]||fetch(nomG+'?v=2').then(r=>{if(!r.ok)throw Error('guide '+r.status);return r.arrayBuffer()});base.catch(()=>{delete bases[nomG]});
  const[g,s]=await Promise.all([base.then(b=>PDFDocument.load(b)),PDFDocument.load(pagesVille(v,o))]),f=await PDFDocument.create();
  const n=s.getPageCount()-1,eco=o.style==='eco',G=await f.copyPages(g,g.getPageIndices()),S=await f.copyPages(s,s.getPageIndices());
  // fiche 1 : 8 pages, mère, tympan, araignée, règle ; fiche 2 : pages 1 à 9 (la 5 est celle de la ville) ; puis le supplément
  for(const p of[...G.slice(0,8),G[eco?19:8],S[0],G[eco?20:9],G[eco?21:10],...G.slice(11,15),S[1],...G.slice(15,19),...S.slice(2,n)])f.addPage(p);
  {const[t]=await f.embedPdf(s,[n]);G[15].drawPage(t)}
  f.setTitle('Make your astrolabe – '+v.nom);f.setAuthor('LEX – Word Search');f.setLanguage('en');
  return new Blob([await f.save()],{type:'application/pdf'})}
