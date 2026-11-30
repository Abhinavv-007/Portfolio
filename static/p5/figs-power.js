/* The Delegated Identity · ear key, the holiday hand-over, levels of delegation, task or authority, timeline */
(function () {
  "use strict";
  const { el, range, button, fmt, clamp, tween } = FK;
  const inr = DLab.inr;

  /* ---------- Ear: a signing key made for this visit ---------- */
  (function ear() {
    const out = document.getElementById("earKey"); if (!out) return;
    DLab.signer().then((s) => { out.textContent = s ? s.fingerprint.slice(0, 8) + " " + s.fingerprint.slice(8, 16) : "unavailable"; });
  })();

  /* ====================================================================
     One sentence, six kinds of authority (scroll story)
     ==================================================================== */
  Press.fig("story-holiday", (root) => {
    const host = root.querySelector(".climb5");
    // Six kinds of authority, in the order the agent comes to hold them.
    const POWERS = [
      ["globe", "Reads public information", "fares on a dozen sites", "Public information"],
      ["mail", "Reads her private data", "her inbox, her passport number", "Her private data"],
      ["scale", "Exercises judgment for her", "which hotel she would prefer", "Her judgment"],
      ["card", "Spends her money", "\u20B999,700 on her saved card", "Her money"],
      ["pen", "Makes commitments that bind her", "the airline's fare rules", "Her commitments"],
      ["speak", "Speaks in her name", "an email to her manager", "Her name"]
    ];
    const STEPS = [
      { r: 0, a: 0, m: 0, note: "One instruction. Nothing has been lent yet." },
      { r: 1, a: 12, m: 0, note: "A dozen searches. Effort, not authority." },
      { r: 2, a: 15, m: 0, note: "Her inbox is open. The agent is now using her identity." },
      { r: 3, a: 19, m: 0, note: "It has decided what she would prefer." },
      { r: 4, a: 21, m: 99700, note: "\u20B999,700 has left her account." },
      { r: 5, a: 22, m: 99700, note: "She is party to a contract she has not read." },
      { r: 6, a: 23, m: 99700, note: "Her manager has a message she did not write." }
    ];
    host.innerHTML = `<p class="lend-ask"><span>Asha says, once</span>\u201CPlan a week in Melbourne in March. Keep it under \u20B91,50,000.\u201D</p>
      <div class="lend">
        <div class="lend-heads"><span class="lend-who"><i>A</i><b>With Asha</b></span><span class="lend-who lend-agent"><b>Held by the agent</b><i>${FK.icon("key", 15)}</i></span></div>
        <ol class="lend-rows">${POWERS.map((p, i) => `<li class="lend-row"><span class="lend-slot"></span><span class="lend-slot"></span><div class="lend-tok"><i>${FK.icon(p[0], 18)}</i><span><b><span class="lg">${p[1]}</span><span class="sm">${p[3]}</span></b><small>${p[2]}</small></span><em>${i + 1}</em></div></li>`).join("")}</ol>
      </div>
      <div class="readouts"><div><small>Actions in her name</small><b data-a>0</b></div><div><small>Rupees committed</small><b data-m>\u20B90</b></div><div><small>Times she was asked</small><b class="spot">1</b></div></div>
      <p class="climb-note" aria-live="polite"></p>`;
    const rows = Array.from(host.querySelectorAll(".lend-row")), aOut = host.querySelector("[data-a]"), mOut = host.querySelector("[data-m]");
    const lend = host.querySelector(".lend");
    let cur = -1, a0 = 0, m0 = 0;
    function go(i) {
      i = clamp(i, 0, STEPS.length - 1); if (i === cur) return; cur = i;
      const s = STEPS[i];
      rows.forEach((r, k) => { r.classList.toggle("on", k < s.r); r.classList.toggle("now", k === s.r - 1); });
      lend.style.setProperty("--held", s.r);
      lend.classList.toggle("is-all", s.r === POWERS.length);
      host.querySelector(".climb-note").textContent = s.note;
      const fa = a0, fm = m0; a0 = s.a; m0 = s.m;
      tween(700, (k) => { aOut.textContent = Math.round(fa + (s.a - fa) * k); mOut.textContent = inr(fm + (s.m - fm) * k); });
    }
    go(0);
    Press.scrolly(root, { step(i) { go(Math.max(0, i)); } });
  });

  /* ====================================================================
     One request at six levels of delegation
     ==================================================================== */
  Press.fig("fig-levels", (root) => {
    const body = root.querySelector(".fig-body");
    const LV = [
      ["Tool", "A fare calculator", "Adds up the fares you type in.", "Everything: search, compare, choose, pay.", "You", [0, 0, 0]],
      ["Search", "A flight search engine", "Finds flights and lists them.", "Compare them, choose one, pay.", "You", [5, 0, 0]],
      ["Assistant", "A chat assistant", "Recommends one flight and explains why.", "Check the advice, then choose and pay.", "You", [25, 5, 5]],
      ["Copilot", "An assistant with a Buy button", "Fills in the booking and waits for you.", "Read what it prepared, then approve.", "You, on its suggestion", [35, 30, 25]],
      ["Agent", "An agent with your card", "Chooses a flight and pays for it.", "Set limits beforehand. Review afterwards.", "The agent, in your name", [60, 65, 60]],
      ["Agent chain", "An agent that hires other agents", "Splits the job among sub-agents that choose, pay and confirm.", "Hope the limits travelled with the job.", "A sub-agent you have never heard of", [75, 85, 85]]
    ];
    body.innerHTML = `<div class="lv-steps" role="group" aria-label="Level of delegation"></div><div data-r></div>
      <p class="lv-req">\u201CGet me to Melbourne on 14 March for under \u20B960,000.\u201D</p>
      <div class="lv-card" aria-live="polite"></div>
      <div class="bars"><div><span>Intention gap</span><span class="bar"><i data-b0></i></span><b data-v0></b></div><div><span>Authority gap</span><span class="bar"><i data-b1></i></span><b data-v1></b></div><div><span>Accountability gap</span><span class="bar"><i data-b2></i></span><b data-v2></b></div></div>
      <p class="say" data-say></p>`;
    const steps = body.querySelector(".lv-steps");
    const btns = LV.map((l, i) => { const b = el("button", { type: "button", text: l[0] }); b.addEventListener("click", () => sl.set(i)); steps.appendChild(b); return b; });
    const sl = range(body.querySelector("[data-r]"), { label: "Slide towards more delegation", min: 0, max: 5, value: 0, fmt: (v) => `Level ${v + 1} of 6`, onInput: show });
    const SAY = ["Nothing has been delegated. The tool is an extension of your hand.", "Retrieval is delegated. What you know now depends on what it found, but every act is still yours.", "Judgment is delegated. You could act on bad advice, but you would be the one acting.", "<b>The line is here.</b> The software now prepares the act. If you approve without reading, it has decided.", "<b>Authority has been delegated.</b> The act is done before you see it, and the airline treats it as yours.", "<b>Authority has been delegated twice.</b> Whether the second agent holds less than the first, or everything, depends on rules you never see."];
    function show(i) {
      const l = LV[i];
      btns.forEach((b, k) => { b.classList.toggle("on", k < i); b.classList.toggle("cur", k === i); });
      const card = body.querySelector(".lv-card");
      card.innerHTML = `<div><small>${l[1]}</small><h4>What it does</h4><p>${l[2]}</p></div><div><small>Your part</small><h4>What is left for you</h4><p>${l[3]}</p></div><div><small>The decisive click</small><h4>Who pressed Pay</h4><p>${l[4]}</p></div>`;
      card.classList.remove("swap"); void card.offsetWidth; card.classList.add("swap");
      l[5].forEach((v, k) => { body.querySelector(`[data-b${k}]`).style.setProperty("--v", v + "%"); body.querySelector(`[data-v${k}]`).textContent = v ? v + "%" : "none"; });
      body.querySelector("[data-say]").innerHTML = SAY[i];
    }
    show(0);
  });

  /* ====================================================================
     A task, or authority?
     ==================================================================== */
  Press.fig("fig-sort", (root) => {
    const body = root.querySelector(".fig-body");
    const Q = [
      ["Summarise this 40-page rental agreement", 0, "A task", "Nothing changes for anyone until you act on the summary. The risk is a bad summary, and it lands on you alone."],
      ["Accept the rental agreement for me", 1, "Authority", "The landlord is now entitled to treat you as bound. An obligation exists that did not exist a second ago."],
      ["Draft a reply to my landlord", 0, "A task", "A draft is advice about what to say. It becomes your act only if you send it."],
      ["Send the reply from my account", 1, "Authority", "It leaves under your name. The landlord will rely on it as your word, and it cannot be unsent."],
      ["Find the cheapest flight on 14 March", 0, "A task", "Retrieval and judgment. You still decide whether to buy."],
      ["Cancel my old booking and rebook the cheaper one", 1, "Authority", "Two commitments change and money moves. The airline's records now say that you did this."]
    ];
    function build() {
      body.innerHTML = `<div class="sortgrid"></div><p class="sort-score" aria-live="polite">0 of 6 sorted.</p>`;
      const grid = body.querySelector(".sortgrid"); let n = 0, right = 0;
      Q.forEach((q) => {
        const c = el("div", { class: "scard", html: `<p class="q">\u201C${q[0]}\u201D</p><div class="opts"></div>` });
        ["A task", "Authority"].forEach((t, j) => button(c.querySelector(".opts"), t, () => {
          const ok = j === q[1]; n++; if (ok) right++;
          c.classList.add("done");
          c.innerHTML = `<p class="req">\u201C${q[0]}\u201D</p><small>${ok ? "You said " + t.toLowerCase() + ". So does the paper" : "You said " + t.toLowerCase() + ". The paper says otherwise"}</small><h4>${q[2]}</h4><p class="why">${q[3]}</p>`;
          c.classList.remove("swap"); void c.offsetWidth; c.classList.add("swap");
          body.querySelector(".sort-score").textContent = n < 6 ? `${n} of 6 sorted.` : `You sorted ${right} of 6 the way the paper does. The three that count as authority all change something for a third party.`;
        }));
        grid.appendChild(c);
      });
    }
    build(); root.addEventListener("fig:reset", build);
  });

  /* ====================================================================
     Three and a half centuries of acting through others
     ==================================================================== */
  Press.fig("fig-history", (root) => {
    const body = root.querySelector(".fig-body");
    const EV = [
      ["1651", "Actor and author", "Hobbes separates the one who does an act from the one who owns it, and binds the author only as far as the commission goes.", "Named the structure."],
      ["1872", "The Indian Contract Act", "Agency is defined in statute: what an agent is, when it may appoint a sub-agent, and how a principal revokes.", "Bounded the authority."],
      ["1976", "Agency costs", "Jensen and Meckling count the price of acting through others: monitoring, bonding and the loss that remains.", "Priced the problem."],
      ["1988", "The confused deputy", "Norm Hardy shows how a program with authority can be tricked into using it for someone who has none.", "Named the attack."],
      ["2000", "Law meets electronic agents", "The American UETA (1999) and India's IT Act (2000) attribute automated messages to whoever set the system running.", "Made the acts count."],
      ["2012", "OAuth 2.0", "A standard way to lend an application limited access without handing over a password.", "Bounded the access."],
      ["2012", "Knight Capital", "A trading program with broad market access and no working limit loses about $460 million in 45 minutes.", "Showed the speed."],
      ["2020", "Delegation gets a name", "OAuth token exchange distinguishes impersonation from delegation and gives the actor its own field.", "Made the actor visible."],
      ["2022", "Machines that write", "Chat assistants reach the public. They produce words. People still do the acting.", "The last stop before agents."],
      ["2024", "The plumbing arrives", "The Model Context Protocol gives models a common way to call tools. India's UPI Circle delegates payments between people. UNCITRAL adopts a model law on automated contracting.", "Connected models to the world."],
      ["2025", "Agents act, and err", "A coding agent deletes a production database. A zero-click email attack turns an assistant against its user. Signed payment mandates are proposed.", "Showed what is at stake."],
      ["2026", "The rules begin", "Two American courts disagree about whose act an agent's is. NIST publishes ten design tenets. The FIDO Alliance, the OECD and competition authorities take up agents.", "Started the catching up."]
    ];
    body.innerHTML = `<div class="tline" role="group" aria-label="Timeline"></div><div data-r></div><div class="tl-card" aria-live="polite"></div><div class="btnrow" style="margin-top:.8rem" data-b></div>`;
    const tl = body.querySelector(".tline");
    const dots = EV.map((e, i) => { const b = el("button", { type: "button", "aria-label": `${e[0]}: ${e[1]}`, html: `<i></i><span>${e[0]}</span>` }); b.addEventListener("click", () => { stop(); sl.set(i); }); tl.appendChild(b); return b; });
    const sl = range(body.querySelector("[data-r]"), { label: "Drag through the years", min: 0, max: EV.length - 1, value: 0, fmt: (v) => EV[v][0], onInput: show });
    function show(i) {
      dots.forEach((d, k) => { d.classList.toggle("past", k < i); d.classList.toggle("on", k === i); });
      const c = body.querySelector(".tl-card"), e = EV[i];
      c.innerHTML = `<div class="yr">${e[0]}</div><div><h4>${e[1]}</h4><p>${e[2]}</p><p class="did">${e[3]}</p></div>`;
      c.classList.remove("swap"); void c.offsetWidth; c.classList.add("swap");
    }
    let timer = 0;
    const stop = () => { clearInterval(timer); timer = 0; play.textContent = "Play"; };
    const play = button(body.querySelector("[data-b]"), "Play", () => {
      if (timer) return stop();
      if (sl.value >= EV.length - 1) sl.set(0);
      play.textContent = "Pause";
      timer = setInterval(() => { if (sl.value >= EV.length - 1) return stop(); sl.set(sl.value + 1); }, Press.isCalm() ? 1200 : 2400);
    }, "solid");
    show(0);
  });
})();
