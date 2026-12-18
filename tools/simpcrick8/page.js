/*
 * SimpCrick8 portfolio page (simpcrick8.html).
 * game/ and components/ are copies of the game's own files from github.com/Shubh07-Cs/simpcrick8,
 * except game/storage.js (a stand-in) and, in components/PitchView.jsx, the `keys` prop and the lines marked PORTFOLIO.
 * Rebuild after changes:  npm --prefix tools run build:simpcrick8
 */
import PitchView, { ballHeight } from "./components/PitchView.jsx";
import { mount, setPitchVisible } from "./shim.js";
import { setSound } from "./game/storage.js";
import { sfx } from "./game/audio.js";
import { teamById } from "./game/teams.js";
import { encodeChallenge } from "./game/friends.js";
import {
  DIFFICULTY, DELIVERY_NAMES, ZONE_LABEL, matchRules, makeTarget, randomField, attackFor, bowlerForOver,
  createDelivery, ballLineAt, autoShot, seededRng, calloutFor, commentary,
} from "./game/engine.js";

const $ = (id) => document.getElementById(id);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const me = teamById("tigers");
const them = teamById("kings");

/* ================= the playable pitch ================= */
const stage = $("stage");
const START_POWER = { runs: 0, balls: 0, wkts: 0, log: [], power: 0, superNext: false };
let mode = "demo"; // demo | match | practice | over
let difficulty = "easy";
let game = { ...START_POWER };
let loft = false;
let sound = false;
let paused = false;
let inView = true;
let run = 0; // raised on every start or exit, so old timers do nothing

const pitch = mount(PitchView, $("pitch"), {
  difficulty, batter: me, bowler: them, paused: reduceMotion, hints: false, keys: false, auto: true, timingRing: true,
  loftMode: false, look: {}, onToggleLoft: () => setLoft(!loft), onRelease, onResolve, onDone,
});
pitch.el.tabIndex = -1;

const later = (fn, ms) => {
  const r = run;
  setTimeout(() => r === run && fn(), ms);
};
const playing = () => mode === "match" || mode === "practice";

function setMode(next) {
  mode = next;
  stage.dataset.mode = next;
  $("intro").inert = next !== "demo";
  $("topbar").inert = next !== "demo";
  $("hud").hidden = next !== "match";
  $("controls").hidden = !playing();
  $("exit").hidden = next === "demo";
  $("card").hidden = next !== "over";
  pitch.set({ keys: playing(), hints: playing(), auto: next === "demo", loftMode: loft && playing() });
  setPaused(false);
}

function setPaused(p) {
  paused = p && playing();
  $("resume").hidden = !paused;
  pitch.set({ paused: paused || (reduceMotion && mode === "demo") });
}

function setLoft(on) {
  loft = on;
  $("loft").setAttribute("aria-pressed", String(on));
  $("loft").textContent = on ? "Loft on" : "Loft off";
  pitch.set({ loftMode: on });
}

// ---- demo: the game bats for itself behind the intro ----
function demoBall() {
  if (mode !== "demo" || reduceMotion) return;
  if (!inView || document.hidden) return later(demoBall, 1500);
  const d = createDelivery("easy", { bowler: "pace" });
  d.field = {};
  pitch.api.bowl(d);
}

