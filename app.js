"use strict";
{
const {P,ERAS,G,C,F,MB,PL,K,EV,SYS,SEC,POLR,TERMS,PHOTO,LOGO,CREDITS,TODAY,INTRO,SUL=[],RQ=[],WIKI={},PWIKI={},OTT=[]}=window.D;
const SULC="#8c3b3b";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];

/* ================= yardımcılar ================= */
const MON=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const ms=s=>{const [y,m,d]=s.split("-").map(Number);return Date.UTC(y,(m||1)-1,d||1)};
const fd=s=>{const [y,m,d]=s.split("-").map(Number);return d+" "+MON[m-1]+" "+y};
const fdEnd=s=>s===TODAY?"görevde":fd(s);
const fdx=(s,f)=>f==="y"?s.slice(0,4):f==="m"?MON[+s.slice(5,7)-1]+" "+s.slice(0,4):fd(s);
const dur=(a,b)=>{const days=Math.round((ms(b)-ms(a))/864e5);if(days<60)return days+" gün";const y=Math.floor(days/365.25),m=Math.round((days-y*365.25)/30.44);return (y?y+" yıl ":"")+(m?m+" ay":"")||"1 yıl"};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const relL=h=>{const n=parseInt(h.slice(1),16);return [n>>16,n>>8&255,n&255].map(v=>{v/=255;return v<=0.03928?v/12.92:((v+0.055)/1.055)**2.4}).reduce((s,v,i)=>s+v*[0.2126,0.7152,0.0722][i],0)};
const fg=h=>{const L=relL(h);return (L+0.05)/0.05>1.05/(L+0.05)?"#111":"#fff"};
const ini=n=>n.replace(/\(.*?\)/g,"").trim().split(/\s+/).filter(w=>w.length>1).map(w=>w[0]).slice(0,2).join("").toLocaleUpperCase("tr");
const baseName=n=>n.replace(/\s*\(.*?\)/,"").trim();
const slug=n=>n.replace(/ı/g,"i").replace(/İ/g,"I").normalize("NFKD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const photo=n=>PHOTO[baseName(n)]||"img/people/"+slug(baseName(n))+".jpg";
const IMGFAIL="this.remove()";
const avatar=(n,col,cls="")=>{const f=photo(n);return `<span class="av ${cls}" style="background:${col||"#333"}">${esc(ini(n))}${f?`<img src="${esc(f)}" alt="" loading="lazy" onerror="${IMGFAIL}">`:""}</span>`};
const plogo=k=>{const p=P[k],l=LOGO[k]||(["BAG","ASK","HDP"].includes(k)?"":"img/parties/"+k+".png");return `<span class="lg" style="--pc:${p.c};color:${fg(p.c)}"><b>${esc(k==="BAG"?"BĞM":k==="HDP"?"BÖL":k)}</b>${l?`<img src="${esc(l)}" alt="${esc(p.n)} logosu" loading="lazy" onerror="${IMGFAIL}">`:""}</span>`};
const pchipFull=k=>`<span class="chip">${plogo(k)}<span><b>${esc(P[k].n)}</b> · ${esc(P[k].f)}</span></span>`;
const chipP=k=>`<span class="chip"><span class="sw" style="background:${P[k].c}"></span>${esc(P[k].n)}</span>`;
const norm=s=>s.toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/ı/g,"i");
const finTitle=s=>s<"1945-01-01"?"Maliye Vekili":s<"1983-12-13"?"Maliye Bakanı":s<"1993-06-25"?"Maliye ve Gümrük Bakanı":s<"2018-07-10"?"Maliye Bakanı":"Hazine ve Maliye Bakanı";
const mbTitle=s=>s<"1970-01-14"?"TCMB Genel Müdürü":"TCMB Başkanı";
const polOf=no=>(POLR.find(r=>no>=r[0]&&no<=r[1])||[0,0,"–"])[2];
const isCBS=g=>g[0]>=66;
const at=(list,si,ei,d)=>list.find(r=>r[si]<=d&&d<r[ei]);
const overl=(a1,a2,b1,b2)=>a1<b2&&a2>b1;
const MBC="#2c7a86";

/* eksene göre renk: -1 devlet (amber) … 0 nötr … +1 piyasa (mavi) */
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>"#"+hex(a).map((v,i)=>Math.round(v+(hex(b)[i]-v)*t).toString(16).padStart(2,"0")).join("");
const axisColor=a=>a<0?mix("#8f8a82","#e3a33b",Math.min(1,-a)):mix("#8f8a82","#5fb3d9",Math.min(1,a));
ERAS.forEach(e=>e.c=axisColor(e.axis));
const eraOf=d=>d<ERAS[0].s?ERAS[0]:ERAS.find(e=>e.s<=d&&d<e.e)||ERAS[ERAS.length-1];
const KN={darbe:"Darbe",girisim:"Darbe girişimi",muhtira:"Muhtıra / müdahale",siyasi:"Siyasi dönüm noktası",anayasa:"Anayasa / sistem değişikliği"};
const KC={darbe:"#e5534b",girisim:"#b0413e",muhtira:"#e0823d",siyasi:"#bdb7ab",anayasa:"#6d9eeb"};
const EVC="#3fb6a8";

/* ================= kişiler dizini ================= */
const PEOPLE={};
const addRole=(n,r)=>{const b=baseName(n);(PEOPLE[b]=PEOPLE[b]||{name:b,roles:[],cats:new Set()}).roles.push(r);PEOPLE[b].cats.add(r.cat)};
C.forEach((c,i)=>addRole(c[0],{cat:"cb",t:c[0].includes("vekâleten")?"Cumhurbaşkanı (vekâleten)":"Cumhurbaşkanı",s:c[1],e:c[2],p:c[3],note:c[4],key:"cb"+i}));
{ // ardışık hükümetleri tek görevde birleştir
  let cur=null;
  G.filter(g=>!isCBS(g)).forEach(g=>{
    if(cur&&cur.n===g[1]&&ms(g[2])-ms(cur.e)<20*864e5){cur.e=g[3];cur.nos.push(g[0]);cur.ps.add(g[4][0]);return}
    cur={n:g[1],s:g[2],e:g[3],nos:[g[0]],ps:new Set([g[4][0]]),i:G.indexOf(g)};
    addRole(g[1],{cat:"pm",get t(){return "Başbakan · "+(cur2(this).length>1?cur2(this)[0]+"–"+cur2(this).at(-1):cur2(this)[0])+". Hükümet"},nosRef:cur,s:cur.s,get e(){return this.nosRef.e},p:g[4][0],key:"gov"+G.indexOf(g)});
  });
}
function cur2(r){return r.nosRef.nos}
F.forEach((f,i)=>addRole(f[0],{cat:"fin",t:finTitle(f[1]),s:f[1],e:f[2],p:f[3],key:"fin"+i}));
MB.forEach((m,i)=>addRole(m[0],{cat:"mb",t:mbTitle(m[1]),s:m[1],e:m[2],key:"mb"+i}));
SUL.forEach((x,i)=>addRole(x[0],{cat:"sul",t:"Padişah",s:x[1],e:x[2],key:"sul"+i}));
const PL_=Object.values(PEOPLE).map(p=>{p.roles.sort((a,b)=>a.s<b.s?-1:1);p.first=p.roles[0].s;p.col=p.cats.has("sul")?SULC:(P[p.roles.find(r=>r.p)?.p]||{c:MBC}).c;return p}).sort((a,b)=>a.first<b.first?-1:1);
const CATN={sul:"Padişahlar",cb:"Cumhurbaşkanları",pm:"Başbakanlar",fin:"Maliye bakanları",mb:"Merkez Bankası"};

/* ================= yönlendirme ================= */
const views=$$(".view");
let ganttReady=false;
function route(){
  let h=location.hash.slice(1)||"donemler", target=null;
  if(h.startsWith("era-")){target=h;h="donemler"}
  if(!$("#v-"+h)) h="donemler";
  views.forEach(v=>v.hidden=v.dataset.view!==h);
  $$(".tabs a").forEach(a=>a.toggleAttribute("aria-current",a.dataset.v===h)||a.dataset.v===h&&a.setAttribute("aria-current","page"));
  $$(".tabs a").forEach(a=>{if(a.dataset.v===h)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
  if(h==="cizelge"&&!ganttReady){ganttReady=true;initGantt()}
  if(h==="cizelge"&&ganttReady) requestAnimationFrame(()=>{sizeNow();readout()});
  if(target){const el=document.getElementById(target); if(el) requestAnimationFrame(()=>el.scrollIntoView({block:"start"}))}
  else if(!route.first) window.scrollTo(0,0);
  route.first=false;
}
route.first=true;
addEventListener("hashchange",route);
const goView=(v,after)=>{if(location.hash!=="#"+v){location.hash=v} else route(); if(after) setTimeout(after,60)};

/* ================= sarkaç ================= */
function drawPend(){
  const svg=$("#pend"), narrow=svg.parentElement.clientWidth<620, W=narrow?560:1000, H=narrow?336:262, top=narrow?40:34, bot=narrow?262:196, x0=6, x1=W-6, fs=narrow?19:15, ft=narrow?17:13;
  const T0=1838, TB=1923, T1=2027, brk=0.24; // 1838–1923 genişliğin %24'ü
  const yr=s=>{const [y,m,d]=s.split("-").map(Number);return y+((m||1)-1)/12+((d||1)-1)/365};
  const X=s=>{const y=typeof s==="number"?s:yr(s);return y<TB?x0+(y-T0)/(TB-T0)*brk*(x1-x0):x0+brk*(x1-x0)+(y-TB)/(T1-TB)*(1-brk)*(x1-x0)};
  const Y=a=>(top+bot)/2-a*(bot-top)/2;
  let s=`<defs><linearGradient id="ax" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e3a33b"/><stop offset=".5" stop-color="#666"/><stop offset="1" stop-color="#5fb3d9"/></linearGradient></defs>`;
  s+=`<line x1="${x0}" x2="${x1}" y1="${Y(0)}" y2="${Y(0)}" stroke="#333" stroke-dasharray="3 5"/>`;
  s+=`<text x="${x0}" y="${fs}" font-size="${fs}" font-weight="650" style="fill:#5fb3d9">Dışa açık · piyasa öncülüğü</text>`;
  s+=`<text x="${x0}" y="${H-6}" font-size="${fs}" font-weight="650" style="fill:#e3a33b">İçe dönük · devlet öncülüğü</text>`;
  // dönem bantları
  ERAS.forEach((e,i)=>{const a=X(e.s),b=X(e.e);
    s+=`<g class="band" tabindex="0" role="link" aria-label="${esc(e.range+": "+e.title)}" data-era="${e.id}"><title>${esc(e.range+" · "+(e.short||e.title))}</title><rect class="bg" x="${b-a<30?(a+b)/2-15:a}" y="${top-8}" width="${Math.max(30,b-a)}" height="${bot-top+16}" fill="rgba(255,255,255,0)"/>`+
       `<rect x="${a+1}" y="${Y(e.axis)-(narrow?7:5)}" width="${Math.max(2,b-a-2)}" height="${narrow?14:10}" rx="3" fill="${e.c}"/></g>`;
  });
  // basamaklı çizgi
  let d=""; ERAS.forEach((e,i)=>{const a=X(e.s),b=X(e.e),y=Y(e.axis); d+=(i?`L${a},${y}`:`M${a},${y}`)+`L${b},${y}`});
  s+=`<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.5" pointer-events="none"/>`;
  // yıllar
  (narrow?[1838,1923,1960,2001,2026]:[1838,1876,1908,1923,1950,1980,2001,2026]).forEach(y=>{const x=X(y);s+=`<line x1="${x}" x2="${x}" y1="${bot+10}" y2="${bot+16}" stroke="#555"/><text x="${x}" y="${bot+16+ft+2}" font-size="${ft}" text-anchor="${y===1838?"start":y===2026?"end":"middle"}">${y}</text>`});
  s+=`<line x1="${X(TB)}" x2="${X(TB)}" y1="${top-10}" y2="${bot+8}" stroke="#555"/>${narrow?"":`<text x="${X(TB)+5}" y="${top-12}" font-size="${ft-1}">Cumhuriyet</text>`}`;
  svg.setAttribute("viewBox",`0 0 ${W} ${H}`); svg.innerHTML=s;
  svg.querySelectorAll(".band").forEach(g=>{const f=()=>{location.hash="era-"+g.dataset.era};g.addEventListener("click",f);g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();f()}})});
}

