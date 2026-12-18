/* Mercy Care HIMS project page. The rules, rates and messages below are copied from the app's source:
   scripts/seed.ts, app/api/admissions, app/api/bills, lib/billing.ts and lib/permissions.ts. */
(() => {
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || "", textContent: text ?? "" });
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, still ? 0 : ms));

  const WARDS = [
    { key: "general", name: "General Ward A", prefix: "GWA", rate: 1500, beds: 8 },
    { key: "sp", name: "Semi-Private B", prefix: "SB", rate: 3000, beds: 4 },
    { key: "pw", name: "Private Wing", prefix: "PW", rate: 5500, beds: 4 },
    { key: "icu", name: "ICU", prefix: "I", rate: 12000, beds: 4 },
  ];
  const START = { "GWA-08": "Cleaning", "PW-04": "Maintenance", "I-01": "Occupied" };

  /* ---------- floor plan ---------- */
  const plan = $("plan");
  const beds = new Map();
  let busy = false;
  let admissions = 1;

  function setBed(no, status) {
    const b = beds.get(no);
    b.status = status;
    b.node.className = `bed ${status.toLowerCase()}`;
    b.node.setAttribute("aria-label", `Bed ${no}, ${status}`);
    b.node.title = status;
  }
  for (const w of WARDS) {
    const room = el("section", `room ${w.key}`);
    const h = el("h3", "", w.name);
    h.append(el("span", "", `₹${w.rate.toLocaleString("en-IN")} a day`));
    const grid = el("div", "beds");
    for (let i = 1; i <= w.beds; i++) {
      const no = `${w.prefix}-${String(i).padStart(2, "0")}`;
      const node = el("button", "bed", no);
      node.type = "button";
      node.addEventListener("click", () => allocate(no));
      beds.set(no, { node });
      setBed(no, START[no] || "Available");
      grid.append(node);
    }
    room.append(h, grid);
    plan.append(room);
  }

  const replies = [...$("log").children];
  function reply(desk, code, text) {
    const li = replies[desk];
    li.className = !code ? "" : code === 201 ? "yes" : "no";
    li.replaceChildren(el("b", "", `Desk ${desk + 1}`), ...(code ? [el("code", "", code)] : []), el("span", "", text));
  }
  const clerks = [$("d1"), $("d2")];
  function walk(i, node, ms) {
    const c = clerks[i];
    c.style.transition = still ? "none" : `transform ${ms}ms cubic-bezier(0.3, 0, 0.2, 1)`;
    if (!node) { c.style.transform = ""; return; }
    const box = node.getBoundingClientRect();
    c.style.transform = "";
    const p = plan.getBoundingClientRect();
    const corridor = c.parentElement;
    const homeX = p.left + plan.clientLeft + corridor.offsetLeft + corridor.offsetWidth / 2 + (i ? 73 : -73);
    const homeY = p.top + plan.clientTop + corridor.offsetTop + corridor.offsetHeight / 2;
    c.style.transform = `translate(${box.left + box.width / 2 + (i ? 14 : -14) - homeX}px, ${box.bottom - 4 - homeY}px)`;
  }

  async function allocate(no) {
    if (busy) return;
    busy = true;
    const bed = beds.get(no);
    const first = Math.random() < 0.5 ? 0 : 1;
    bed.node.classList.add("target");
    reply(0, 0, `Asking for ${no}`);
    reply(1, 0, `Asking for ${no}`);
    walk(first, bed.node, 650);
    walk(1 - first, bed.node, 760);
    await wait(700);
    for (const desk of [first, 1 - first]) {
      if (bed.status === "Available") {
        setBed(no, "Occupied");
        reply(desk, 201, `Admitted as IPD${String(++admissions).padStart(5, "0")}`);
      } else reply(desk, 409, `Bed ${no} is ${bed.status} and cannot be allocated`);
      await wait(450);
    }
    bed.node.classList.remove("target");
    walk(0, null, 600);
    walk(1, null, 600);
    await wait(600);
    busy = false;
  }
  const live = () => $("log").setAttribute("aria-live", "polite"); // quiet until the visitor starts something
  plan.addEventListener("click", live, true);
  $("race").addEventListener("click", () => {
    live();
    const free = [...beds].filter(([, b]) => b.status === "Available");
    if (!free.length) reset();
    allocate(free.length ? free[Math.floor(Math.random() * free.length)][0] : "I-02");
  });
  function reset() {
    if (busy) return;
    beds.forEach((_, no) => setBed(no, START[no] || "Available"));
    [0, 1].forEach((i) => reply(i, 0, "Waiting for a bed"));
  }
  $("reset").addEventListener("click", reset);
  if (!still) setTimeout(() => admissions === 1 && allocate("GWA-03"), 900); // one run on arrival

  /* ---------- bill and discharge ---------- */
  const r2 = (n) => Math.round(n * 100) / 100;
  const inr = (n) => `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const CONSULT = 900;
  const TAX = 5;
  let paid = 0;
  let gone = false;

  $("wards").append(...WARDS.map((w, i) => {
    const label = el("label");
    const input = Object.assign(document.createElement("input"), { type: "radio", name: "ward", value: i, checked: i === 2 });
    label.append(input, el("span", "", w.name));
    return label;
  }));

  function totals() {
    const ward = WARDS[document.querySelector("input[name=ward]:checked").value];
    const days = Number($("days").value);
    const percent = Number($("disc").value);
    const subtotal = r2(CONSULT + days * ward.rate);
    const discount = r2((subtotal * percent) / 100);
    const tax = r2(((subtotal - discount) * TAX) / 100);
    const total = r2(subtotal - discount + tax);
    return { ward, days, percent, subtotal, discount, tax, total, balance: r2(total - paid) };
  }
  function say(kind, text) {
    $("reply").className = `reply ${kind}`;
    $("reply").textContent = text;
  }
  function drawBill() {
    const t = totals();
    const plural = t.days > 1 ? "s" : "";
    $("days-out").textContent = t.days;
    $("disc-out").textContent = `${t.percent}%`;
    const rows = [
      ["Specialist consultation", CONSULT],
      [`${t.ward.name}, ${t.days} day${plural}`, t.days * t.ward.rate],
      ...(t.discount ? [[`Discount ${t.percent}%`, -t.discount]] : []),
      [`Tax ${TAX}%`, t.tax],
      ["Total", t.total, "sum"],
      ["Paid", paid],
      ["Balance", t.balance, "due"],
    ];
    $("lines").replaceChildren(...rows.map(([name, n, cls]) => {
      const d = el("div", cls);
      d.append(el("dt", "", name), el("dd", "", n < 0 ? `−${inr(-n)}` : inr(n)));
      return d;
    }));
    const status = paid <= 0 ? "Unpaid" : t.balance <= 0 ? "Paid" : "Partially Paid";
    $("pay-status").textContent = status;
    $("pay-status").className = `tag ${{ Paid: "paid", "Partially Paid": "part" }[status] || ""}`;
    $("half").disabled = $("full").disabled = gone || t.balance <= 0;
    $("discharge").textContent = gone ? "Admit another patient" : "Discharge patient";
  }
  function pay(amount) {
    paid = r2(paid + amount);
    $("override").hidden = true;
    say("", `Payment of ${inr(amount)} recorded.`);
    drawBill();
  }
  function discharge(reason) {
    const { balance } = totals();
    $("override").hidden = true;
    if (!$("summary").checked) return say("no", "Waiting for the doctor's discharge summary");
    if (balance > 0 && reason === undefined) {
      $("override").hidden = false;
      return say("no", `Discharge blocked: outstanding balance of ₹${balance.toFixed(2)}. Settle the bill or use an Admin override.`);
    }
    if (balance > 0 && reason.trim().length < 10) {
      $("override").hidden = false;
      return say("no", "Provide a reason (min 10 characters) for the override");
    }
    gone = true;
    drawBill();
    say("yes", balance > 0 ? `Discharged with ${inr(balance)} due. The override and its reason are in the audit log.` : "Discharged. The bed is free again.");
  }
  function restart(message) {
    paid = 0;
    gone = false;
    $("override").hidden = true;
    say("", message);
    drawBill();
  }
  $("stay").addEventListener("submit", (e) => e.preventDefault());
  $("stay").addEventListener("input", (e) => {
    if (e.target === $("summary") && !gone) return say("", e.target.checked ? "Summary saved. Reception can finish the discharge." : "Nothing to report yet.");
    restart("Stay changed, so this is a new bill.");
  });
  $("half").addEventListener("click", () => pay(r2(totals().balance / 2)));
  $("full").addEventListener("click", () => pay(totals().balance));
  $("discharge").addEventListener("click", () => {
    if (!gone) return discharge();
    $("summary").checked = false;
    $("reason").value = "";
    restart("New patient admitted.");
  });
  $("force").addEventListener("click", () => discharge($("reason").value));
  $("reason").addEventListener("keydown", (e) => e.key === "Enter" && discharge(e.target.value));
  restart("Press discharge to see what the server says.");

  /* ---------- roles ---------- */
  const ROLES = ["Admin", "Reception", "Doctor", "Nurse", "Billing", "Lab"];
  const POWERS = [
    ["Register patients", "Admin Reception"],
    ["Book appointments", "Admin Reception"],
    ["Write consultations", "Admin Doctor"],
    ["Admit to a bed", "Admin Reception"],
    ["Change bed status", "Admin Nurse"],
    ["See a diagnosis", "Admin Doctor Nurse"],
    ["See bill amounts", "Admin Reception Billing"],
    ["Add lab charges", "Admin Billing Lab"],
    ["Take payments", "Admin Billing"],
    ["Finish a discharge", "Admin Reception"],
    ["Override unpaid dues", "Admin"],
    ["Read the audit log", "Admin"],
  ];
  const ICON = { on: "M5 13l4.5 4.5L19 7", off: "M6 12h12" };
  function showRole(role) {
    const mine = POWERS.filter(([, who]) => who.includes(role)).length;
    $("powers").innerHTML = POWERS.map(([name, who]) => {
      const s = who.includes(role) ? "on" : "off";
      return `<li class="${s}"><svg viewBox="0 0 24 24" role="img" aria-label="${s === "on" ? "Allowed" : "Not allowed"}"><path d="${ICON[s]}"/></svg>${name}</li>`;
    }).join("");
    $("role-count").textContent = `${role} can do ${mine} of these ${POWERS.length}. The server checks every request, whatever the screen shows.`;
    for (const b of $("role-tabs").children) b.setAttribute("aria-pressed", String(b.textContent === role));
  }
  $("role-tabs").append(...ROLES.map((r) => {
    const b = el("button", "", r);
    b.type = "button";
    b.addEventListener("click", () => showRole(r));
    return b;
  }));
  showRole("Reception");

  /* ---------- next / previous ---------- */
  const list = window.PROJECTS;
  const at = list.findIndex((p) => p.page === "hims.html");
  $("step").textContent = `Step ${String(at + 1).padStart(2, "0")} / ${list.length}`;
  document.querySelector("[data-back]").href = `index.html#step-${at}`;
  for (const [id, d] of [["next", 1], ["prev", -1]]) {
    const p = list[(at + d + list.length) % list.length];
    $(id).href = p.url;
    $(`${id}-name`).textContent = p.title;
  }
})();
