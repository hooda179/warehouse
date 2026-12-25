async function auth(type, body) {
  const r = await fetch(`${URL_}/auth/v1/token?grant_type=${type}`, {
    method: "POST",
    headers: { apikey: KEY, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw Error(r.status + " " + (await r.text()).slice(0, 160));
  session = await r.json();
  store.set("rt", session.refresh_token);
}
async function all(path, retry = true) {
  let out = [];
  for (let from = 0; ; from += 1000) {
    const r = await fetch(`${URL_}/rest/v1/${path}&limit=1000&offset=${from}`, {
      headers: { apikey: KEY, Authorization: "Bearer " + session.access_token },
    });
    if (r.status == 401 && retry) {
      await auth("refresh_token", { refresh_token: session.refresh_token });
      return all(path, false);
    }
    if (!r.ok) throw Error(r.status + " " + (await r.text()).slice(0, 200));
    const rows = await r.json();
    out = out.concat(rows);
    if (rows.length < 1000) return out;
  }
}
async function load() {
  try {
    if (URL_.includes("PROJECT-REF") || KEY.includes("XXXX"))
      throw Error("لسه ماغيّرتش الرابط والمفتاح في أول السكريبت");
    [parts, moves] = await Promise.all([
      all("parts?select=id,name,category,stock,min&order=seq"),
      all("movements?select=date,name,kind,quantity,person,created_at,created_by&order=date.desc,seq.desc"),
    ]);
    parts.forEach((p) => (p.status = p.stock <= 0 ? "out" : p.min && p.stock <= p.min ? "low" : "in"));
    $("time").textContent = "— آخر تحديث " + new Date().toLocaleTimeString("ar-EG");
    render();
  } catch (e) {
    $("time").textContent = "— تعذّر تحديث البيانات: " + e.message;
  }
}
async function post(path, row, retry = true) {
  const r = await fetch(`${URL_}/rest/v1/${path}`, {
    method: "POST",
    headers: {
      apikey: KEY,
      Authorization: "Bearer " + session.access_token,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(row),
  });
  if (r.status == 401 && retry) {
    await auth("refresh_token", { refresh_token: session.refresh_token });
    return post(path, row, false);
  }
  if (!r.ok) throw Error(r.status + " " + (await r.text()).slice(0, 200));
}
