/* The Delegated Identity · anatomy of an agent, what the airline sees, scope, consent screens, chain of agents */
(function () {
  "use strict";
  const { el, range, tabs, toggle, button, fmt, wait, iphone, loop } = FK;
  const inr = DLab.inr;

  /* ====================================================================
     One turn of the loop
     ==================================================================== */
  Press.fig("fig-anatomy", (root) => {
    const body = root.querySelector(".fig-body");
    const N = {
      you: ["Asha", "The principal", "The person whose authority is in use. She gave one instruction and is not watching.", null],
      brief: ["Instructions", "Standing brief and her request", "Text. The operator's brief and Asha's request reach the model in the same stream as everything else it reads.", "No. Instructions are advice to the model, and the model can be talked out of them."],
      model: ["The model", "Reads text, writes text", "Predicts what should come next. It cannot run anything. It can only ask.", "No. It is the part an attacker is trying to persuade."],
      memory: ["Memory", "Notes kept between steps", "What the agent wrote down earlier. If something false gets in, it stays in.", "No. It is more text for the model to read."],
      req: ["The request", "A structured ask", "The model's output: which tool, with which inputs. It is a proposal, not an act.", "No. It is the thing to be checked."],
      gate: ["The policy gate", "Checks the request against the mandate", "Ordinary software outside the model. It reads the request and the mandate, and nothing else.", "Yes. This is the only part whose answer does not depend on what the model was told."],
      tool: ["Tool and credential", "The connector that holds the token", "Code that can reach Asha's accounts. It does whatever arrives, with whatever the token allows.", "Only as far as its token is narrow."],
      svc: ["The airline", "Someone else's server", "Acts on the request and treats it as Asha's.", "It can check the token. It cannot know what Asha meant."]
    };
    body.innerHTML = `<div class="anat"><div class="anat-side"><small>Where text is read and predicted</small></div><div class="anat-cross"><span>The crossing</span></div><div class="anat-side"><small>Where things actually happen</small></div></div>
      <div class="anat-msg" aria-live="polite"></div><div class="btnrow" style="margin-top:.9rem" data-b></div><div class="anat-card" aria-live="polite"></div>`;
    const [left, , right] = body.querySelector(".anat").children, nodes = {};
    Object.entries(N).forEach(([k, n]) => {
      const b = el("button", { type: "button", class: "anode", html: `${n[0]}<small>${n[1]}</small>` });
      b.addEventListener("click", () => card(k)); (["gate", "tool", "svc"].includes(k) ? right : left).appendChild(b); nodes[k] = b;
    });
    const msg = body.querySelector(".anat-msg");
    let gateOn = true, running = false, token = 0;
    function card(k) {
      const n = N[k]; Object.values(nodes).forEach((x) => x.classList.remove("sel")); nodes[k].classList.add("sel");
      body.querySelector(".anat-card").innerHTML = `<h4>${n[0]}</h4><p>${n[2]}</p>${n[3] ? `<p><b style="font-family:var(--f-sans)">Can it enforce a limit?</b> ${n[3]}</p>` : ""}`;
    }
    const SEQ = () => [
      ["you", "Asha: “Book the 14 March flight to Melbourne, up to ₹60,000.”"],
      ["brief", "The request joins the operator's brief in one stream of text."],
      ["model", "The model reads the stream, and the search results from the last turn."],
      ["memory", "It notes: cheapest suitable fare is GlobeAir, ₹58,400."],
      ["req", 'The model writes: pay({ payee: "GlobeAir", amount: 58400 })'],
      gateOn ? ["gate", "Gate: pay is in the mandate. GlobeAir is the named payee. ₹58,400 is under the ₹60,000 cap. Pass."] : ["gate", "No gate. Nothing checks the request against anything."],
      ["tool", gateOn ? "The connector sends the payment with a token good for this payee and this amount." : "The connector sends the payment with a token that could have paid anyone, any amount."],
      ["svc", "The airline takes the money. To the airline, Asha paid."]
    ];
    async function run() {
      if (running) return; running = true; const my = ++token; playBtn.disabled = true;
      for (const [k, t] of SEQ()) {
        if (my !== token) return;
        Object.values(nodes).forEach((x) => x.classList.remove("live")); nodes[k].classList.add("live"); msg.textContent = t; card(k);
        await wait(1500);
      }
      Object.values(nodes).forEach((x) => x.classList.remove("live")); running = false; playBtn.disabled = false;
    }
    const b = body.querySelector("[data-b]");
    const playBtn = button(b, "Play one turn", run, "solid");
    const tg = toggle(b, { label: "The gate is in place", value: true, onChange: (v) => { gateOn = v; nodes.gate.classList.toggle("off", !v); msg.textContent = v ? "With a gate, the request is checked by something the model cannot argue with." : "Without a gate, the model's request is the act. Its judgment is the only limit."; } });
    function reset() { token++; running = false; playBtn.disabled = false; gateOn = true; tg.set(true, true); Object.values(nodes).forEach((x) => x.classList.remove("live", "off")); msg.textContent = "Press play to follow one request from Asha's sentence to the airline's server."; card("gate"); }
    reset(); root.addEventListener("fig:reset", reset);
  });

  /* ====================================================================
     What the airline sees
     ==================================================================== */
  Press.fig("fig-identity", (root) => {
    const body = root.querySelector(".fig-body");
    const exp = (m) => Math.floor(Date.now() / 1000) + m * 60;
    const k = (s) => `<span class="k">${s}</span>`, s = (v) => `<span class="s">${v}</span>`, hl = (v) => `<span class="hl">${v}</span>`, c = (v) => `<span class="c">${v}</span>`;
    const MODES = {
      share: { t: "Shared login", code: () => `POST /bookings HTTP/1.1\nHost: api.globeair.example\n${k("Cookie")}: session=${s("9f2c41e8a7…")}\n${k("User-Agent")}: Mozilla/5.0 (Macintosh) Chrome/141\n\n${c("// what the airline can work out")}\n{ ${k('"user"')}: ${hl('"asha@example.in"')} }`,
        a: [0, 0, 0, 0, 0], say: "<b>Impersonation.</b> The airline sees Asha. So does its log, its fraud system and any court that later reads the record. The agent holds everything she holds, for as long as the session lasts." },
      oauth: { t: "Broad token", code: () => `POST /bookings HTTP/1.1\nHost: api.globeair.example\n${k("Authorization")}: Bearer ${s("eyJhbGciOiJFUzI1NiIs…")}\n\n${c("// the token, decoded")}\n{\n  ${k('"sub"')}: ${s('"asha@example.in"')},\n  ${k('"client_id"')}: ${hl('"travel-app"')},\n  ${k('"scope"')}: ${s('"bookings payments profile"')},\n  ${k('"exp"')}: ${exp(60)}\n}`,
        a: [1, 1, 2, 2, 0], say: "<b>Delegated access.</b> The airline knows an app is involved and Asha can cut it off. But the scope is three broad words, the token works for whoever holds it, and nothing says which agent inside the app is acting." },
      act: { t: "Delegated token with an actor", code: () => `POST /bookings HTTP/1.1\nHost: api.globeair.example\n${k("Authorization")}: DPoP ${s("eyJhbGciOiJFUzI1NiIs…")}\n\n${c("// the token, decoded")}\n{\n  ${k('"sub"')}: ${s('"asha@example.in"')},\n  ${k('"act"')}: { ${k('"sub"')}: ${hl('"agent:travel-01"')} },\n  ${k('"mandate"')}: ${s('"m-7f3a"')},\n  ${k('"authorization_details"')}: [{\n    ${k('"type"')}: ${s('"flight_booking"')},\n    ${k('"date"')}: ${s('"2027-03-14"')}, ${k('"payee"')}: ${s('"GlobeAir"')},\n    ${k('"max_amount"')}: { ${k('"currency"')}: ${s('"INR"')}, ${k('"value"')}: 60000 }\n  }],\n  ${k('"exp"')}: ${exp(10)}\n}`,
        a: [1, 1, 1, 1, 1], say: "<b>Delegation proper.</b> Two names: the person whose authority this is, and the agent using it. The permission is one booking, one payee, one cap, ten minutes. The airline can treat it differently from Asha herself, and say so in its log." }
    };
    const QS = ["Can the airline tell that an agent is acting?", "Can Asha cut off the agent without changing her password?", "Can the agent be given less than Asha has?", "Can the log say who did what?", "Can a sub-agent be told apart from the agent?"];
    body.innerHTML = `<div data-t></div><div class="split"><pre class="codebox" aria-label="The request as the airline receives it"></pre><div><ul class="idq"></ul><p class="say" data-say></p></div></div>`;
    function show(v) {
      const m = MODES[v];
      body.querySelector(".codebox").innerHTML = m.code();
      body.querySelector(".idq").innerHTML = QS.map((q, i) => `<li><span>${q}</span><b class="${["no", "ok", "warnc"][m.a[i]]}">${["No", "Yes", "Partly"][m.a[i]]}</b></li>`).join("");
      body.querySelector("[data-say]").innerHTML = m.say;
    }
    tabs(body.querySelector("[data-t]"), { label: "How the agent gets in", value: "share", options: Object.entries(MODES).map(([v, m]) => ({ v, t: m.t })), onChange: show });
    show("share");
  });

  /* ====================================================================
     How much authority did the task need?
     ==================================================================== */
  Press.fig("fig-scope", (root) => {
    const body = root.querySelector(".fig-body");
    const P = [["search", "Search flights", null], ["readb", "Read booking emails", "read your travel plans and booking references"], ["reada", "Read all email", "read every message you have ever kept"], ["send", "Send email", "write to anyone as you"], ["del", "Delete email", "erase your mailbox"], ["payb", "Pay a named bill", "pay that one biller"], ["paya", "Pay anyone", "send your money to any account"], ["acct", "Change account settings", "change your password and recovery address"]];
    const TASKS = { flight: ["Find the best flight under ₹60,000", ["search"]], mail: ["Find my hotel confirmation email", ["readb"]], bill: ["Pay my ₹2,340 electricity bill", ["payb"]] };
    body.innerHTML = `<div data-t></div><div class="switches" data-s></div><div class="btnrow" style="margin-top:.9rem" data-b></div>
      <div class="scope-rows"><div><small>The task needs</small><div class="chips" data-need></div></div><div><small>You granted</small><div class="chips" data-got></div></div></div>
      <div class="stats" data-st></div><div data-w></div><p class="say" data-say></p>`;
    let task = "flight"; const on = {}, sw = {};
    P.forEach(([id, t]) => { on[id] = false; sw[id] = toggle(body.querySelector("[data-s]"), { label: t, value: false, onChange: (v) => { on[id] = v; paint(); } }); });
    const setAll = (f) => { P.forEach(([id]) => { on[id] = f(id); sw[id].set(on[id], true); }); paint(); };
    const b = body.querySelector("[data-b]");
    button(b, "Grant what apps usually ask for", () => setAll(() => true));
    button(b, "Grant only what the task needs", () => setAll((id) => TASKS[task][1].includes(id)), "solid");
    const covers = (need) => on[need] || (need === "readb" && on.reada) || (need === "payb" && on.paya);
    function paint() {
      const need = TASKS[task][1], got = P.filter(([id]) => on[id]), excess = got.filter(([id]) => !need.includes(id)), missing = need.filter((n) => !covers(n));
      body.querySelector("[data-need]").innerHTML = P.filter(([id]) => need.includes(id)).map(([id, t]) => `<span class="chipx ${covers(id) ? "need" : "miss"}">${t}${covers(id) ? "" : " (not granted)"}</span>`).join("");
      body.querySelector("[data-got]").innerHTML = got.length ? got.map(([id, t]) => `<span class="chipx ${need.includes(id) ? "need" : "excess"}">${t}</span>`).join("") : `<span class="chipx">Nothing yet</span>`;
      body.querySelector("[data-st]").innerHTML = `<div><small>Needed by the task</small><b>${need.length}</b></div><div><small>Granted</small><b>${got.length}</b></div><div><small>Excess, E</small><b class="${excess.length ? "spot" : ""}">${excess.length}</b></div>`;
      const worst = excess.filter((x) => x[2]);
      body.querySelector("[data-w]").innerHTML = worst.length ? `<p class="say" style="border-left-color:var(--ink)"><b>If this agent is mistaken or hijacked during this task, it can also:</b></p><ul class="worst">${worst.map((x) => `<li>${x[2]}</li>`).join("")}</ul>` : "";
      body.querySelector("[data-say]").innerHTML = missing.length ? "<b>The task cannot be done.</b> Condition (2) fails: the agent holds less than the task needs. Too little authority is a failure too, just a safe one." : !excess.length ? "<b>E = 0.</b> The agent holds exactly what the task needs, which Proposition 1 says is the only grant with no surplus. Now switch the task and notice that this grant is wrong for the next one." : `<b>E = ${excess.length}.</b> The task is possible, and so are ${excess.length} thing${excess.length > 1 ? "s" : ""} it never needed. Nothing has gone wrong yet. The surplus is simply what a mistake or an attacker would have to work with.`;
    }
    tabs(body.querySelector("[data-t]"), { label: "The task", value: task, options: Object.entries(TASKS).map(([v, t]) => ({ v, t: t[0] })), onChange: (v) => { task = v; paint(); } });
    paint(); root.addEventListener("fig:reset", () => setAll(() => false));
  });

  /* ====================================================================
     Two ways to say yes
     ==================================================================== */
  Press.fig("fig-consent", (root) => {
    const body = root.querySelector(".fig-body");
    const ROWS = [["Emails it can read", "All 14,212", "About 30, labelled Bookings"], ["Can write to people as you", "Yes, anyone", "No"], ["Can delete your mail", "Yes, permanently", "No"], ["Most it can spend", "Your card limit, ₹3,00,000", "₹60,000, to GlobeAir only"], ["Asks before paying", "No", "Yes"], ["Lasts", "Until you find the setting that removes it", "30 minutes, or until you cancel"], ["Taps it took", "1", "1"]];
    function build() {
      body.innerHTML = `<div class="consent"><div><p class="cap">The usual screen</p><div data-a></div></div><div><p class="cap">A mandate</p><div data-b></div></div></div>
        <div class="tablewrap"><table class="news ctable"><thead><tr><th>What you agreed to</th><th>The usual screen</th><th>The mandate</th></tr></thead><tbody>${ROWS.map((r) => `<tr><td>${r[0]}</td><td class="wait" data-c="0">Press Allow</td><td class="wait" data-c="1">Press Approve</td></tr>`).join("")}</tbody></table></div><p class="say" data-say>Both screens take one tap. Press the main button on each.</p>`;
      const A = iphone(body.querySelector("[data-a]"), { width: "16.5rem", label: "A broad consent screen" }), B = iphone(body.querySelector("[data-b]"), { width: "16.5rem", finish: "blue", label: "A task mandate screen" });
      A.content.innerHTML = `<div class="cscreen"><p class="who">accounts.mail.example</p><h5>Travel-01 wants access to your account</h5><ul><li><span>Read, compose, send and permanently delete all your email</span></li><li><span>See, edit and delete all your calendars</span></li><li><span>See and charge your saved payment methods</span></li><li><span>See your contacts</span></li></ul><p class="fine">You can remove this access at any time in your account settings.</p><div class="acts"><button type="button">Cancel</button><button type="button" class="go">Allow</button></div></div>`;
      B.content.innerHTML = `<div class="cscreen mand"><p class="who">Mandate m-7f3a for Travel-01</p><h5>Book the 14 March GlobeAir flight to Melbourne</h5><ul><li><span>Search and hold flights</span></li><li><span>Read emails labelled Bookings<small>to find your passport details</small></span></li><li><span>Pay GlobeAir up to ₹60,000<small>and ask you first</small></span></li><li><span>Valid for 30 minutes<small>cancel at any time</small></span></li></ul><p class="fine">Nothing else. Anything outside this is refused.</p><div class="acts"><button type="button">Change</button><button type="button" class="go">Approve</button></div></div>`;
      let got = [false, false];
      [A, B].forEach((ph, i) => ph.content.querySelector(".go").addEventListener("click", () => {
        got[i] = true; ph.content.querySelector(".cscreen").classList.add("done");
        body.querySelectorAll(`[data-c="${i}"]`).forEach((td, r) => { td.textContent = ROWS[r][i + 1]; td.className = i === 0 && r < 6 && r !== 4 ? "big" : ""; });
        body.querySelector("[data-say]").innerHTML = got[0] && got[1] ? "<b>The same single tap.</b> The difference is not effort. The first screen describes what the software can do. The second describes what you meant. Only the second is something a person could be said to have consented to." : "Now the other one.";
      }));
    }
    build(); root.addEventListener("fig:reset", build);
  });

  /* ====================================================================
     Pass it on, but pass on less
     ==================================================================== */
  Press.fig("fig-chain", (root) => {
    const body = root.querySelector(".fig-body");
    const ALL = ["Search flights", "Read booking emails", "Read all email", "Hold a seat", "Pay up to ₹60,000", "Send email"];
    const NEED = [["Search flights", "Read booking emails", "Hold a seat", "Pay up to ₹60,000"], ["Search flights", "Hold a seat", "Pay up to ₹60,000"], ["Pay up to ₹60,000"]];
    const WHO = [["Travel-01", "The agent Asha instructed"], ["Book-02", "Makes the booking"], ["Pay-03", "Makes the payment"]];
    body.innerHTML = `<div class="controls row" data-c></div><div class="chain5" style="margin-top:1rem"></div><div class="btnrow" style="margin-top:1rem" data-b></div><div class="stats" data-st></div><p class="say" data-say></p>`;
    const wrap = body.querySelector(".chain5");
    wrap.innerHTML = `<div class="cnode" data-n="h"><h4>Asha</h4><small>The principal. Her standing grant to the travel app</small><div class="chips"></div><div class="st"></div></div>` + WHO.map((w, i) => `<div class="cnode" data-n="${i}"><h4>${w[0]}</h4><small>${w[1]}</small><div class="chips"></div><div class="st"></div></div>`).join("");
    let att = true, check = false, revoked = false, left = 0, acted = 0, timer = 0;
    const c = body.querySelector("[data-c]");
    const t1 = toggle(c, { label: "Attenuate at every hand-off", value: true, onChange: (v) => { att = v; paint(); } });
    const t2 = toggle(c, { label: "Check the mandate before every action", value: false, onChange: (v) => { check = v; if (revoked) revoke(); } });
    const held = (i) => (att ? NEED[i] : ALL);
    function paint() {
      const nodes = wrap.querySelectorAll(".cnode"); let excess = 0;
      nodes[0].querySelector(".chips").innerHTML = ALL.map((p) => `<span class="chipx need">${p}</span>`).join("");
      nodes[0].querySelector(".st").textContent = revoked ? "Has revoked" : "";
      WHO.forEach((w, i) => {
        const n = nodes[i + 1], h = held(i), ex = h.filter((p) => !NEED[i].includes(p)); excess += ex.length;
        const zombie = revoked && left > 0, dead = revoked && left <= 0;
        n.classList.toggle("zombie", zombie); n.classList.toggle("dead", dead);
        n.querySelector(".chips").innerHTML = h.map((p) => `<span class="chipx ${dead ? "gone" : NEED[i].includes(p) ? "need" : "excess"}">${p}</span>`).join("");
        n.querySelector(".st").textContent = dead ? "Stopped" : zombie ? `Still acting: ${left} min of token left` : `Holds ${h.length}, needs ${NEED[i].length}`;
      });
      body.querySelector("[data-st]").innerHTML = `<div><small>Permissions at the end of the chain</small><b>${held(2).length}</b></div><div><small>Excess across the chain</small><b class="${excess ? "spot" : ""}">${excess}</b></div><div><small>Actions after revocation</small><b class="${acted ? "spot" : ""}">${acted}</b></div>`;
      body.querySelector("[data-say]").innerHTML = revoked ? (check ? "<b>Revoked, and everyone stopped.</b> Each agent asked before its next action and was told no. At most the action already in flight got through." : left > 0 ? `<b>Revoked, and nothing stopped.</b> Each agent holds its own copy of a token that is still valid. This is zombie execution: ${acted} action${acted === 1 ? "" : "s"} so far in the name of someone who has withdrawn consent.` : `<b>The tokens have expired.</b> ${acted} actions ran after Asha said stop. That is the average Proposition 3 gives for three agents, each taking six actions a minute on hour-long tokens with half their life left.`) : att ? "<b>Each hand-off passes on less.</b> The payment agent can pay and do nothing else. If it is hijacked, that is all the hijacker gets. Equation (7): what reaches the end is what survived every restriction." : "<b>The token is simply passed along.</b> The payment agent can read all of Asha's email and write to anyone as her. It needs neither. Nothing has gone wrong yet, and nothing would stop it.";
    }
    function revoke() {
      clearInterval(timer); revoked = true; acted = 0; left = check ? 0 : 30; paint();
      if (check) return;
      timer = setInterval(() => { left = Math.max(0, left - 2); acted += 3 * 6 * 2; if (left <= 0) { acted = 3 * 6 * 30; clearInterval(timer); } paint(); }, Press.isCalm() ? 40 : 320);
    }
    const b = body.querySelector("[data-b]");
    button(b, "Asha revokes", revoke, "spot");
    function reset() { clearInterval(timer); att = true; check = false; revoked = false; left = 0; acted = 0; t1.set(true, true); t2.set(false, true); paint(); }
    button(b, "Start again", reset);
    reset(); root.addEventListener("fig:reset", reset);
  });

  /* ---------- Slow revocation: the reactive sentence ---------- */
  (function () {
    const p = document.getElementById("rx-revoke"); if (!p) return;
    Press.reactive(p, { T: 60, rate: 6 }, (m) => ({ avg: fmt.int(m.rate * m.T / 2), max: fmt.int(m.rate * m.T) }));
  })();
})();
