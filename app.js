// Oven & Oak Bakery — own code, Made Good mechanism, no copied code.
// Lenis smooth scroll + scroll-scrubbed sections + Taxi-style view transitions.
(function(){
"use strict";
var $=function(s,c){return (c||document).querySelector(s)};
var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
// Loader failsafe: always exit, even if a script fails.
function doneLoading(){var p=$('.preloader'); if(p) p.classList.add('is-done');}
window.addEventListener('load',function(){setTimeout(doneLoading,400)});
setTimeout(doneLoading,2500);
// Lenis, vendored locally.
var lenis=null;
try{
  if(window.Lenis){
    lenis=new Lenis({duration:1.15,smoothWheel:true});
    var raf=function(t){lenis.raf(t);requestAnimationFrame(raf)};
    requestAnimationFrame(raf);
  }
}catch(e){/* smooth scroll is progressive enhancement */}
function scrollToEl(el){ if(lenis){lenis.scrollTo(el,{offset:-64})} else {el.scrollIntoView({behavior:'smooth'})} }
// Header solid after scroll + hero resolve.
var header=$('.site-header'), hero=$('.hero');
function onScroll(){
  var y=window.scrollY||0;
  if(header) header.classList.toggle('is-solid', y>window.innerHeight*0.75 && !hero);
  if(header && hero) header.classList.toggle('is-solid', y>window.innerHeight*0.85);
}
window.addEventListener('scroll',onScroll,{passive:true}); onScroll();
if(hero){ setTimeout(function(){hero.classList.add('is-resolved')},900); }
// Clock — Hyderabad, like Made Good's London clock.
var clock=$('[data-clock]');
function tick(){ if(!clock) return; try{ clock.textContent=new Date().toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:false})+' IST'; }catch(e){} }
tick(); setInterval(tick,20000);
// Build chapters: activate chapter, drive cake layers + progress + inset.
var chapters=$$('.chapter'), layers=$$('[data-layer]'), insetImg=$('#build-inset'), progress=$$('.build__progress i');
function setChapter(i){
  chapters.forEach(function(c,j){c.classList.toggle('is-active',j===i)});
  layers.forEach(function(l,j){
    var on=j<=i;
    l.style.opacity=on?'1':'0';
    l.style.transform='translateY('+((on?0:(i-j)*14))+'px)';
  });
  if(insetImg && chapters[i]){
    var src=chapters[i].getAttribute('data-photo');
    if(src && insetImg.getAttribute('src')!==src) insetImg.setAttribute('src',src);
  }
  progress.forEach(function(p,j){p.classList.toggle('on',j<=i+1)});
}
if(chapters.length){
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ var i=chapters.indexOf(e.target); if(i>-1) setChapter(i); }});
  },{rootMargin:'-45% 0px -45% 0px'});
  chapters.forEach(function(c){io.observe(c)});
  setChapter(0);
}
// Word-by-word ink fill.
var workText=$('.work__text');
if(workText){
  var words=$$('.w',workText);
  var wio=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting) e.target.classList.add('lit'); });
  },{threshold:.6});
  words.forEach(function(w){wio.observe(w)});
}
// Walk screens.
var screens=$$('.walk__screen'), dots=$$('.walk__dots button');
function showWalk(i){
  screens.forEach(function(s,j){s.classList.toggle('is-on',j===i)});
  dots.forEach(function(d,j){d.classList.toggle('on',j===i)});
  var n=$('#walk-num'); if(n) n.textContent='0'+(i+1)+' / 06';
}
if(screens.length){
  dots.forEach(function(d,i){d.addEventListener('click',function(){showWalk(i); var st=$('.walk__stage'); if(st) scrollToEl(st);})});
  var walkIO=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ var i=screens.indexOf(e.target); if(i>-1) showWalk(i); }});
  },{rootMargin:'-40% 0px -40% 0px'});
  screens.forEach(function(s){walkIO.observe(s)});
  // Auto-advance walk slowly only while in view, scrubbed by scroll is primary.
  showWalk(0);
}
// Areas list.
var areaItems=$$('.areas__list li'), areaImg=$('#area-photo'), areaCap=$('#area-cap');
areaItems.forEach(function(li,i){
  li.addEventListener('click',function(){ setArea(i); });
  li.addEventListener('mouseenter',function(){ setArea(i); });
});
function setArea(i){
  areaItems.forEach(function(li,j){li.classList.toggle('on',j===i)});
  var li=areaItems[i]; if(!li) return;
  if(areaImg && li.getAttribute('data-photo')) areaImg.setAttribute('src',li.getAttribute('data-photo'));
  if(areaCap) areaCap.textContent=li.getAttribute('data-cap')||'';
  var n=$('#area-num'); if(n) n.textContent='0'+(i+1)+' / 08';
}
if(areaItems.length) setArea(0);
// Search: go to library with query.
$$('form[data-search]').forEach(function(f){
  f.addEventListener('submit',function(ev){ ev.preventDefault(); var q=f.querySelector('input').value||''; window.location.href='library.html?q='+encodeURIComponent(q); });
});
$$('.search__chips a').forEach(function(a){
  a.addEventListener('click',function(ev){ ev.preventDefault(); window.location.href='library.html?q='+encodeURIComponent(a.textContent.trim()); });
});
// Library filters (library.html only).
var grid=$$('.grid figure');
$$('.filters button').forEach(function(b){
  b.addEventListener('click',function(){
    $$('.filters button').forEach(function(x){x.classList.remove('on')}); b.classList.add('on');
    var f=b.getAttribute('data-filter');
    grid.forEach(function(g){ g.style.display=(!f||f==='all'||g.getAttribute('data-cat')===f)?'':'none'; });
    var q=new URLSearchParams(location.search).get('q');
    if(q){ /* plain-English search: match caption text */ grid.forEach(function(g){ if(g.style.display!=='none' && g.textContent.toLowerCase().indexOf(q.toLowerCase())===-1) g.style.display='none'; }); }
  });
});
(function(){
  var q=new URLSearchParams(location.search).get('q');
  if(q && grid.length){
    var inp=$('#library-search'); if(inp) inp.value=q;
    grid.forEach(function(g){ if(g.textContent.toLowerCase().indexOf(q.toLowerCase())===-1) g.style.display='none'; });
  }
})();
// Contact form: demo only, like Made Good — nothing sent.
var cf=$('#contact-form');
if(cf) cf.addEventListener('submit',function(ev){ ev.preventDefault(); var n=$('.note',cf.parentNode); if(n) n.textContent='Thank you — this is a demo enquiry for the imaginary Oven & Oak Bakery. Nothing was sent or kept.'; });
})();
