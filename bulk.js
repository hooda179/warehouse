// جدول الوارد والصادر: أكتر من صنف وحفظ مرة واحدة (كمبيوتر وموبايل).
// لازم يتحمّل بعد mobile.js
(()=>{
document.head.insertAdjacentHTML("beforeend",`<style>
.mv{padding:8px;display:flex;flex-direction:column;gap:8px}
.mvr{display:grid;grid-template-columns:2fr 110px 1fr 44px;gap:6px;align-items:center}
.mvr.noperson{grid-template-columns:2fr 110px 44px}
.mvr input{width:100%;min-width:0}
.mvr .x{border:0;border-radius:8px;background:#ffe1e4;color:#c40f2e;min-height:40px;cursor:pointer}
@media(max-width:760px){
 .mvr,.mvr.noperson{grid-template-columns:1fr 1fr 44px;background:#fff;border:1px solid #dde5f3;border-radius:10px;padding:8px}
 .mvr [data-f=name]{grid-column:1/-1}
 .mvr.noperson [data-f=qty]{grid-column:1/3}
 .mvhead{display:none}
}
</style>`);

const drafts={},msgs={};
let saving=false;
const blank=(name="",person="")=>({name,qty:"",person});
const rowsOf=key=>drafts[key]||=[blank()];

// key: مكان المسودة (نوع الحركة في الكمبيوتر، أو sheet في الموبايل)
function editor(key,kind){
  const out=kind!=="وارد",cls=out?"mvr":"mvr noperson";
  const rows=rowsOf(key).map((r,i)=>`<div class="${cls}" data-i="${i}">
<input id="f_n${i}" data-f="name" list="f_names" placeholder="اسم الصنف" value="${esc(r.name)}">
<input id="f_q${i}" data-f="qty" type="number" inputmode="decimal" min="0" step="any" placeholder="الكمية" value="${esc(r.qty)}">
${out?`<input id="f_p${i}" data-f="person" placeholder="المستلم / العامل" value="${esc(r.person)}">`:""}
<button class="x" data-mv="del" aria-label="حذف الصف">✖</button></div>`).join("");
  return `<div class="mv" data-key="${key}" data-kind="${kind}">
<datalist id="f_names">${parts.map(p=>`<option value="${esc(p.name)}">`).join("")}</datalist>
<div class="${cls} mvhead"><b>اسم الصنف</b><b>الكمية</b>${out?"<b>المستلم</b>":""}<span></span></div>
${rows}
<button class="btn" data-mv="add">➕ إضافة صف</button>
<button class="btn" data-mv="save" style="background:#0bb5a0;color:#fff">حفظ الكل</button>
<b>${esc(msgs[key]||"")}</b></div>`;
}
function redraw(key){
  document.querySelectorAll(`.mv[data-key="${key}"]`).forEach(el=>el.outerHTML=editor(key,el.dataset.kind));
}

async function saveAll(key,kind){
  if(saving) return;
  const say=text=>{msgs[key]=text;redraw(key)};
  const list=[],used={};
  for(const [i,r] of rowsOf(key).entries()){
    const name=r.name.trim(),qty=+r.qty,person=kind==="وارد"?"":r.person.trim(),n=`❌ صف ${i+1}: `;
    if(!name&&!r.qty) continue; // صف فاضي
    const p=parts.find(x=>x.name.toLowerCase()===name.toLowerCase());
    if(!p) return say(n+"اختار اسم صنف موجود من القائمة");
    if(!(qty>0)) return say(n+"اكتب كمية صحيحة");
    if(kind!=="وارد"){
      if(!person) return say(n+"اكتب اسم المستلم / العامل");
      used[p.name]=(used[p.name]||0)+qty;
      if(used[p.name]>p.stock) return say(n+"الكمية أكبر من الرصيد ("+p.stock+")");
    }
    list.push({date:new Date().toLocaleString("sv-SE"),name:p.name,kind,quantity:qty,person});
  }
  if(!list.length) return say("❌ أضف صنف واحد على الأقل");
  saving=true;say("جاري الحفظ...");
  try{
    await post("movements",list); // طلب واحد: كله يتحفظ أو ولا حاجة
    drafts[key]=[blank()];
    await load();
    say(`✔ تم حفظ ${list.length} حركة ${kind}`);
  }catch(e){say("❌ "+e.message+" — راجع آخر الحركات قبل ما تعيد الحفظ")}
  finally{saving=false}
}

// الكمبيوتر: نبدّل فورم الإضافة القديم بالجدول
const oldRender=render;
render=function(){
  // الأحدث الأول: باليوم، وبعدين بوقت الحفظ (مش بنص التاريخ)
  const day=m=>m.date.slice(0,10),at=m=>Date.parse(m.created_at)||0;
  moves.sort((a,b)=>day(b).localeCompare(day(a))||at(b)-at(a));
  oldRender();
  const old=$("view").querySelector(".addf");
  if(old){const kind=KIND[page];old.parentElement.outerHTML=box("➕ إضافة "+kind+" جديد",editor(kind,kind))}
};

// الموبايل: نبدّل خانات شاشة الحركة بالجدول
const sheetKind=()=>$("sheet").querySelector("[data-k].on")?.dataset.k||"صادر";
function patchSheet(p){
  const save=$("s_save");if(!save) return; // مش أمين مخزن
  const old=document.createElement("div");old.style.display="none";
  ["s_name","s_names","s_qty","s_person","s_save","s_msg"].forEach(id=>{if($(id))old.append($(id))});
  const rows=rowsOf("sheet");
  if(p&&!rows.some(r=>r.name===p.name)){
    const empty=rows.find(r=>!r.name&&!r.qty);
    empty?empty.name=p.name:rows.push(blank(p.name,rows.at(-1).person));
  }
  msgs.sheet="";
  const seg=$("sheet").querySelector(".seg");
  seg.insertAdjacentHTML("afterend",editor("sheet",sheetKind()));
  seg.parentElement.append(old);
}

document.addEventListener("input",e=>{
  const row=e.target.closest(".mvr"),f=e.target.dataset.f;
  if(row&&f) rowsOf(row.closest(".mv").dataset.key)[row.dataset.i][f]=e.target.value;
});
document.addEventListener("click",e=>{
  const t=e.target.closest("button");if(!t) return;
  if(t.id==="fab") patchSheet(null);
  else if(t.dataset.item&&!t.closest("#sheet")) patchSheet(parts[t.dataset.item]);
  else if(t.dataset.k){
    const el=$("sheet").querySelector(".mv");
    if(el) el.outerHTML=editor("sheet",t.dataset.k);
  }else if(t.dataset.mv&&!saving){
    const el=t.closest(".mv"),{key,kind}=el.dataset,rows=rowsOf(key);
    if(t.dataset.mv==="save") return saveAll(key,kind);
    if(t.dataset.mv==="add") rows.push(blank("",rows.at(-1).person)); // المستلم من الصف اللي فوق
    else{rows.splice(+t.closest(".mvr").dataset.i,1);if(!rows.length) rows.push(blank())}
    msgs[key]="";redraw(key);
    if(t.dataset.mv==="add") document.querySelector(`.mv[data-key="${key}"] #f_n${rows.length-1}`).focus();
  }
});

if(session&&parts.length) render();
})();
