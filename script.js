const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
const EDIT=/[?&]edit/.test(location.search),KEY="ak-data-v1";
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let D=null;
if(typeof DATA!=="undefined"){D=JSON.parse(JSON.stringify(DATA));
 if(EDIT)try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.exp&&s.certs)D=s}catch(e){}}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){alert("This browser blocked saving.")}};
const delBtn=(k,i,n)=>EDIT?`<button class="del" data-k="${k}" data-i="${i}" aria-label="Delete ${esc(n)}">×</button>`:"";
function render(){
 if(!D)return;
 ["it","other"].forEach(t=>{const box=document.getElementById("exp-"+t);if(!box)return;
  box.innerHTML=D.exp.map((e,i)=>e.type===t?`<article class="card job tilt ${t}">${delBtn("exp",i,e.role)}<h3>${esc(e.role)}, ${esc(e.org)}</h3><p class="meta">${esc(e.dates)}${e.place?", "+esc(e.place):""}</p>${(e.points||[]).length?`<ul>${e.points.map(p=>`<li>${esc(p)}</li>`).join("")}</ul>`:""}</article>`:"").join("")
   +(EDIT?`<button class="btn add" data-add="exp" data-type="${t}">+ Add experience</button>`:"")});
 const g=document.getElementById("certs");
 if(g){g.innerHTML=D.certs.map((c,i)=>{const ini=(c.title.match(/[A-Z0-9]/g)||["★"]).slice(0,3).join("");
  return `<article class="card cert tilt">${delBtn("certs",i,c.title)}<div class="img">${c.img?`<img src="${esc(c.img)}" alt="${esc(c.title)} certificate" loading="lazy" data-i="${esc(ini)}">`:ini}</div><h3>${esc(c.title)}</h3><p>${esc([c.issuer,c.date].filter(Boolean).join(", "))}${c.id?`<br>ID: ${esc(c.id)}`:""}${/^https?:\/\//.test(c.url)?`<br><a href="${esc(c.url)}" target="_blank" rel="noopener">Verify credential</a>`:""}</p></article>`}).join("")
  +(EDIT?`<button class="btn add" data-add="certs">+ Add certification</button>`:"");
  g.querySelectorAll("img").forEach(im=>im.addEventListener("error",()=>{im.parentNode.textContent=im.dataset.i}))}
}
render();
const FIELDS={exp:[["role","Job title",1],["org","Company",1],["dates","Dates (for example Jan 2025 to Mar 2026)",1],["place","Location"],["points","Highlights (one per line)","a"]],
 certs:[["title","Certificate name",1],["issuer","Issued by"],["date","Date earned"],["id","Credential ID"],["url","Verification link (https://...)"],["img","Image path (for example assets/certs/ceh.jpg)"]]};
function openForm(kind,type){
 const d=document.createElement("dialog");
 d.innerHTML=`<form method="dialog"><h3>${kind==="exp"?"Add experience":"Add certification"}</h3>${FIELDS[kind].map(([n,l,r])=>`<label>${l}${r===1?" *":""}${r==="a"?`<textarea name="${n}" rows="4"></textarea>`:`<input name="${n}" ${r===1?"required":""}>`}</label>`).join("")}<div class="cta"><button class="btn" value="ok">Save</button><button class="btn ghost" value="x" formnovalidate>Cancel</button></div></form>`;
 document.body.append(d);d.showModal();
 d.addEventListener("close",()=>{if(d.returnValue==="ok"){const f=Object.fromEntries(new FormData(d.querySelector("form")));
  if(kind==="exp"){f.type=type;f.points=(f.points||"").split("\n").map(s=>s.trim()).filter(Boolean);D.exp.unshift(f)}else D.certs.unshift(f);
  save();render()}d.remove()});
}
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b||!EDIT)return;
 if(b.dataset.add)openForm(b.dataset.add,b.dataset.type);
 if(b.classList.contains("del")&&confirm("Delete this item?")){D[b.dataset.k].splice(+b.dataset.i,1);save();render()}
 if(b.id==="exp-file"){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["window.DATA="+JSON.stringify(D,null,1)+";\n"],{type:"text/javascript"}));a.download="data.js";a.click()}
 if(b.id==="reset"&&confirm("Discard your edits in this browser?")){localStorage.removeItem(KEY);location.reload()}
});
if(EDIT&&D)document.body.insertAdjacentHTML("beforeend",`<div class="editbar" role="region" aria-label="Edit mode"><span>Edit mode: changes show only in this browser until you publish them.</span><button class="btn" id="exp-file">Export data.js</button><button class="btn ghost" id="reset">Reset</button></div>`);
/* 3D tilt with glare, one listener for every .tilt card (also cards added later) */
let cur;
document.addEventListener("pointermove",e=>{
 const el=e.target.closest&&e.target.closest(".tilt");
 if(cur&&cur!==el)cur.style.transform="";cur=el;
 if(!el||calm||e.pointerType==="touch")return;
 const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
 el.style.transform=`perspective(800px) rotateY(${x*8}deg) rotateX(${-y*8}deg)`;
 el.style.setProperty("--gx",(x+.5)*100+"%");el.style.setProperty("--gy",(y+.5)*100+"%");
});
/* Hero: profile card with an orbiting ring of skills */
const stage=document.querySelector(".stage");
if(stage){
 const orbit=stage.querySelector(".orbit"),card=stage.querySelector(".id"),sc=stage.parentElement;
 const S=[["ServiceNow",0],["Guest Experience",1],["SQL",0],["Team Leadership",1],["Power BI",0],["Event Coordination",1],["Microsoft 365",0],["Client Pitches",1],["Python",0],["Problem Solving",1]];
 orbit.innerHTML=S.map(s=>`<span class="chip${s[1]?" ev":""}">${s[0]}</span>`).join("");
 const chips=[...orbit.children];let a=0,tx=0,ty=0,sx=0,sy=0;
 sc.parentElement.addEventListener("pointermove",e=>{const r=sc.getBoundingClientRect();tx=Math.max(-.7,Math.min(.7,(e.clientX-r.left)/r.width-.5));ty=Math.max(-.7,Math.min(.7,(e.clientY-r.top)/r.height-.5))});
 const frame=()=>{
  sx+=(tx-sx)*.06;sy+=(ty-sy)*.06;if(!calm)a+=.28;
  const R=Math.min(210,sc.clientWidth*.44),rot=a+sx*50;
  card.style.transform=`rotateY(${sx*24}deg) rotateX(${-sy*18}deg)`;
  orbit.style.transform=`rotateX(${-14-sy*14}deg) rotateY(${rot}deg)`;
  chips.forEach((c,i)=>{const th=i*360/chips.length,z=(Math.cos((th+rot)*Math.PI/180)+1)/2;
   c.style.transform=`translate(-50%,-50%) rotateY(${th}deg) translateZ(${R}px) rotateY(${-th-rot}deg) scale(${.8+.2*z})`;c.style.opacity=.3+.7*z});
  if(!calm)requestAnimationFrame(frame)};
 frame();
}
/* About video: show a friendly note if the file is missing or unplayable */
document.querySelectorAll(".vid").forEach(w=>{const v=w.querySelector("video");
 const fail=()=>w.classList.add("fail");
 v.querySelectorAll("source").forEach(s=>s.addEventListener("error",fail));v.addEventListener("error",fail)});
