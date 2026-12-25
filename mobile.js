// واجهة الموبايل (شاشة حتى 760px). شكل الكمبيوتر لا يتغير.
(()=>{
const mq=matchMedia("(max-width:760px)");
document.head.insertAdjacentHTML("beforeend",`<style>
#mnav,#fab{display:none}
#sheet{position:fixed;inset:0;background:#f2f6fd;z-index:30;overflow:auto}
#sheet header{background:#0b3a6e;color:#fff;padding:14px;justify-content:flex-start}
#sheet .body{padding:14px;display:flex;flex-direction:column;gap:12px}
#sheet input,#sheet .btn{font-size:18px;min-height:50px;width:100%}
.seg{display:flex;gap:8px}.seg .on{background:#0b3a6e;color:#fff}
.card{display:flex;align-items:center;gap:10px;width:100%;background:#fff;border:1px solid #dde5f3;border-radius:12px;padding:10px;margin-top:8px;font:inherit;color:inherit;text-align:right}
.card *{pointer-events:none}.card .grow{flex:1;min-width:0}.card small{display:block;color:#56627f}
@media(max-width:760px){
 #app{padding:0;gap:0;padding-bottom:84px}
 aside{display:none}
 header{background:#0b3a6e;color:#fff;padding:14px;font-size:13px;justify-content:center;text-align:center}
 header h1{font-size:21px}
 #q{width:100%;background:#2a548a;border:0;color:#fff}#q::placeholder{color:#cbd8ee}
 header>div{width:100%}
 #view{padding:0 10px}
 .cards{grid-template-columns:repeat(3,1fr)!important}
 .stat{display:flex;flex-direction:column;justify-content:center;padding:10px 4px;font-size:13px;border:1px solid #0001}
 .stat i{font-size:26px}.stat b{font-size:26px}
 #mnav{display:flex;position:fixed;bottom:0;inset-inline:0;background:#fff;border-top:1px solid #dde5f3;z-index:20;padding-bottom:env(safe-area-inset-bottom)}
 #mnav button{flex:1;border:0;background:none;font:inherit;font-size:11px;color:#7a849c;padding:8px 0}
 #mnav button.on{color:#0b3a6e;font-weight:700}#mnav span{display:block;font-size:22px;pointer-events:none}
 #fab{display:block;position:fixed;left:14px;bottom:80px;z-index:19;background:#0bb5a0;color:#fff;border:0;border-radius:30px;padding:14px 22px;font:700 16px inherit;box-shadow:0 4px 12px #0004}
}
</style>`);
document.body.insertAdjacentHTML("beforeend",`<nav id="mnav"></nav><button id="fab">＋ إضافة حركة</button><div id="sheet" hidden></div>`);
const who=m=>esc((m.created_by||"-").split("@")[0]);
const ago=t=>{if(!t)return"";const n=Math.max(0,Math.round((Date.now()-new Date(t))/6e4));return n<60?`منذ ${n} د`:n<1440?`منذ ${Math.floor(n/60)} س`:new Date(t).toLocaleDateString("ar-EG")};
const card=p=>`<button class="card" data-item="${parts.indexOf(p)}"><span style="font-size:28px">📦</span><span class="grow"><b>${esc(p.name)}</b><small>${esc(p.category)}</small><small>الرصيد الحالي: ${p.stock} | الحد الأدنى: ${p.min}</small></span><span class="pill ${ST[p.status][0]}">${ST[p.status][1]}</span></button>`;

const oldStock=stock,oldRender=render;
stock=function(){
  if(!mq.matches) return oldStock();
  const used={};moves.forEach(m=>{if(m.kind==="صادر")used[m.name]=(used[m.name]||0)+1});
  const list=parts.filter(p=>match(p.id+" "+p.name)&&(!cat||p.category===cat)&&(!stat||p.status===stat)).sort((a,b)=>(used[b.name]||0)-(used[a.name]||0));
  const total=Math.max(1,Math.ceil(list.length/size));pg=Math.max(0,Math.min(pg,total-1));
  return `<div><b>الأصناف الأكثر طلباً / رصيد المخزن</b><div>${select("cat","كل التصنيفات",counts().map(([k])=>[k,k]),cat)} ${select("stat","كل الحالات",Object.entries(ST).map(([k,v])=>[k,v[1]]),stat)}</div>${list.slice(pg*size,pg*size+size).map(card).join("")||"<p>لا توجد أصناف</p>"}<div class="pager"><button class="btn" data-pg="-1">السابق</button><span>${pg+1} من ${total}</span><button class="btn" data-pg="1">التالي</button></div></div>`;
};
render=function(){
  oldRender();
  const tab=(i,icon,t,on)=>`<button ${i===null?'id="mout"':`data-page="${i}"`} class="${on?"on":""}"><span>${icon}</span>${t}</button>`;
  $("mnav").innerHTML=tab(0,"▦","لوحة التحكم",page==0)+tab(1,"📦","الأصناف",page==1)+tab(2,"⇄","الحركات",page>1&&page<5)+tab(5,"📊","التقارير",page==5)+tab(null,"👤","خروج");
  $("fab").hidden=!canAdd();
  if(!mq.matches) return;
  if(page==0){
    const cards=$("view").querySelector(".cards").outerHTML;
    $("view").innerHTML=cards+stock()+box("🕘 آخر حركات المخزن",moves.slice(0,5).map(m=>`<div class="card"><span class="grow"><b>${esc(m.kind)} - ${esc(m.name)}</b><small>الكمية: ${m.quantity} | بواسطة: ${who(m)}</small></span><small>${ago(m.created_at)}</small></div>`).join("")||"<p>لا توجد حركات</p>");
  }else if(page>1&&page<5){
    $("view").querySelector(".addf")?.parentElement.remove();
    $("view").insertAdjacentHTML("afterbegin",`<div class="seg">${[2,3,4].map(i=>`<button class="btn ${page==i?"on":""}" data-page="${i}">${KIND[i]}</button>`).join("")}</div>`);
  }
};

let item=null,kind="صادر";
function openSheet(p){
  item=p;const add=canAdd(),s=$("sheet");
  s.innerHTML=`<header><button class="btn" id="s_close" style="width:auto">→ رجوع</button><b>${add?"إضافة حركة":"تفاصيل الصنف"}</b></header><div class="body">${p?card(p):`<input id="s_name" list="s_names" placeholder="اسم الصنف"><datalist id="s_names">${parts.map(x=>`<option value="${esc(x.name)}">`).join("")}</datalist>`}${add?`<div class="seg"><button class="btn" data-k="وارد">وارد</button><button class="btn" data-k="صادر">صادر</button></div><input id="s_qty" type="number" inputmode="decimal" min="0" step="any" placeholder="الكمية"><input id="s_person" placeholder="المستلم / العامل"><button class="btn" id="s_save" style="background:#0bb5a0;color:#fff">حفظ الحركة</button><b id="s_msg"></b>`:""}${p?`<b>آخر الحركات</b>${moves.filter(m=>m.name===p.name).slice(0,10).map(m=>`<div>${esc(m.date.slice(0,10))} | ${esc(m.kind)} | ${m.quantity} | ${who(m)}</div>`).join("")||"لا توجد"}`:""}</div>`;
  s.hidden=false;s.scrollTop=0;if(add)setKind(kind);
}
function setKind(k){
  kind=k;$("sheet").querySelectorAll("[data-k]").forEach(b=>b.classList.toggle("on",b.dataset.k===k));
  $("s_person").hidden=k==="وارد";
}
async function saveSheet(btn){
  const name=item?item.name:$("s_name").value.trim(),p=parts.find(x=>x.name.toLowerCase()===name.toLowerCase());
  const qty=+$("s_qty").value,person=kind==="وارد"?"":$("s_person").value.trim(),m=$("s_msg");
  if(!p) return m.textContent="❌ اختار اسم صنف موجود من القائمة";
  if(!(qty>0)) return m.textContent="❌ اكتب كمية صحيحة";
  if(kind==="صادر"&&!person) return m.textContent="❌ اكتب اسم المستلم / العامل";
  if(kind==="صادر"&&qty>p.stock) return m.textContent="❌ الكمية أكبر من الرصيد ("+p.stock+")";
  btn.disabled=true;m.textContent="جاري الحفظ...";
  try{
    await post("movements",{date:new Date().toLocaleDateString("sv-SE"),name:p.name,kind,quantity:qty,person});
    await load();
    openSheet(parts.find(x=>x.name===p.name));$("s_msg").textContent="✔ تم حفظ "+kind;
  }catch(e){m.textContent="❌ "+e.message;btn.disabled=false}
}
document.addEventListener("click",e=>{
  const t=e.target.closest("button");if(!t)return;
  if(t.dataset.item&&!t.closest("#sheet"))openSheet(parts[t.dataset.item]);
  else if(t.id==="fab")openSheet(null);
  else if(t.id==="s_close")$("sheet").hidden=true;
  else if(t.dataset.k)setKind(t.dataset.k);
  else if(t.id==="s_save")saveSheet(t);
  else if(t.id==="mout")$("logout").click();
});
mq.addEventListener("change",()=>{if(session)render()});
if(session&&parts.length)render();
})();
