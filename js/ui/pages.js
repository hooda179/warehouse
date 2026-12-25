const match = (s) => String(s).toLowerCase().includes($("q").value.trim().toLowerCase());
function counts() {
  const c = {};
  parts.forEach((p) => (c[p.category] = (c[p.category] || 0) + 1));
  return Object.entries(c).sort((a, b) => b[1] - a[1]);
}
function stock() {
  const list = parts.filter(
    (p) => match(p.id + " " + p.name) && (!cat || p.category === cat) && (!stat || p.status === stat),
  );
  const total = Math.max(1, Math.ceil(list.length / size));
  pg = Math.min(pg, total - 1);
  const rows = list
    .slice(pg * size, pg * size + size)
    .map((p) =>
      tr([
        esc(p.name),
        esc(p.category),
        p.stock,
        p.min,
        `<span class="pill ${ST[p.status][0]}">${ST[p.status][1]}</span>`,
        `<button class="btn" data-view="${parts.indexOf(p)}">👁</button>`,
      ]),
    );
  const filters = `<span>${select(
    "cat",
    "كل التصنيفات",
    counts().map(([k]) => [k, k]),
    cat,
  )} ${select(
    "stat",
    "كل الحالات",
    Object.entries(ST).map(([k, v]) => [k, v[1]]),
    stat,
  )}</span>`;
  return box(
    "📦 رصيد المخزن",
    table(["اسم الصنف", "التصنيف", "الرصيد الحالي", "الحد الأدنى", "الحالة", "إجراءات"], rows) +
      `<div class="pager"><span>${list.length} صنف | صفحة ${pg + 1} من ${total} &nbsp; عدد الصفوف: <select id="size">${[10, 25, 50, 100, 200].map((n) => `<option${n === size ? " selected" : ""}>${n}</option>`).join("")}</select></span><span><button class="btn" data-pg="-1">السابق</button> <button class="btn" data-pg="1">التالي</button></span></div>`,
    filters,
  );
}
function render() {
  $("nav").innerHTML = PAGES.map(
    (t, i) => `<button data-page="${i}" class="${i == page ? "on" : ""}">${t}</button>`,
  ).join("");
  const count = (s) => parts.filter((p) => p.status === s).length;
  const card = (t, v, icon, color, bg, left) =>
    `<div class="stat" style="background:${bg};color:${color}"><i style="grid-column:${left ? 3 : 1}">${icon}</i><div style="grid-column:2;grid-row:1">${t}<b>${v}</b></div></div>`;
  let h = "";
  if (page == 0)
    h = `<div class="cards">${card("إجمالي الأصناف", parts.length, "📦", "#0b1f4d", "#d9f5f1", 1)}${card("أصناف نفد مخزونها", count("out"), "✖", "#c40f2e", "#f0e2f8")}${card("أصناف وصلت للحد الأدنى", count("low"), "▲", "#a80d24", "#ffe1e4")}</div>${stock()}<div class="two">${box("📊 توزيع الأصناف حسب النوع", chart(4))}${box(
      "🕘 آخر حركات المخزن",
      table(
        ["النوع", "الصنف", "التاريخ", "الوقت", "المستخدم"],
        moves
          .slice(0, 4)
          .map((m) =>
            tr([
              esc(m.kind),
              esc(m.name),
              esc(m.date.slice(0, 10)),
              hm(m.created_at),
              esc((m.created_by || "-").split("@")[0]),
            ]),
          ),
      ),
    )}</div>`;
  else if (page == 1) h = stock();
  else if (page < 5)
    h =
      (canAdd() && page < 4 ? addForm(KIND[page]) : "") +
      box(
        PAGES[page],
        table(
          hide(["التاريخ", "الوقت", "الصنف", "الكمية", "المستلم / العامل", "المستخدم"]),
          mv().map((m) =>
            tr(
              hide([
                esc(m.date.slice(0, 10)),
                hm(m.created_at),
                esc(m.name),
                m.quantity,
                esc(m.person),
                esc((m.created_by || "-").split("@")[0]),
              ]),
            ),
          ),
        ),
        mvBar(),
      );
  else
    h = box("📊 عدد الأصناف في كل تصنيف", chart(), `<button class="btn" id="csv">تصدير الأرصدة CSV</button>`);
  const F = ["f_name", "f_qty", "f_person"],
    keep = F.map((i) => $(i)?.value);
  $("view").innerHTML = h;
  F.forEach((i, n) => {
    if ($(i) && keep[n]) $(i).value = keep[n];
  });
}
const hide = (a) => (page == 2 ? a.filter((_, i) => i != 4) : a);
const mv = () =>
  moves.filter(
    (m) =>
      m.kind === KIND[page] &&
      match(m.name) &&
      (!df || m.date.slice(0, 10) >= df) &&
      (!dt || m.date.slice(0, 10) <= dt),
  );
const mvBar = () => {
  const r = mv(),
    q = $("q").value.trim();
  return `<span>من <input type="date" id="df" value="${df}"> إلى <input type="date" id="dt" value="${dt}"> <button class="btn" data-range="today">اليوم</button> <button class="btn" data-range="week">آخر 7 أيام</button> <button class="btn" data-range="month">الشهر</button> <button class="btn" data-range="all">الكل</button></span><span>${r.length} حركة${q ? ` | إجمالي الكمية: ${r.reduce((a, m) => a + (+m.quantity || 0), 0)}` : ""} <button class="btn" id="mcsv">تصدير CSV</button></span>`;
};
const canAdd = () => KEEPERS.map((x) => x.toLowerCase()).includes((session?.user?.email || "").toLowerCase());
