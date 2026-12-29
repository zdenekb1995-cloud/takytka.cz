(function(){
"use strict";
const C = window.TK_CONFIG || {};
const $ = (s,r=document)=>r.querySelector(s), $$ = (s,r=document)=>[...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* údaje z config.js */
$$("[data-cfg]").forEach(el=>{
  const v=C[el.dataset.cfg]; if(!v) return;
  el.textContent=v;
  if(el.dataset.cfg==="email") el.href="mailto:"+v;
  if(el.dataset.cfg==="phone") el.href="tel:"+v.replace(/\s/g,"");
  if(!v.includes("[")) el.classList.remove("fill");
});
$$("[data-social]").forEach(a=>{const u=C[a.dataset.social]; if(u){a.href=u;a.hidden=false;}});
$$("[data-year]").forEach(e=>e.textContent=new Date().getFullYear());

/* hlavička a menu */
const header=$(".header"), burger=$(".burger");
const onScroll=()=>header.classList.toggle("scrolled",scrollY>10);
addEventListener("scroll",onScroll,{passive:true}); onScroll();
/* služby v mobilním menu jsou sbalené, rozbalí se klepnutím */
const drop=$(".drop"), dropA=$(".drop>a"), narrow=matchMedia("(max-width:980px)");
const setDrop=o=>{drop.classList.toggle("exp",o); if(narrow.matches) dropA.setAttribute("aria-expanded",o); else dropA.removeAttribute("aria-expanded");};
setDrop(false); narrow.addEventListener("change",()=>setDrop(false));
addEventListener("click",e=>{
  if(!narrow.matches||e.target.closest(".drop>a")!==dropA) return;
  e.preventDefault(); e.stopPropagation(); setDrop(!drop.classList.contains("exp"));
},true);
const setMenu=o=>{if(!o)setDrop(false);header.classList.toggle("open",o);burger.setAttribute("aria-expanded",o);document.body.style.overflow=o?"hidden":"";burger.setAttribute("aria-label",o?"Zavřít menu":"Otevřít menu");$$("main,.follow,.band,.footer").forEach(x=>x.inert=o);};
burger.addEventListener("click",()=>setMenu(!header.classList.contains("open")));
addEventListener("keydown",e=>e.key==="Escape"&&setMenu(false));
$$(".nav a").forEach(a=>a.addEventListener("click",()=>setMenu(false)));
matchMedia("(min-width:981px)").addEventListener("change",()=>setMenu(false));

const resetCards=()=>$$(".card").forEach(c=>{c.classList.remove("on");c.blur();});
addEventListener("pageshow",resetCards); addEventListener("pagehide",resetCards);
/* otočné karty na dotykových displejích: 1. klepnutí otočí, 2. otevře službu */
addEventListener("click",e=>{
  const c=e.target.closest(".card");
  if(!c){resetCards();return;}
  if(c.classList.contains("on")||!e.detail){setTimeout(resetCards,400);return;}
  if(!matchMedia("(hover:none)").matches){setTimeout(resetCards,400);return;}
  e.preventDefault(); e.stopPropagation();
  $$(".card.on").forEach(x=>x.classList.remove("on")); c.classList.add("on");
},true);

/* plynulé přechody mezi stránkami */
document.addEventListener("click",e=>{
  const a=e.target.closest("a[href]"); if(!a||calm||e.metaKey||e.ctrlKey||e.shiftKey||a.target) return;
  const u=new URL(a.href,location.href);
  if(u.protocol!==location.protocol||u.host!==location.host||u.pathname===location.pathname) return;
  e.preventDefault(); document.body.classList.add("leaving"); setTimeout(()=>location.href=u.href,260);
});
addEventListener("pageshow",()=>document.body.classList.remove("leaving"));

/* animace při scrollu */
const items=$$(".reveal");
if("IntersectionObserver" in window){
  const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target);}}),{threshold:.08});
  items.forEach(i=>io.observe(i));
}else items.forEach(i=>i.classList.add("in"));

/* banner */
const slides=$$(".slide");
if(slides.length>1){
  const dots=$$(".dots [data-go]"), pause=$(".pause"); let i=0,t,stopped=calm;
  const go=n=>{i=(n+slides.length)%slides.length;slides.forEach((s,k)=>{s.classList.toggle("on",k===i);s.inert=k!==i;});dots.forEach((d,k)=>d.setAttribute("aria-current",k===i));};
  const play=()=>{clearInterval(t); if(!stopped) t=setInterval(()=>go(i+1),6500); pause.textContent=stopped?"▶":"❚❚"; pause.setAttribute("aria-label",stopped?"Spustit banner":"Pozastavit banner");};
  dots.forEach((d,k)=>d.addEventListener("click",()=>{go(k);play();}));
  pause.addEventListener("click",()=>{stopped=!stopped;play();});
  let x0=null; const hero=$(".hero");
  hero.addEventListener("touchstart",e=>x0=e.touches[0].clientX,{passive:true});
  hero.addEventListener("touchend",e=>{if(x0===null)return;const d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>60){go(i+(d<0?1:-1));play();}x0=null;});
  go(0); play();
}

