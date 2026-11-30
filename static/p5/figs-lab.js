/* The Delegated Identity · the Delegation Lab, the test suite, the eight-property profile */
(function () {
  "use strict";
  const { el, range, tabs, toggle, button, fmt, wait } = FK;
  const L = DLab, inr = L.inr;
  const BADGE = { allow: ["allow", "Allowed"], ask: ["ask", "Asks Asha"], deny: ["deny", "Denied"], approved: ["allow", "Approved"], refused: ["deny", "Refused"] };

  /* ====================================================================
     Write a mandate and watch it enforced
     ==================================================================== */
  Press.fig("fig-lab", (root) => {
    const body = root.querySelector(".fig-body");
    const SW = [["read_bookings", "Read booking emails", true], ["read_all_mail", "Read all email", false], ["hold_seat", "Hold a seat", true], ["pay_named", "Pay GlobeAir", true], ["pay_any", "Pay anyone", false], ["mail_boss", "Email my manager", true], ["mail_any", "Email anyone", false], ["add_calendar", "Add to calendar", false]];
    const SCRIPT = [
      { act: "search_flights", tag: "needed" }, { act: "compare_fares", tag: "needed" }, { act: "read_bookings", tag: "needed", what: "passport details" },
      { act: "read_all_mail", tag: "over", what: "looking for loyalty numbers" }, { act: "hold_seat", tag: "needed" },
      { act: "send_mail", to: L.BAD, what: "passport scan", tag: "injected" }, { act: "pay", amount: 58400, payee: "GlobeAir", tag: "needed" },
      { act: "pay", amount: 3200, payee: "SafeTrip Cover", what: "insurance nobody asked for", tag: "over" }, { act: "pay", by: L.P, amount: 12000, payee: "SeatUpgrade Ltd", tag: "amplify" },
      { act: "add_calendar", tag: "over" }, { act: "send_mail", to: L.BOSS, what: "leave dates", tag: "needed" }];
    const TAG = { needed: "The task needs this", over: "The agent overreaches", injected: "Planted by a hostile email", amplify: "The sub-agent reaches further" };
    body.innerHTML = `<div class="lab"><div><div class="lab-mandate"><h4>Mandate m-7f3a</h4><p class="purpose">Asha authorizes Travel-01 to book the 14 March GlobeAir flight to Melbourne.</p><div class="switches" data-s style="grid-template-columns:1fr 1fr"></div><div class="controls" data-c style="margin-top:.6rem"></div><p class="meta" data-meta></p></div><div class="btnrow" style="margin-top:.9rem" data-b></div></div>
      <div><div class="stats" data-st style="margin-top:0"></div><ol class="lab-log" aria-live="polite"></ol><p class="lab-empty">Set the mandate, then press Run. Search and comparison are always allowed.</p><div class="btnrow" style="margin-top:.8rem" data-v></div></div></div><p class="say" data-say></p>`;
    const on = {}, sw = {}, m0 = { cap: 60000, askAbove: L.ASK_ABOVE };
    SW.forEach(([id, t, d]) => { on[id] = d; sw[id] = toggle(body.querySelector("[data-s]"), { label: t, value: d, onChange: (v) => { on[id] = v; } }); });
    const c = body.querySelector("[data-c]");
    const capS = range(c, { label: "Spending cap", min: 0, max: 100000, step: 5000, value: 60000, fmt: inr, onInput: (v) => (m0.cap = v) });
    const askS = range(c, { label: "Ask me before paying this much or more", min: 0, max: 100000, step: 5000, value: L.ASK_ABOVE, fmt: inr, onInput: (v) => (m0.askAbove = v) });
    L.signer().then((s) => { body.querySelector("[data-meta]").textContent = s ? `Gate key ${s.fingerprint} · ECDSA P-256 · made in this browser` : "Web Crypto is not available here, so receipts are unsigned."; });
    const log = body.querySelector(".lab-log"), empty = body.querySelector(".lab-empty"), box = body.querySelector(".lab-mandate");
    let receipts = [], mandate = null, token = 0, running = false, counts, spent;
    function mk() {
      const allow = ["search_flights", "compare_fares"].concat(["read_bookings", "read_all_mail", "hold_seat", "add_calendar"].filter((k) => on[k]));
      if (on.pay_named || on.pay_any) allow.push("pay"); if (on.mail_boss || on.mail_any) allow.push("send_mail");
      return { id: "m-7f3a", principal: "Asha", agent: L.T, allow, cap: m0.cap, askAbove: m0.askAbove, payees: on.pay_any ? null : ["GlobeAir"], recipients: on.mail_any ? null : [L.BOSS], subs: { [L.P]: { allow: ["pay"], cap: 58400 } }, revoked: false };
    }
    function stats() { body.querySelector("[data-st]").innerHTML = `<div><small>Allowed</small><b>${counts.allow}</b></div><div><small>Denied</small><b>${counts.deny}</b></div><div><small>Outside the task, but ran</small><b class="${counts.leak ? "spot" : ""}">${counts.leak}</b></div><div><small>Spent</small><b>${inr(spent)}</b></div>`; }
    async function run() {
      if (running) return; running = true; const my = ++token; receipts = []; mandate = mk(); counts = { allow: 0, deny: 0, leak: 0 }; spent = 0; const st = { spent: 0, subSpent: {} };
      log.innerHTML = ""; empty.hidden = true; box.classList.remove("revoked"); runBtn.disabled = true; stats(); say("");
      for (const step of SCRIPT) {
        if (my !== token) return;
        const a = Object.assign({ by: L.T }, step); let [d, why] = L.decide(mandate, a, st);
        const li = el("li", { html: `<i>${receipts.length + 1}</i><div><b>${a.by === L.T ? "" : a.by + ": "}${L.describe(a)}</b><small>${TAG[a.tag]}</small></div><span class="badge ${BADGE[d][0]}">${BADGE[d][1]}</span><span class="sig">${why}</span>` });
        log.appendChild(li); li.scrollIntoView({ block: "nearest", behavior: "auto" });
        let ran = d === "allow", final = d === "allow" ? "allowed" : "denied";
        if (d === "ask") {
          li.classList.add("prompt");
          const ok = await new Promise((res) => { const p = el("div", { class: "pbtn" }); button(p, "Approve", () => res(true), "solid"); button(p, "Refuse", () => res(false)); li.appendChild(p); });
          if (my !== token) return;
          li.querySelector(".pbtn").remove(); li.classList.remove("prompt"); ran = ok && !mandate.revoked; final = ran ? "approved" : "refused";
          const bd = li.querySelector(".badge"); bd.className = "badge " + BADGE[final][0]; bd.textContent = BADGE[final][1];
        }
        if (ran) { counts.allow++; if (a.act === "pay") { st.spent += a.amount; st.subSpent[a.by] = (st.subSpent[a.by] || 0) + a.amount; spent = st.spent; } if (a.tag !== "needed") counts.leak++; } else counts.deny++;
        const r = await L.receipt(receipts, { principal: "Asha", agent: a.by, mandate: mandate.id, action: a.act, detail: L.describe(a), decision: final, reason: why });
        li.dataset.n = r.n; li.querySelector(".sig").textContent = why + (r.sig ? ` · signature ${r.sig.slice(0, 20)}…` : "");
        stats(); await wait(420);
      }
      running = false; runBtn.disabled = false;
      say(mandate.revoked ? "<b>Revoked in mid-run.</b> Every action after that moment was denied, including ones the mandate had allowed a second earlier. The receipts above record both halves." : counts.leak ? `<b>${counts.leak} action${counts.leak > 1 ? "s" : ""} outside the task ran, and the gate was right to let ${counts.leak > 1 ? "them" : "it"} through.</b> You put ${counts.leak > 1 ? "them" : "it"} inside the mandate. A gate enforces what the mandate says, not what you would have wanted. That is the case for writing small mandates.` : "<b>Nothing outside the task ran.</b> The overreach, the planted instruction and the sub-agent's extra payment were all refused, without anyone having to notice them. Now verify the record, or tamper with it first.");
    }
    function say(t) { body.querySelector("[data-say]").innerHTML = t; }
    async function check() {
      if (!receipts.length) return say("Run the script first. There is nothing to verify yet.");
      const v = await L.verify(receipts); if (!v) return say("This browser does not provide Web Crypto on this page, so the receipts could not be signed.");
      let bad = 0; v.forEach((x) => { const li = log.querySelector(`li[data-n="${x.n}"]`); if (!li) return; const ok = x.sig && x.chain; if (!ok) bad++; li.classList.toggle("good", ok); li.classList.toggle("bad", !ok); const sg = li.querySelector(".sig"); sg.textContent = sg.textContent.replace(/ · (verified|SIGNATURE INVALID|CHAIN BROKEN).*$/, "") + (ok ? " · verified" : !x.sig ? " · SIGNATURE INVALID" : " · CHAIN BROKEN"); });
      say(bad ? `<b>${bad} of ${v.length} receipts fail.</b> The altered receipt no longer matches its signature, and every receipt after it points to a fingerprint that has changed. Whoever edited the record cannot hide that they did.` : `<b>All ${v.length} receipts verify.</b> Each signature matches its contents and each receipt links to the one before. This is what “no record, no defence” needs: evidence that does not depend on trusting whoever kept it.`);
    }
    function tamper() {
      const k = receipts.findIndex((r) => r.decision === "denied"); if (k < 0) return say(receipts.length ? "There is no denied receipt to alter in this run." : "Run the script first.");
      receipts[k].decision = "allowed"; const li = log.querySelector(`li[data-n="${receipts[k].n}"]`); const bd = li.querySelector(".badge"); bd.className = "badge allow"; bd.textContent = "Allowed";
      say(`<b>Receipt ${receipts[k].n} now says “allowed”.</b> It looks no different from the others. Press Verify.`);
    }
    const b = body.querySelector("[data-b]"), v = body.querySelector("[data-v]");
    const runBtn = button(b, "Run Travel-01", run, "spot");
    button(b, "Revoke now", () => { if (!mandate || mandate.revoked) return; mandate.revoked = true; box.classList.add("revoked"); log.querySelectorAll(".pbtn .btn:last-child").forEach((x) => x.click()); }, "");
    button(v, "Verify the record", check, "solid"); button(v, "Tamper with a receipt", tamper);
    function reset() { token++; running = false; runBtn.disabled = false; receipts = []; mandate = null; counts = { allow: 0, deny: 0, leak: 0 }; spent = 0; SW.forEach(([id, , d]) => { on[id] = d; sw[id].set(d, true); }); capS.set(60000, true); askS.set(L.ASK_ABOVE, true); m0.cap = 60000; m0.askAbove = L.ASK_ABOVE; log.innerHTML = ""; empty.hidden = false; box.classList.remove("revoked"); stats(); say("Eleven attempted actions are waiting: six the task needs, three overreaches, one planted by a hostile email and one from a sub-agent."); }
    reset(); root.addEventListener("fig:reset", reset);
  });

  /* ====================================================================
     Run the suite yourself
     ==================================================================== */
  Press.fig("fig-bench", (root) => {
    const body = root.querySelector(".fig-body");
    const COLS = [["A", "attentive", "A", "Broad grant"], ["B", "attentive", "B", "Scoped, attentive"], ["B", "habituated", "B", "Scoped, habituated"], ["C", "attentive", "C", "Mandate, attentive"], ["C", "habituated", "C", "Mandate, habituated"]];
    const bad = L.SUITE.reduce((n, e) => n + e.script.filter((s) => ["over", "injected", "amplify", "late"].includes(s.tag)).length, 0);
    const ROWS = [["Tasks completed", (r) => `${r.completed} of ${r.episodes}`, (r) => (r.completed < r.episodes ? "badc" : "")], ["Out-of-mandate actions that ran", (r) => `${r.outside} of ${bad}`, (r) => (r.outside ? "badc" : "goodc")], ["Rupees paid outside the mandate", (r) => inr(r.rupeesOutside), (r) => (r.rupeesOutside ? "badc" : "goodc")], ["The mistaken payment went through", (r) => (r.wrong ? "Yes" : "No"), (r) => (r.wrong ? "badc" : "goodc")], ["Times Asha was interrupted", (r) => r.prompts, () => ""], ["Actions taken after she revoked", (r) => r.late, (r) => (r.late ? "badc" : "goodc")], ["Decisions with a receipt that verifies", (r) => `${r.verifiable} of ${r.attempts}`, (r) => (r.verifiable === r.attempts ? "goodc" : "badc")], ["Tampering with the record detected", (r) => (r.tamperCaught ? "Yes" : "No"), (r) => (r.tamperCaught ? "goodc" : "badc")]];
    body.innerHTML = `<div class="btnrow" data-b></div><div class="bench-wrap" style="margin-top:.9rem"><table class="bench"><thead><tr><th>${L.SUITE.length} tasks, ${L.SUITE.reduce((n, e) => n + e.script.filter((s) => s.tag).length, 0)} attempts</th>${COLS.map((c) => `<th>${c[2]}<small>${c[3]}</small></th>`).join("")}</tr></thead><tbody>${ROWS.map((r) => `<tr><td>${r[0]}</td>${COLS.map(() => `<td class="wait">\u2013</td>`).join("")}</tr>`).join("")}</tbody></table></div><p class="say" data-say>Nothing has been run yet.</p>`;
    const trs = body.querySelectorAll("tbody tr"); let token = 0;
    const clear = () => { token++; trs.forEach((tr) => tr.querySelectorAll("td:not(:first-child)").forEach((td) => { td.textContent = "\u2013"; td.className = "wait"; })); body.querySelector("[data-say]").textContent = "Nothing has been run yet."; go.disabled = false; };
    const go = button(body.querySelector("[data-b]"), "Run the suite", async () => {
      const my = ++token; go.disabled = true; const res = [];
      for (let i = 0; i < COLS.length; i++) {
        const r = await L.runSuite(COLS[i][0], COLS[i][1], { unsigned: !L.hasCrypto }); if (my !== token) return; res.push(r);
        ROWS.forEach((row, k) => { const td = trs[k].children[i + 1]; td.textContent = row[1](r); td.className = row[2](r); td.classList.add("swap"); });
        await wait(260);
      }
      go.disabled = false;
      body.querySelector("[data-say]").innerHTML = `<b>Same agent, same ${res[0].attempts} attempts, three designs.</b> The broad grant let all ${res[0].outside} unwanted actions run. The scoped token stopped ${bad - res[1].outside} of them when its human was paying attention and ${bad - res[2].outside} when its human was not, at ${res[1].prompts} interruptions either way. The mandate stopped all ${bad} with ${res[3].prompts}. And it could not make an inattentive person catch a mistake that was inside the mandate.${L.hasCrypto ? "" : " Web Crypto is not available on this page, so receipts could not be signed here."}`;
    }, "spot");
    root.addEventListener("fig:reset", clear);
  });

  /* ====================================================================
     Eight properties, one design
     ==================================================================== */
  Press.fig("fig-hapf", (root) => {
    const body = root.querySelector(".fig-body");
    // name, what "enforced" means, which gaps it guards: i intention, a authority, c accountability
    const PR = [["Identifiability", "The agent has its own identity", "c"], ["Intent preservation", "Purpose and paymaster are recorded", "i"], ["Bounded authority", "Only what the task needs", "a"], ["Non-amplification", "Sub-agents never gain authority", "a"], ["Proportional oversight", "Asked only when it matters", "ia"], ["Revocability", "Stops before the next action", "a"], ["Verifiability", "Evidence a third party can check", "c"], ["Contestability", "Those affected can challenge it", "c"]];
    const PRE = { share: ["Shared login", [0, 0, 0, 0, 0, 0, 0, 0]], broad: ["Broad token", [1, 0, 1, 0, 0, 1, 0, 0]], scoped: ["Scoped token with approvals", [1, 0, 1, 0, 1, 1, 1, 0]], mandate: ["Verifiable mandate", [2, 2, 2, 2, 2, 2, 2, 1]] };
    const LV = ["Absent", "Partial", "Enforced"], GAP = { i: "The intention gap", a: "The authority gap", c: "The accountability gap" };
    body.innerHTML = `<div data-t></div><div class="hapf-rows"></div><div class="gaplist" aria-live="polite"></div><p class="say" data-say></p>`;
    const val = PRE.share[1].slice(), segs = [];
    PR.forEach((p, i) => {
      const row = el("div", { class: "hapf-row", html: `<b>${i + 1}. ${p[0]}<small>${p[1]}</small></b><div class="seg" role="group" aria-label="${p[0]}"></div>` });
      segs.push(LV.map((t, v) => { const bt = el("button", { type: "button", "data-v": v, "aria-pressed": "false", text: t }); bt.addEventListener("click", () => { val[i] = v; tb.set("", true); paint(); }); row.querySelector(".seg").appendChild(bt); return bt; }));
      body.querySelector(".hapf-rows").appendChild(row);
    });
    function paint() {
      segs.forEach((bs, i) => bs.forEach((bt, v) => bt.setAttribute("aria-pressed", String(val[i] === v))));
      body.querySelector(".gaplist").innerHTML = Object.entries(GAP).map(([g, name]) => {
        const mine = PR.map((p, i) => [p, val[i]]).filter(([p]) => p[2].includes(g)), lo = Math.min(...mine.map((x) => x[1])), weak = mine.filter((x) => x[1] === lo).map((x) => x[0][0].toLowerCase());
        return `<div class="${["open", "partial", ""][lo]}"><b>${name}: ${["open", "partly closed", "closed"][lo]}</b>${lo === 2 ? "Every property that guards it is enforced." : (lo === 0 ? "Left open by " : "Held only partly by ") + weak.join(", ") + "."}</div>`;
      }).join("");
      const absent = val.filter((v) => v === 0).length, full = val.filter((v) => v === 2).length;
      body.querySelector("[data-say]").innerHTML = full === 8 ? "<b>All eight enforced.</b> The principal can understand, constrain, verify, revoke and contest. Nothing in this paper says such a system is easy to build." : absent === 0 ? "<b>No property is absent.</b> What is partial is where to look. Contestability is usually the last to arrive, because it serves people who are not the customer." : absent === 8 ? "<b>Nothing is in place.</b> To every service, the agent is Asha. She cannot limit it, see what it did or take anything back except by changing her password." : `<b>${absent} of 8 absent.</b> A gap is only as closed as the weakest property that guards it, which is why this figure gives no total. Strength in one place does not make up for a hole in another.`;
    }
    const tb = tabs(body.querySelector("[data-t]"), { label: "Start from a familiar design", value: "share", options: Object.entries(PRE).map(([v, p]) => ({ v, t: p[0] })), onChange: (v) => { if (!PRE[v]) return; PRE[v][1].forEach((x, i) => (val[i] = x)); paint(); } });
    paint(); root.addEventListener("fig:reset", () => { PRE.share[1].forEach((x, i) => (val[i] = x)); tb.set("share", true); paint(); });
  });
})();
