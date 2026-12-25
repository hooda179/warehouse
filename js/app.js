function start() {
  $("login").hidden = true;
  $("app").hidden = false;
  load();
  timer = setInterval(() => {
    if (!document.activeElement?.id?.startsWith("f_")) load();
  }, 30000);
}
$("login").onsubmit = async (e) => {
  e.preventDefault();
  try {
    await auth("password", { email: $("email").value, password: $("pass").value });
    start();
  } catch (err) {
    $("msg").textContent =
      "تعذّر تسجيل الدخول: " +
      (URL_.includes("PROJECT-REF") || KEY.includes("XXXX")
        ? "لسه ماغيّرتش الرابط والمفتاح في أول السكريبت"
        : err.message);
  }
};
$("logout").onclick = () => {
  store.clear();
  location.reload();
};
$("q").oninput = () => {
  pg = 0;
  render();
};
document.onchange = (e) => {
  if (e.target.id == "cat") cat = e.target.value;
  else if (e.target.id == "stat") stat = e.target.value;
  else if (e.target.id == "size") size = +e.target.value;
  else if (e.target.id == "df") df = e.target.value;
  else if (e.target.id == "dt") dt = e.target.value;
  else return;
  pg = 0;
  render();
};
document.onclick = (e) => {
  const d = e.target.dataset;
  if (d.page) {
    page = +d.page;
    pg = 0;
    render();
  }
  if (d.pg) {
    pg = Math.max(0, pg + +d.pg);
    render();
  }
  if (d.view) {
    const p = parts[d.view];
    alert(
      `${p.name}\nالتصنيف: ${p.category}\nالرصيد: ${p.stock}\nالحد الأدنى: ${p.min}\n\nآخر الحركات:\n` +
        (moves
          .filter((m) => m.name.toLowerCase() === p.name.toLowerCase())
          .slice(0, 10)
          .map((m) => `${m.date.slice(0, 10)} | ${m.kind} | ${m.quantity}`)
          .join("\n") || "لا توجد"),
    );
  }
  if (d.range) {
    const t = new Date(),
      f = (x) => x.toLocaleDateString("sv-SE");
    if (d.range == "today") df = dt = f(t);
    else if (d.range == "week") {
      df = f(new Date(t - 6 * 864e5));
      dt = f(t);
    } else if (d.range == "month") {
      df = f(t).slice(0, 8) + "01";
      dt = f(t);
    } else df = dt = "";
    render();
  }
  if (e.target.id == "mcsv")
    dl(`${KIND[page]}-${new Date().toLocaleDateString("sv-SE")}.csv`, [
      hide(["التاريخ", "الوقت", "الصنف", "الكمية", "المستلم / العامل", "المستخدم"]),
      ...mv().map((m) =>
        hide([
          m.date.slice(0, 10),
          hm(m.created_at),
          m.name,
          m.quantity,
          m.person,
          (m.created_by || "-").split("@")[0],
        ]),
      ),
    ]);
  if (e.target.id == "f_save") save(e.target);
  if (e.target.id == "csv")
    dl("stock.csv", [
      ["اسم الصنف", "التصنيف", "الرصيد", "الحد الأدنى"],
      ...parts.map((p) => [p.name, p.category, p.stock, p.min]),
    ]);
};
if (store.get("rt"))
  auth("refresh_token", { refresh_token: store.get("rt") })
    .then(start)
    .catch(() => {});
if ("serviceWorker" in navigator && location.protocol.startsWith("http"))
  navigator.serviceWorker.register("sw.js").catch(() => {});