// ---- a six-ball chase, or one practice ball ----
function startMatch() {
  run += 1;
  const rules = matchRules(difficulty, 1);
  const kind = Math.random() < 0.5 ? "pace" : "spin";
  const style = bowlerForOver(attackFor(them.id), kind, 0, 1);
  game = { ...START_POWER, log: [], rules, kind, style, target: makeTarget(difficulty, rules.balls), field: randomField(difficulty, Math.random, style.fieldBias) };
  begin("match");
  $("line").textContent = `${style.icon} ${style.name}: ${style.blurb.toLowerCase()}.`;
  drawHud();
  later(bowlMatchBall, 1000);
}
function bowlMatchBall() {
  const d = createDelivery(difficulty, { bowler: game.kind, mix: game.style.mix, superBall: game.superNext, speed: game.style.speedMult });
  d.field = game.field;
  pitch.api.bowl(d);
}
function startPractice(type) {
  run += 1;
  game = { ...START_POWER, log: [], practice: type };
  begin("practice");
  $("line").textContent = `Practice: ${DELIVERY_NAMES[type].replace("!", "")}`;
  later(() => {
    const d = createDelivery(difficulty, { bowler: SPIN.includes(type) ? "spin" : "pace", type });
    d.field = {};
    pitch.api.bowl(d);
  }, 900);
}
function begin(next) {
  pitch.set({ difficulty, timingRing: DIFFICULTY[difficulty].timingRing });
  $("callout").textContent = "";
  $("timing").textContent = "";
  setMode(next);
  stage.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  pitch.el.focus({ preventScroll: true }); // arrow keys go to the bat
}
function exit() {
  run += 1;
  pitch.set({ difficulty: "easy", timingRing: true });
  setMode("demo");
  later(demoBall, 900);
  $("play").focus({ preventScroll: true });
}

function onRelease(d) {
  if (mode === "demo") later(() => pitch.api.press("straight", 0), d.travel - 12);
}
function onResolve(res, judged, d) {
  if (mode === "demo") return;
  const c = calloutFor(res, judged, d.superBall);
  const out = $("callout");
  out.replaceChildren();
  out.dataset.tone = c.tone;
  const big = document.createElement("strong");
  big.textContent = c.title;
  out.append(big);
  if (c.sub) out.append(Object.assign(document.createElement("span"), { textContent: c.sub }));
  out.classList.remove("pop");
  void out.offsetWidth;
  out.classList.add("pop");
  if (judged) {
    const ms = Math.round(Math.abs(judged.diff));
    $("timing").textContent = `${judged.grade} · ${ms} ms ${judged.early ? "early" : "late"}`;
  } else $("timing").textContent = "No shot played";
  $("line").textContent = commentary(res, d);
  if (mode !== "match") return;

  game.runs += res.runs;
  game.balls += 1;
  if (res.out) game.wkts += 1;
  game.log.push(res.out ? "W" : res.runs === 0 ? "•" : String(res.runs));
  // same power meter rules as the game
  let p = d.superBall ? 0 : game.power;
  if (res.kind === "six") p += 30;
  else if (res.kind === "four") p += 22;
  if (judged?.grade === "perfect") p += 5;
  if (res.out) p = Math.max(0, p - 30);
  game.superNext = !d.superBall && p >= 100;
  game.power = Math.min(100, p);
  drawHud();
}
function onDone() {
  if (mode === "demo") return later(demoBall, 900);
  if (mode === "practice") return finish();
  const over = game.runs >= game.target || game.balls >= game.rules.balls || game.wkts >= game.rules.wickets;
  if (over) finish();
  else later(bowlMatchBall, 450);
}
function finish() {
  const practice = mode === "practice";
  const won = !practice && game.runs >= game.target;
  $("card-title").textContent = practice ? DELIVERY_NAMES[game.practice].replace("!", "") : won ? "You won!" : game.target - game.runs <= 4 ? "So close!" : "Bowled you over";
  const short = game.target - game.runs;
  $("card-text").textContent = practice
    ? `${$("line").textContent.replace(/[.!]?$/, ".")} Face it again, or chase a target.`
    : won
      ? `${game.runs}/${game.wkts}. Chased ${game.target} with ${left(game.rules.balls - game.balls)} to spare.`
      : `${game.runs}/${game.wkts}. ${short} run${short === 1 ? "" : "s"} short of ${game.target}.`;
  $("again").textContent = practice ? "Face it again" : "Play again";
  $("again").onclick = () => (practice ? startPractice(game.practice) : startMatch());
  $("card-match").hidden = !practice;
  if (!practice) won ? sfx.win() : sfx.lose();
  setMode("over");
  $("again").focus({ preventScroll: true });
}
const left = (n) => `${n} ball${n === 1 ? "" : "s"}`;

