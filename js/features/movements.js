async function save(btn) {
  const kind = btn.dataset.kind,
    name = $("f_name").value.trim(),
    qty = +$("f_qty").value,
    person = ($("f_person")?.value || "").trim(),
    m = $("f_msg");
  const p = parts.find((x) => x.name.toLowerCase() === name.toLowerCase());
  if (!p) return (m.textContent = "❌ اختار اسم صنف موجود من القائمة");
  if (!(qty > 0)) return (m.textContent = "❌ اكتب كمية صحيحة");
  if (!person && kind !== "وارد") return (m.textContent = "❌ اكتب اسم المستلم / العامل");
  if (kind === "صادر" && qty > p.stock) return (m.textContent = "❌ الكمية أكبر من الرصيد (" + p.stock + ")");
  btn.disabled = true;
  m.textContent = "جاري الحفظ...";
  try {
    await post("movements", {
      date: new Date().toLocaleDateString("sv-SE"),
      name: p.name,
      kind,
      quantity: qty,
      person,
    });
    ["f_name", "f_qty", "f_person"].forEach((i) => {
      if ($(i)) $(i).value = "";
    });
    await load();
    if ($("f_msg")) $("f_msg").textContent = "✔ تم حفظ " + kind;
  } catch (err) {
    m.textContent = "❌ " + err.message;
    btn.disabled = false;
  }
}
