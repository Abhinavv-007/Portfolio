/* ==========================================================================
   The Build Journal · Research Supplement · press engine
   The fold, running head, entrances, scroll stories, figures that operate
   themselves once and then hand over, draggable numbers, contents, reading
   room, citations, KaTeX and lazy figures.
   ========================================================================== */
(function () {
  "use strict";

  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const IO = "IntersectionObserver" in window;
  root.classList.add("js");

  /* ---------- Reader settings (this browser only) ---------- */
  const store = {
    get(k, d) { try { return localStorage.getItem("press:" + k) || d; } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem("press:" + k, v); } catch (_) {} }
  };
  const rmq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const settings = { theme: store.get("theme", "paper"), size: store.get("size", "m"), motion: store.get("motion", rmq.matches ? "calm" : "full") };
  function applySettings() {
    settings.theme === "night" ? root.setAttribute("data-theme", "night") : root.removeAttribute("data-theme");
    settings.size === "m" ? root.removeAttribute("data-size") : root.setAttribute("data-size", settings.size);
    root.classList.toggle("calm", settings.motion === "calm" || rmq.matches);
  }
  applySettings();
  const isCalm = () => settings.motion === "calm" || rmq.matches;
  function setSetting(name, value) {
    const commit = () => {
      settings[name] = value; store.set(name, value); applySettings();
      $$(`[data-setting="${name}"] button`).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.val === value)));
      document.dispatchEvent(new CustomEvent("press:settings", { detail: { ...settings } }));
      requestAnimationFrame(frame);
    };
    // A change of edition crossfades where the browser can do it.
    if (name === "theme" && document.startViewTransition && !isCalm()) document.startViewTransition(commit); else commit();
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const easeOut = (k) => 1 - Math.pow(1 - k, 3);
  const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

  let toastEl, toastT;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "toast"; toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add("is-on"); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("is-on"), 2200);
  }

  const ICON = {
    list: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h16M4 12h16M4 17.5h10"/></svg>',
    up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14.5l6-6 6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg>',
    moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle class="ic-sun" cx="12" cy="12" r="4.2"/><path class="ic-rays" d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/><path class="ic-moon" d="M19.5 14.2A8 8 0 0 1 9.8 4.5a8 8 0 1 0 9.7 9.7z"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="fill" d="M8 5.5v13l11-6.5z"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };

  /* ---------- Scroll bus: one rAF per frame for everything that follows the page ---------- */
  const scrollers = [];
  let ticking = false;
  function frame() { ticking = false; const y = window.scrollY, vh = window.innerHeight; scrollers.forEach((f) => f(y, vh)); }
  function onScroll(f) { scrollers.push(f); }
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  window.addEventListener("resize", () => requestAnimationFrame(frame), { passive: true });

  /* ---------- Words that rise out of their own line ---------- */
  function splitWords(el) {
    if (!el || el.dataset.split) return;
    el.dataset.split = "1";
    let i = 0;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            const w = document.createElement("span"); w.className = "w";
            const inner = document.createElement("span"); inner.textContent = part; inner.style.setProperty("--i", i++);
            w.appendChild(inner); frag.appendChild(w);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
  }

  /* ---------- The front page: it is printed first, then it unfolds as you scroll ---------- */
  function setupFront() {
    splitWords($(".banner"));
    const ready = () => root.classList.add("is-ready");
    const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    Promise.race([fonts, sleep(1400)]).then(() => requestAnimationFrame(ready));
    setTimeout(ready, 2600);
  }
  function setupFold() {
    const desk = $(".desk"); if (!desk) return;
    const fold = $(".sheet-fold", desk), top = $(".sheet-top", desk), hint = $(".fold-hint", desk);
    if (!fold) return;
    const can = () => window.innerWidth >= 900 && !isCalm();
    onScroll((y, vh) => {
      if (!can()) { fold.style.transform = ""; desk.style.setProperty("--hint", 0); fold.style.setProperty("--crease", 0.06); fold.style.setProperty("--shade", 0); return; }
      const p = clamp(y / (vh * 0.55), 0, 1);
      const e = easeOut(p);
      fold.style.transform = `rotateX(${(-178 * (1 - e)).toFixed(2)}deg)`;
      top.style.transform = "translateZ(1px)";
      fold.style.setProperty("--crease", (0.06 + 0.3 * (1 - e)).toFixed(3));
      fold.style.setProperty("--shade", (0.34 * (1 - e)).toFixed(3));
      desk.style.setProperty("--hint", Math.max(0, 1 - p * 4).toFixed(3));
    });
    if (hint) hint.addEventListener("click", () => window.scrollTo({ top: window.innerHeight * 0.6, behavior: "smooth" }));
  }

  /* ---------- Running head: where you are, and the way around ---------- */
  const sections = [];
  let current = null;
  function goSection(d) {
    const i = current ? sections.indexOf(current) : -1;
    const next = sections[clamp(i + d, 0, sections.length - 1)];
    if (!next) return;
    // Going up from the middle of a section returns to its opening first.
    const target = d < 0 && current && current.el.getBoundingClientRect().top < -40 ? current : next;
    target.el.scrollIntoView({ behavior: isCalm() ? "auto" : "smooth", block: "start" });
  }
  function roll(label, html) {
    const old = label.lastElementChild;
    const next = document.createElement("span");
    next.className = "roll"; next.innerHTML = html; label.appendChild(next);
    if (!old || isCalm()) { if (old) old.remove(); next.classList.add("is-in"); return; }
    requestAnimationFrame(() => requestAnimationFrame(() => { old.classList.remove("is-in"); old.classList.add("is-out"); next.classList.add("is-in"); }));
    setTimeout(() => old.remove(), 520);
  }
  function setupRunhead() {
    const head = $(".runhead"), desk = $(".desk");
    $$(".sec").forEach((sec, i) => {
      const h2 = $(".sec-head h2", sec);
      sections.push({ el: sec, id: sec.id, num: String(i + 1), title: sec.dataset.title || (h2 ? h2.textContent.trim() : "") });
    });
    if (!head) return;
    const label = $(".runhead-sec", head);
    const paperTitle = (head.dataset.title || ($(".banner") || {}).textContent || document.title).trim();
    const tools = $(".runhead-tools", head);
    if (tools) {
      tools.innerHTML =
        (sections.length > 1 ? `<span class="tool-pair"><button class="tool tool-ic" type="button" data-go="-1" aria-label="Previous section">${ICON.up}</button><button class="tool tool-ic" type="button" data-go="1" aria-label="Next section">${ICON.down}</button></span>` : "") +
        (sections.length ? `<button class="tool tool-wide" type="button" data-open="press-contents">${ICON.list}<span>Contents</span></button>` : "") +
        `<button class="tool tool-ic tool-theme" type="button" data-theme-toggle aria-label="Switch between the day and night editions">${ICON.moon}</button>` +
        `<button class="tool tool-aa" type="button" data-open="press-room" aria-label="Reading settings">Aa</button>`;
      tools.addEventListener("click", (e) => {
        const go = e.target.closest("[data-go]"); if (go) goSection(+go.dataset.go);
        if (e.target.closest("[data-theme-toggle]")) setSetting("theme", settings.theme === "night" ? "paper" : "night");
      });
    }
    let showing;
    onScroll((y, vh) => {
      const on = desk ? y > desk.offsetTop + desk.offsetHeight - 60 : y > 300;
      head.classList.toggle("is-on", on);
      let c = null;
      for (const s of sections) if (s.el.getBoundingClientRect().top < vh * 0.4) c = s;
      const back = $(".back");
      if (c && back && back.getBoundingClientRect().top < vh * 0.4) c = { num: "", title: "Sources and credits", id: back.id, extra: true };
      const key = c ? c.id : "";
      if (key === showing) return;
      showing = key; current = c && !c.extra ? c : c ? sections[sections.length - 1] : null;
      if (label) roll(label, c ? (c.num ? `<b>${c.num}</b>` : "") + `<span>${c.title}</span>` : `<span class="roll-title">${paperTitle}</span>`);
      $$(".toc li").forEach((li) => li.classList.toggle("is-current", !!c && li.dataset.id === c.id));
      $$("[data-go]", head).forEach((b) => { const i = current ? sections.indexOf(current) : -1; b.disabled = +b.dataset.go > 0 && i === sections.length - 1; });
    });
  }

  /* ---------- Small things that print themselves ---------- */
  function dropCaps() {
    $$(".sec").forEach((sec) => { const p = $(".col > p:not(.nodrop):not(.fig-source):not(.gist)", sec); if (p) p.classList.add("dropcap"); });
  }
  function setupReveals() {
    $$(".sec-head h2").forEach(splitWords);
    const els = $$(".sec-head, .fig, .scrolly, .pull, .note, .facts, .tablewrap, .gist, .example, .col > blockquote, .back > h3, .colophon-next, .colophon-eds, .colophon-base");
    if (!IO) { els.forEach((e) => e.classList.add("is-in")); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -10% 0px", threshold: 0.01 });
    els.forEach((e) => { e.classList.add("rv"); io.observe(e); });
  }
  function countUps() {
    const els = $$("[data-count]"); if (!els.length) return;
    const show = (el, v) => { const d = +(el.dataset.dec || 0); el.textContent = (el.dataset.prefix || "") + v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }) + (el.dataset.suffix || ""); };
    if (!IO) { els.forEach((el) => show(el, parseFloat(el.dataset.count))); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return; io.unobserve(e.target);
      const el = e.target, to = parseFloat(el.dataset.count);
      if (isCalm()) { show(el, to); return; }
      const t0 = performance.now();
      const step = (t) => { const k = Math.min(1, (t - t0) / 1300); show(el, to * (1 - Math.pow(1 - k, 4))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }), { threshold: 0.5 });
    els.forEach((el) => { show(el, 0); io.observe(el); });
  }
  function readingTime() {
    const paper = $(".paper"); if (!paper) return;
    const wpm = 230; let acc = 0;
    sections.forEach((s) => { s.minute = Math.round(acc / wpm); acc += (s.el.textContent || "").split(/\s+/).length; });
    $$("[data-readtime]").forEach((el) => (el.textContent = Math.max(1, Math.round(acc / wpm)) + " minute read"));
  }

  /* ---------- Overlays: contents and the reading room ---------- */
  function overlay(id, title, sub, body, kind) {
    const o = document.createElement("div");
    o.className = "overlay" + (kind ? " overlay-" + kind : ""); o.id = id; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", title);
    o.innerHTML = `<div class="sheet-modal"><button class="tool tool-ic close" type="button" data-close aria-label="Close">${ICON.close}</button><h2>${title}</h2><p class="sub">${sub}</p>${body}</div>`;
    document.body.appendChild(o);
    let back;
    o.open = () => { back = document.activeElement; o.classList.add("is-open"); document.body.style.overflow = "hidden"; setTimeout(() => $("[data-close]", o).focus(), 30); };
    o.close = () => { o.classList.remove("is-open"); document.body.style.overflow = ""; if (back) back.focus(); };
    o.addEventListener("click", (e) => { if (e.target === o || e.target.closest("[data-close]")) o.close(); });
    o.addEventListener("keydown", (e) => {
      if (e.key === "Escape") o.close();
      if (e.key !== "Tab") return;
      const f = $$("a[href], button:not([disabled])", o); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    return o;
  }
  function setupOverlays() {
    const head = $(".runhead");
    const paperTitle = ((head && head.dataset.title) || ($(".banner") || {}).textContent || document.title).trim();
    if (sections.length) {
      const items = sections.map((s, i) => `<li data-id="${s.id}" style="--i:${i}"><a href="#${s.id}" data-close><span class="toc-n">${s.num}</span><span class="toc-t">${s.title}</span><span class="toc-m">${s.minute ? s.minute + " min in" : "Start"}</span></a></li>`).join("");
      const extra = $$("[data-index-extra]").map((el, i) => `<li data-id="${el.id}" style="--i:${sections.length + i}"><a href="#${el.id}" data-close><span class="toc-n">&middot;</span><span class="toc-t">${el.dataset.indexExtra}</span><span class="toc-m"></span></a></li>`).join("");
      overlay("press-contents", "Contents", paperTitle, `<ol class="toc">${items}${extra}</ol>`, "drawer");
    }
    const seg = (name, opts) => `<div class="tabs seg" data-setting="${name}">${opts.map(([v, t]) => `<button type="button" data-val="${v}" aria-pressed="${settings[name] === v}">${t}</button>`).join("")}</div>`;
    const room = overlay("press-room", "Reading room", "Saved in this browser only", `<div class="settings">
      <div class="ctl"><span class="ctl-label">Edition</span>${seg("theme", [["paper", "Day"], ["night", "Night"]])}</div>
      <div class="ctl"><span class="ctl-label">Type size</span>${seg("size", [["s", "Small"], ["m", "Regular"], ["l", "Large"]])}</div>
      <div class="ctl"><span class="ctl-label">Motion</span>${seg("motion", [["full", "Full"], ["calm", "Reduced"]])}</div></div>`);
    room.addEventListener("click", (e) => {
      const b = e.target.closest("[data-val]"); if (!b) return;
      setSetting(b.closest("[data-setting]").dataset.setting, b.dataset.val);
    });
    document.addEventListener("click", (e) => { const b = e.target.closest("[data-open]"); if (b) { const o = document.getElementById(b.dataset.open); if (o) { e.preventDefault(); o.open(); } } });
  }

  /* ---------- Citations and glossary ---------- */
  function setupPopovers() {
    const pop = document.createElement("div"); pop.className = "pop"; pop.id = "press-pop"; pop.setAttribute("role", "tooltip"); document.body.appendChild(pop);
    const SEL = ".cite, dfn[data-def], .term[data-def]";
    let owner = null, hideT;
    const place = (el) => {
      const r = el.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight, sx = window.scrollX, sy = window.scrollY;
      const left = Math.max(sx + 10, Math.min(r.left + sx + r.width / 2 - pw / 2, sx + document.documentElement.clientWidth - pw - 10));
      const below = r.top - ph - 10 < 64;
      pop.style.left = left + "px"; pop.style.top = (below ? r.bottom + sy + 10 : r.top + sy - ph - 10) + "px";
      pop.classList.toggle("is-below", below);
      pop.style.setProperty("--ax", clamp(r.left + sx + r.width / 2 - left, 14, pw - 14) + "px");
    };
    const show = (el) => {
      clearTimeout(hideT);
      let html;
      if (el.classList.contains("cite")) {
        const ids = (el.dataset.ref || "").split(",").map((s) => s.trim());
        html = ids.map((id) => { const li = document.getElementById("ref-" + id); return li ? `<small>Source ${id}</small>${li.innerHTML}` : ""; }).join("<hr>");
        html += `<a class="jump" href="#ref-${ids[0]}" data-jump>All sources</a>`;
      } else html = `<small>${el.dataset.term || el.textContent}</small>${el.dataset.def}`;
      if (owner && owner !== el) owner.setAttribute("aria-expanded", "false");
      owner = el; el.setAttribute("aria-expanded", "true"); pop.innerHTML = html; pop.classList.add("is-open"); place(el);
    };
    const hide = () => { hideT = setTimeout(() => { pop.classList.remove("is-open"); if (owner) owner.setAttribute("aria-expanded", "false"); owner = null; }, 150); };
    document.addEventListener("mouseover", (e) => { const el = e.target.closest(SEL); if (el && matchMedia("(hover: hover)").matches) show(el); });
    document.addEventListener("mouseout", (e) => { if (e.target.closest(SEL)) hide(); });
    document.addEventListener("focusin", (e) => { const el = e.target.closest && e.target.closest(SEL); if (el) show(el); });
    document.addEventListener("click", (e) => {
      const el = e.target.closest(SEL);
      if (el) { e.preventDefault(); owner === el && pop.classList.contains("is-open") ? hide() : show(el); return; }
      const j = e.target.closest("[data-jump]");
      if (j) { e.preventDefault(); const li = $(j.getAttribute("href")); if (li) { li.scrollIntoView({ behavior: isCalm() ? "auto" : "smooth", block: "center" }); li.classList.remove("is-flash"); void li.offsetWidth; li.classList.add("is-flash"); } }
      if (!e.target.closest(".pop")) pop.classList.remove("is-open");
    });
    pop.addEventListener("mouseenter", () => clearTimeout(hideT)); pop.addEventListener("mouseleave", hide);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") pop.classList.remove("is-open"); });
    window.addEventListener("resize", () => pop.classList.remove("is-open"));
    $$(SEL).forEach((el) => { if (el.tagName !== "A" && !el.hasAttribute("tabindex")) el.setAttribute("tabindex", "0"); el.setAttribute("aria-describedby", "press-pop"); });
  }

  /* ---------- Equations ---------- */
  function renderMath() {
    if (!window.katex) return false;
    $$(".eq[data-tex]").forEach((el) => {
      if (el.dataset.done) return; el.dataset.done = "1";
      const body = document.createElement("div"); body.className = "eq-body";
      try { katex.render(el.dataset.tex, body, { displayMode: true, throwOnError: false, strict: "ignore" }); } catch (_) { body.textContent = el.dataset.tex; }
      el.textContent = ""; el.appendChild(body);
      if (el.dataset.n) { const n = document.createElement("span"); n.className = "eq-n"; n.textContent = "(" + el.dataset.n + ")"; el.appendChild(n); if (!el.id) el.id = "eq-" + el.dataset.n; }
      el.setAttribute("role", "math"); el.setAttribute("tabindex", "0");
    });
    $$(".tex").forEach((el) => { if (el.dataset.done) return; el.dataset.done = "1"; try { katex.render(el.textContent, el, { throwOnError: false, strict: "ignore" }); } catch (_) {} });
    return true;
  }
  function waitMath() { if (!renderMath()) { let n = 0; const t = setInterval(() => { if (renderMath() || ++n > 80) clearInterval(t); }, 100); } }

  /* ---------- Figures: mount when near the screen ---------- */
  const inits = {};
  let booted = false;
  function fig(id, init) { inits[id] = init; if (booted) mount(document.getElementById(id)); }
  function mount(el) {
    if (!el || el.dataset.mounted || !inits[el.id]) return;
    const go = () => {
      if (el.dataset.mounted) return; el.dataset.mounted = "1";
      try { inits[el.id](el); } catch (err) { console.error("Figure " + el.id, err); }
      watchValues(el);
    };
    if (!IO) return go();
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); go(); } }, { rootMargin: "700px 0px" });
    io.observe(el);
  }
  function setupFigures() {
    let n = 0;
    $$(".fig").forEach((f) => {
      const head = $(".fig-head", f); if (!head) return;
      n++;
      const box = head.firstElementChild;
      if (box) box.insertAdjacentHTML("afterbegin", `<p class="fig-kicker"><b>Figure ${n}</b><span>${f.dataset.kind || "Try it yourself"}</span><em class="fig-live" aria-hidden="true"></em></p>`);
      const tools = document.createElement("div"); tools.className = "fig-tools";
      if (f.dataset.demo) tools.insertAdjacentHTML("beforeend", `<button class="fig-tool fig-replay" type="button">${ICON.play}<span>Watch it run</span></button>`);
      if (f.hasAttribute("data-resettable")) tools.insertAdjacentHTML("beforeend", '<button class="fig-tool fig-reset" type="button">Reset</button>');
      if (tools.children.length) head.appendChild(tools);
    });
    document.addEventListener("click", (e) => {
      const b = e.target.closest(".fig-reset"); if (b) { cancelDemo(); b.closest(".fig").dispatchEvent(new CustomEvent("fig:reset")); }
      const r = e.target.closest(".fig-replay"); if (r) { const f = r.closest(".fig"); f.dispatchEvent(new CustomEvent("fig:reset")); runDemo(f); }
    });
    $$(".fig, .scrolly").forEach(mount);
    setupDemos();
  }

  /* A number that changes says so: one short flash, on the first change after a quiet moment. */
  function watchValues(figEl) {
    if (!("MutationObserver" in window)) return;
    const last = new WeakMap();
    const mo = new MutationObserver((muts) => {
      if (isCalm()) return;
      const now = performance.now(), seen = new Set();
      for (const m of muts) {
        const n = m.target.nodeType === 3 ? m.target.parentElement : m.target;
        const t = n && n.closest ? n.closest(".stats b, .say, output, .out") : null;
        if (!t || seen.has(t)) continue;
        seen.add(t);
        const quiet = now - (last.get(t) || 0) > 450; last.set(t, now);
        if (!quiet || t.classList.contains("tick")) continue;
        t.classList.add("tick");
        t.addEventListener("animationend", () => t.classList.remove("tick"), { once: true });
      }
    });
    // Let the figure finish building before listening.
    setTimeout(() => mo.observe(figEl, { subtree: true, childList: true, characterData: true }), 600);
  }

  /* ---------- Demonstrations: a figure operates itself once, then hands over ----------
     data-demo holds JSON steps:
       ["click", target, nth]   press a control      ["set", target, value]  drag a slider
       ["type", target, text]   type into a field    ["wait", ms]
     A target is the control's visible text (or aria-label), or "css:<selector>". */
  let ghost = null, running = null;
  // What counts as the reader taking over. A finger that only scrolls past ends in
  // pointercancel, not pointerup, so scrolling through a figure does not stop it.
  const TAKE_OVER = ["pointerup", "keydown", "input"];
  const cancelDemo = () => { if (running) running.dead = true; };
  const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const shown = (el) => { const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2; };
  function findTarget(figEl, step) {
    const spec = String(step[1] || ""), nth = step[0] === "click" && step[2] ? step[2] - 1 : 0;
    if (spec.startsWith("css:")) return $$(spec.slice(4), figEl).filter(shown)[nth];
    const want = norm(spec);
    if (step[0] === "set") {
      const rs = $$('input[type="range"]', figEl).filter(shown);
      return rs.find((r) => norm(r.getAttribute("aria-label")).startsWith(want)) || rs.find((r) => norm(r.getAttribute("aria-label")).includes(want));
    }
    if (step[0] === "type") return $$("input:not([type]), input[type='text'], input[type='number'], textarea", figEl).filter(shown).find((i) => norm(i.getAttribute("aria-label") || i.placeholder).includes(want));
    const cands = $$('button, [role="switch"], [role="button"], [role="tab"], [role="radio"], [role="checkbox"], [role="option"], a[href], summary, label, [tabindex]', figEl).filter((c) => shown(c) && !c.disabled && !c.closest(".fig-tools"));
    const name = (c) => norm(c.textContent) || norm(c.getAttribute("aria-label"));
    const pick = (test) => cands.filter(test);
    const hits = [pick((c) => name(c) === want), pick((c) => name(c).startsWith(want)), pick((c) => name(c).includes(want) || norm(c.getAttribute("aria-label")).includes(want))].find((l) => l.length) || [];
    return hits[nth];
  }
  const fire = (el) => {
    if (typeof el.click === "function" && !(el instanceof SVGElement)) el.click();
    else el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window }));
  };
  function setLive(figEl, text) {
    const live = $(".fig-live", figEl); if (!live) return;
    live.textContent = text; live.classList.toggle("is-on", !!text);
  }
  async function runDemo(figEl) {
    let steps;
    try { steps = JSON.parse(figEl.dataset.demo); } catch (_) { return; }
    cancelDemo();
    await sleep(30);
    const ctl = { dead: false }; running = ctl;
    figEl.dataset.demoed = "1";
    if (isCalm()) {
      // No pointer and no waiting: the figure simply arrives in its demonstrated state.
      for (const s of steps) {
        if (s[0] === "wait") continue;
        const t = findTarget(figEl, s); if (!t) { console.warn("Demo " + figEl.id + ": nothing to " + s[0] + " for " + JSON.stringify(s[1])); continue; }
        if (s[0] === "click") fire(t);
        else { t.value = s[2]; t.dispatchEvent(new Event("input", { bubbles: true })); t.dispatchEvent(new Event("change", { bubbles: true })); }
      }
      running = null; return;
    }
    if (!ghost) { ghost = document.createElement("div"); ghost.className = "ghost"; ghost.setAttribute("aria-hidden", "true"); ghost.innerHTML = '<i></i><svg viewBox="0 0 24 24"><path d="M3.5 2.5v17l4.7-4.3 3 6.9 2.8-1.3-3-6.7 6.4-.3z"/></svg>'; document.body.appendChild(ghost); }
    const stop = (e) => { if (e.isTrusted && !e.target.closest(".fig-replay")) ctl.dead = true; };
    TAKE_OVER.forEach((t) => figEl.addEventListener(t, stop, true));
    figEl.classList.add("is-demo"); setLive(figEl, "Running itself. Touch it to take over");

    // The pointer follows `aim` every frame, so it stays on its target while the page scrolls.
    const r0 = figEl.getBoundingClientRect();
    const pos = { x: r0.left + r0.width * 0.5, y: clamp(r0.top + 90, 80, window.innerHeight - 80) };
    let aim = null, from = null, t0 = 0, dur = 0, raf = 0;
    const place = () => { ghost.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`; };
    const loop = (t) => {
      const fr = figEl.getBoundingClientRect();
      if (fr.bottom < 0 || fr.top > window.innerHeight) ctl.dead = true;
      if (aim) {
        const a = aim();
        if (from) { const k = clamp((t - t0) / dur, 0, 1), e = easeInOut(k); pos.x = from.x + (a.x - from.x) * e; pos.y = from.y + (a.y - from.y) * e; if (k >= 1) from = null; }
        else { pos.x = a.x; pos.y = a.y; }
      }
      place();
      if (!ctl.dead && running === ctl) raf = requestAnimationFrame(loop);
    };
    const glide = async (fn, ms) => { aim = fn; from = { x: pos.x, y: pos.y }; t0 = performance.now(); dur = ms; while (from && !ctl.dead) await sleep(16); };
    // The tip rests low and to the right of a control, so the pointer never covers its label.
    const centre = (el) => () => { const r = el.getBoundingClientRect(); return { x: r.left + Math.min(r.width * 0.7, 150), y: r.top + Math.min(r.height * 0.7, r.height - 4) }; };
    const thumb = (input) => () => { const r = input.getBoundingClientRect(), k = (input.value - input.min) / (input.max - input.min || 1); return { x: r.left + 10 + (r.width - 20) * k, y: r.top + r.height / 2 }; };
    place(); ghost.classList.add("is-on"); raf = requestAnimationFrame(loop);
    const press = async () => { ghost.classList.add("is-down"); await sleep(170); ghost.classList.remove("is-down"); };

    try {
      await sleep(450);
      for (const s of steps) {
        if (ctl.dead) break;
        if (s[0] === "wait") { await sleep(s[1]); continue; }
        let target = null;
        for (let i = 0; i < 12 && !target && !ctl.dead; i++) { target = findTarget(figEl, s); if (!target) await sleep(140); }
        if (!target) console.warn("Demo " + figEl.id + ": nothing to " + s[0] + " for " + JSON.stringify(s[1]));
        if (!target || ctl.dead) continue;
        if (s[0] === "click") {
          await glide(centre(target), 620); if (ctl.dead) break;
          await press(); if (ctl.dead) break;
          fire(target); await sleep(780);
        } else if (s[0] === "set") {
          await glide(thumb(target), 620); if (ctl.dead) break;
          ghost.classList.add("is-down"); aim = thumb(target);
          const a = +target.value, b = +s[2], step = +target.step || 1, T = 900, st = performance.now();
          while (!ctl.dead) {
            const k = clamp((performance.now() - st) / T, 0, 1);
            target.value = Math.round((a + (b - a) * easeInOut(k)) / step) * step;
            target.dispatchEvent(new Event("input", { bubbles: true }));
            if (k >= 1) break; await sleep(16);
          }
          target.dispatchEvent(new Event("change", { bubbles: true }));
          ghost.classList.remove("is-down"); await sleep(650);
        } else if (s[0] === "type") {
          await glide(centre(target), 620); if (ctl.dead) break;
          await press(); const text = String(s[2]);
          for (let i = 1; i <= text.length && !ctl.dead; i++) { target.value = text.slice(0, i); target.dispatchEvent(new Event("input", { bubbles: true })); await sleep(55); }
          await sleep(600);
        }
      }
    } finally {
      cancelAnimationFrame(raf); ghost.classList.remove("is-on", "is-down");
      TAKE_OVER.forEach((t) => figEl.removeEventListener(t, stop, true));
      figEl.classList.remove("is-demo");
      if (running === ctl) running = null;
      setLive(figEl, "Your turn");
      setTimeout(() => { if (!figEl.classList.contains("is-demo")) setLive(figEl, ""); }, 2600);
    }
  }
  function setupDemos() {
    const figs = $$(".fig[data-demo]"); if (!figs.length || !IO) return;
    // Anything the reader has already touched is theirs: it never starts by itself.
    const touch = (e) => { if (!e.isTrusted) return; const f = e.target.closest && e.target.closest(".fig"); if (f) f.dataset.touched = "1"; };
    TAKE_OVER.forEach((t) => document.addEventListener(t, touch, true));
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const f = e.target.closest(".fig");
      if (!e.isIntersecting) { clearTimeout(f._demoT); return; }
      if (f.dataset.demoed || f.dataset.touched) return;
      f._demoT = setTimeout(() => { if (!f.dataset.demoed && !f.dataset.touched && f.dataset.mounted && !isCalm()) { io.unobserve(e.target); runDemo(f); } }, 420);
    }), { rootMargin: "-12% 0px -42% 0px", threshold: 0.6 });
    figs.forEach((f) => io.observe($(".fig-head", f) || f));
  }

  /* ---------- Scroll stories ---------- */
  function scrolly(el, handler) {
    const steps = $$(".step", el); let active = -1;
    steps.forEach((s, i) => { const t = $(".t", s); if (t && !$(".step-n", t)) t.insertAdjacentHTML("afterbegin", `<i class="step-n">${i + 1}</i>`); });
    onScroll((y, vh) => {
      const line = vh * 0.62; let idx = -1, p = 0;
      steps.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top < line) { idx = i; p = clamp((line - r.top) / r.height, 0, 1); } });
      if (idx !== active) { steps.forEach((s, i) => { s.classList.toggle("is-on", i === idx); s.classList.toggle("is-past", i < idx); }); active = idx; handler.step && handler.step(idx); }
      handler.progress && handler.progress(idx, p, idx < 0 ? 0 : idx + p);
    });
    requestAnimationFrame(frame);
  }

  /* ---------- Draggable numbers inside sentences ---------- */
  const formats = {
    int: (v) => Math.round(v).toLocaleString("en-US"),
    dec1: (v) => v.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
    dec2: (v) => v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    pct: (v) => Math.round(v) + "%",
    usd: (v) => "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  };
  function reactive(scope, model, compute) {
    const knobs = $$(".knob[data-k]", scope);
    const paint = () => {
      knobs.forEach((k) => { const key = k.dataset.k; if (k.classList.contains("pick")) k.textContent = model[key]; else k.textContent = (k.dataset.pre || "") + (formats[k.dataset.fmt || "int"])(model[key]) + (k.dataset.post || ""); k.setAttribute("aria-valuenow", model[key]); });
      const out = compute(model) || {};
      $$("[data-out]", scope).forEach((o) => { if (o.dataset.out in out && o.textContent !== String(out[o.dataset.out])) o.textContent = out[o.dataset.out]; });
    };
    knobs.forEach((k) => {
      const key = k.dataset.k;
      k.setAttribute("tabindex", "0");
      if (k.classList.contains("pick")) {
        const opts = k.dataset.options.split("|");
        k.setAttribute("role", "button");
        const next = (d) => { const i = opts.indexOf(String(model[key])); model[key] = opts[(i + d + opts.length) % opts.length]; paint(); };
        k.addEventListener("click", () => next(1));
        k.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") { e.preventDefault(); next(1); } if (e.key === "ArrowLeft") { e.preventDefault(); next(-1); } });
        return;
      }
      const min = +k.dataset.min, max = +k.dataset.max, step = +(k.dataset.step || 1), px = +(k.dataset.px || 5);
      k.setAttribute("role", "slider"); k.setAttribute("aria-valuemin", min); k.setAttribute("aria-valuemax", max);
      k.setAttribute("aria-label", k.getAttribute("aria-label") || "Drag to change");
      const set = (v) => { model[key] = clamp(Math.round(v / step) * step, min, max); paint(); };
      let x0 = 0, v0 = 0;
      k.addEventListener("pointerdown", (e) => { x0 = e.clientX; v0 = model[key]; k.setPointerCapture(e.pointerId); k.classList.add("is-drag"); document.body.style.cursor = "ew-resize"; });
      k.addEventListener("pointermove", (e) => { if (!k.classList.contains("is-drag")) return; const dx = e.clientX - x0; set(v0 + Math.sign(dx) * Math.pow(Math.abs(dx) / px, 1.25) * step); });
      const end = () => { k.classList.remove("is-drag"); document.body.style.cursor = ""; };
      k.addEventListener("pointerup", end); k.addEventListener("pointercancel", end);
      k.addEventListener("keydown", (e) => { const big = e.shiftKey ? 10 : 1; if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); set(model[key] + step * big); } if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); set(model[key] - step * big); } });
    });
    paint();
    return { paint, model };
  }

  /* ---------- Copy, share, back to the top ---------- */
  function setupCopy() {
    document.addEventListener("click", async (e) => {
      const c = e.target.closest("[data-copy]");
      if (c) { const src = $(c.dataset.copy); try { await navigator.clipboard.writeText(src ? src.innerText : c.dataset.copy); toast("Copied"); } catch (_) { toast("Select the text to copy it"); } }
      const s = e.target.closest("[data-share]");
      if (s) { const data = { title: document.title, url: location.href.split("#")[0] }; if (navigator.share) { try { await navigator.share(data); } catch (_) {} } else { try { await navigator.clipboard.writeText(data.url); toast("Link copied"); } catch (_) { toast(data.url); } } }
      if (e.target.closest("[data-top]")) { e.preventDefault(); window.scrollTo({ top: 0, behavior: isCalm() ? "auto" : "smooth" }); }
    });
  }

  function boot() {
    try {
      setupFront(); setupFold(); dropCaps(); setupRunhead(); readingTime(); setupOverlays(); setupPopovers();
      setupFigures(); setupReveals(); countUps(); setupCopy(); waitMath();
    } catch (err) {
      // Nothing may stay hidden because a script fell over.
      root.classList.remove("js"); console.error(err);
    }
    booted = true; requestAnimationFrame(frame);
  }

  window.Press = { fig, plate: fig, scrolly, reactive, onScroll, toast, isCalm, settings, formats, runDemo, $, $$ };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
