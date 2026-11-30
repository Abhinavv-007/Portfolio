/* The Delegated Identity · eight worlds, the market for assistants */
(function () {
  "use strict";
  const { el, svg, range, tabs, toggle, button, fmt, clamp } = FK;

  /* ====================================================================
     Eight rooms, one set of questions
     ==================================================================== */
  Press.fig("fig-worlds", (root) => {
    const body = root.querySelector(".fig-body");
    const Q = ["Who grants the authority", "What is handed over", "What can go wrong", "Who gains", "Who carries the risk", "How control is kept"];
    const CEIL = ["Advise only", "Act with approval each time", "Act within a mandate", "Act alone"];
    // answers to the six questions, the ceiling (0 to 3), and why
    const W = {
      fin: ["Personal finance", ["The account holder.", "The power to spend and to commit to future payments.", "A payee swapped by a planted instruction. A subscription nobody remembers approving.", "Anyone short of time. Anyone who forgets due dates.", "The account holder first, then the bank under liability rules.", "A cap, a named payee, notice before each debit, and revocation that works at once."], 2, "Money moves, but inside a mandate with a cap and a named payee the worst case is known in advance."],
      health: ["Healthcare", ["The patient, and the clinician responsible for their care.", "Scheduling, transcription, drafting and chasing.", "Clinical judgment drifting to software. A review that takes one second.", "Clinicians buried in paperwork. Patients waiting on it.", "The patient.", "Diagnosis and treatment stay with accountable people. Approvals are audited to see whether anyone reads them."], 1, "Administrative work can be delegated. A clinical decision needs a person who can be asked why."],
      edu: ["Education", ["The student, inside rules set by a school.", "The work, and with it the practice that produces learning.", "Good output and no understanding. Credentials that stop meaning anything.", "Students who use it to be questioned, not answered.", "The student, years later.", "Tools that hint instead of solving. Assessment of drafts, process and explanation."], 0, "The point of the exercise is the student's own effort. An agent that does the work has removed the point."],
      work: ["Employment", ["The employer.", "Screening, ranking and sometimes rejecting people.", "Unfair rejection that nobody can explain or appeal.", "Employers facing thousands of applications.", "The applicant, who never agreed to the agent.", "Disclosure that software decides, audits for bias, human review with real power, and a route to contest."], 1, "The person affected is a third party. Until they can find out and object, a human has to own each decision."],
      code: ["Software engineering", ["The team that owns the system.", "Writing, testing and changing code and infrastructure.", "A destructive command in production. A secret pasted into a log.", "Teams with more ideas than hours.", "The organisation and everyone who uses its product.", "Separate environments, review before merge, and no standing access to production."], 2, "Agents can work freely where mistakes are cheap. Production is reached through a gate they cannot argue with."],
      shop: ["Commerce", ["The shopper.", "Search, comparison, choice and purchase.", "Steering toward whoever pays. A platform refusing agents it does not own.", "Shoppers who lack the time to compare. Small sellers, if agents search widely.", "Shoppers, and sellers who cannot buy placement.", "Disclosure of who pays the agent, mandates that can be moved to a rival, and fair access for any authorized agent."], 2, "Purchases inside a cap are tolerable. The unsolved part is loyalty, which a cap does not fix."],
      gov: ["Government", ["The state, under statute.", "Decisions about what people are owed and what they owe.", "Unlawful decisions repeated at scale, with nobody to appeal to.", "Administrations short of staff. Citizens, when it speeds a correct answer.", "Citizens, who cannot choose another government.", "Legal authority for every automated step, a record of each decision, and a human who can reverse it."], 1, "A citizen cannot leave. Decisions about rights need a named official behind them."],
      love: ["Personal relationships", ["The sender.", "Words, tone and sometimes presence.", "Messages that were sent but not meant. Trust that drains when it is discovered.", "People who find writing hard.", "The relationship itself.", "Saying when an agent wrote it, and keeping some acts for oneself."], 0, "Some acts have value because the person did them. A drafted suggestion is help. A delegated apology is not an apology."]
    };
    body.innerHTML = `<div data-t></div><div class="wgrid" aria-live="polite"></div><div class="ceil" aria-hidden="true">${CEIL.map((c) => `<span>${c}</span>`).join("")}</div><p class="say" data-say></p>`;
    function show(k) {
      const w = W[k], g = body.querySelector(".wgrid");
      g.innerHTML = Q.map((q, i) => `<div><small>${q}</small><p>${w[1][i]}</p></div>`).join("");
      g.classList.remove("swap"); void g.offsetWidth; g.classList.add("swap");
      body.querySelectorAll(".ceil span").forEach((s, i) => { s.classList.toggle("in", i < w[2]); s.classList.toggle("top", i === w[2]); });
      body.querySelector("[data-say]").innerHTML = `<b>How far this paper would go: ${CEIL[w[2]].toLowerCase()}.</b> ${w[3]}`;
    }
    tabs(body.querySelector("[data-t]"), { label: "Field", value: "fin", options: Object.entries(W).map(([v, w]) => ({ v, t: w[0] })), onChange: show });
    show("fin");
  });

  /* ====================================================================
     Eight assistants, a million households
     ==================================================================== */
  Press.fig("fig-market", (root) => {
    const body = root.querySelector(".fig-body");
    const N = 8, R = 40, QUAL = [1, 1.08, 1.02, 0.97, 1.05, 0.95, 1.0, 0.98], W = 640, H = 260;
    body.innerHTML = `<div class="controls row" data-c></div><div class="mkt" style="margin-top:1rem"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Market shares of eight assistants over forty rounds"></svg></div><div class="legend"><span><i style="background:var(--spot)"></i>The assistant that ships as the default</span><span><i style="background:var(--ink)"></i>Seven rivals, one of them 8% better</span></div><div class="stats" data-st></div><p class="say" data-say></p>`;
    const s = body.querySelector("svg"), m = { d: 40, f: 60, l: 70, port: false };
    const bands = Array.from({ length: N }, (_, i) => s.appendChild(svg("path", { class: "band", fill: i === 0 ? "var(--spot)" : "var(--ink)", "fill-opacity": i === 0 ? 1 : 0.16 + 0.1 * i, stroke: "var(--paper)", "stroke-width": 1 })));
    const c = body.querySelector("[data-c]");
    const S = [range(c, { label: "Households that start on the default", min: 12, max: 80, value: 40, fmt: (v) => v + "%", onInput: (v) => { m.d = v; paint(); } }),
      range(c, { label: "Strength of feedback from scale", min: 0, max: 100, step: 5, value: 60, fmt: (v) => v + "%", onInput: (v) => { m.f = v; paint(); } }),
      range(c, { label: "Lock-in: households that never reconsider", min: 0, max: 95, step: 5, value: 70, fmt: (v) => v + "%", onInput: (v) => { m.l = v; paint(); } })];
    const tg = toggle(c, { label: "Mandates and history are portable", value: false, onChange: (v) => { m.port = v; paint(); } });
    function sim() {
      let sh = [m.d / 100].concat(Array(N - 1).fill((1 - m.d / 100) / (N - 1))); const hist = [sh];
      const alpha = 2.4 * (m.f / 100) * (m.port ? 0.35 : 1), move = 0.5 * (1 - (m.l / 100) * (m.port ? 0.25 : 1));
      for (let r = 0; r < R; r++) {
        const w = sh.map((x, i) => QUAL[i] * Math.pow(Math.max(x, 1e-6), alpha)), tot = w.reduce((a, b) => a + b, 0);
        sh = sh.map((x, i) => x + move * (w[i] / tot - x)); hist.push(sh);
      }
      return hist;
    }
    function paint() {
      const hist = sim(), X = (r) => (r / R) * W;
      for (let i = 0; i < N; i++) {
        const lo = hist.map((sh) => sh.slice(0, i).reduce((a, b) => a + b, 0)), hi = hist.map((sh, r) => lo[r] + sh[i]);
        bands[i].setAttribute("d", "M" + hi.map((v, r) => `${X(r).toFixed(1)},${((1 - v) * H).toFixed(1)}`).join("L") + "L" + lo.map((v, r) => `${X(r).toFixed(1)},${((1 - v) * H).toFixed(1)}`).reverse().join("L") + "Z");
      }
      const end = hist[R], hhi = (sh) => sh.reduce((a, x) => a + (x * 100) ** 2, 0), top = Math.max(...end), lead = end.indexOf(top), h1 = hhi(end);
      body.querySelector("[data-st]").innerHTML = `<div><small>Concentration at the start</small><b>${fmt.int(hhi(hist[0]))}</b></div><div><small>After forty rounds</small><b class="${h1 > 1800 ? "spot" : ""}">${fmt.int(h1)}</b><span class="sub">${h1 > 1800 ? "highly concentrated" : "below the 1,800 line"}</span></div><div><small>Largest assistant's share</small><b>${Math.round(top * 100)}%</b><span class="sub">${lead === 0 ? "the default" : lead === 1 ? "the better rival" : "a rival"}</span></div>`;
      body.querySelector("[data-say]").innerHTML = m.port ? (h1 > 1800 ? "<b>Portability slows the slide and does not stop it.</b> People can leave, and the default still starts far ahead. Lower the default's head start as well." : "<b>With portable mandates the market stays open.</b> Households that can take their history with them keep comparing, and the better assistant gains ground instead of the first one.") : lead === 0 && top > 0.5 ? `<b>The default wins, and it is not the best.</b> One rival is 8% better throughout. It does not matter: scale feeds quality, and ${m.l}% of households never look again. Now switch on portable mandates.` : top > 0.5 ? "<b>One assistant ends up with most of the market.</b> Feedback from scale does this on its own, whoever starts ahead." : "<b>Several assistants survive.</b> With weak feedback or low lock-in, starting ahead is not decisive. Strengthen either and run it again.";
    }
    paint(); root.addEventListener("fig:reset", () => { [40, 60, 70].forEach((v, i) => S[i].set(v, true)); tg.set(false, true); Object.assign(m, { d: 40, f: 60, l: 70, port: false }); paint(); });
  });
})();
