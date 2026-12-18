/* DocReader project page. The detection below follows data/FileTypeDetector.kt step by step:
   name first, then the reported type, then the file's own bytes. Files are read in the browser and never sent anywhere. */
(() => {
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || "", textContent: text ?? "" });

  // label, hero colour group, what opens it
  const TYPES = {
    PDF: ["PDF", "pdf", "Opens in the MuPDF page viewer"],
    WORD: ["Word document", "word", "Opens in the Word reader"],
    SHEETS: ["Spreadsheet", "excel", "Opens in the sheet grid"],
    SLIDES: ["Presentation", "slides", "Opens in the slide viewer"],
    ODT: ["OpenDocument text", "odf", "Opens in the document reader"],
    ODS: ["OpenDocument sheet", "odf", "Opens in the sheet grid"],
    ODP: ["OpenDocument slides", "odf", "Opens in the slide viewer"],
    EPUB: ["E-book", "ebook", "Opens in the MuPDF page viewer"],
    CBZ: ["Comic", "comic", "Opens in the MuPDF page viewer"],
    CBR: ["Comic", "comic", "Opens in the comic reader"],
    MOBI: ["Kindle book", "text", "Recognised, but not supported yet"],
    DJVU: ["DjVu scan", "text", "Recognised, but not supported yet"],
    RTF: ["Rich text", "text", "Opens in the text reader"],
    MARKDOWN: ["Markdown", "text", "Opens in the text reader"],
    JSON: ["JSON", "text", "Opens in the text reader"],
    XML: ["XML", "text", "Opens in the text reader"],
    HTML: ["Web page", "text", "Opens in the document reader"],
    TEXT: ["Plain text", "text", "Opens in the text reader"],
    UNKNOWN: ["Unknown file", "text", "DocReader can't open this type of file"],
  };
  const BY_EXT = {};
  for (const [type, exts] of Object.entries({
    PDF: "pdf", WORD: "doc docx docm dot dotx dotm", SHEETS: "xls xlsx xlsm xlt xltx xltm csv tsv",
    SLIDES: "ppt pptx pptm pps ppsx ppsm pot potx potm", ODT: "odt ott", ODS: "ods ots", ODP: "odp otp", EPUB: "epub",
    MOBI: "mobi azw azw3 prc", CBZ: "cbz", CBR: "cbr", DJVU: "djvu djv", MARKDOWN: "md markdown", RTF: "rtf", JSON: "json",
    XML: "xml", HTML: "html htm xhtml", TEXT: "txt text log ini yaml yml conf properties",
  })) for (const e of exts.split(" ")) BY_EXT[e] = type;
  const BY_MIME = [
    ["pdf", "PDF"], ["opendocument.text", "ODT"], ["opendocument.spreadsheet", "ODS"], ["opendocument.presentation", "ODP"], ["epub", "EPUB"],
    ["mobipocket", "MOBI"], ["amazon.ebook", "MOBI"], ["comicbook+zip", "CBZ"], ["x-cbz", "CBZ"], ["comicbook-rar", "CBR"], ["x-cbr", "CBR"], ["djvu", "DJVU"],
    ["msword", "WORD"], ["wordprocessingml", "WORD"], ["ms-word", "WORD"], ["ms-excel", "SHEETS"], ["spreadsheetml", "SHEETS"], ["csv", "SHEETS"],
    ["comma-separated", "SHEETS"], ["tab-separated", "SHEETS"], ["ms-powerpoint", "SLIDES"], ["presentationml", "SLIDES"], ["markdown", "MARKDOWN"],
    ["rtf", "RTF"], ["json", "JSON"], ["html", "HTML"], ["xml", "XML"], ["text/", "TEXT"],
  ];

  const bytes = async (file, from, to) => new Uint8Array(await file.slice(from, to).arrayBuffer());
  const latin = (b) => { let s = ""; for (const c of b) s += String.fromCharCode(c); return s; };
  const view = (b) => new DataView(b.buffer, b.byteOffset, b.byteLength);

  /** The file's own bytes. Returns the type, why, and which bytes gave it away. */
  async function sniff(file) {
    const head = await bytes(file, 0, 4096);
    if (!head.length) return { type: "UNKNOWN", why: "The file is empty" };
    const s = latin(head);
    const at = (i, sig) => s.startsWith(sig, i);
    const hit = (type, i, sig) => ({ type, why: `Starts with ${sig}`, mark: [i, sig.length] });
    const pdf = s.slice(0, 1024).indexOf("%PDF-");
    if (at(0, "%PDF")) return hit("PDF", 0, "%PDF");
    if (pdf >= 0) return { type: "PDF", why: "Has %PDF- near the start", mark: [pdf, 5] };
    if (at(0, "AT&TFORM")) return hit("DJVU", 0, "AT&TFORM");
    if (at(0, "Rar!")) return hit("CBR", 0, "Rar!");
    for (const sig of ["BOOKMOBI", "TEXtREAd"]) if (at(60, sig)) return { type: "MOBI", why: `Says ${sig} at byte 60`, mark: [60, 8] };
    if (at(0, "{\\rtf")) return hit("RTF", 0, "{\\rtf");
    if (at(0, "PK")) return { ...(await zip(file)), mark: [0, 2] };
    if (head[0] === 0xd0 && head[1] === 0xcf) return { ...(await ole(file, head)), mark: [0, 2] };
    return text(head);
  }

  /** Looks inside a ZIP to see which kind of document it is. */
  async function zip(file) {
    const names = [];
    const start = Math.max(0, file.size - 65557);
    const tail = await bytes(file, start, file.size);
    const tv = view(tail);
    let e = tail.length - 22;
    while (e >= 0 && tv.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) return { type: "UNKNOWN", why: "A ZIP file, but damaged" };
    const size = Math.min(tv.getUint32(e + 12, true), 4 << 20);
    const off = tv.getUint32(e + 16, true);
    const dir = await bytes(file, off, off + size);
    const dv = view(dir);
    for (let p = 0; p + 46 <= dir.length && names.length < 400 && dv.getUint32(p, true) === 0x02014b50;) {
      const n = dv.getUint16(p + 28, true);
      names.push({ name: latin(dir.subarray(p + 46, p + 46 + n)), method: dv.getUint16(p + 10, true), packed: dv.getUint32(p + 20, true), at: dv.getUint32(p + 42, true) });
      p += 46 + n + dv.getUint16(p + 30, true) + dv.getUint16(p + 32, true);
    }
    let images = false;
    let other = false;
    for (const f of names) {
      const inside = (type) => ({ type, why: `A ZIP with ${f.name} inside` });
      if (f.name === "mimetype") {
        const local = view(await bytes(file, f.at, f.at + 30));
        const from = f.at + 30 + local.getUint16(26, true) + local.getUint16(28, true);
        let data = file.slice(from, from + Math.min(f.packed, 512));
        if (f.method === 8) data = data.stream().pipeThrough(new DecompressionStream("deflate-raw"));
        const mime = (await new Response(data).text()).trim();
        for (const [part, type] of [["epub", "EPUB"], ["opendocument.text", "ODT"], ["opendocument.spreadsheet", "ODS"], ["opendocument.presentation", "ODP"]])
          if (mime.includes(part)) return { type, why: `A ZIP labelled ${mime}` };
        break;
      }
      if (f.name === "word/document.xml") return inside("WORD");
      if (f.name === "xl/workbook.xml") return inside("SHEETS");
      if (f.name === "ppt/presentation.xml") return inside("SLIDES");
      if (/\.(jpe?g|png|webp|gif)$/i.test(f.name)) images = true;
      else if (!/(\/|\.xml|\.txt)$/.test(f.name)) other = true;
    }
    return images && !other ? { type: "CBZ", why: "A ZIP with only pictures inside" } : { type: "UNKNOWN", why: "A ZIP, but not a document" };
  }

  /** Older Office files keep named streams inside. Walks the directory to find them. */
  async function ole(file, head) {
    const h = view(head);
    const size = 1 << h.getUint16(30, true);
    const sector = (n) => bytes(file, (n + 1) * size, (n + 2) * size);
    const names = new Set();
    let cur = h.getUint32(48, true);
    for (let hops = 0; cur < 0xfffffffa && hops < 64; hops++) {
      const d = await sector(cur);
      if (d.length < 128) break;
      for (let p = 0; p + 128 <= d.length; p += 128) {
        const len = view(d).getUint16(p + 64, true);
        if (len > 2 && len <= 64) names.add(new TextDecoder("utf-16le").decode(d.subarray(p, p + len - 2)));
      }
      const fatIndex = Math.floor(cur / (size / 4));
      if (fatIndex >= 109) break;
      const fat = await sector(h.getUint32(76 + fatIndex * 4, true));
      if (fat.length < size) break;
      cur = view(fat).getUint32((cur % (size / 4)) * 4, true);
    }
    for (const [name, type] of [["WordDocument", "WORD"], ["Workbook", "SHEETS"], ["Book", "SHEETS"], ["PowerPoint Document", "SLIDES"], ["EncryptionInfo", "WORD"]])
      if (names.has(name)) return { type, why: name === "EncryptionInfo" ? "A password-protected Office file" : `An older Office file holding "${name}"` };
    return { type: "UNKNOWN", why: "An older Office container, but not a document" };
  }

  /** Mostly printable bytes are text, and the first characters say which kind. */
  function text(head) {
    let bad = 0;
    for (const c of head) if (c < 9 || (c > 13 && c < 32)) bad++;
    if (bad > Math.floor(head.length / 50)) return { type: "UNKNOWN", why: "No pattern DocReader knows" };
    const t = new TextDecoder().decode(head).replace(/^[\uFEFF \n\r\t]+/, "");
    const l = t.toLowerCase();
    if (t.startsWith("<?xml")) return { type: "XML", why: "Text that starts with <?xml" };
    if (l.startsWith("<!doctype html") || l.startsWith("<html")) return { type: "HTML", why: "Text that starts like a web page" };
    if (/^[{[]/.test(t)) return { type: "JSON", why: `Text that starts with ${t[0]}` };
    if (t.startsWith("# ")) return { type: "MARKDOWN", why: "Text that starts with a # heading" };
    return { type: "TEXT", why: "Nearly every byte is readable text" };
  }

  /* ---------- tiny sample files, built here ---------- */
  const enc = new TextEncoder();
  function makeZip(files) {
    const parts = [];
    const dir = [];
    let at = 0;
    for (const [name, body] of files) {
      const n = enc.encode(name);
      const b = enc.encode(body);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint32(18, b.length, true); h.setUint32(22, b.length, true); h.setUint16(26, n.length, true);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint32(20, b.length, true); c.setUint32(24, b.length, true); c.setUint16(28, n.length, true); c.setUint32(42, at, true);
      parts.push(h, n, b);
      dir.push(c, n);
      at += 30 + n.length + b.length;
    }
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(10, files.length, true); end.setUint32(12, dir.reduce((s, x) => s + x.byteLength, 0), true); end.setUint32(16, at, true);
    return [...parts, ...dir, end];
  }
  function makeXls() {
    const b = new Uint8Array(1536);
    const v = view(b);
    b.set([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
    v.setUint16(24, 0x3e, true); v.setUint16(26, 3, true); v.setUint16(28, 0xfffe, true); v.setUint16(30, 9, true);
    v.setUint32(48, 1, true); b.fill(0xff, 80, 512); v.setUint32(76, 0, true);
    b.fill(0xff, 512, 1024); v.setUint32(512, 0xfffffffd, true); v.setUint32(516, 0xfffffffe, true);
    ["Root Entry", "Workbook"].forEach((name, i) => {
      [...name].forEach((ch, j) => v.setUint16(1024 + i * 128 + j * 2, ch.charCodeAt(0), true));
      v.setUint16(1024 + i * 128 + 64, (name.length + 1) * 2, true);
    });
    return [b];
  }
  const SAMPLES = [
    ["attachment", () => ["%PDF-1.7\n%âãÏÓ\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n"]],
    ["download (3)", () => makeZip([["[Content_Types].xml", "<Types/>"], ["word/document.xml", "<w:document/>"]])],
    ["backup_2009", makeXls],
    ["weekend read", () => makeZip([["mimetype", "application/epub+zip"], ["OEBPS/ch1.xhtml", "<html/>"]])],
    ["issue 12", () => makeZip([["page01.jpg", "x"], ["page02.jpg", "x"]])],
    ["slides final", () => makeZip([["[Content_Types].xml", "<Types/>"], ["ppt/presentation.xml", "<p/>"]])],
  ];

  /* ---------- the page that shows the result ---------- */
  const hero = $("hero");
  let current = null;
  let turn = 0;

  async function inspect(file) {
    const mine = ++turn;
    current = file;
    const bare = $("bare").checked;
    const dot = file.name.lastIndexOf(".");
    const ext = !bare && dot >= 0 ? file.name.slice(dot + 1).toLowerCase() : "";
    const mime = bare ? "" : file.type.toLowerCase();
    const steps = [];
    let type = BY_EXT[ext];
    let found = {};
    steps.push(["Name", type ? `.${ext} settles it` : ext ? `.${ext} means nothing to it` : "No ending to go by", type ? "hit" : "miss"]);
    if (!type) {
      type = mime && mime !== "application/octet-stream" ? BY_MIME.find(([m]) => mime.includes(m))?.[1] : undefined;
      steps.push(["Type", type ? `${mime} settles it` : mime || "Sent as unknown", type ? "hit" : "miss"]);
    } else steps.push(["Type", "Not needed", "skip"]);
    if (!type) {
      try { found = await sniff(file); } catch { found = { type: "UNKNOWN", why: "The file could not be read" }; }
      type = found.type;
      steps.push(["Bytes", found.why, type === "UNKNOWN" ? "miss" : "hit"]);
    } else steps.push(["Bytes", "Not needed", "skip"]);
    const from = found.mark && found.mark[0] >= 48 ? found.mark[0] - (found.mark[0] % 16) : 0;
    const shown = await bytes(file, from, from + 48).catch(() => new Uint8Array());
    if (mine !== turn) return; // a newer file came in

    const [label, tone, opens] = TYPES[type];
    hero.dataset.tone = tone;
    $("file-name").textContent = bare && dot > 0 ? file.name.slice(0, dot) : file.name;
    $("kind").textContent = label;
    $("opens").textContent = opens;
    $("steps").replaceChildren(...steps.map(([name, said, state]) => {
      const li = el("li", state);
      li.append(el("b", "", name), el("span", "", said));
      return li;
    }));
    $("bytes").replaceChildren(...[...shown].map((c, i) => {
      const n = from + i;
      const cell = el("span", found.mark && n >= found.mark[0] && n < found.mark[0] + found.mark[1] ? "mark" : "");
      cell.append(el("i", "", c.toString(16).padStart(2, "0").toUpperCase()), el("em", "", c > 32 && c < 127 ? String.fromCharCode(c) : "·"));
      return cell;
    }));
    for (const b of $("samples").children) b.setAttribute("aria-pressed", String(b.textContent === file.name));
  }

  // On a phone the result sits below the buttons, so bring it into view.
  async function show(file) {
    await inspect(file);
    const sheet = document.querySelector(".stack");
    if (sheet.getBoundingClientRect().bottom > innerHeight)
      sheet.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  $("samples").append(...SAMPLES.map(([name, make]) => {
    const b = el("button", "", name);
    b.type = "button";
    const parts = make().map((p) => (typeof p === "string" ? enc.encode(p) : p));
    b.addEventListener("click", () => show(new File(parts, name)));
    return b;
  }));
  inspect(new File(SAMPLES[0][1](), SAMPLES[0][0]));
  $("pick").addEventListener("change", (e) => { if (e.target.files[0]) show(e.target.files[0]); e.target.value = ""; });
  $("bare").addEventListener("change", () => inspect(current));
  let depth = 0;
  const hasFile = (e) => [...(e.dataTransfer?.types || [])].includes("Files");
  const over = (on) => hero.classList.toggle("over", on);
  addEventListener("dragenter", (e) => { if (hasFile(e)) { depth++; over(true); } });
  addEventListener("dragleave", (e) => { if (hasFile(e) && --depth <= 0) { depth = 0; over(false); } });
  addEventListener("dragover", (e) => hasFile(e) && e.preventDefault());
  addEventListener("drop", (e) => {
    if (!hasFile(e)) return;
    e.preventDefault();
    depth = 0;
    over(false);
    const f = e.dataTransfer.files[0];
    if (f) show(f);
  });

  /* ---------- the filing drawer ---------- */
  const tabs = [...$("tabs").children];
  function open(tab) {
    tabs.forEach((t) => {
      t.setAttribute("aria-selected", String(t === tab));
      t.tabIndex = t === tab ? 0 : -1;
      $(t.getAttribute("aria-controls")).hidden = t !== tab;
    });
    $("drawer").dataset.tone = tab.dataset.tone;
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => open(t));
    t.addEventListener("keydown", (e) => {
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      const next = tabs[(to + tabs.length) % tabs.length];
      open(next);
      next.focus();
    });
  });
  open(tabs[0]);

  /* ---------- next / previous ---------- */
  const list = window.PROJECTS;
  const at = list.findIndex((p) => p.page === "docreader.html");
  $("step").textContent = `Step ${String(at + 1).padStart(2, "0")} / ${list.length}`;
  document.querySelector("[data-back]").href = `index.html#step-${at}`;
  for (const [id, d] of [["next", 1], ["prev", -1]]) {
    const p = list[(at + d + list.length) % list.length];
    $(id).href = p.url;
    $(`${id}-name`).textContent = p.title;
  }
})();
