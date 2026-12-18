/*
 * Live Collaborative Editor project page (collaborative-editor.html).
 * Two real Yjs documents on one page. A short delay stands in for the app's Socket.IO server.
 * Rebuild after changes:  npm --prefix tools run build:editor
 */
import * as Y from "yjs";

const $ = (id) => document.getElementById(id);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const NET = "net"; // marks changes that came from the other person
const DELAY = 140;
const SAMPLE = 'let team = [];\n\nfunction greet(name) {\n  return "Hello, " + name;\n}\n\nteam.map(greet);\n';
// the same eight languages as the app
const LANGUAGES = ["JavaScript", "TypeScript", "Python", "HTML", "CSS", "JSON", "C++", "Java"];

/* ---------- colouring ---------- */
const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const TOKENS = /(\/\/.*|#.*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|`(?:\\.|[^`\\])*`?)|\b(\d+(?:\.\d+)?)\b|\b(const|let|var|function|return|if|else|for|while|class|new|import|from|export|async|await|def|public|static|void|int|true|false|null)\b|([A-Za-z_$][\w$]*)(?=\()/g;
function paint(text) {
  let out = "";
  let at = 0;
  for (const m of text.matchAll(TOKENS)) {
    out += escape(text.slice(at, m.index));
    const kind = ["c", "s", "n", "k", "f"][m.slice(1).findIndex((x) => x !== undefined)];
    out += `<i class="${kind}">${escape(m[0])}</i>`;
    at = m.index + m[0].length;
  }
  return out + escape(text.slice(at)) + "\n";
}

/* ---------- one person's editor ---------- */
class Person {
  constructor(key, name) {
    this.name = name;
    this.root = $(key);
    this.area = this.root.querySelector("textarea");
    this.code = this.root.querySelector("code");
    this.lines = this.root.querySelector(".nums");
    this.flag = this.root.querySelector(".peer");
    this.select = this.root.querySelector("select");
    this.select.append(...LANGUAGES.map((l) => new Option(l)));
    this.area.addEventListener("input", () => this.typed());
    this.area.addEventListener("scroll", () => this.scrolled());
    for (const e of ["keyup", "pointerup", "focus"]) this.area.addEventListener(e, () => this.moved());
    this.area.addEventListener("keydown", (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k !== "z" && k !== "y") return;
      e.preventDefault();
      k === "y" || e.shiftKey ? this.undo.redo() : this.undo.undo();
    });
    this.select.addEventListener("change", () => this.meta.set("language", this.select.value));
  }
  load(seed) {
    this.doc?.destroy();
    this.doc = new Y.Doc();
    Y.applyUpdate(this.doc, seed, NET);
    this.text = this.doc.getText("monaco"); // same names as the app
    this.meta = this.doc.getMap("metadata");
    this.undo = new Y.UndoManager(this.text, { trackedOrigins: new Set([this]) });
    this.queue = 0;
    this.caret = null;
    this.doc.on("update", (u, origin) => origin !== NET && send(this, u));
    this.text.observe((_, tr) => this.draw(tr.origin));
    this.meta.observe(() => this.drawLanguage());
    this.draw();
    this.drawLanguage();
  }
  /** Turn a textarea edit into the smallest insert and delete. */
  typed() {
    const before = this.text.toString();
    const after = this.area.value;
    const end = this.area.selectionStart;
    const most = Math.min(before.length, after.length);
    let a = 0;
    while (a < most && a < end && before[a] === after[a]) a++;
    let b = 0;
    while (b < most - a && before[before.length - 1 - b] === after[after.length - 1 - b]) b++;
    this.doc.transact(() => {
      if (before.length - a - b) this.text.delete(a, before.length - a - b);
      if (after.length - a - b) this.text.insert(a, after.slice(a, after.length - b));
    }, this);
    this.moved();
  }
  moved() { this.mark(this.area.selectionStart); }
  mark(index) {
    this.caret = Y.relativePositionToJSON(Y.createRelativePositionFromTypeIndex(this.text, index));
    share(this);
  }
  draw(origin) {
    const value = this.text.toString();
    if (this.area.value !== value) {
      // keep this person's own cursor in place while the other person types
      const keep = [this.area.selectionStart, this.area.selectionEnd].map((i) => shift(this.area.value, value, i));
      const top = this.area.scrollTop;
      this.area.value = value;
      if (origin === NET || document.activeElement !== this.area) this.area.setSelectionRange(...keep);
      this.area.scrollTop = top;
    }
    this.code.innerHTML = paint(value);
    this.lines.textContent = Array.from({ length: value.split("\n").length }, (_, i) => i + 1).join("\n");
    drawPeers();
    status();
  }
  drawLanguage() { this.select.value = this.meta.get("language") || LANGUAGES[0]; }
  scrolled() {
    const t = `translate(${-this.area.scrollLeft}px, ${-this.area.scrollTop}px)`;
    this.code.parentElement.style.transform = t;
    this.lines.style.transform = `translateY(${-this.area.scrollTop}px)`;
  }
}
function shift(from, to, i) {
  let a = 0;
  while (a < from.length && a < to.length && from[a] === to[a]) a++;
  let b = 0;
  while (b < Math.min(from.length, to.length) - a && from[from.length - 1 - b] === to[to.length - 1 - b]) b++;
  if (i <= a) return i;
  return i >= from.length - b ? i + to.length - from.length : Math.min(i, to.length - b);
}

