/* DocuLens project page. Follows the API's steps: score every passage by cosine similarity,
   return the closest five, answer from the top three. Here the vectors are word counts (TF-IDF)
   instead of Gemini embeddings, and each clause is one passage. */
(() => {
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || "", textContent: text ?? "" });

  const POLICY = [
    ["1", "What we cover", [
      ["1.1", "Cover", "We pay for hospital treatment of each insured person, up to ₹5,00,000 for the whole family in each policy year."],
      ["1.2", "Hospital stays", "A stay counts when a doctor advises it and it lasts at least 24 hours in a row."],
      ["1.3", "Day care", "Treatment that needs less than 24 hours, such as dialysis or cataract surgery, is covered as day care."],
    ]],
    ["2", "Limits", [
      ["2.1", "Room rent", "We pay up to ₹5,000 a day for a normal room and ₹10,000 a day for intensive care."],
      ["2.2", "Ambulance", "We pay up to ₹2,500 for an ambulance for each hospital stay."],
      ["2.3", "Before and after", "Tests and medicines are covered for 30 days before a hospital stay and 60 days after it."],
    ]],
    ["3", "Waiting periods", [
      ["3.1", "First 30 days", "Illness is not covered in the first 30 days. Accidents are covered from the first day."],
      ["3.2", "Existing conditions", "A condition you already have when cover starts, such as diabetes or asthma, is covered after 36 months of continuous cover."],
      ["3.3", "Named surgeries", "Cataract, hernia and knee or hip replacement surgery are covered after 24 months. The wait does not apply if an accident made the surgery necessary."],
      ["3.4", "Maternity", "Pregnancy and birth are covered after 24 months, up to ₹50,000 for each birth."],
    ]],
    ["4", "What we don't cover", [
      ["4.1", "Dental and cosmetic", "Dental treatment, glasses and cosmetic surgery are not covered, unless an accident made them necessary."],
      ["4.2", "Risky sports", "Injuries from racing, climbing or professional sport are not covered."],
    ]],
    ["5", "Keeping your cover", [
      ["5.1", "Late renewal", "You can renew up to 30 days late and keep the waiting periods you have served. Treatment during the gap is not covered."],
      ["5.2", "Making a claim", "Tell us within 24 hours of an emergency admission, or 48 hours before a planned one. Send bills within 15 days of leaving hospital."],
      ["5.3", "No-claim bonus", "Your cover grows by 5% for each year without a claim, up to 50%."],
    ]],
  ];
  const NOT_FOUND = "The document does not contain sufficient information to answer this question";
  const SAMPLES = [
    ["Is my knee replacement covered?", "Yes, after 24 months of cover. If an accident made the surgery necessary, there's no wait.", "3.3"],
    ["I already have diabetes. When am I covered?", "After 36 months of continuous cover, because it's a condition you had when the policy started.", "3.2"],
    ["What happens if I renew late?", "You have 30 days to renew and keep the waiting periods you've served. Treatment during the gap isn't covered.", "5.1"],
    ["Will it pay for dental treatment after an accident?", "Yes, if the accident made the treatment necessary. Otherwise dental treatment isn't covered.", "4.1"],
    ["Is my car insured too?", null],
  ];

  /* ---------- search ---------- */
  const STOP = new Set("a about after all also am an and any are as at be been before by can cover covered covers did do does each for from get give has have how i if in insurance insured into is it its long made make many me much my necessary no not of on one or our pay policy so than that the their them there they this to too under up us was we what when where which will with within without would you your happen happens s t m re ve".split(" "));
  const SAME = { operation: "surgery", surgeries: "surgery", baby: "birth", babies: "birth", pregnant: "pregnancy", delivery: "birth", teeth: "dental", tooth: "dental", dentist: "dental", sick: "illness", ill: "illness", icu: "intensive", medicine: "medicine", preexisting: "condition", spectacles: "glasses", skiing: "sport", sports: "sport", claims: "claim" };
  const stem = (w) => { w = SAME[w] || w; return w.length > 4 ? w.replace(/(ations?|ings?|ies|al|ed|es|s|e|y)$/, "") : w; };
  const words = (s) => (s.toLowerCase().replace(/[₹,]/g, "").replace(/[’']/g, " ").match(/[a-z0-9%]+/g) || []).filter((w) => !STOP.has(w)).map(stem);
  const count = (list) => list.reduce((m, w) => m.set(w, (m.get(w) || 0) + 1), new Map());

  const clauses = POLICY.flatMap(([, , list]) => list.map(([ref, title, text]) => ({ ref, title, text, tf: count(words(`${title} ${text}`)) })));
  const idf = (w) => Math.log((1 + clauses.length) / (1 + clauses.filter((c) => c.tf.has(w)).length)) + 1;
  const vector = (tf) => {
    const v = new Map([...tf].map(([w, n]) => [w, n * idf(w)]));
    const size = Math.hypot(...v.values()) || 1;
    for (const [w, n] of v) v.set(w, n / size);
    return v;
  };
  for (const c of clauses) c.vector = vector(c.tf);
  function search(question) {
    const q = vector(count(words(question)));
    return clauses
      .map((c) => ({ ...c, score: [...q].reduce((s, [w, n]) => s + n * (c.vector.get(w) || 0), 0) }))
      .filter((c) => c.score > 0.001)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  }

  /* ---------- the document ---------- */
  const policy = $("policy");
  for (const [no, name, list] of POLICY) {
    policy.append(el("h3", "", `${no}. ${name}`));
    for (const [ref, title, text] of list) {
      const p = el("p", "clause");
      p.id = `c${ref}`;
      p.tabIndex = -1;
      const span = el("span");
      span.append(el("strong", "", `${title}. `), text);
      p.append(el("b", "ref", ref), span);
      policy.append(p);
    }
  }
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function ask(question, sample) {
    const found = search(question);
    const hit = new Map(found.map((c, i) => [c.ref, i]));
    policy.classList.toggle("asked-of", found.length > 0);
    for (const c of clauses) {
      const node = $(`c${c.ref}`);
      node.classList.toggle("lit", hit.has(c.ref) && hit.get(c.ref) < 3);
      node.classList.toggle("near", hit.has(c.ref) && hit.get(c.ref) >= 3);
      node.style.setProperty("--i", hit.get(c.ref) ?? 0);
    }
    const answer = found.length === 0 ? `${NOT_FOUND}.` : sample?.[1];
    $("asked").textContent = question;
    $("answer").hidden = !answer;
    $("answer").textContent = answer || "";
    $("note").textContent = found.length === 0
      ? "Nothing in the policy matches, so nothing lights up. The real API still lists its five closest passages, for you to check."
      : answer ? `From clause ${sample[2]}` : `${found.length === 1 ? "The closest clause is" : "The closest clauses are"} lit up in the policy. The real API would now have Gemini write the answer from the top three.`;
    $("matches").replaceChildren(...found.map((c, i) => {
      const li = el("li", i < 3 ? "lit" : "near");
      const b = el("button");
      b.type = "button";
      b.append(el("b", "", c.ref), el("span", "", c.title), el("em", "", c.score.toFixed(2)));
      b.setAttribute("aria-label", `Go to clause ${c.ref}, ${c.title}. Match ${c.score.toFixed(2)}`);
      b.addEventListener("click", () => {
        const node = $(`c${c.ref}`);
        node.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
        node.focus({ preventScroll: true });
      });
      li.append(b);
      return li;
    }));
    for (const b of $("questions").children) b.setAttribute("aria-pressed", String(b.textContent === question));
    $("json").textContent = JSON.stringify({ answers: [{
      answer: answer ? (found.length ? answer : NOT_FOUND) : "(written by Gemini)",
      clauses: found.slice(0, 2).map((c) => ({ text: `${c.ref} ${c.title}. ${c.text}`, explanation: `Relevance score: ${c.score.toFixed(3)} - …` })),
      decision_rationale: `Answer generated using GEMINI LLM based on 3 most relevant document sections retrieved through semantic vector search.`,
    }] }, null, 2);
  }

  // Bring the result into view: the policy scrolls itself on wide screens, the page scrolls on phones.
  function reveal() {
    const behavior = calm ? "auto" : "smooth";
    const first = policy.querySelector(".lit");
    if (first && policy.scrollHeight > policy.clientHeight + 1)
      policy.scrollTo({ top: first.offsetTop - policy.clientHeight / 2 + first.offsetHeight / 2, behavior });
    const result = $("result");
    if (innerWidth < 960 && result.getBoundingClientRect().bottom > innerHeight) result.scrollIntoView({ block: "center", behavior });
  }

  $("questions").append(...SAMPLES.map((s) => {
    const b = el("button", "", s[0]);
    b.type = "button";
    b.addEventListener("click", () => { ask(s[0], s); reveal(); });
    return b;
  }));
  $("form").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = $("own").value.trim();
    if (!q) { $("own").focus(); return; }
    ask(q, SAMPLES.find((s) => s[0].toLowerCase() === q.toLowerCase()));
    reveal();
  });
  ask(SAMPLES[0][0], SAMPLES[0]);

  /* ---------- the lens over the fine print ---------- */
  const print = $("print");
  for (const layer of print.querySelectorAll(".small"))
    for (let i = 0; i < 2; i++) for (const c of clauses) layer.append(el(c.ref === "3.3" && i === 0 ? "mark" : "span", "", `${c.ref} ${c.title}. ${c.text} `));
  const place = (x, y) => { print.style.setProperty("--x", `${x}px`); print.style.setProperty("--y", `${y}px`); };
  // Rests on the clause the first question needs.
  const rest = () => {
    const box = print.getBoundingClientRect();
    const m = print.querySelector("mark").getClientRects()[1] || print.querySelector("mark").getBoundingClientRect();
    place(Math.min(box.width * 0.62, m.left - box.left + m.width / 2), m.top - box.top + m.height / 2);
  };
  rest();
  document.fonts?.ready.then(rest);
  addEventListener("resize", rest);
  const follow = (e) => { const b = print.getBoundingClientRect(); place(e.clientX - b.left, e.clientY - b.top); };
  print.addEventListener("pointermove", follow);
  print.addEventListener("pointerdown", follow);

  /* ---------- next / previous ---------- */
  const list = window.PROJECTS;
  const at = list.findIndex((p) => p.page === "doculens.html");
  $("step").textContent = `Step ${String(at + 1).padStart(2, "0")} / ${list.length}`;
  document.querySelector("[data-back]").href = `index.html#step-${at}`;
  for (const [id, d] of [["next", 1], ["prev", -1]]) {
    const p = list[(at + d + list.length) % list.length];
    $(id).href = p.url;
    $(`${id}-name`).textContent = p.title;
  }
})();
