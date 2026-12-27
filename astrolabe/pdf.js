// Fabrique le guide complet sur l'appareil du visiteur : rien n'est envoyé.
// guide.pdf contient les pages qui ne changent pas ; ce programme dessine le tympan et les pages de la ville, puis assemble tout.
const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const hm=(h,pas=5)=>{if(h===null)return'–';const m=Calcul.mod(Math.round(h*60/pas)*pas,1440);return Math.floor(m/60)+' h '+String(m%60).padStart(2,'0')};
const duree=a=>a>=60?Math.floor(a/60)+' h'+(a%60?' '+String(a%60).padStart(2,'0'):''):a+' min';
const plus=m=>{const r=Math.round(m/5)*5;return r===0?'rien':(r<0?'enlève ':'ajoute ')+duree(Math.abs(r))};
const VENT=['nord','nord-est','est','sud-est','sud','sud-ouest','ouest','nord-ouest'],heureMontre=t=>Math.floor(t)+' h'+(t%1?' 30':'');
const QUART=q=>['au nord','au nord-est','à l’est','au sud-est','au sud','au sud-ouest','à l’ouest','au nord-ouest'][Math.round(q/45)%8];
const sud=v=>v.lat<0;
const lat1=v=>Math.abs(v.lat).toFixed(1).replace('.',',')+(sud(v)?'° S':'° N');
const K={fond:'#fffaf0',or:'#d9a441',violet:'#5a2d91',orange:'#e5533d',encre:'#1f1a17',pied:'#8a6d3f',tete:'#efe3ff',raie:'#fbf3e0',trait:'#b9a47a'};