function drawHud() {
  const { rules, runs, balls, wkts, target, log, power, superNext } = game;
  $("score").textContent = `${runs}/${wkts}`;
  const need = Math.max(0, target - runs);
  $("need").textContent = need ? `Need ${need} from ${left(rules.balls - balls)}` : "Target reached";
  $("balls").replaceChildren(...Array.from({ length: rules.balls }, (_, i) => {
    const li = document.createElement("li");
    li.textContent = log[i] ?? "";
    if (log[i] === "W") li.className = "w";
    else if (log[i] === "4" || log[i] === "6") li.className = "b";
    return li;
  }));
  $("power").style.setProperty("--p", power / 100);
  $("power-label").textContent = superNext ? "Super Ball next!" : "Power";
}

$("play").addEventListener("click", startMatch);
$("card-match").addEventListener("click", startMatch);
$("exit").addEventListener("click", exit);
$("resume").addEventListener("click", () => { setPaused(false); pitch.el.focus({ preventScroll: true }); });
$("loft").addEventListener("pointerdown", (e) => e.preventDefault()); // keep the arrow keys on the pitch
$("loft").addEventListener("click", () => setLoft(!loft));
$("sound").addEventListener("click", () => {
  sound = !sound;
  setSound(sound);
  if (sound) { sfx.unlock(); sfx.click(); }
  $("sound").setAttribute("aria-pressed", String(sound));
  $("sound").textContent = sound ? "Sound on" : "Sound off";
  if (playing()) pitch.el.focus({ preventScroll: true });
});
document.querySelectorAll("input[name=difficulty]").forEach((r) => {
  r.addEventListener("change", () => { difficulty = r.value; });
  if (r.checked) difficulty = r.value; // the browser may restore an earlier choice
});
document.querySelectorAll("[data-aim]").forEach((b) => {
  b.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    pitch.api.press(b.dataset.aim, e.clientY);
    pitch.api.release();
  });
  b.addEventListener("click", (e) => {
    if (e.detail === 0) { pitch.api.press(b.dataset.aim, 0); pitch.api.release(); } // keyboard
  });
});

new IntersectionObserver(([e]) => {
  inView = e.isIntersecting;
  setPitchVisible(inView);
}).observe(stage);
new IntersectionObserver(([e]) => { if (e.intersectionRatio < 0.5 && e.boundingClientRect.top < 0) setPaused(true); }, { threshold: 0.5 }).observe(stage);
document.addEventListener("visibilitychange", () => document.hidden && setPaused(true));

setMode("demo");
later(demoBall, 700);

/* ================= delivery lab ================= */
const NOTES = {
  good: "The stock ball. It lands on a length and comes on at a normal pace.",
  outswing: "Curves to the right through the air. Wait for it.",
  inswing: "Curves back to the left through the air.",
  yorker: "Lands right at your feet. Loft it badly and you're bowled.",
  bouncer: "Pitches short and climbs. Hit it along the ground and you may top-edge it.",
  slower: "Same action, much later arrival. It's built to make you swing early.",
  wide: "Short with room on the right.",
  fulltoss: "Never bounces. The timing window is 40% wider, so cash in.",
  offbreak: "Pitches on the right and turns left.",
  legbreak: "Pitches on the left and turns right.",
  googly: "Comes out like a leg-break, then turns the other way.",
  topspin: "Holds its line but jumps off the pitch.",
  armball: "The one that doesn't turn. It skids on faster.",
  flighted: "Tossed up high and slow, landing close to you.",
};
const PACE = ["good", "outswing", "inswing", "yorker", "bouncer", "slower", "wide", "fulltoss"];
const SPIN = ["offbreak", "legbreak", "googly", "topspin", "armball", "flighted"];
let labType = "googly";

