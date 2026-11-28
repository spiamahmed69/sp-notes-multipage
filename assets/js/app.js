/* SP Notes — everything runs in the visitor's browser.
   Notes + documents live ONLY in localStorage. No account, no server, no sync.
   Clearing browser data or switching devices loses the notes. */
(function(){
"use strict";
var NOTE_KEY="spnotes-notes-v1", DOC_KEY="spnotes-docs-v1", SAMPLE_KEY="spnotes-samples-v1";
function $(s,r){return (r||document).querySelector(s)}
function $all(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function load(k){ try{ return JSON.parse(localStorage.getItem(k)||"[]"); }catch(e){ return []; } }
function save(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }
function uid(){ return "n"+Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36); }
function words(t){ var w=(t||"").trim().split(/\s+/).filter(Boolean); return t&&t.trim()?w.length:0; }
function fmtDate(iso){ try{ return new Date(iso).toLocaleDateString("bn-BD",{year:"numeric",month:"long",day:"numeric"}); }catch(e){ return iso; } }

/* ---- dark mode ---- */
var darkBtn=$("#darkBtn");
if(localStorage.getItem("spnotes-dark")==="1") document.body.classList.add("dark");
if(darkBtn) darkBtn.addEventListener("click",function(){
  document.body.classList.toggle("dark");
  localStorage.setItem("spnotes-dark", document.body.classList.contains("dark")?"1":"0");
  darkBtn.textContent=document.body.classList.contains("dark")?"☀️":"🌙";
});
if(darkBtn && document.body.classList.contains("dark")) darkBtn.textContent="☀️";

/* ---- sample notes (static pages) ---- */
var SAMPLES=[];
$all("[data-sample]").forEach(function(el){
  SAMPLES.push({slug:el.getAttribute("data-slug"),title:el.getAttribute("data-title"),
    notebook:el.getAttribute("data-notebook"),tags:(el.getAttribute("data-tags")||"").split(",").filter(Boolean),
    body:el.textContent.trim()});
});
function samplesVisible(){ return localStorage.getItem(SAMPLE_KEY)!=="0"; }
function setSamples(v){ localStorage.setItem(SAMPLE_KEY, v?"1":"0"); }

/* ---- notes list rendering (used on /notes/, notebook/tag/archive/trash/search pages) ---- */
function noteCard(n, sample){
  var tags=(n.tags||[]).map(function(t){return '<a class="tag" href="/tags/'+esc(t)+'/">#'+esc(t)+'</a>';}).join(" ");
  var href= sample ? "/notes/"+n.slug+"/" : "#";
  var actions = sample ? "" :
    '<div class="toolbar"><button type="button" data-act="pin" data-id="'+n.id+'">'+(n.pinned?"📌 পিন খুলুন":"📌 পিন করুন")+'</button>'+
    '<button type="button" data-act="archive" data-id="'+n.id+'">'+(n.archived?"📥 আর্কাইভ থেকে ফেরান":"📥 আর্কাইভ")+'</button>'+
    '<button type="button" data-act="trash" data-id="'+n.id+'">'+(n.trashed?"↩️ ট্র্যাশ থেকে ফেরান":"🗑️ ট্র্যাশে পাঠান")+'</button>'+
    (n.trashed?'<button type="button" data-act="del" data-id="'+n.id+'">❌ চিরতরে মুছুন</button>':"")+'</div>';
  return '<article class="card"><h3><a href="'+href+'">'+esc(n.title)+'</a> '+(sample?'<span class="badge sample">নমুনা নোট</span>':"")+(n.pinned?' <span class="badge">📌 পিন</span>':"")+'</h3>'+
    '<p class="meta">📒 '+esc(n.notebook||"")+' · '+esc(fmtDate(n.updated||n.created))+' · '+words(n.body)+' শব্দ</p>'+
    '<p>'+esc((n.body||"").slice(0,180))+(n.body&&n.body.length>180?"…":"")+'</p>'+tags+actions+'</article>';
}
function renderList(){
  var host=$("#notesList"); if(!host) return;
  var mode=host.getAttribute("data-mode")||"all";
  var q=($("#q")?$("#q").value:"").trim().toLowerCase();
  var nb=($("#nbFilter")?$("#nbFilter").value:"");
  var tg=($("#tagFilter")?$("#tagFilter").value:"");
  var sort=($("#sortSel")?$("#sortSel").value:"new");
  var mine=load(NOTE_KEY);
  var list=mine.filter(function(n){
    if(mode==="archive"&&!n.archived) return false;
    if(mode==="trash"&&!n.trashed) return false;
    if(mode==="all"&&(n.archived||n.trashed)) return false;
    if(nb&&n.notebook!==nb) return false;
    if(tg&&!(n.tags||[]).indexOf(tg)>-1) return false;
    if(q&&((n.title||"")+" "+(n.body||"")).toLowerCase().indexOf(q)===-1) return false;
    return true;
  });
  var samples=[];
  if(samplesVisible()&&(mode==="all"||mode==="search")){
    samples=SAMPLES.filter(function(s){
      if(nb&&s.notebook!==nb) return false;
      if(tg&&s.tags.indexOf(tg)===-1) return false;
      if(q&&((s.title||"")+" "+(s.body||"")).toLowerCase().indexOf(q)===-1) return false;
      return true;
    });
  }
  list.sort(function(a,b){ if(sort==="old") return new Date(a.created)-new Date(b.created);
    if(sort==="title") return (a.title||"").localeCompare(b.title||"","bn");
    return new Date(b.updated||b.created)-new Date(a.updated||a.created); });
  list.sort(function(a,b){ return (b.pinned?1:0)-(a.pinned?1:0); });
  var html="";
  if(!list.length&&!samples.length){
    html='<div class="empty"><p><strong>এখনো কোনো নোট নেই।</strong></p><p>নতুন নোট লিখে শুরু করুন — আপনার নোট শুধু এই ব্রাউজারেই থাকবে।</p><p><a class="btn" href="/notes/new/">✍️ নতুন নোট লিখুন</a></p></div>';
  } else {
    html=list.map(function(n){return noteCard(n,false);}).join("")+samples.map(function(s){return noteCard({title:s.title,notebook:s.notebook,tags:s.tags,body:s.body,created:new Date().toISOString(),updated:new Date().toISOString(),slug:s.slug},true);}).join("");
  }
  host.innerHTML=html;
  var cnt=$("#noteCount"); if(cnt) cnt.textContent="মোট: "+list.length+"টি আপনার নোট"+(samples.length?" + "+samples.length+"টি নমুনা নোট":"");
  var sv=$("#sampleState"); if(sv) sv.textContent=samplesVisible()?"নমুনা নোট দেখানো হচ্ছে":"নমুনা নোট লুকানো আছে";
}
["q","nbFilter","tagFilter","sortSel"].forEach(function(id){
  var el=document.getElementById(id); if(el) el.addEventListener("input",renderList);
});
var loadBtn=$("#loadSamples");
if(loadBtn) loadBtn.addEventListener("click",function(){ setSamples(true); renderList(); loadBtn.textContent="✅ নমুনা নোট লোড হয়েছে"; });
var hideBtn=$("#hideSamples");
if(hideBtn) hideBtn.addEventListener("click",function(){ setSamples(false); renderList(); });
document.addEventListener("click",function(ev){
  var b=ev.target.closest("[data-act]"); if(!b) return;
  var notes=load(NOTE_KEY), id=b.getAttribute("data-id"), act=b.getAttribute("data-act");
  var n=null; notes.forEach(function(x){ if(x.id===id) n=x; }); if(!n) return;
  if(act==="pin") n.pinned=!n.pinned;
  if(act==="archive"){ n.archived=!n.archived; if(n.archived) n.trashed=false; }
  if(act==="trash"){ n.trashed=!n.trashed; if(n.trashed) n.archived=false; }
  if(act==="del"){ if(confirm("এই নোটটি চিরতরে মুছে যাবে। নিশ্চিত?")) notes=notes.filter(function(x){return x.id!==id;}); else return; }
  n.updated=new Date().toISOString(); save(NOTE_KEY,notes); renderList(); renderDocs();
});
renderList();

/* ---- new-note editor ---- */
var form=$("#noteForm");
if(form){
  var bodyEl=$("#noteBody"), wc=$("#wordCount");
  function updWc(){ if(wc) wc.textContent=words(bodyEl.value)+" শব্দ · "+bodyEl.value.length+" অক্ষর"; }
  bodyEl.addEventListener("input",updWc); updWc();
  $all("[data-fmt]").forEach(function(b){
    b.addEventListener("click",function(){
      var s=bodyEl.selectionStart||0, e=bodyEl.selectionEnd||0, v=bodyEl.value;
      var sel=v.slice(s,e)||"লেখা", rep=sel;
      if(b.getAttribute("data-fmt")==="bold") rep="**"+sel+"**";
      if(b.getAttribute("data-fmt")==="italic") rep="*"+sel+"*";
      if(b.getAttribute("data-fmt")==="list") rep="\n- "+sel;
      if(b.getAttribute("data-fmt")==="h") rep="\n## "+sel;
      bodyEl.value=v.slice(0,s)+rep+v.slice(e); bodyEl.focus(); updWc();
    });
  });
  form.addEventListener("submit",function(ev){
    ev.preventDefault();
    var title=$("#noteTitle").value.trim()||"শিরোনামহীন নোট";
    var tags=$("#noteTags").value.split(",").map(function(t){return t.trim();}).filter(Boolean);
    var notes=load(NOTE_KEY);
    var n={id:uid(),title:title,notebook:$("#noteNb").value,tags:tags,body:bodyEl.value,
      created:new Date().toISOString(),updated:new Date().toISOString(),pinned:false,archived:false,trashed:false};
    notes.unshift(n); save(NOTE_KEY,notes);
    var ok=$("#saveMsg"); if(ok) ok.textContent="✅ নোট সংরক্ষিত হয়েছে — শুধু এই ব্রাউজারে।";
    var ex=$("#exportBtns"); if(ex) ex.style.display="block";
    window._lastNote=n;
  });
  var exp=$("#exportTxt"), expMd=$("#exportMd");
  function download(name,text){
    var a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
    a.download=name; a.click(); setTimeout(function(){URL.revokeObjectURL(a.href);},1000);
  }
  if(exp) exp.addEventListener("click",function(){ var n=window._lastNote; if(n) download(n.title.replace(/[\\/:*?"<>|]/g,"_")+".txt", n.title+"\n\n"+n.body); });
  if(expMd) expMd.addEventListener("click",function(){ var n=window._lastNote; if(n) download(n.title.replace(/[\\/:*?"<>|]/g,"_")+".md", "# "+n.title+"\n\n"+n.body); });
  var pr=$("#printBtn"); if(pr) pr.addEventListener("click",function(){ window.print(); });
}

/* ---- documents ---- */
function renderDocs(){
  var host=$("#docList"); if(!host) return;
  var docs=load(DOC_KEY);
  if(!docs.length){ host.innerHTML='<div class="empty"><p><strong>এখনো কোনো ডকুমেন্ট এন্ট্রি নেই।</strong></p><p>ফাইল কোথাও আপলোড হয় না — শুধু এন্ট্রির তথ্য (শিরোনাম, ধরন, মন্তব্য) এই ব্রাউজারে সংরক্ষিত হয়।</p></div>'; return; }
  host.innerHTML=docs.map(function(d){
    return '<div class="card"><h3>'+esc(d.title)+'</h3><p class="meta">ধরন: '+esc(d.type)+' · যোগ: '+esc(fmtDate(d.created))+(d.note?'<br>মন্তব্য: '+esc(d.note):"")+'</p>'+
    '<button type="button" class="btn ghost small" data-docdel="'+d.id+'">মুছুন</button></div>';
  }).join("");
}
var docForm=$("#docForm");
if(docForm) docForm.addEventListener("submit",function(ev){
  ev.preventDefault();
  var docs=load(DOC_KEY);
  docs.unshift({id:uid(),title:$("#docTitle").value.trim()||"শিরোনামহীন ডকুমেন্ট",type:$("#docType").value,
    note:$("#docNote").value.trim(),created:new Date().toISOString()});
  save(DOC_KEY,docs); renderDocs(); docForm.reset();
  var m=$("#docMsg"); if(m) m.textContent="✅ ডকুমেন্ট এন্ট্রি সংরক্ষিত হয়েছে (শুধু এই ব্রাউজারে)।";
});
document.addEventListener("click",function(ev){
  var b=ev.target.closest("[data-docdel]"); if(!b) return;
  save(DOC_KEY, load(DOC_KEY).filter(function(d){return d.id!==b.getAttribute("data-docdel");}));
  renderDocs();
});
renderDocs();
})();