// Les étoiles à chercher, mois par mois, dans la ville choisie (fiche 2, page 6). Seulement des étoiles de l'araignée, expliquées par les dessins de la page.
const CIEL={'Rigel':[78.63,-8.2],'Bételgeuse':[88.79,7.41],'Sirius':[101.29,-16.72],'Arcturus':[213.92,19.18],'Véga':[279.23,38.78],'Altaïr':[297.7,8.87],'Deneb':[310.36,45.28],'Acrux':[186.65,-63.1],'Rigil Kentaurus':[219.9,-60.83]};
const CHOIX=z=>z?['Sirius','Acrux','Altaïr','Rigel','Rigil Kentaurus','Bételgeuse']:['Rigel','Arcturus','Altaïr','Véga','Bételgeuse'];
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
  const cadre=(pied)=>{d.setFillColor(K.fond);d.rect(0,0,210,297,'F');d.setDrawColor(K.or);d.setLineWidth(.56);d.roundedRect(6.5,6.5,197,284,3.5,3.5,'S');d.setFont('Dv','normal');d.setFontSize(7.5);d.setTextColor(K.pied);d.text('Fabrique ton astrolabe · LEX – Mots mêlés · '+pied,105,287.6,{align:'center'})};
  const table=(x0,cols,lignes,h=6.1,t0=9)=>{const lw=cols.reduce((a,c)=>a+c[1],0),haut=y;d.setFillColor(K.tete);d.rect(x0,y,lw,h+.8,'F');let x=x0;for(const[t,w]of cols){d.setFont('Dv','bold');d.setFontSize(t0-.4);d.setTextColor(K.encre);d.text(t,x+w/2,y+h*.7+.3,{align:'center'});x+=w}y+=h+.8;
    lignes.forEach((l,i)=>{d.setFillColor(i%2?K.raie:'#ffffff');d.rect(x0,y,lw,h,'F');x=x0;l.forEach((t,j)=>{d.setFont('Dv',j?'normal':'bold');d.setFontSize(t0);d.setTextColor(K.encre);d.text(t,x+cols[j][1]/2,y+h*.68,{align:'center'});x+=cols[j][1]});y+=h});
    d.setDrawColor(K.trait);d.setLineWidth(.2);x=x0;for(let i=0;i<=cols.length;i++){d.line(x,haut,x,y);if(cols[i])x+=cols[i][1]}for(let i=0;i<=lignes.length;i++)d.line(x0,y-i*h,x0+lw,y-i*h);d.line(x0,haut,x0+lw,haut)};
  const boite=(t,texte)=>{d.setFont('Dv','normal');d.setFontSize(9.6);const q=d.splitTextToSize(texte,170),h=12+q.length*4.6;d.setFillColor('#fff1c2');d.setDrawColor(K.encre);d.setLineWidth(.4);d.roundedRect(14.5,y,181,h,2.5,2.5,'FD');d.setFont('Lil','normal');d.setFontSize(12.5);d.setTextColor(K.encre);d.text(t,19,y+6.6);d.setFont('Dv','normal');d.setFontSize(9.6);d.text(q,19,y+12,{lineHeightFactor:1.35});y+=h+6};

  // A. le tympan, taille réelle (fiche 1, page 10)
  d.setFont('Dv','normal');d.setFontSize(7.5);d.setTextColor('#555555');d.text('fiche 1 : la construction · page 10 sur 12',195,7.4,{align:'right'});
  {const t='2 · Le tympan : '+v.nom+' ('+lat1(v)+')';d.setFont('Dv','bold');d.setFontSize(16);const w=d.getTextWidth(t);ecrire(t,15,16,w>180?16*180/w:16,true,'#000000')}
  ecrire('À coller sur carton et découper sur le trait rouge. À fixer sur la mère, le mot '+(Z?'NORD':'SUD')+' du côté de l’anneau.',15,22.5,8.5,false,'#555555');
  enPDF(d,tympan(v,o),105,o.prieres?115:140);y=o.prieres?196:222;
  if(o.prieres){const S=STYLES[o.style],lg=(c,w,t,m)=>{d.setDrawColor(c);d.setLineWidth(w);d.setLineDashPattern(t||[],0);d.line(20,y-1.2,34,y-1.2);d.setLineDashPattern([],0);y=ecrire(m,38,y,9,false,'#222222',155)+1.6},q=Calcul.mecque(v.lat,v.lon);
    lg(S.mecque,.8,null,'La Mecque : l’astre posé sur cette ligne est dans sa direction, '+QUART(q)+' ('+Math.round(q)+'° depuis le nord).');
    lg(S.mecque,.4,[1.2,1.2],'La direction opposée : La Mecque est alors dans ton dos.');
    lg(S.aube,.55,[2.2,1.1],(Z?'L’aube (à droite) et la nuit (à gauche)':'L’aube (à gauche) et la nuit (à droite)')+' : le Soleil est à '+o.angle+'° sous l’horizon.');
    lg(S.asr,.55,[.5,.9],'L’après-midi : depuis midi, l’ombre d’un bâton a grandi de '+(o.ombre===2?'deux fois ':'')+'sa hauteur.')}
  else{d.setFont('Dv','normal');d.setFontSize(8.5);d.setTextColor('#555555');d.text(o.style==='eco'?'En bleu clair : le ciel que tu vois. En blanc : le ciel caché sous la Terre.':'En doré : le ciel que tu vois. En bleu : le ciel caché sous la Terre.',105,y,{align:'center'})}
  d.setDrawColor('#000000');d.setLineWidth(.4);d.line(15,272,65,272);for(let i=0;i<=5;i++)d.line(15+i*10,270.6,15+i*10,273.4);
  ecrire('contrôle : ce trait doit mesurer 5 cm (imprimer à 100 %, sans « ajuster à la page »)',69,273,7.5,false,'#555555');

  // B. fiche 2, page 5 : les réponses de la ville
  d.addPage();cadre('fiche 2 : l’utilisation · page 5 sur 9');titre('Les réponses pour '+v.nom,21,25);
  y=ecrire('Ton astrolabe donne l’heure du Soleil : à midi, le Soleil est au plus haut dans le ciel. Ta montre, elle, donne l’heure de ton pays. Pour passer de l’une à l’autre, regarde la dernière colonne.',14.5,29,10.4,false,K.encre,181)+1;
  y=ecrire('Mets la date du jour pile sur le trait d’un mois : c’est le 1er du mois. Fais la mission 1. Tu trouves ces heures, à 10 minutes près ? Bravo : ton astrolabe est juste !',14.5,y+2,10.4,false,K.encre,181)+1.5;
  const H=MOIS.map((m,i)=>heures(v,date(i+1,1),o));
  table(14.5,[['Le 1er',35],['Lever du Soleil',43],['Coucher du Soleil',43],['Pour ta montre',60]],H.map((h,i)=>[MOIS[i],hm(h.lever),hm(h.coucher),plus(h.ajout)]));
  y=ecrire('Ton pays change d’heure pendant le mois ? Après le changement, prends la ligne du mois suivant.',14.5,y+5,8.8,false,'#555555',181)+7;
  titre('Les exemples de la fiche, dans ta ville',y,18);y+=5;
  const n=heures(v,date(12,25),o),e=heures(v,date(6,21),o),r=Z?Calcul.sirius(v,an,22):Calcul.rigel22(v,an),m=(h)=>h===null?'–':hm(h+n.ajout/60);
  table(14.5,[['L’exemple',85],['Heure du Soleil',48],['Heure de ta montre',48]],[['Le lever, le 25 décembre',hm(n.lever),m(n.lever)],['Le coucher, le 25 décembre',hm(n.coucher),m(n.coucher)],[(Z?'Sirius':'Rigel')+' à 22°, côté Est, le 25 décembre',r===null?'jamais si haut':hm(r),r===null?'–':m(r)],['Le lever, le 21 juin',hm(e.lever),hm(e.lever+e.ajout/60)],['Le coucher, le 21 juin',hm(e.coucher),hm(e.coucher+e.ajout/60)]],6.6);
  y+=7;boite('Le savais-tu ?','Le Soleil ne se lève pas partout au même moment. Dans un même pays, toutes les montres ont la même heure, mais le Soleil se lève d’abord dans les villes de l’est. Un quart d’heure d’écart avec ta montre ? C’est normal : ton astrolabe est en carton.');
  // de 0 à 10° nord : guide du nord, mais l'étoile Polaire y est trop basse
  if(!Z&&v.lat<10){const p=Math.round(v.lat);boite('Tu habites près de l’équateur','Chez toi, l’étoile Polaire est très basse : '+(p<1?'elle touche presque l’horizon':'à '+p+'° au-dessus de l’horizon')+'. On la voit mal. Pour le test du ciel (page 9), fais plutôt la mission 3 avec une autre étoile. Tu trouves l’heure de ta montre, à 15 minutes près ? Ton astrolabe est juste ! Pour trouver le sud (page 6), regarde où le Soleil se couche, c’est à peu près l’ouest. Mets-le à ta droite : tu regardes vers le sud.')}

  // C. le supplément : les lignes des anciens
  if(o.prieres){
    d.addPage();cadre('supplément · page 1 sur 2');titre('Les lignes des anciens',21,25);titre('L’heure des prières et la direction de La Mecque',29,14,K.orange);
    y=ecrire('Il y a plus de mille ans, des savants ont ajouté des lignes à l’astrolabe. Les tiennes sont sur ton tympan. Voici comment les lire.',14.5,38,10.4,false,K.encre,181)+6;
    const bloc=(t,l)=>{titre(t,y,16);y+=7.5;l.forEach((s,i)=>{d.setDrawColor(K.encre);d.setFillColor('#ffffff');d.setLineWidth(.35);d.circle(18,y-1.3,2.9,'FD');d.setFont('Dv','bold');d.setFontSize(9);d.setTextColor(K.encre);d.text(String(i+1),18,y-.1,{align:'center'});y=ecrire(s,24,y,10.2,false,K.encre,171)+2.4});y+=5};
    bloc('Trouve la direction de La Mecque',['Trouve la date du jour sur le chemin du Soleil.','Tourne l’araignée : amène la date du jour sur la ligne verte pleine.','Pose la règle sur la date du jour et lis l’heure du Soleil. La page 5 te donne l’heure de ta montre.','À cette heure-là, dehors, tourne le dos au Soleil et regarde ton ombre. La Mecque est à l’opposé de ton ombre. Ne regarde jamais le Soleil en face !','La nuit, une étoile fait pareil : quand son point touche la ligne verte, elle est dans la direction de La Mecque.']);
    bloc('Trouve l’heure des prières',['L’aube : amène la date du jour sur la ligne violette, à '+(Z?'droite':'gauche')+'. Pose la règle et lis l’heure.','Midi : c’est XII, quand le Soleil est au plus haut. L’heure de la prière commence juste après.','L’après-midi : amène la date du jour sur la ligne orange en pointillé, à '+(Z?'gauche':'droite')+'.','Le coucher : amène la date du jour sur l’horizon, à '+(Z?'gauche':'droite')+'.','La nuit : amène la date du jour sur la ligne violette, à '+(Z?'gauche':'droite')+'.']);
    boite('À savoir','Ces lignes montrent la méthode des anciens. Un astrolabe en papier se trompe de quelques minutes, et le calcul de l’aube et de la nuit change selon les pays. Pour prier, suis les horaires de ta mosquée.');
    d.addPage();cadre('supplément · page 2 sur 2');titre('Vérifie tes lignes',21,25);titre(v.nom+' · heures du Soleil, le 1er du mois',29,14,K.orange);y=36;let vide=false,opp=false;
    table(14.5,[['Le 1er',35],['Aube',29],['La Mecque',38],['Après-midi',36],['Coucher',22],['Nuit',21]].map((c,i)=>i===4?['Coucher',22]:c),H.map((h,i)=>{let q=hm(h.mecque);if(h.mecque===null&&h.oppose!==null){q=hm(h.oppose)+' *';opp=true}if(q==='–'||h.aube===null)vide=true;return[MOIS[i],hm(h.aube),q,hm(h.asr),hm(h.coucher),hm(h.nuit)]}));y+=6;
    if(opp)y=ecrire('* À cette heure-là, le Soleil est dans la direction opposée : La Mecque est du côté de ton ombre.',14.5,y,9.6,false,K.encre,181)+3;
    if(vide)y=ecrire(Z?'– Ce jour-là, le Soleil ne touche pas cette ligne. En été, loin de l’équateur, il ne descend pas assez bas pendant la nuit. Et certains jours, il ne passe pas dans la direction de La Mecque : sers-toi alors d’une étoile.':'– Ce jour-là, le Soleil ne touche pas cette ligne. En été, dans les pays du nord, il ne descend pas assez bas pendant la nuit. En hiver, il se lève parfois après la direction de La Mecque : sers-toi alors d’une étoile.',14.5,y,9.6,false,K.encre,181)+3;
    y=ecrire('Ce sont des heures du Soleil. Pour ta montre, regarde la page 5 de la fiche 2.',14.5,y,9.6,false,K.encre,181)}
  // D. le tableau des étoiles : une page transparente, posée ensuite sur la page 6 de la fiche 2 (toujours la dernière page ici)
  d.addPage();{const E=etoilesDuSoir(v,an),L=E.map((e,i)=>e&&e.nom?[MOIS[i],e.nom,heureMontre(e.t),VENT[Math.round(e.az/45)%8],Math.round(e.haut/10)+' poings']:[MOIS[i],'–','–','–','–']),c=[['Mois',19.8],['Étoile',23.6],['Heure',13.4],['Où ?',17.8],['Hauteur',14.4]];
    for(const k of[0,6]){y=62.4;table(k?106.5:14.5,c,L.slice(k,k+6),5.6,8.2)}
    if(E.includes(null))ecrire('– : ce mois-là, la nuit n’est pas assez noire.',14.5,y+3.4,7.2,false,'#555555')}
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
  f.setTitle('Fabrique ton astrolabe – '+v.nom);f.setAuthor('LEX – Mots mêlés');f.setLanguage('fr');
  return new Blob([await f.save()],{type:'application/pdf'})}