/* ---------- the connection ---------- */
const asha = new Person("asha", "Asha");
const ravi = new Person("ravi", "Ravi");
const people = [asha, ravi];
const other = (p) => (p === asha ? ravi : asha);
let online = true;
let flying = 0;
let round = 0; // raised on reset, so late messages are dropped
let lastBytes = 0;

function deliver(to, update) {
  const r = round;
  flying++;
  $("wire").classList.add("busy");
  setTimeout(() => {
    if (r !== round) return;
    flying--;
    Y.applyUpdate(to.doc, update, NET);
    if (!flying) $("wire").classList.remove("busy");
    status();
  }, DELAY);
}
function send(from, update) {
  if (online) {
    lastBytes = update.length;
    deliver(other(from), update);
  } else from.queue++;
  status();
}
function connect(on) {
  if (online === on) return;
  online = on;
  if (on) {
    // like the app's sync step: send only what the other side is missing
    const missing = people.map((p) => Y.encodeStateAsUpdate(p.doc, Y.encodeStateVector(other(p).doc)));
    lastBytes = missing[0].length + missing[1].length;
    people.forEach((p, i) => {
      p.queue = 0;
      deliver(other(p), missing[i]);
      share(p);
    });
  }
  status();
  drawPeers();
}
function share(p) {
  if (!online) return;
  p.shown = p.caret;
  setTimeout(drawPeers, DELAY);
}
/** Draw the other person's cursor and name. */
function drawPeers() {
  for (const p of people) {
    const who = other(p);
    const at = who.shown && p.doc && Y.createAbsolutePositionFromRelativePosition(Y.createRelativePositionFromJSON(who.shown), p.doc);
    p.flag.hidden = !at || !online;
    if (!at) continue;
    const before = p.text.toString().slice(0, at.index).split("\n");
    p.flag.style.setProperty("--x", before.at(-1).length);
    p.flag.style.setProperty("--y", before.length - 1);
  }
}
function status() {
  if (!asha.doc || !ravi.doc) return;
  const same = asha.text.toString() === ravi.text.toString();
  const s = !online ? "off" : flying || !same ? "moving" : "same";
  $("lab").dataset.state = s;
  const waiting = people.filter((p) => p.queue).map((p) => `${p.name} has ${p.queue} change${p.queue > 1 ? "s" : ""} waiting`);
  $("status").textContent = s === "off" ? (waiting.length ? `Offline. ${waiting.join(", ")}.` : "Offline. Type in both editors.") : s === "moving" ? "Syncing…" : "Both copies match.";
  $("bytes").textContent = lastBytes && online ? `Last update: ${lastBytes} bytes` : "";
  $("cut").textContent = online ? "Cut the connection" : "Reconnect";
  $("cut").setAttribute("aria-pressed", String(!online));
}
function reset() {
  round++;
  flying = 0;
  lastBytes = 0;
  online = true;
  $("wire").classList.remove("busy");
  const first = new Y.Doc();
  first.getText("monaco").insert(0, SAMPLE);
  const seed = Y.encodeStateAsUpdate(first);
  people.forEach((p) => { p.shown = null; });
  people.forEach((p) => p.load(seed));
  status();
}