/* galerie */
const gal=$(".gallery");
const box=$(".light-box");
if(box){
  const img=$("img",box); let list=[], cur=0;
  const show=n=>{cur=(n+list.length)%list.length;const s=$("img",list[cur]);img.src=s.src;img.alt=s.alt;};
  addEventListener("click",e=>{
    const like=e.target.closest(".like");
    if(like){like.setAttribute("aria-pressed",like.getAttribute("aria-pressed")!=="true");return;}
    const b=e.target.closest(".gallery button,.zoom button"); if(!b) return;
    const page=b.closest(".page")||document;
    list=$$(".gallery button,.zoom button:not(.like)",page).filter(x=>!x.hidden); show(list.indexOf(b)); box.showModal();
  });
  $(".lb-x").onclick=()=>box.close(); $(".lb-p").onclick=()=>show(cur-1); $(".lb-n").onclick=()=>show(cur+1);
  box.addEventListener("click",e=>e.target===box&&box.close());
  box.addEventListener("keydown",e=>{if(e.key==="ArrowLeft")show(cur-1);if(e.key==="ArrowRight")show(cur+1);});
}
if(gal){
  const all=$$("button",gal);
  $$(".filters button").forEach(f=>f.addEventListener("click",()=>{
    $$(".filters button").forEach(x=>x.setAttribute("aria-pressed",x===f));
    all.forEach(b=>b.hidden=f.dataset.f!=="vse"&&b.dataset.c!==f.dataset.f);
  }));
}

/* formuláře */
const sel=$("select[name=sluzba]"), q=new URLSearchParams(location.search).get("sluzba");
if(sel&&q&&[...sel.options].some(o=>o.value===q)) sel.value=q;
$$("form[data-form]").forEach(f=>f.addEventListener("submit",async e=>{
  e.preventDefault();
  if(f.elements.web && f.elements.web.value) return; // past na roboty
  const out=$(".status",f.parentElement), btn=$("[type=submit]",f), data=new FormData(f);
  data.delete("web"); data.append("formular",f.dataset.form); if(C.formEndpoint) data.append("_subject","Ta Kytka – "+f.dataset.form);
  if(!C.formEndpoint){
    const body=[...data].map(([k,v])=>k+": "+v).join("\n");
    location.href="mailto:"+C.email+"?subject="+encodeURIComponent("Ta Kytka – "+f.dataset.form)+"&body="+encodeURIComponent(body);
    out.textContent="Otevíráme váš e-mail s připravenou zprávou – odeslání v něm prosím potvrďte. Pokud se neotevřel, napište na "+C.email+".";
    return;
  }
  btn.disabled=true; out.textContent="Odesílám…";
  try{
    const r=await fetch(C.formEndpoint,{method:"POST",body:data,headers:{Accept:"application/json"}});
    const j=await r.json(); if(!r.ok||String(j.success)==="false") throw 0;
    f.reset(); out.textContent="Děkujeme, zprávu jsme přijali.";
  }catch(_){ out.textContent="Odeslání se nepovedlo. Zkuste to znovu nebo napište na "+C.email+"."; }
  btn.disabled=false;
}));

/* cookies */
const KEY="tk-consent-v1", MAX=365*864e5;
const read=()=>{try{const c=JSON.parse(localStorage.getItem(KEY));return c&&Date.now()-c.t<MAX?c:null;}catch(_){return null;}};
let loaded=false;
const apply=c=>{
  if(c&&c.analytics&&C.gaId&&!loaded){
    loaded=true; const s=document.createElement("script"); s.async=true; s.src="https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(C.gaId); document.head.append(s);
    window.dataLayer=window.dataLayer||[]; window.gtag=function(){dataLayer.push(arguments);}; gtag("js",new Date()); gtag("config",C.gaId);
  }
  if(C.gaId) window["ga-disable-"+C.gaId]=!(c&&c.analytics);
};
const dropGa=()=>document.cookie.split(";").map(x=>x.split("=")[0].trim()).filter(n=>n.startsWith("_ga")).forEach(n=>{
  const h=location.hostname.split(".").slice(-2).join(".");
  ["",";domain="+location.hostname,";domain=."+h].forEach(d=>document.cookie=n+"=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/"+d);
});
const bar=$(".cookie");
const save=analytics=>{const c={analytics,t:Date.now()};try{localStorage.setItem(KEY,JSON.stringify(c));}catch(_){}
  apply(c); if(!analytics) dropGa(); bar.hidden=true;};
const open=settings=>{bar.hidden=false;$(".prefs",bar).hidden=!settings;$("[data-c=save]",bar).hidden=!settings;$("[data-c=set]",bar).hidden=settings;
  $("#c-analytics").checked=!!(read()||{}).analytics;};
bar.addEventListener("click",e=>{const a=e.target.closest("[data-c]");if(!a)return;
  ({all:()=>save(true),none:()=>save(false),set:()=>open(true),save:()=>save($("#c-analytics").checked)})[a.dataset.c]();});
$$("[data-cookies]").forEach(b=>b.addEventListener("click",()=>open(true)));
const c=read(); if(c) apply(c); else open(false);
})();
