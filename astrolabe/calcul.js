// Calculs du tympan : projection stéréographique, rayon 70 mm au tropique du Capricorne (comme les planches 1.0)
const D=Math.PI/180,EPS=23.44,R=70,RE=R/Math.tan((90+EPS)/2*D),RK=RE*Math.tan((90-EPS)/2*D);
const mod=(a,n)=>((a%n)+n)%n;
// Un point du ciel (déclinaison, angle horaire en degrés, 0 = midi, + = après-midi) -> mm. x à droite (Ouest), y en haut (Sud)
const point=(dec,H)=>{const r=RE*Math.tan((90-dec)/2*D);return[r*Math.sin(H*D),r*Math.cos(H*D)]};
// Cercle de hauteur a (degrés) pour la latitude L
const hauteur=(L,a)=>{const y1=RE*Math.tan((180-L-a)/2*D),y2=RE*Math.tan((a-L)/2*D);return{y:(y1+y2)/2,r:(y1-y2)/2}};
const versEquatorial=(L,alt,az)=>{const s=Math.sin(L*D)*Math.sin(alt*D)+Math.cos(L*D)*Math.cos(alt*D)*Math.cos(az*D),dec=Math.asin(s),
  H=Math.atan2(-Math.sin(az*D)*Math.cos(alt*D),(Math.sin(alt*D)-Math.sin(L*D)*s)/Math.cos(L*D));return[dec/D,H/D]};
const versHorizon=(L,dec,H)=>{const a=Math.asin(Math.sin(L*D)*Math.sin(dec*D)+Math.cos(L*D)*Math.cos(dec*D)*Math.cos(H*D)),
  z=Math.atan2(-Math.sin(H*D)*Math.cos(dec*D),(Math.sin(dec*D)-Math.sin(L*D)*Math.sin(a))/Math.cos(L*D));return[a/D,mod(z/D,360)]};
const angleHoraire=(L,dec,alt)=>{const c=(Math.sin(alt*D)-Math.sin(L*D)*Math.sin(dec*D))/(Math.cos(L*D)*Math.cos(dec*D));return Math.abs(c)>1?null:Math.acos(c)/D};
// Direction de La Mecque (Kaaba 21,4225 N, 39,8262 E), en degrés depuis le nord, vers l'est
const mecque=(la,lo)=>{const d=(39.8262-lo)*D;return mod(Math.atan2(Math.sin(d),Math.cos(la*D)*Math.tan(21.4225*D)-Math.sin(la*D)*Math.cos(d))/D,360)};
// Après-midi (asr) : l'ombre a grandi de la longueur du bâton (ou 2 fois) depuis midi
const hauteurAsr=(L,dec,n)=>Math.atan(1/(n+Math.tan(Math.abs(L-dec)*D)))/D;
// Soleil : déclinaison et équation du temps (minutes)
const soleil=(date)=>{const n=(Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate(),12)-Date.UTC(2000,0,1,12))/864e5,g=(357.529+.98560028*n)*D,q=mod(280.459+.98564736*n,360),
  l=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*D,ra=mod(Math.atan2(Math.cos(EPS*D)*Math.sin(l),Math.cos(l))/D,360);return{ra,dec:Math.asin(Math.sin(EPS*D)*Math.sin(l))/D,eq:4*(mod(q-ra+180,360)-180)}};
const decalage=(tz,date)=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'}).formatToParts(date).map(x=>[x.type,+x.value]));
  return Math.round((Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)-Math.floor(date/6e4)*6e4)/6e4)};
// Moment où le Soleil passe dans la direction az (angle horaire), le Soleil étant levé
const passage=(L,dec,az)=>{const h0=angleHoraire(L,dec,0);if(h0===null)return null;let av=null;for(let H=-h0;H<=h0;H+=.25){const d=mod(versHorizon(L,dec,H)[1]-az+180,360)-180;if(av!==null&&av*d<=0&&Math.abs(av-d)<90)return H-.25*Math.abs(d)/(Math.abs(d)+Math.abs(av)||1);av=d}return null};
// Heures du Soleil (12 = midi) pour une date
function heures(v,date,o){const{dec,eq}=soleil(date),h=(a)=>angleHoraire(v.lat,dec,a),t=(H,s)=>H===null?null:12+s*H/15,q=mecque(v.lat,v.lon),m=passage(v.lat,dec,q),op=passage(v.lat,dec,mod(q+180,360));
  return{dec,lever:t(h(0),-1),coucher:t(h(0),1),aube:t(h(-o.angle),-1),nuit:t(h(-o.angle),1),asr:t(h(hauteurAsr(v.lat,dec,o.ombre)),1),mecque:t(m,1),oppose:t(op,1),ajout:decalage(v.tz,date)-4*v.lon-eq}}
// Heure du Soleil quand Rigel est à 22° de haut, côté Est (l'exemple de la fiche 2, le soir du 25 décembre)
function rigel22(v,an){const h=angleHoraire(v.lat,-8.202,22);if(h===null)return null;const s=soleil(new Date(Date.UTC(an,11,25,20)));return mod(12+(78.634-h-s.ra)/15,24)}
// L'exemple des fiches du sud : Sirius à « haut » degrés, côté Est, le soir du 25 décembre (22° dans la fiche française, 32° dans la fiche anglaise)
function sirius(v,an,haut){const h=angleHoraire(v.lat,-16.716,haut);if(h===null)return null;const s=soleil(new Date(Date.UTC(an,11,25,16)));return mod(12+(101.287-h-s.ra)/15,24)}
const Calcul={sirius,rigel22,D,EPS,R,RE,RK,mod,point,hauteur,versEquatorial,mecque,hauteurAsr,soleil,heures};
if(typeof module!=='undefined')module.exports=Calcul;