/* ---------- typing on their own ---------- */
let scene = 0; // raised when a visitor takes over
async function type(person, index, words, pace) {
  const mine = scene;
  let at = Y.createRelativePositionFromTypeIndex(person.text, index, -1);
  for (const ch of still ? [words] : words) {
    if (mine !== scene) return;
    const i = Y.createAbsolutePositionFromRelativePosition(at, person.doc).index;
    person.doc.transact(() => person.text.insert(i, ch), person);
    at = Y.createRelativePositionFromTypeIndex(person.text, i + ch.length, -1);
    person.mark(i + ch.length);
    if (!still) await wait(pace + Math.random() * pace);
  }
}
async function duet() {
  const mine = ++scene;
  await wait(900);
  if (mine !== scene) return;
  await Promise.all([
    type(asha, 0, "// our greeting script\n", 55),
    type(ravi, ravi.text.length, "\n// shared with everyone in the room\n", 45),
  ]);
}
async function clash() {
  const mine = ++scene;
  reset();
  connect(false);
  const spot = SAMPLE.indexOf("]");
  await Promise.all([type(asha, spot, '"Asha", ', 110), type(ravi, spot, '"Ravi", ', 130)]);
  await wait(still ? 600 : 1300);
  if (mine === scene) connect(true);
}
$("cut").addEventListener("click", () => { scene++; connect(!online); });
$("clash").addEventListener("click", clash);
$("reset").addEventListener("click", () => { scene++; reset(); });
for (const p of people) p.root.addEventListener("pointerdown", () => { scene++; });
for (const p of people) p.area.addEventListener("keydown", () => { scene++; });

reset();
if (!still) {
  const seen = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    seen.disconnect();
    if (!scene) duet();
  }, { threshold: 0.4 });
  seen.observe($("lab"));
}

/* ---------- same two edits, two ways of saving ---------- */
{
  const start = "const price = 10;";
  const a = new Y.Doc();
  const b = new Y.Doc();
  a.getText("t").insert(0, start);
  Y.applyUpdate(b, Y.encodeStateAsUpdate(a));
  const edit = (d, from, to) => {
    const t = d.getText("t");
    const i = t.toString().indexOf(from);
    d.transact(() => { t.delete(i, from.length); t.insert(i, to); });
  };
  edit(a, "10", "25");
  edit(b, "price", "total");
  $("edit-a").innerHTML = paint(a.getText("t").toString());
  $("edit-b").innerHTML = $("last").innerHTML = paint(b.getText("t").toString());
  Y.applyUpdate(a, Y.encodeStateAsUpdate(b));
  $("merged").innerHTML = paint(a.getText("t").toString());
}

/* ---------- page furniture ---------- */
const gutter = $("gutter");
gutter.textContent = Array.from({ length: 400 }, (_, i) => i + 1).join("\n");
const list = window.PROJECTS;
const at = list.findIndex((p) => p.page === "collaborative-editor.html");
$("step").textContent = `Step ${String(at + 1).padStart(2, "0")} / ${list.length}`;
document.querySelector("[data-back]").href = `index.html#step-${at}`;
for (const [id, d] of [["next", 1], ["prev", -1]]) {
  const p = list[(at + d + list.length) % list.length];
  $(id).href = p.url;
  $(`${id}-name`).textContent = p.title;
}