/* ================= dönem bölümleri ================= */
function eraEvents(e){
  const L=[...(e.events||[]).map(v=>({d:v[0],t:v[1],x:v[2],f:v[3]||(v[0].length===4?"y":""),tag:v[4]||""}))];
  K.forEach(k=>{if(k[0]>=e.s&&k[0]<e.e)L.push({d:k[0],t:k[1],x:k[3],tag:k[2]})});
  EV.forEach(v=>{if(v[0]>=e.s&&v[0]<e.e)L.push({d:v[0],t:v[1],x:v[2],f:v[3],tag:v[4]||"",d2:v[5]==="d"})});
  return L.map(o=>({...o,d:o.d.length===4?o.d+"-01-01":o.d.length===7?o.d+"-01":o.d,f:o.f||(o.d.length===4?"y":o.d.length===7?"m":"")})).sort((a,b)=>a.d<b.d?-1:1);
}
function eraPeople(e){
  const out=[], seen=new Set(), push=(n,r,col)=>{const k=baseName(n)+r; if(seen.has(k))return; seen.add(k); out.push([n,r,col])};
  C.forEach(c=>{if(overl(c[1],c[2],e.s,e.e))push(c[0],"Cumhurbaşkanı",P[c[3]].c)});
  G.forEach(g=>{if(!isCBS(g)&&overl(g[2],g[3],e.s,e.e))push(g[1],"Başbakan",P[g[4][0]].c)});
  SUL.forEach(x=>{if(overl(x[1],x[2],e.s,e.e))push(x[0],"Padişah",SULC)});
  (e.people||[]).forEach(p=>push(p[0],p[1],"#555"));
  return out;
}
const paras=t=>{const ss=String(t||"").split(/(?<=[.!?])\s+(?=[A-ZÇĞİÖŞÜ0-9"“(])/);const out=[];for(let i=0;i<ss.length;i+=3)out.push(ss.slice(i,i+3).join(" "));return out.map(x=>`<p class="summary">${esc(x)}</p>`).join("")};
const tagHtml=t=>({darbe:'<span class="tag darbe">darbe</span>',girisim:'<span class="tag girisim">girişim</span>',muhtira:'<span class="tag muhtira">muhtıra</span>',anayasa:'<span class="tag anayasa">anayasa</span>',kriz:'<span class="tag kriz">kriz</span>'}[t]||"");
const rqOf=e=>RQ.filter(q=>q.era===e.id);
const rqHtml=q=>`<div class="rq" lang="en"><p class="rqq"><span class="rqn">Q${q.n}</span>${esc(q.q)}</p><p class="rqa"><b>Short answer.</b> ${esc(q.quick)}</p>${q.keywords?.length?`<p class="kw">${q.keywords.slice(0,8).map(k=>`<span>${esc(k)}</span>`).join("")}${q.keywords.length>8?`<span class="more">+${q.keywords.length-8}</span>`:""}</p>`:""}<details class="rqf"><summary>Tam cevap ve Türkçe not</summary><ul>${(q.points||[]).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>${q.tr?`<p class="trn" lang="tr"><b>Türkçe:</b> ${esc(q.tr)}</p>`:""}${q.check?`<p class="note">Slide / book check: ${esc(q.check)}</p>`:""}</details></div>`;
function renderEras(){
  $("#eranav").innerHTML=ERAS.map(e=>`<a href="#era-${e.id}" data-id="${e.id}"><span class="dot" style="background:${e.c}"></span>${esc(e.range)}<span class="nm">${esc(e.short||e.title)}</span></a>`).join("");
  const intro=INTRO?`<article class="era intro" id="era-intro" style="--c:#cfc9bd" aria-labelledby="h-intro"><h2 id="h-intro" style="margin-top:0">${esc(INTRO.title)}</h2><p class="srcs"><span>Ders: ${esc(INTRO.week)}</span></p>${paras(String(INTRO.summary).split(/(?<=\.)\s+/).slice(0,3).join(" "))}
    <div class="tw" style="margin-top:16px"><table class="mini"><caption>${esc(INTRO.table.caption)}</caption><thead><tr>${INTRO.table.head.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${INTRO.table.rows.map(r=>`<tr>${r.map((c,j)=>j?`<td class="n">${c}</td>`:`<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
    <ul class="points">${INTRO.points.map(p=>`<li>${esc(p)}</li>`).join("")}</ul></article>`:"";
  $("#eras").innerHTML=intro+ERAS.map(e=>{
    const evs=eraEvents(e), ppl=eraPeople(e), gs=G.filter(g=>overl(g[2],g[3],e.s,e.e));
    const pos=(e.axis+1)/2*100;
    return `<article class="era" id="era-${e.id}" style="--c:${e.c}" aria-labelledby="h-${e.id}">
      <p class="yrs">${esc(e.range)}</p>
      <h2 id="h-${e.id}">${esc(e.title)}</h2>${e.title_en?`<p class="en-t" lang="en">${esc(e.title_en)}</p>`:""}
      <div class="view-line"><span class="meter" aria-hidden="true"><i style="left:${pos}%"></i><b class="l">devlet</b><b class="r">piyasa</b></span><span class="hview">${esc(e.view)}</span></div>
      
      ${e.caveat?`<p class="caveat">${esc(e.caveat)}</p>`:""}
      ${e.lead?`<p class="lead"><b>Kısaca:</b> ${esc(e.lead)}</p>`:""}
      ${ppl.length?`<div class="who" aria-label="Bu dönemin kişileri">${ppl.map(([n,r,col])=>`<button class="pchip" data-person="${esc(baseName(n))}">${avatar(n,col)}<span><span class="n">${esc(baseName(n))}</span><span class="r">${esc(r)}</span></span></button>`).join("")}</div>`:""}
      ${e.points?.length?`<ul class="points">${e.points.map(p=>`<li>${esc(p)}</li>`).join("")}</ul>`:""}
      <p class="srcs">${e.week?`<span>Ders: ${esc(e.week)}</span>`:""}${e.boratav?`<span>Boratav: “${esc(e.boratav)}”</span>`:""}${e.kazgan?`<span>Kazgan: “${esc(e.kazgan)}”</span>`:""}${e.readings?.length?`<span>Okuma: ${e.readings.map(esc).join(", ")}</span>`:""}</p>
      ${evs.length?`<details><summary>Önemli olaylar <span class="cnt">${evs.length}</span></summary><div class="dbody"><ul class="evl">${evs.map(v=>`<li><span class="dt">${esc(fdx(v.d,v.f))}</span><span class="tt">${esc(v.t)}${tagHtml(v.tag)}</span>${v.x&&!v.d2?`<span class="ds">${esc(v.x)}</span>`:""}</li>`).join("")}</ul></div></details>`:""}
      ${e.numbers?.length?`<details><summary>Kilit sayılar <span class="cnt">${e.numbers.length}</span></summary><div class="dbody"><div class="nums">${e.numbers.map(n=>`<div><div class="l">${esc(n.l)}</div><div class="v">${esc(n.v)}</div>${n.y||n.s?`<div class="s">${esc([n.y,n.s].filter(Boolean).join(" · "))}</div>`:""}</div>`).join("")}</div></div></details>`:""}
      ${rqOf(e).length?`<details class="rqd"><summary>Lecturer's questions <span class="cnt">${rqOf(e).length}</span></summary><div class="dbody">${rqOf(e).map(rqHtml).join("")}</div></details>`:""}
      ${e.exam?.length?`<details><summary>Sınavda dikkat <span class="cnt">${e.exam.length}</span></summary><div class="dbody"><ul class="exam">${e.exam.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div></details>`:""}
      ${e.terms?.length?`<details><summary>Kavramlar <span class="cnt">${e.terms.length}</span></summary><div class="dbody"><dl class="terms">${e.terms.map(t=>`<dt>${esc(t.t)}${t.en?` <span class="en">${esc(t.en)}</span>`:""}</dt><dd>${esc(t.d)}</dd>`).join("")}</dl></div></details>`:""}
      ${gs.length?`<details><summary>Hükümetler <span class="cnt">${gs.length}</span></summary><div class="dbody"><ul class="govs">${gs.map(g=>`<li><span class="no">${g[0]}</span><span class="sw" style="background:${P[g[4][0]].c}"></span><span><b>${isCBS(g)?"CB "+esc(g[1])+" kabinesi":esc(g[1])}</b> (${g[2].slice(0,4)}–${g[3]===TODAY?"":g[3].slice(0,4)}) · ${g[4].map(k=>esc(P[k].n)).join("–")}<br><span class="note">${esc(polOf(g[0]))}</span></span></li>`).join("")}</ul></div></details>`:""}
      <div class="jump"><button data-gantt="${e.id}">Çizelgede aç</button><button data-quiz="${e.id}">Bu dönemden soru sor</button></div>
    </article>`;
  }).join("");
  // aktif dönem vurgusu
  const links=Object.fromEntries($$("#eranav a").map(a=>[a.dataset.id,a]));
  const io=new IntersectionObserver(ents=>{ents.forEach(en=>{if(en.isIntersecting){$$("#eranav a.on").forEach(a=>a.classList.remove("on"));const a=links[en.target.id.slice(4)];if(a){a.classList.add("on");if(innerWidth<1024)a.scrollIntoView({inline:"center",block:"nearest"})}}})},{rootMargin:"-45% 0px -50% 0px"});
  $$(".era").forEach(a=>io.observe(a));
}

/* ================= kişi kartı diyaloğu ================= */
const pd=$("#pd"), pdb=$("#pdb");
function openDialog(d){ if(!d.open) d.showModal(); }
$$("dialog").forEach(d=>{
  d.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>d.close()));
  if(!("closedBy" in HTMLDialogElement.prototype)) d.addEventListener("click",ev=>{if(ev.target!==d)return;const r=d.getBoundingClientRect();if(ev.clientY<r.top||ev.clientY>r.bottom||ev.clientX<r.left||ev.clientX>r.right)d.close()});
});
const wlink=(u,txt="Vikipedi'de oku")=>u?`<p class="wlink"><a href="${esc(u)}" target="_blank" rel="noopener">${txt}</a></p>`:"";
function personHtml(name){
  const p=PEOPLE[name];
  const su=SUL.find(x=>x[0]===name);
  if(!p&&su){const es=ERAS.filter(e=>overl(e.s,e.e,su[1],su[2])); return `<div class="ph-head">${avatar(name,SULC,"l")}<div><h3 id="pdt">${esc(name)}</h3><div class="s">Osmanlı padişahı · ${fd(su[1])} – ${fd(su[2])} · ${dur(su[1],su[2])}</div></div></div><div class="jump"><button data-showkey="sul${SUL.indexOf(su)}">Çizelgede aç</button>${es.map(e=>`<button data-goera="${e.id}">${esc(e.range)} dönemine git</button>`).join("")}</div>${wlink(WIKI[name])}`}
  if(!p){const hit=ERAS.flatMap(e=>(e.people||[]).map(x=>[x,e])).find(([x])=>x[0]===name); const cr=CREDITS[name];
    return `<div class="ph-head">${avatar(name,"#555","l")}<div><h3 id="pdt">${esc(name)}</h3><div class="s">${hit?esc(hit[0][1]):""}</div></div></div>${hit&&hit[0][2]?`<p class="summary">${esc(hit[0][2])}</p>`:""}${hit?`<div class="jump"><button data-goera="${hit[1].id}">${esc(hit[1].range)} dönemine git</button></div>`:""}${wlink(WIKI[name])}`}
  const cr=CREDITS[name];
  const roles=p.roles.map(r=>{const gs=r.cat==="fin"||r.cat==="mb"?G.filter(g=>overl(g[2],g[3],r.s,r.e)):[];
    return `<li><div class="rt">${esc(r.t)}${r.p?` <span class="chip rp">${plogo(r.p)}<span>${esc(P[r.p].n)}</span></span>`:""}</div><div class="rd">${fd(r.s)} – ${fdEnd(r.e)} · ${dur(r.s,r.e)} · ${esc(eraOf(r.s).range)} dönemi</div>${r.note?`<div class="rn">${esc(r.note)}</div>`:""}${gs.length?`<div class="rd">Hükümet: ${gs.map(g=>g[0]+". "+(isCBS(g)?"CB kabinesi":esc(g[1].split(" ").pop()))).join(", ")}</div>`:""}<button class="tlbtn" data-showkey="${r.key}">Çizelgede aç</button></li>`}).join("");
  const eras=[...new Set(p.roles.map(r=>eraOf(r.s)))];
  return `<div class="ph-head">${avatar(name,p.col,"l")}<div><h3 id="pdt">${esc(name)}</h3><div class="s">${[...p.cats].map(c=>CATN[c].replace(/lar$|ler$/,"").replace("Cumhurbaşkan","Cumhurbaşkanı").replace("Başbakan","Başbakan")).join(" · ")}</div></div></div>
    <ul class="roles">${roles}</ul>
    <div class="jump">${eras.map(e=>`<button data-goera="${e.id}">${esc(e.range)} dönemine git</button>`).join("")}</div>
    ${wlink(WIKI[name])}`;
}
function showPerson(name){pdb.innerHTML=personHtml(name);openDialog(pd)}
document.addEventListener("click",ev=>{
  const b=ev.target.closest("[data-person],[data-goera],[data-gantt],[data-quiz],[data-showkey]"); if(!b) return;
  if(b.dataset.showkey){const k=b.dataset.showkey; pd.close(); goView("cizelge",()=>show(k,true)); return}
  if(b.dataset.person) showPerson(b.dataset.person);
  else if(b.dataset.goera){pd.close();$("#search").close();location.hash="era-"+b.dataset.goera}
  else if(b.dataset.gantt){const e=ERAS.find(x=>x.id===b.dataset.gantt);goView("cizelge",()=>{go(Math.max(0,X(e.s)-sc.clientWidth/2+40));show("era"+ERAS_T.indexOf(e),false)})}
  else if(b.dataset.quiz){goView("calis",()=>{selectStudy("quiz");$("#qera").value=b.dataset.quiz;newQ()})}
});

/* ================= ÇİZELGE (eski çizelgenin uyarlaması) ================= */
const ERAS_T=ERAS;
const T0=Date.UTC(1838,0,1), T1=Date.UTC(2027,0,1), Y0=1838; let PAD=16;
let pxy=innerWidth<700?44:70; const ZMIN=4, ZMAX=900;
const yrs=t=>(t-T0)/31556952000;
const X=s=>PAD+yrs(ms(s))*pxy;
const Yy=s=>yrs(Math.max(T0,ms(s)));
const LX=y=>`calc(${PAD}px + var(--z)*${y.toFixed(4)}px)`;
let sc,tl,lab,cl,det,BARS=[],selKey=null,dragMoved=false;
const LANES=[
{id:"ax",n:"Yıl",h:24},{id:"sys",n:"Yönetim sistemi",h:28},{id:"kr",n:"Kritik anlar",h:28},{id:"sec",n:"Genel seçimler",h:28},
{id:"cb",n:"Padişah / Cumhurbaşkanı",h:38},{id:"gov",n:"Hükümet / Başbakan",h:40},{id:"era",n:"İktisat politikası",h:34,grp:1},
{id:"fin",n:"Maliye Bakanı",h:34},{id:"mb",n:"Merkez Bankası",h:34},{id:"pl",n:"Planlar",h:28},{id:"ev",n:"Ekonomi olayları",h:28}];
function bar(ya,yb,top,h,col,txt,key,title,opt={}){
  const wy=Math.max(0,yb-ya), w=Math.max(3,wy*pxy), d=opt.person?h-6:0, ps=opt.parties||[];
  const aw=opt.person?d+5:0, lw=ps.length*24;
  const alts=[txt,...(opt.alts||[]),...(opt.person&&!opt.alts?[baseName(opt.person).split(" ").pop()]:[])];
  let showT=true, showL=false, showA=!!opt.person, cw=Infinity;
  const fit=(l,t)=>aw+(t?t.length*6.5:0)+(l?lw:0)+8;
  pick: for(const l of ps.length?[true,false]:[false]){ for(const a of alts){ if(fit(l,a)<=w){txt=a;showL=l;cw=fit(l,a);break pick} } if(l&&fit(true,"")<=w){showL=true;showT=false;cw=fit(true,"");break} }
  if(cw===Infinity){showL=false;showT=false;cw=aw+8}
  if(cw>w){showA=false;cw=0}
  const logos=showL?ps.map(k=>{const l=LOGO[k];return `<span class="pl" title="${esc(P[k].n)}">${l?`<img src="${esc(l)}" alt="">`:esc(k==="BAG"?"BĞM":k)}</span>`}).join(""):"";
  const av=showA?(()=>{const f=photo(opt.person);return `<span class="pa" style="--d:${d}px">${esc(ini(opt.person))}${f?`<img src="${esc(f)}" alt="" loading="lazy" onerror="${IMGFAIL}">`:""}</span>`})():"";
  const bg=opt.hatch?`background:${col};background-image:repeating-linear-gradient(135deg,transparent 0 10px,rgba(255,255,255,.16) 10px 13px)`:`background:${col}`;
  BARS.push([key,ya,wy,cw]);
  return `<div class="it${key===selKey?" sel":""}" data-k="${key}" title="${esc(title)}" style="left:${LX(ya)};width:max(3px,calc(var(--z)*${wy.toFixed(4)}px));border-left:1px solid #000;top:${top}px;height:${h}px;${bg};color:${fg(col)}">${cw?`<span class="in">${av}${showT?`<span class="tx">${esc(txt)}</span>`:""}${logos}</span>`:""}</div>`;
}
function stackMarkers(list,rowH,top0,lim){
  list.sort((a,b)=>a[0]-b[0]); const ends=[]; let out="", bareRow=false;
  const cap=innerWidth<700?112:190, maxR=lim||(innerWidth<700?4:5);
  for(const [y,lb,col,key,ttl] of list){const x=PAD+y*pxy, w=Math.min(lb.length*6.6+22,cap); let r=ends.findIndex(e=>e<x-8), bare=false;
    if(r<0){if(ends.length<maxR){r=ends.length;ends.push(0)}else bare=true}
    let top; if(bare){bareRow=true;top=top0+maxR*rowH}else{ends[r]=x+w;top=top0+r*rowH}
    out+=`<div class="mk${key===selKey?" sel":""}" data-k="${key}" title="${esc(ttl)}" style="left:calc(${LX(y)} - 5px);top:${top}px;height:${rowH-2}px;max-width:${cap}px"><i style="background:${col}"></i>${bare?"":`<span>${esc(lb)}</span>`}</div>`}
  return [out,Math.max(1,(bareRow?maxR:ends.length)+(bareRow?1:0))];
}
function rows(list,si,ei){const ends=[];return list.map(r=>{let k=ends.findIndex(e=>e<=r[si]);if(k<0){k=ends.length;ends.push("")}ends[k]=r[ei];return k})}
const EVg=EV.filter(v=>v[5]!=="d"), Kg=K;
// 1923 öncesi olaylar dönem içeriğinden
const EVO=ERAS.filter(e=>e.s<"1923-01-01").flatMap(e=>(e.events||[]).map(v=>{const d=v[0].length===4?v[0]+"-01-01":v[0].length===7?v[0]+"-01":v[0];return [d,v[1],v[2],v[3]||(v[0].length===4?"y":v[0].length===7?"m":""),v[4]||"",e.id]})).filter(v=>v[0]<"1923-10-29").sort((a,b)=>a[0]<b[0]?-1:1);
function render(){
  BARS=[]; tl.style.setProperty("--z",pxy); tl.style.width=`calc(${2*PAD}px + var(--z)*${yrs(T1).toFixed(4)}px)`;
  let html="";
  for(const L of LANES){let s="";
    if(L.id==="ax"){const step=pxy>=40?1:pxy>=24?2:pxy>=11?5:10; for(let y=Y0;y<=2026;y++){if(y%step&&y%10)continue; s+=`<div class="tick${y%10===0?" dec":""}" style="left:${LX(yrs(Date.UTC(y,0,1)))}">${y}</div>`}}
    if(L.id==="sys") SYS.forEach((x,i)=>{s+=bar(Yy(x[1]),Yy(x[2]),4,L.h-8,x[3],x[0],"sys"+i,x[0],{alts:[x[0].replace(/ \(.*\)/,""),x[0].split(" ")[0]]})});
    if(L.id==="era") ERAS_T.forEach((e,i)=>{s+=bar(Yy(e.s),Yy(e.e),4,L.h-8,e.c,e.range+" · "+e.view,"era"+i,e.range+" "+e.view,{alts:[e.view,e.short||e.range,e.range]})});
    if(L.id==="kr"){const [m,n]=stackMarkers(Kg.map(k=>[Yy(k[0]),k[1],KC[k[2]],"kr"+K.indexOf(k),fd(k[0])+" "+k[1]]),20,3,innerWidth<700?3:2); s+=m; L.h=n*20+6}
    if(L.id==="sec"){const [m,n]=stackMarkers(SEC.map((e,i)=>[Yy(e[0]),(e[3]?"CB seçimi ":"")+e[0].slice(0,4)+" · "+(e[3]?(e[4]||"Erdoğan"):P[e[1]].n),P[e[1]].c,"sec"+i,fd(e[0])+" seçimi"]),20,3,1); s+=m; L.h=n*20+6}
    if(L.id==="cb"){SUL.forEach((x,i)=>{if(x[2]>"1838")s+=bar(Yy(x[1]),Yy(x[2]),4,L.h-8,SULC,x[0],"sul"+i,"Padişah "+x[0],{person:x[0],alts:[x[0].split(" ").slice(-1)[0]]})}); C.forEach((c,i)=>{s+=bar(Yy(c[1]),Yy(c[2]),4,L.h-8,P[c[3]].c,c[0],"cb"+i,c[0],{person:c[0],parties:[c[3]],alts:[baseName(c[0]),baseName(c[0]).split(" ").pop()]})})}
    if(L.id==="gov"){OTT.forEach((x,i)=>{s+=bar(Yy(x[1]),Yy(x[2]),4,30,P.ITC.c,x[0],"ot"+i,x[0],{parties:["ITC"],hatch:!!x[3],alts:[x[3]?"İTC etkili":"İTC iktidarı","İTC"]})}); const GG=G.filter(g=>!isCBS(g)), R=rows(GG,2,3); GG.forEach((g,j)=>{const i=G.indexOf(g), col=P[g[4][0]].c;
      s+=bar(Yy(g[2]),Yy(g[3]),4+R[j]*34,30,col,g[0]+" · "+g[1],"gov"+i,g[0]+". Hükümet, "+g[1],{person:g[1],parties:g[4],alts:[g[0]+" · "+g[1].split(" ").pop(),String(g[0])]})}); L.h=(Math.max(...R)+1)*34+6}
    if(L.id==="fin"){const R=rows(F,1,2); F.forEach((f,i)=>{s+=bar(Yy(f[1]),Yy(f[2]),4+R[i]*28,24,P[f[3]].c,f[0],"fin"+i,finTitle(f[1])+" "+f[0],{person:f[0]})}); L.h=(Math.max(...R)+1)*28+6}
    if(L.id==="mb") MB.forEach((m,i)=>{s+=bar(Yy(m[1]),Yy(m[2]),4,L.h-8,MBC,m[0],"mb"+i,mbTitle(m[1])+" "+m[0],{person:m[0]})});
    if(L.id==="pl"){const R=rows(PL,1,2); PL.forEach((p,i)=>{const san=p[0].includes("Sanayi"); s+=bar(Yy(p[1]),Yy(p[2]),3+R[i]*22,19,san?"#a33":"#6c3fb0",p[0].replace("Beş Yıllık ","").replace(" Planı",""),"pl"+i,p[0])}); L.h=(Math.max(...R)+1)*22+6}
    if(L.id==="ev"){const [m,n]=stackMarkers([...EVO.map((v,i)=>[Yy(v[0]),v[1],v[4]==="kriz"?"#ef5350":EVC,"eo"+i,fdx(v[0],v[3])+" "+v[1]]),...EVg.map(v=>[Yy(v[0]),v[1],v[4]==="kriz"?"#ef5350":EVC,"ev"+EV.indexOf(v),fdx(v[0],v[3])+" "+v[1]])],20,3,innerWidth<700?4:3); s+=m; L.h=n*20+6}
    html+=`<div class="lane${L.grp?" grp":""}" style="height:${L.h}px">${s}</div>`;
  }
  SYS.slice(1).forEach(x=>{html+=`<div class="vl${x[1]==="2018-07-09"?" strong":""}" style="left:${LX(Yy(x[1]))}" title="${esc(x[0])}"></div>`});
  tl.innerHTML=html;
  const byK={}; tl.querySelectorAll(".it").forEach(el=>byK[el.dataset.k]=el);
  BARS=BARS.filter(b=>b[3]).map(([k,ya,wy,cw])=>[byK[k].firstElementChild,ya,wy,cw]);
  lab.innerHTML=LANES.map(l=>`<div class="${l.grp?"grp":""}" style="height:${l.h}px">${l.n}</div>`).join("");
  readout();
}
function stick(){const sl=sc.scrollLeft; for(const [inn,ya,wy,cw] of BARS){const x=PAD+ya*pxy,w=wy*pxy; if(x<sl&&x+w>sl){inn.style.transform=`translateX(${Math.max(0,Math.min(sl-x,w-cw))}px)`;inn.dataset.m=1} else if(inn.dataset.m){inn.style.transform="";delete inn.dataset.m}}}
function setc(id,txt){const el=document.getElementById(id); el.textContent=txt; el.title=txt}
function fillNow(d){
  const cb=at(C,1,2,d), su=at(SUL,1,2,d), g0=at(G,2,3,d), g=g0&&!isCBS(g0)?g0:null, f=at(F,1,2,d), e=eraOf(d), mb=at(MB,1,2,d), sy=at(SYS,1,2,d);
  setc("n0",MON[+d.slice(5,7)-1]+" "+d.slice(0,4)); $("#n1k").textContent=su&&!cb?"Padişah":"Cumhurbaşkanı"; setc("n1",cb?cb[0]:su?su[0]:"–");
  const ot=at(OTT,1,2,d); setc("n2",g?g[0]+". Hükümet ("+g[4].map(k=>P[k].n).join("–")+")":ot?ot[0]:"–");
  setc("n7",g?g[1]:"–");
  $("#n3k").textContent=f?finTitle(f[1]):"Maliye Bakanı"; setc("n3",f?f[0]:d<"1923-10-30"?"–":"Vekâleten");
  setc("n5",mb?mb[0]:(d<"1931-06-09"?"Henüz kurulmadı":"Vekâleten")); setc("n4",sy?sy[0]:"–");
  setc("n6",g0?polOf(g0[0]):e.view);
}
function sizeNow(){const box=$("#now"); if(!box.offsetParent)return; box.style.height="auto"; const pts=new Set([...G.map(g=>g[2]),...F.map(f=>f[1]),...MB.map(m=>m[1]),...C.map(c=>c[1]),...SUL.map(x=>x[1]),...SYS.map(x=>x[1]),...OTT.map(x=>x[1])]);
  let mx=0; for(const d of pts){if(d>TODAY||d<"1838-01-01")continue; fillNow(d); mx=Math.max(mx,box.offsetHeight)} box.style.height=mx+"px"}
function readout(){if(!sc)return; stick(); ovUpdate(); const r=sc.getBoundingClientRect(), wr=sc.parentElement.getBoundingClientRect(); cl.style.left=(r.left-wr.left+r.width/2)+"px";
  let t=T0+((sc.scrollLeft+r.width/2-PAD)/pxy)*31556952000; t=Math.max(T0,Math.min(t,ms(TODAY)-864e5)); fillNow(new Date(t).toISOString().slice(0,10))}
let ov,ovw; const TOT=yrs(T1);
function ovUpdate(){const tw=TOT*pxy; ovw.style.left=Math.max(0,(sc.scrollLeft-PAD)/tw*100)+"%"; ovw.style.width=Math.min(100,sc.clientWidth/tw*100)+"%"}
function go(left){const far=Math.abs(left-sc.scrollLeft)>sc.clientWidth*2.5; sc.scrollTo({left,behavior:far?"auto":"smooth"})}
function govLine(g){return g[0]+". "+(isCBS(g)?"Kabine (CB "+esc(g[1].split(" ").pop())+")":esc(g[1]))}
const pbtn=(n,col)=>`<button class="pchip" data-person="${esc(baseName(n))}">${avatar(n,col)}<span><span class="n">${esc(baseName(n))}</span></span></button>`;
function show(key,scroll){
  selKey=key; const t=key.replace(/\d+$/,""), i=+key.match(/\d+$/)[0]; let h="";
  if(t==="gov"){const g=G[i]; const fins=F.filter(f=>overl(f[1],f[2],g[2],g[3])), cbs=C.filter(c=>overl(c[1],c[2],g[2],g[3])), sy=at(SYS,1,2,g[2]), mbs=MB.filter(m=>overl(m[1],m[2],g[2],g[3]));
    h=`<h3>${avatar(g[1],P[g[4][0]].c)}${g[0]}. Hükümet · ${isCBS(g)?"Cumhurbaşkanı "+esc(g[1])+" başkanlığında kabine":esc(g[1])}</h3><div class="meta">${fd(g[2])} – ${fdEnd(g[3])} · ${dur(g[2],g[3])} · Kuruluş: ${esc(g[5])}</div>
    ${isCBS(g)?`<p><b>Başbakan yok.</b> Başbakanlık 9 Temmuz 2018'de kaldırıldı; yürütme yetkisi Cumhurbaşkanındadır. Bakanları Cumhurbaşkanı atar, hükümet Meclis'ten güvenoyu almaz.</p>`:""}
    <p><b>Yönetim sistemi:</b> ${esc(sy?sy[0]:"–")}</p><p><b>İktisat politikası:</b> ${esc(polOf(g[0]))}</p>
    <p><b>${g[4].length>1?"Koalisyon":"Parti"}:</b></p><div>${g[4].map(pchipFull).join("")}</div>
    <p><b>Ekonomide ne oldu:</b> ${esc(g[6])}</p>
    <p><b>${fins.length>1?"Maliye bakanları":"Maliye bakanı"}:</b> ${fins.map(f=>esc(f[0])+" ("+fd(f[1])+" – "+fdEnd(f[2])+")").join(", ")||"—"}</p>
    <p><b>Cumhurbaşkanı:</b> ${cbs.map(c=>esc(c[0])).join(", ")}</p>${mbs.length?`<p><b>Merkez Bankası:</b> ${mbs.map(m=>esc(m[0])).join(", ")}</p>`:""}
    <div class="who">${[g[1],...fins.map(f=>f[0])].filter((v,j,a)=>a.indexOf(v)===j).map(n=>pbtn(n,P[g[4][0]].c)).join("")}</div>`}
  if(t==="cb"){const c=C[i]; const gs=G.filter(g=>overl(g[2],g[3],c[1],c[2]));
    h=`<h3>${avatar(c[0],P[c[3]].c)}Cumhurbaşkanı · ${esc(c[0])}</h3><div class="meta">${fd(c[1])} – ${fdEnd(c[2])} · ${dur(c[1],c[2])}</div><p>${esc(c[4])}</p><div>${pchipFull(c[3])}</div><p><b>Bu dönemdeki hükümetler:</b> ${gs.map(govLine).join(", ")||"—"}</p><div class="who">${pbtn(c[0],P[c[3]].c)}</div>`}
  if(t==="fin"){const f=F[i]; const gs=G.filter(g=>overl(g[2],g[3],f[1],f[2]));
    h=`<h3>${avatar(f[0],P[f[3]].c)}${esc(finTitle(f[1]))} · ${esc(f[0])}</h3><div class="meta">${fd(f[1])} – ${fdEnd(f[2])} · ${dur(f[1],f[2])}</div><div>${pchipFull(f[3])}</div><p><b>Hükümet(ler):</b> ${gs.map(govLine).join(", ")}</p><div class="who">${pbtn(f[0],P[f[3]].c)}</div>`}
  if(t==="sul"){const x=SUL[i]; const evs=EVO.filter(v=>v[0]>=x[1]&&v[0]<x[2]); const es=ERAS.filter(e=>overl(e.s,e.e,x[1],x[2]));
    h=`<h3>${avatar(x[0],SULC)}Padişah · ${esc(x[0])}</h3><div class="meta">${fd(x[1])} – ${fd(x[2])} · ${dur(x[1],x[2])}</div>${evs.length?`<p><b>Saltanatında:</b></p><ul>${evs.map(v=>`<li>${esc(fdx(v[0],v[3]))}: ${esc(v[1])}</li>`).join("")}</ul>`:""}<div class="jump">${es.map(e=>`<button data-goera="${e.id}">${esc(e.range)} dönemi</button>`).join("")}</div>`}
  if(t==="ot"){const x=OTT[i]; const su=SUL.filter(s=>overl(s[1],s[2],x[1],x[2]));
    h=`<h3><span class="sw" style="background:${P.ITC.c};width:18px;height:18px"></span>${esc(x[0])}</h3><div class="meta">${fd(x[1])} – ${fd(x[2])} · ${dur(x[1],x[2])}${su.length?" · Padişah "+su.map(s=>esc(s[0])).join(", "):""}</div><p>${esc(x[4])}</p><div>${pchipFull("ITC")}</div>${PWIKI.ITC?`<p><a class="plink" href="${esc(PWIKI.ITC)}" target="_blank" rel="noopener">Vikipedi</a></p>`:""}`}
  if(t==="eo"){const v=EVO[i]; const su=at(SUL,1,2,v[0]); const e=ERAS.find(x=>x.id===v[5]);
    h=`<h3><span class="sw" style="background:${v[4]==="kriz"?"#ef5350":EVC};width:18px;height:18px;transform:rotate(45deg)"></span>${esc(v[1])}</h3><div class="meta">${fdx(v[0],v[3])}${su?" · Padişah "+esc(su[0]):""} · ${esc(e.range)} dönemi</div><p>${esc(v[2])}</p><div class="jump"><button data-goera="${e.id}">Döneme git</button></div>`}
  if(t==="era"){const e=ERAS_T[i]; const gs=G.filter(g=>overl(g[2],g[3],e.s,e.e));
    h=`<h3><span class="sw" style="background:${e.c};width:18px;height:18px"></span>${esc(e.range)} · ${esc(e.title)}</h3><div class="meta">Hâkim görüş: ${esc(e.view)}${e.week?" · "+esc(e.week):""}</div><p>${esc(e.lead||"")}</p>${e.points?.length?`<ul>${e.points.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}${gs.length?`<p><b>Hükümetler:</b> ${gs.filter(g=>!isCBS(g)).map(govLine).join(", ")||"—"}</p>`:""}<div class="jump"><button data-goera="${e.id}">Döneme git</button></div>`}
  if(t==="sys"){const x=SYS[i]; const gs=G.filter(g=>overl(g[2],g[3],x[1],x[2]));
    h=`<h3><span class="sw" style="background:${x[3]};width:18px;height:18px"></span>${esc(x[0])}</h3><div class="meta">${fd(x[1])} – ${fdEnd(x[2])} · ${dur(x[1],x[2])}</div><p>${esc(x[4])}</p><p><b>Hükümetler:</b> ${gs.map(govLine).join(", ")||"—"}</p>`}
  if(t==="sec"){const e=SEC[i]; const after=G.find(g=>g[2]>=e[0]);
    h=`<h3><span class="sw" style="background:${P[e[1]].c};width:18px;height:18px;transform:rotate(45deg)"></span>${e[3]?"Cumhurbaşkanlığı seçimi":"Genel seçim"} · ${fd(e[0])}</h3><div class="meta">Birinci: ${esc(P[e[1]].f)}</div><p>${esc(e[2])}</p>${after&&!e[3]?`<p><b>Sonrasında kurulan hükümet:</b> ${govLine(after)} (${fd(after[2])})</p>`:""}`}
  if(t==="kr"){const k=K[i]; const g=at(G,2,3,k[0]), cb=at(C,1,2,k[0]);
    h=`<h3><span class="sw" style="background:${KC[k[2]]};width:18px;height:18px;transform:rotate(45deg)"></span>${esc(k[1])}</h3><div class="meta">${fd(k[0])} · ${KN[k[2]]}</div><p>${esc(k[3])}</p><p><b>O gün:</b> CB ${cb?esc(cb[0]):"—"} · Hükümet ${g?govLine(g):"—"}</p>`}
  if(t==="ev"){const v=EV[i]; const g=at(G,2,3,v[0]);
    h=`<h3><span class="sw" style="background:${v[4]==="kriz"?"#ef5350":EVC};width:18px;height:18px;transform:rotate(45deg)"></span>${esc(v[1])}</h3><div class="meta">${fdx(v[0],v[3])}${g?" · "+govLine(g)+". Hükümet":""} · ${esc(eraOf(v[0]).range)} dönemi</div><p>${esc(v[2])}</p>`}
  if(t==="mb"){const m=MB[i]; const gs=G.filter(g=>overl(g[2],g[3],m[1],m[2]));
    h=`<h3>${avatar(m[0],MBC)}${esc(mbTitle(m[1]))} · ${esc(m[0])}</h3><div class="meta">${fd(m[1])} – ${fdEnd(m[2])} · ${dur(m[1],m[2])}</div><p><b>Bu dönemdeki hükümetler:</b> ${gs.map(govLine).join(", ")||"—"}</p>
    <p class="note">${m[1]>="2001-04-25"?"2001'den beri Merkez Bankası kanunen bağımsızdır; temel amacı fiyat istikrarıdır.":m[1]>="1970-01-14"?"1211 sayılı Kanun (1970) dönemi; banka kamu açıklarının finansmanında da kullanıldı.":"1715 sayılı Kanun (1930) dönemi; kur hükümetçe belirleniyordu."}</p><div class="who">${pbtn(m[0],MBC)}</div>`}
  if(t==="pl"){const p=PL[i]; const gs=G.filter(g=>overl(g[2],g[3],p[1],p[2]));
    h=`<h3><span class="sw" style="background:${p[0].includes("Sanayi")?"#a33":"#6c3fb0"};width:18px;height:18px"></span>${esc(p[0])}</h3><div class="meta">${p[1].slice(0,4)}–${p[2].slice(0,4)}</div><p>${esc(p[3])}</p><p><b>Uygulandığı hükümetler:</b> ${gs.map(govLine).join(", ")||"—"}</p>`}
  det.innerHTML=`<div class="dhead"><span class="note">Ayrıntı</span><button class="dclose" aria-label="Paneli kapat">Kapat</button></div><div class="dbox">${h}</div>`;
  det.querySelector(".dclose").onclick=closeDet; det.scrollTop=0;
  tl.querySelectorAll(".sel").forEach(e=>e.classList.remove("sel"));
  const el=tl.querySelector(`[data-k="${key}"]`); if(el) el.classList.add("sel");
  const wasOpen=!det.hidden; det.hidden=false; $("#v-cizelge").classList.add("split");
  if(el&&(scroll||!wasOpen)){revealKey={key,force:!!scroll}; requestAnimationFrame(()=>requestAnimationFrame(reveal))}
}
let revealKey=null;
function reveal(){ // seçili öğeyi görünür yap (panel açılınca çizelge yeniden çizilebilir: öğeyi yeniden bul)
  if(!revealKey)return; const el=tl.querySelector(`[data-k="${revealKey.key}"]`); if(!el)return;
  const L=el.offsetLeft,W=el.offsetWidth,sl=sc.scrollLeft,cw=sc.clientWidth;
  if(revealKey.force||L>sl+cw-30||L+W<sl+30) sc.scrollLeft=Math.max(0,L+Math.min(W,cw*.6)/2-cw/2);
  if(innerWidth<768&&!det.hidden){const top=det.getBoundingClientRect().top, r=el.getBoundingClientRect(); if(r.bottom>top-12||r.top<120) scrollBy({top:r.bottom-(top-24),behavior:"instant"})}
  readout();
}
function closeDet(){det.hidden=true; $("#v-cizelge").classList.remove("split"); selKey=null; tl.querySelectorAll(".sel").forEach(e=>e.classList.remove("sel"))}
function initGantt(){
  sc=$("#sc"); tl=$("#tl"); lab=$("#lab"); cl=$("#cl"); det=$("#det"); ov=$("#ov"); ovw=$("#ovw"); PAD=Math.max(16,Math.round(sc.clientWidth/2));
  ov.insertAdjacentHTML("afterbegin",ERAS_T.map(e=>`<div class="seg" style="left:${Yy(e.s)/TOT*100}%;width:${(Yy(e.e)-Yy(e.s))/TOT*100}%;background:${e.c}"></div>`).join("")+[1850,1876,1908,1923,1950,1980,2010].map(y=>`<span class="yr" style="left:${yrs(Date.UTC(y,0,1))/TOT*100}%">${y}</span>`).join(""));
  const ovJump=e=>{const r=ov.getBoundingClientRect(); const fr=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)); sc.scrollLeft=PAD+fr*TOT*pxy-sc.clientWidth/2};
  let ovDrag=false;
  ov.addEventListener("pointerdown",e=>{ovDrag=true;ov.setPointerCapture(e.pointerId);ovJump(e)});
  ov.addEventListener("pointermove",e=>{if(ovDrag)ovJump(e)}); ov.addEventListener("pointerup",()=>{ovDrag=false});
  tl.addEventListener("click",ev=>{if(dragMoved){dragMoved=false;return} const el=ev.target.closest("[data-k]"); if(el) show(el.dataset.k,false)});
  addEventListener("keydown",e=>{if(e.key==="Escape"&&!det.hidden&&!document.querySelector("dialog[open]"))closeDet()});
  // panel açılıp kapanınca genişlik değişir: ortadaki tarihi koru
  let lastW=sc.clientWidth; const relayout=new ResizeObserver(()=>{const w=sc.clientWidth; if(Math.abs(w-lastW)<2)return; const mid=(sc.scrollLeft+lastW/2-PAD)/pxy; lastW=w; PAD=Math.max(16,Math.round(w/2)); render(); sc.scrollLeft=PAD+mid*pxy-w/2; sizeNow(); readout(); reveal(); setTimeout(()=>{revealKey=null},400)}); relayout.observe(sc);
  const eraSel=$("#era"); eraSel.innerHTML+=ERAS_T.map((e,i)=>`<option value="${i}">${esc(e.range)} · ${esc(e.short||e.view)}</option>`).join("");
  eraSel.onchange=()=>{if(eraSel.value!==""){const e=ERAS_T[+eraSel.value]; go(Math.max(0,X(e.s)-sc.clientWidth/2+40)); show("era"+eraSel.value,false)}};
  let reTimer=0,zPend=null,zRaf=0;
  function liveZoom(np,anchorTime,ax){zPend={np,anchorTime,ax}; if(zRaf)return; zRaf=requestAnimationFrame(()=>{zRaf=0;const z=zPend;zPend=null;if(!z)return; pxy=Math.max(ZMIN,Math.min(ZMAX,z.np)); tl.style.setProperty("--z",pxy); sc.scrollLeft=PAD+z.anchorTime*pxy-z.ax; readout(); clearTimeout(reTimer); reTimer=setTimeout(()=>{const keep=(sc.scrollLeft+z.ax-PAD)/pxy; render(); sc.scrollLeft=PAD+keep*pxy-z.ax; readout()},200)})}
  const zoomTo=(np,ax)=>liveZoom(np,(sc.scrollLeft+ax-PAD)/pxy,ax);
  $("#zi").onclick=()=>zoomTo(pxy*1.5,sc.clientWidth/2); $("#zo").onclick=()=>zoomTo(pxy/1.5,sc.clientWidth/2);
  let pin=null; const tdist=e=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY), tmid=e=>(e.touches[0].clientX+e.touches[1].clientX)/2-sc.getBoundingClientRect().left;
  sc.addEventListener("touchstart",e=>{if(e.touches.length===2){const ax=tmid(e);pin={d0:tdist(e),p0:pxy,tt:(sc.scrollLeft+ax-PAD)/pxy}}},{passive:true});
  sc.addEventListener("touchmove",e=>{if(e.touches.length===2&&pin){e.preventDefault();liveZoom(pin.p0*tdist(e)/pin.d0,pin.tt,tmid(e))}},{passive:false});
  sc.addEventListener("touchend",e=>{if(e.touches.length<2)pin=null},{passive:true}); sc.addEventListener("touchcancel",()=>{pin=null},{passive:true});
  sc.addEventListener("gesturestart",e=>e.preventDefault());
  sc.addEventListener("wheel",e=>{if(e.ctrlKey){e.preventDefault();zoomTo(pxy*Math.exp(-e.deltaY*0.01),e.clientX-sc.getBoundingClientRect().left);return} if(!e.shiftKey&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault(); sc.scrollLeft+=e.deltaY*(e.deltaMode===1?40:1.6)}},{passive:false});
  let md=null;
  sc.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button===0){md={x:e.clientX,sl:sc.scrollLeft};dragMoved=false}});
  addEventListener("pointermove",e=>{if(md){const dx=e.clientX-md.x;if(Math.abs(dx)>4)dragMoved=true;if(dragMoved)sc.scrollLeft=md.sl-dx}}); addEventListener("pointerup",()=>{md=null});
  $("#b1838").onclick=()=>go(Math.max(0,PAD-24)); $("#b1923").onclick=()=>go(X("1923-10-29")-sc.clientWidth/2); $("#bnow").onclick=()=>go(X(TODAY)-sc.clientWidth/2); $("#bfit").onclick=()=>{pxy=Math.max(ZMIN,(sc.clientWidth-48)/yrs(T1)); render(); sc.scrollLeft=X("1932-01-01")-sc.clientWidth/2; readout()};
  sc.addEventListener("scroll",()=>requestAnimationFrame(readout),{passive:true});
  let rsT=0; addEventListener("resize",()=>{clearTimeout(rsT);rsT=setTimeout(()=>{sizeNow();readout()},150)});
  addEventListener("keydown",e=>{if($("#v-cizelge").hidden||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return; if(e.key==="ArrowRight")sc.scrollBy({left:sc.clientWidth*.6,behavior:"smooth"}); if(e.key==="ArrowLeft")sc.scrollBy({left:-sc.clientWidth*.6,behavior:"smooth"}); if(e.key==="+"||e.key==="=")zoomTo(pxy*1.5,sc.clientWidth/2); if(e.key==="-")zoomTo(pxy/1.5,sc.clientWidth/2)});
  // yardım
  $("#helpbody").innerHTML=`<p><b>Yönetim sistemi:</b> tek parti, çok partili parlamenter sistem, askerî yönetimler ve 9 Temmuz 2018'den itibaren Cumhurbaşkanlığı Hükümet Sistemi; değişim tarihleri kesikli dikey çizgiyle, 2018 turuncu çizgiyle işaretli.</p><p><b>Padişah / Cumhurbaşkanı:</b> 1922'ye kadar padişahlar (koyu kırmızı), 1923'ten itibaren cumhurbaşkanları.</p><p><b>Hükümet / Başbakan:</b> 1–65. hükümetler. 9 Temmuz 2018'de başbakanlık kaldırıldığı için şerit o tarihten sonra boştur. Küçük beyaz kutular partilerdir (BĞM: bağımsız, ASK: askerî yönetim).</p><p><b>İktisat politikası:</b> renk dönemin devlet–piyasa eksenindeki yerini gösterir: amber devlet öncülüğü ve içe dönüklük, mavi piyasa ve dışa açıklık.</p><p><b>Merkez Bankası:</b> 1931'den bu yana genel müdür ve başkanlar; aradaki boşluklarda vekâleten yönetim.</p>
    <div class="leg">${ERAS_T.map(e=>`<div><span class="sw" style="background:${e.c}"></span><span><b>${esc(e.range)}</b> ${esc(e.view)}</span></div>`).join("")}${Object.entries(KC).map(([k,c])=>`<div><span class="sw" style="background:${c};transform:rotate(45deg)"></span><span>${KN[k]}</span></div>`).join("")}<div><span class="sw" style="background:${EVC};transform:rotate(45deg)"></span><span>Ekonomi olayı (kırmızı: kriz)</span></div><div><span class="sw" style="background:#a33"></span><span>Sanayi planı (1930'lar)</span></div><div><span class="sw" style="background:#6c3fb0"></span><span>Kalkınma planı (1963'ten)</span></div></div>`;
  render(); sizeNow(); sc.scrollLeft=Math.max(0,X("1923-10-29")-sc.clientWidth/2); readout();
  $("#nowmore").onclick=e=>{const o=$("#now").classList.toggle("full"); e.target.setAttribute("aria-expanded",o); e.target.textContent=o?"Daha az":"Daha fazla"; sizeNow()};
}

/* ================= KİŞİLER ================= */
function renderPeople(){
  const cats=["all","sul","cb","pm","fin","mb"];
  $("#pf").innerHTML=cats.map((c,i)=>`<button aria-pressed="${i===0}" data-c="${c}">${c==="all"?"Hepsi":CATN[c]}</button>`).join("");
  const draw=c=>{$("#pgrid").innerHTML=PL_.filter(p=>c==="all"||p.cats.has(c)).map(p=>{const f=photo(p.name); const r=p.roles.filter(r=>c==="all"||r.cat===c);
    const lines=[...new Set(r.map(x=>x.t.replace(/ · .*/,"")))].slice(0,2).join(", ");
    const span=r[0].s.slice(0,4)+"–"+(r.at(-1).e===TODAY?"":r.at(-1).e.slice(0,4));
    return `<button class="pcard" data-person="${esc(p.name)}"><span class="pbar" style="background:${p.col}"></span><span class="ph">${esc(ini(p.name))}${f?`<img src="${esc(f)}" alt="" loading="lazy" onerror="${IMGFAIL}">`:""}</span><span class="tx"><span class="n">${esc(p.name)}</span><span class="r">${esc(lines)}<br>${span}</span>${(()=>{const ps=[...new Set(r.map(x=>x.p).filter(Boolean))];return ps.length?`<span class="pls">${ps.map(plogo).join("")}</span>`:""})()}</span></button>`}).join("")};
  $("#pf").addEventListener("click",e=>{const b=e.target.closest("button"); if(!b)return; $$("#pf button").forEach(x=>x.setAttribute("aria-pressed",x===b)); draw(b.dataset.c)});
  draw("all");
  $("#partyGrid").innerHTML=Object.entries(P).map(([k,p])=>`<div class="party"><span class="bar2" style="background:${p.c}"></span>${plogo(k)}<div><b>${esc(p.n)}</b><span>${esc(p.f)}</span><p class="note" style="margin:4px 0 0">${esc(p.d)}</p>${PWIKI[k]?`<a class="plink" href="${esc(PWIKI[k])}" target="_blank" rel="noopener">Vikipedi</a>`:""}</div></div>`).join("");
}

/* ================= TABLOLAR ================= */
function renderTables(){
  const T=(id,title,head,rowsHtml,note="")=>`<details><summary>${title}</summary><div class="tw"><table><thead><tr>${head.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${rowsHtml}</tbody></table>${note?`<p class="note">${note}</p>`:""}</div></details>`;
  const krono=[...EVO.map((v,i)=>[v[0],v[1],v[4]==="kriz"?"Kriz":"Osmanlı",v[2],"eo"+i,v[3]]),...K.map((k,i)=>[k[0],k[1],KN[k[2]],k[3],"kr"+i,""]),...EV.map((v,i)=>[v[0],v[1],v[4]==="kriz"?"Kriz":"Ekonomi",v[2],"ev"+i,v[3]])].sort((a,b)=>a[0]<b[0]?-1:1);
  $("#tables").innerHTML=
    T("tG","Hükümetler (2018’den beri başbakan yok)",["No","Başbakan","Başlangıç","Bitiş","Süre","Parti(ler)","İktisat politikası"],G.map((g,i)=>`<tr data-r="gov${i}"><td class="n">${g[0]}</td><td>${isCBS(g)?"—":esc(g[1])}</td><td class="n">${fd(g[2])}</td><td class="n">${fdEnd(g[3])}</td><td class="n">${dur(g[2],g[3])}</td><td>${g[4].map(chipP).join("")}</td><td>${esc(polOf(g[0]))}</td></tr>`).join(""))+
    T("tS","Genel seçimler (1946–2023)",["Tarih","Seçim","Birinci","Not"],SEC.map((e,i)=>`<tr data-r="sec${i}"><td class="n">${fd(e[0])}</td><td>${e[3]?"Cumhurbaşkanlığı":"Milletvekili genel"}</td><td>${chipP(e[1])}</td><td>${esc(e[2])}</td></tr>`).join(""))+
    T("tC","Cumhurbaşkanları",["Cumhurbaşkanı","Başlangıç","Bitiş","Süre"],C.map((c,i)=>`<tr data-r="cb${i}"><td>${chipP(c[3]).replace(esc(P[c[3]].n),esc(c[0]))}</td><td class="n">${fd(c[1])}</td><td class="n">${fdEnd(c[2])}</td><td class="n">${dur(c[1],c[2])}</td></tr>`).join(""))+
    T("tF","Maliye / Hazine ve Maliye bakanları",["Bakan","Unvan","Başlangıç","Bitiş","Parti"],F.map((f,i)=>`<tr data-r="fin${i}"><td>${esc(f[0])}</td><td>${esc(finTitle(f[1]))}</td><td class="n">${fd(f[1])}</td><td class="n">${fdEnd(f[2])}</td><td>${chipP(f[3])}</td></tr>`).join(""))+
    T("tM","Merkez Bankası genel müdürleri ve başkanları",["No","Ad","Unvan","Başlangıç","Bitiş","Süre"],MB.map((m,i)=>`<tr data-r="mb${i}"><td class="n">${i+1}</td><td>${esc(m[0])}</td><td>${esc(mbTitle(m[1]))}</td><td class="n">${fd(m[1])}</td><td class="n">${fdEnd(m[2])}</td><td class="n">${dur(m[1],m[2])}</td></tr>`).join(""),"1931–1970 arasında unvan Genel Müdür; 1211 sayılı Kanun'dan (1970) sonra Başkan. Boşluklarda banka vekâleten yönetildi. 25 Nisan 2001'de (4651 sayılı Kanun) Merkez Bankası'na araç bağımsızlığı ve fiyat istikrarı temel amacı verildi.")+
    T("tP","Kalkınma ve sanayi planları",["Plan","Dönem","Özet"],PL.map((p,i)=>`<tr data-r="pl${i}"><td>${esc(p[0])}</td><td class="n">${p[1].slice(0,4)}–${p[2].slice(0,4)}</td><td>${esc(p[3])}</td></tr>`).join(""))+
    T("tK","Kronoloji (1838–2026)",["Tarih","Olay","Tür","Açıklama"],krono.map(r=>`<tr data-r="${r[4]}"><td class="n">${fdx(r[0],r[5])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join(""))+
    `<details><summary>Kavramlar sözlüğü</summary><div class="dbody"><dl class="terms">${allTerms().map(t=>`<dt>${esc(t.t)}</dt><dd>${esc(t.d)}${t.era?` <span class="note">(${esc(t.era)})</span>`:""}</dd>`).join("")}</dl></div></details>`;
  $("#tables").addEventListener("click",e=>{const tr=e.target.closest("tr[data-r]"); if(!tr)return; const k=tr.dataset.r; if(k.startsWith("ev")&&EV[+k.slice(2)][0]<"1923"){location.hash="era-"+eraOf(EV[+k.slice(2)][0]).id;return} goView("cizelge",()=>{show(k,true);$("#v-cizelge").scrollIntoView()})});
}
function allTerms(){const m=new Map(); TERMS.forEach(t=>m.set(norm(t.t),{...t})); ERAS.forEach(e=>(e.terms||[]).forEach(t=>{const k=norm(t.t); if(!m.has(k))m.set(k,{...t,era:e.range})})); return [...m.values()].sort((a,b)=>a.t.localeCompare(b.t,"tr"))}

/* ================= ÇALIŞ ================= */
function selectStudy(s){$$(".studytabs button").forEach(b=>b.setAttribute("aria-selected",b.dataset.s===s)); $$(".spane").forEach(p=>p.hidden=p.dataset.s!==s)}
$(".studytabs").addEventListener("click",e=>{const b=e.target.closest("button"); if(b) selectStudy(b.dataset.s)});
const eraOpts=ERAS.map(e=>`<option value="${e.id}">${esc(e.range)} · ${esc(e.short||e.title)}</option>`).join("");
$("#qera").insertAdjacentHTML("beforeend",eraOpts); $("#cera").insertAdjacentHTML("beforeend",eraOpts);
const rnd=n=>Math.floor(Math.random()*n), pick=a=>a[rnd(a.length)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const uniq4=(right,pool)=>{const o=[right];for(const x of shuf(pool)){if(o.length===4)break;if(x&&!o.includes(x))o.push(x)}return shuf(o)};
const randDate=(a,b)=>new Date(ms(a)+Math.random()*(ms(b)-ms(a))).toISOString().slice(0,10);
let qOk=0,qAll=0;
const allEv=()=>[...EV.map((v,i)=>({d:v[0],t:v[1],x:v[2],f:v[3],k:"ev"+i})),...K.map((k,i)=>({d:k[0],t:k[1],x:k[3],k:"kr"+i})),...ERAS.flatMap(e=>(e.events||[]).map(v=>({d:v[0].length===4?v[0]+"-01-01":v[0],t:v[1],x:v[2],f:v[0].length===4?"y":"",era:e.id})))];
function QT(fe){ // fe: seçili dönem (ya da null)
  const inE=(a,b)=>!fe||overl(a,b,fe.s,fe.e), inD=d=>!fe||(d>=fe.s&&d<fe.e);
  const gens=[];
  const Gs=G.filter(g=>!isCBS(g)&&ms(g[3])-ms(g[2])>200*864e5&&inE(g[2],g[3]));
  if(Gs.length) gens.push(()=>{const g=pick(Gs),d=randDate(g[2]>(fe?.s||"")?g[2]:fe.s,g[3]<(fe?.e||"9")?g[3]:fe.e);return {q:`${fd(d)} tarihinde başbakan kimdi?`,o:uniq4(g[1],[...new Set(G.filter(x=>!isCBS(x)).map(x=>x[1]))]),a:g[1],ex:`${g[0]}. Hükümet: ${g[1]} (${fd(g[2])} – ${fdEnd(g[3])}).`,k:"gov"+G.indexOf(g)}});
  const pad=(s,days)=>new Date(ms(s)+days*864e5).toISOString().slice(0,10);
  const Cs=C.filter(c=>!c[0].includes("vekâleten")&&ms(c[2])-ms(c[1])>120*864e5&&overl(pad(c[1],40),pad(c[2],-40),fe?.s||"0",fe?.e||"9"));
  if(Cs.length) gens.push(()=>{const c=pick(Cs);const a=pad(c[1],40),b=pad(c[2],-40);const d=randDate(a>(fe?.s||"")?a:fe.s,b<(fe?.e||"9")?b:fe.e);return {q:`${d.slice(0,4)} yılının ${MON[+d.slice(5,7)-1]} ayında cumhurbaşkanı kimdi?`,o:uniq4(c[0],C.filter(x=>!x[0].includes("vekâleten")).map(x=>x[0])),a:c[0],ex:`${c[0]}: ${fd(c[1])} – ${fdEnd(c[2])}.`,k:"cb"+C.indexOf(c)}});
  const Gp=G.filter(g=>inE(g[2],g[3]));
  if(Gp.length) gens.push(()=>{const g=pick(Gp),lab=x=>x[4].map(k=>P[k].n).join("–"),right=lab(g);return {q:`${g[0]}. Hükümet (${g[1]}, ${g[2].slice(0,4)}) hangi parti(ler)den oluşuyordu?`,o:uniq4(right,[...new Set(G.map(lab))]),a:right,ex:`${g[0]}. Hükümet: ${right}. Kuruluş: ${g[5]}.`,k:"gov"+G.indexOf(g)}});
  const evs=allEv().filter(v=>inD(v.d)&&v.f!=="y"&&v.f!=="m");
  if(evs.length){
    gens.push(()=>{const v=pick(evs),y=+v.d.slice(0,4),right=String(y);const pool=[-11,-7,-4,-3,-2,-1,1,2,3,4,6,9].map(k=>String(y+k)).filter(x=>+x>=1838&&+x<=2026);return {q:`"${v.t}" hangi yıl oldu?`,o:uniq4(right,pool),a:right,ex:`${fd(v.d)}: ${v.x||v.t}`,k:v.k,era:v.era}});
    gens.push(()=>{const v=pick(evs),e=eraOf(v.d),right=e.range+" · "+e.view;return {q:`"${v.t}" hangi döneme aittir?`,o:uniq4(right,ERAS.map(x=>x.range+" · "+x.view)),a:right,ex:`${fdx(v.d,v.f)}: ${v.t}. Dönem: ${e.range}, ${e.title}.`,k:v.k,era:e.id}});
  }
  const Es=fe?[fe]:ERAS;
  gens.push(()=>{const e=pick(Es);return {q:`${e.range} döneminin hâkim iktisat görüşü hangisidir?`,o:uniq4(e.view,ERAS.map(x=>x.view)),a:e.view,ex:`${e.range} · ${e.title}. ${(e.lead||e.summary||"").split(". ").slice(0,2).join(". ")}`,era:e.id}});
  gens.push(()=>{const e=pick(Es);const right=e.axis<-0.2?"Devlet öncülüğü, içe dönük":e.axis>0.2?"Piyasa öncülüğü, dışa açık":"İkisi arasında / karışık";return {q:`${e.range} (${e.short||e.title}) dönemi devlet–piyasa ekseninde nereye düşer?`,o:["Devlet öncülüğü, içe dönük","Piyasa öncülüğü, dışa açık","İkisi arasında / karışık"],a:right,ex:`${e.view}.`,era:e.id}});
  const Fs=F.filter(f=>ms(f[2])-ms(f[1])>300*864e5&&inE(f[1],f[2]));
  if(Fs.length) gens.push(()=>{const f=pick(Fs),g=pick(G.filter(g=>overl(g[2],g[3],f[1],f[2])));return {q:`${g[0]}. Hükümet (${isCBS(g)?"CB "+g[1]:g[1]}) döneminde maliye bakanlarından biri kimdi?`,o:uniq4(f[0],[...new Set(F.filter(x=>!overl(x[1],x[2],g[2],g[3])).map(x=>x[0]))]),a:f[0],ex:`${f[0]}: ${finTitle(f[1])}, ${fd(f[1])} – ${fdEnd(f[2])}.`,k:"fin"+F.indexOf(f)}});
  const Ss=SEC.filter(x=>!x[3]&&inD(x[0]));
  if(Ss.length) gens.push(()=>{const e=pick(Ss),right=P[e[1]].n;return {q:`${fd(e[0])} genel seçiminde birinci parti hangisiydi?`,o:uniq4(right,[...new Set(SEC.map(x=>P[x[1]].n)),"CHP","AP","DYP","ANAP"]),a:right,ex:e[2],k:"sec"+SEC.indexOf(e)}});
  const Ps=PL.filter(p=>inE(p[1],p[2]));
  if(Ps.length) gens.push(()=>{const p=pick(Ps),right=p[1].slice(0,4)+"–"+p[2].slice(0,4);return {q:`${p[0]} hangi yılları kapsar?`,o:uniq4(right,PL.map(x=>x[1].slice(0,4)+"–"+x[2].slice(0,4))),a:right,ex:`${p[0]} (${right}): ${p[3]}`,k:"pl"+PL.indexOf(p)}});
  return gens;
}
function newQ(){
  const fe=ERAS.find(e=>e.id===$("#qera").value)||null, Q=pick(QT(fe))(), qb=$("#qb");
  qb.innerHTML=`<div class="q">${esc(Q.q)}</div><div class="opts">${Q.o.map(o=>`<button data-o="${esc(o)}">${esc(o)}</button>`).join("")}</div><div id="qx" aria-live="polite"></div>`;
  let done=false;
  qb.querySelectorAll(".opts button").forEach(b=>b.onclick=()=>{if(done)return; done=true; qAll++; const ok=b.dataset.o===Q.a; if(ok)qOk++;
    qb.querySelectorAll(".opts button").forEach(x=>{if(x.dataset.o===Q.a)x.classList.add("ok"); else if(x===b)x.classList.add("no")});
    $("#qs").textContent=`Doğru: ${qOk} / ${qAll}`;
    $("#qx").innerHTML=`<p><b>${ok?"Doğru.":"Yanlış."}</b> ${esc(Q.ex)}</p><div class="jump"><button class="primary" id="qn2">Sonraki soru</button>${Q.k&&!Q.era?`<button id="qg">Çizelgede göster</button>`:""}${Q.era?`<button data-goera="${Q.era}">Döneme git</button>`:""}</div>`;
    $("#qn2").onclick=newQ; const qg=$("#qg"); if(qg) qg.onclick=()=>goView("cizelge",()=>show(Q.k,true));
  });
}
$("#qn").onclick=newQ;
// kavram kartları
let cards=[],ci=0,flipped=false;
function buildCards(){const id=$("#cera").value; cards=id?(ERAS.find(e=>e.id===id).terms||[]).map(t=>({...t,era:ERAS.find(e=>e.id===id).range})):shuf(allTerms()); ci=0; flipped=false; drawCard()}
function drawCard(){const c=cards[ci]; $("#cpos").textContent=cards.length?`${ci+1} / ${cards.length}`:""; $("#card").innerHTML=!c?`<div class="d">Bu dönem için kavram yok.</div>`:flipped?`<div class="t" style="font-size:20px">${esc(c.t)}${c.en?` <span class="en" lang="en">${esc(c.en)}</span>`:""}</div><div class="d">${esc(c.d)}</div>${c.era?`<div class="e">${esc(c.era)}</div>`:""}`:`<div class="t">${esc(c.t)}</div>${c.en?`<div class="en" lang="en">${esc(c.en)}</div>`:""}<div class="e">Tanımı görmek için dokunun</div>`}
$("#card").onclick=()=>{flipped=!flipped;drawCard()}; $("#card").onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();flipped=!flipped;drawCard()}};
$("#cflip").onclick=()=>{flipped=!flipped;drawCard()}; $("#cnext").onclick=()=>{ci=(ci+1)%Math.max(1,cards.length);flipped=false;drawCard()}; $("#cprev").onclick=()=>{ci=(ci-1+cards.length)%Math.max(1,cards.length);flipped=false;drawCard()};
$("#cera").onchange=buildCards;
function renderOpen(){$("#openq").innerHTML=ERAS.filter(e=>e.qa?.length).map(e=>`<h3 class="sub" style="margin-top:20px">${esc(e.range)} · ${esc(e.short||e.title)}</h3>${e.qa.map(q=>`<details class="oq"><summary>${esc(q.q)}<small>Cevabı görmek için dokunun</small></summary><div class="a">${esc(q.a)}</div></details>`).join("")}`).join("")}
$("#rqhide").onchange=e=>$("#rql").classList.toggle("quiz",e.target.checked);
$("#rql").addEventListener("click",e=>{const q=e.target.closest(".rqq"); if(q&&$("#rql").classList.contains("quiz")) q.parentElement.classList.toggle("show")});
function renderRQ(){const box=$("#rql"); if(!box)return; box.innerHTML=RQ.length?ERAS.filter(e=>rqOf(e).length).map(e=>`<h3 class="sub" style="margin-top:18px">${esc(e.range)} · ${esc(e.short||e.title)}</h3>${rqOf(e).map(rqHtml).join("")}`).join(""):`<p class="note">Henüz soru yok.</p>`}
function renderExam(){$("#examl").innerHTML=ERAS.filter(e=>e.exam?.length).map(e=>`<div class="examgrp"><h4 style="color:${e.c}">${esc(e.range)} · ${esc(e.short||e.title)}</h4><ul>${e.exam.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`).join("")}

/* ================= ARAMA ================= */
const IDX=[];
ERAS.forEach(e=>IDX.push({l:e.range+" · "+e.title,k:"Dönem",go:()=>location.hash="era-"+e.id}));
PL_.forEach(p=>IDX.push({l:p.name,k:[...p.cats].map(c=>CATN[c]).join(", "),av:p,go:()=>showPerson(p.name)}));
G.forEach((g,i)=>{if(!isCBS(g))IDX.push({l:g[0]+". Hükümet – "+g[1]+" ("+g[2].slice(0,4)+")",k:"Hükümet",go:()=>goView("cizelge",()=>show("gov"+i,true))})});
SUL.forEach((x,i)=>IDX.push({l:x[0]+" ("+x[1].slice(0,4)+"–"+x[2].slice(0,4)+")",k:"Padişah",go:()=>goView("cizelge",()=>show("sul"+i,true))}));
OTT.forEach((x,i)=>IDX.push({l:x[0]+" ("+x[1].slice(0,4)+"–"+x[2].slice(0,4)+")",k:"Hükümet",go:()=>goView("cizelge",()=>show("ot"+i,true))}));
RQ.forEach(r=>IDX.push({l:"Q"+r.n+": "+r.q,k:"Lecturer's question",go:()=>goView("calis",()=>{selectStudy("rq")})}));
EV.forEach((v,i)=>IDX.push({l:v[1]+" ("+v[0].slice(0,4)+")",k:"Ekonomi olayı",go:()=>v[0]<"1923"?location.hash="era-"+eraOf(v[0]).id:goView("cizelge",()=>show("ev"+i,true))}));
K.forEach((k,i)=>IDX.push({l:k[1]+" ("+k[0].slice(0,4)+")",k:KN[k[2]],go:()=>goView("cizelge",()=>show("kr"+i,true))}));
ERAS.forEach(e=>(e.events||[]).forEach(v=>IDX.push({l:v[1]+" ("+v[0].slice(0,4)+")",k:"Olay · "+e.range,go:()=>location.hash="era-"+e.id})));
SEC.forEach((e,i)=>IDX.push({l:(e[3]?"Cumhurbaşkanlığı seçimi ":"Genel seçim ")+fd(e[0]),k:"Seçim",go:()=>goView("cizelge",()=>show("sec"+i,true))}));
PL.forEach((p,i)=>IDX.push({l:p[0]+" ("+p[1].slice(0,4)+"–"+p[2].slice(0,4)+")",k:"Plan",go:()=>goView("cizelge",()=>show("pl"+i,true))}));
let TERMIDX=null;
const sd=$("#search"), q=$("#q"), res=$("#res");
$("#openSearch").onclick=()=>{openDialog(sd);q.value="";res.innerHTML=`<p class="e">Örnek: "Özal", "devalüasyon", "1958", "ithal ikamesi".</p>`;q.focus()};
addEventListener("keydown",e=>{if((e.key==="/"||(e.key==="k"&&(e.ctrlKey||e.metaKey)))&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)){e.preventDefault();$("#openSearch").click()}});
q.addEventListener("input",()=>{const v=norm(q.value.trim()); if(v.length<2){res.innerHTML="";return}
  if(!TERMIDX) TERMIDX=allTerms().map(t=>({l:t.t,k:"Kavram: "+t.d.slice(0,70)+(t.d.length>70?"…":""),go:()=>{goView("calis",()=>{selectStudy("cards");$("#cera").value="";cards=[t];ci=0;flipped=true;drawCard()})}}));
  const hits=[...IDX,...TERMIDX].filter(r=>norm(r.l+" "+r.k).includes(v)).slice(0,40);
  res.innerHTML=hits.length?hits.map((r,i)=>`<button data-i="${i}">${r.av?avatar(r.av.name,r.av.col):""}<span><span class="k">${esc(r.k)}</span>${esc(r.l)}</span></button>`).join(""):`<p class="e">"${esc(q.value)}" için sonuç yok. Daha kısa bir sözcük deneyin.</p>`;
  res._hits=hits});
res.addEventListener("click",e=>{const b=e.target.closest("button[data-i]"); if(!b)return; const h=res._hits[+b.dataset.i]; sd.close(); h.go()});
q.addEventListener("keydown",e=>{if(e.key==="Enter"){const b=res.querySelector("button[data-i]"); if(b) b.click()}});

/* ================= başlat ================= */
drawPend(); addEventListener("resize",()=>{clearTimeout(drawPend.t);drawPend.t=setTimeout(drawPend,200)}); renderEras(); renderPeople(); renderTables(); renderOpen(); renderExam(); renderRQ(); buildCards();
$("#stamp").textContent=`Son güncelleme: ${fd(TODAY)}.`;
route();
}