function showDelivery(type) {
  labType = type;
  const spin = SPIN.includes(type);
  const d = createDelivery("medium", { bowler: spin ? "spin" : "pace", type, rng: seededRng(`lab-${type}`) });
  const x = (u) => 40 + u * 540;
  const side = (u) => 170 - Math.max(0, ballHeight(d, u)) * 0.85;
  const top = (u) => 262 + ballLineAt(d, u) * 1.5;
  const steps = Array.from({ length: 61 }, (_, i) => (i / 60) * 1.04);
  const path = (fn) => steps.map((u, i) => `${i ? "L" : "M"}${x(u).toFixed(1)} ${fn(u).toFixed(1)}`).join("");
  const bounces = d.bounceAt <= 1;
  const ball = (fn) => `<circle r="8" class="ball"${reduceMotion ? ` cx="${x(1)}" cy="${fn(1)}"` : ""}>${reduceMotion ? "" : `<animateMotion dur="${Math.round(d.travel * 1.04)}ms" repeatCount="indefinite" path="${path(fn)}"/>`}</circle>`;
  $("lab-view").innerHTML = `
    <rect x="20" y="170" width="600" height="10" rx="3" class="ground"/>
    <rect x="20" y="206" width="600" height="112" rx="10" class="strip"/>
    <path d="M${x(1)} 60V322" class="bat-line"/>
    <path d="M590 170V112M598 170V112M606 170V112" class="stumps"/><path d="M590 262h16" class="stumps"/>
    ${bounces ? `<ellipse cx="${x(d.bounceAt)}" cy="171" rx="13" ry="4" class="bounce"/><circle cx="${x(d.bounceAt)}" cy="${top(d.bounceAt)}" r="9" class="bounce"/>` : ""}
    <path d="${path(side)}" class="track"/><path d="${path(top)}" class="track"/>${ball(side)}${ball(top)}
    <text x="30" y="36">Side on</text><text x="30" y="226">From above</text><text x="${x(1)}" y="50" text-anchor="middle">Bat</text>`;
  const best = autoShot(d);
  $("lab-name").textContent = DELIVERY_NAMES[type].replace("!", "");
  $("lab-note").textContent = NOTES[type];
  $("lab-kind").textContent = spin ? "Spin" : "Pace";
  $("lab-time").textContent = `${(d.travel / 1000).toFixed(2)} s`;
  $("lab-shot").textContent = `${ZONE_LABEL[best.aim]}, ${best.shot === "loft" ? "in the air" : "along the ground"}`;
  document.querySelectorAll("[data-ball]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.ball === type)));
}
for (const [id, list] of [["lab-pace", PACE], ["lab-spin", SPIN]]) {
  $(id).append(...list.map((type) => {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.ball = type;
    b.textContent = DELIVERY_NAMES[type].replace("!", "");
    b.addEventListener("click", () => showDelivery(type));
    return b;
  }));
}
$("lab-face").addEventListener("click", () => startPractice(labType));
showDelivery(labType);

/* ================= timing windows, to scale ================= */
const MAX_MS = DIFFICULTY.easy.windows.edge;
$("windows").append(...Object.values(DIFFICULTY).map((d) => {
  const row = document.createElement("div");
  row.className = "window-row";
  const w = d.windows;
  row.innerHTML = `<h3>${d.label}</h3><div class="window-bar" role="img" aria-label="Perfect within ${w.perfect} milliseconds, great ${w.great}, good ${w.good}, edge ${w.edge}">${
    ["edge", "good", "great", "perfect"].map((g) => `<i class="${g}" style="width:${(w[g] / MAX_MS) * 100}%"></i>`).join("")
  }</div><p><b>±${w.perfect} ms</b> for perfect</p>`;
  return row;
}));

/* ================= an 11-character match ================= */
$("code").textContent = encodeChallenge({ seed: 7351942, difficulty: "hard", overs: 2, runs: 46, wkts: 1, team: "tigers", opp: "kings" });

/* ================= next / previous ================= */
const list = window.PROJECTS;
const at = list.findIndex((p) => p.id === "simpcrick8");
const next = list[(at + 1) % list.length];
const prev = list[(at - 1 + list.length) % list.length];
$("step").textContent = `Step ${String(at + 1).padStart(2, "0")} / ${list.length}`;
document.querySelectorAll("[data-back]").forEach((a) => { a.href = `index.html#step-${at}`; });
$("next").href = next.url;
$("next-name").textContent = next.title;
$("prev").href = prev.url;
$("prev-name").textContent = prev.title;
