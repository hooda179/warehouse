const table = (head, rows) =>
  `<table><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr>${rows.join("") || `<tr><td colspan="${head.length}">لا توجد بيانات</td></tr>`}</table>`;
const tr = (cells) => `<tr>${cells.map((c) => `<td>${c}</td>`).join("")}</tr>`;
const box = (title, body, extra = "") =>
  `<div class="box"><div class="bar"><span>${title}</span>${extra}</div>${body}</div>`;
const select = (id, first, opts, val) =>
  `<select id="${id}"><option value="">${first}</option>${opts.map(([v, t]) => `<option value="${esc(v)}"${v === val ? " selected" : ""}>${esc(t)}</option>`).join("")}</select>`;
function chart(n) {
  const c = counts().slice(0, n),
    max = c[0]?.[1] || 1,
    col = ["#0f8bff", "#2fc55e", "#ff9d2a", "#8048c8"];
  return c
    .map(
      ([k, v], i) =>
        `<div class="row"><span>${esc(k)}</span><div style="width:${(v / max) * 55}%;background:${col[i % 4]}"></div><b>${v}</b></div>`,
    )
    .join("");
}
const addForm = (kind) =>
  `<div class="box"><div class="bar"><span>➕ إضافة ${kind} جديد</span></div><div class="addf"><input list="names" id="f_name" placeholder="اسم الصنف"><datalist id="names">${parts.map((p) => `<option value="${esc(p.name)}">`).join("")}</datalist><input id="f_qty" type="number" inputmode="decimal" min="0" step="any" placeholder="الكمية">${kind === "وارد" ? "" : `<input id="f_person" placeholder="المستلم / العامل">`}<button class="btn" id="f_save" data-kind="${kind}">حفظ ${kind}</button></div><div id="f_msg" style="margin:0 10px 8px;font-weight:700"></div></div>`;
