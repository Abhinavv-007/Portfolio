/* The Glass Ballot Box · read-only Proof Core ledger */
(function () {
  "use strict";

  const P = window.DripedProof;
  const BASE = "https://proof.abhnv.in";
  const ORIGIN = "proof.abhnv.in/ballot/reader-ledger-2026-12";
  const BALLOT_PATH = "/ballot/reader-ledger-2026-12";
  const ROOT_ORIGIN = "proof.abhnv.in/root";
  const ROOT_PATH = "/root";
  const BALLOT_KEY =
    "proof.abhnv.in/ballot/reader-ledger-2026-12+8e5aaf2e+AWARSV62WvdkAtU8N8x0ieqg41fQTvY4Re7Oy4AthIJ6";
  const ROOT_KEY =
    "proof.abhnv.in/root+85b8e1f2+Ac4AFI6NEIQIlEsS5iSxYV5j5EJUVCg4R88POAU8fOSY";
  const WITNESS_KEYS = [
    "witness-1.abhnv.in+6950346b+BO2cqQUAk7PQLn7fCrdkujw6wD5yRG2nxRxWTqNUIbvk",
    "witness-2.abhnv.in+43288bd5+BFSgYdsVtDrElEXzf+RmGbl7ClVBgh7aEt8TeT+P5Tp2",
    "witness-3.abhnv.in+50bf7adc+BJLwxtjPpzU+huckJpYW5qy+5+WhWpbVB/FRBg7/zRk0"
  ];
  const MANIFEST = {
    v: 1,
    id: "reader-ledger-2026-12",
    title: "The reader ledger",
    org: "Driped Proof",
    questions: [
      {
        id: "protect",
        max: 1,
        min: 1,
        options: [
          { id: "secrecy", label: "My secret ballot" },
          { id: "proof", label: "Public proof of the count" },
          { id: "speed", label: "A fast result" }
        ],
        title: "What should an election you can trust protect first?"
      }
    ],
    opens: 1796332710,
    closes: 1827868710,
    trustees: { k: 2, n: 2 },
    trusteeNames: ["Trustee 1", "Trustee 2"],
    voters: 24,
    clientBundleHash: "114ca0fb840e29044f382575b6900e1931d871460d1c5acdd975b3e187d99968"
  };

  function compareBytes(left, right) {
    return P.equalBytes(left, right);
  }

  async function fetchText(path) {
    let response;
    try {
      response = await fetch(`${BASE}${path}`, {
        cache: "no-store",
        signal: AbortSignal.timeout(10000)
      });
    } catch {
      throw new Error("network");
    }
    if (!response.ok) throw new Error("network");
    return response.text();
  }

  async function fetchBytes(path) {
    let response;
    try {
      response = await fetch(`${BASE}${path}`, {
        signal: AbortSignal.timeout(10000)
      });
    } catch {
      throw new Error("network");
    }
    if (!response.ok) throw new Error("network");
    return new Uint8Array(await response.arrayBuffer());
  }

  async function readEntries(prefix, size) {
    const count = Number(size);
    if (!Number.isSafeInteger(count) || count < 1) throw new Error("invalid checkpoint size");
    const raw = [];
    for (let start = 0; start < count; start += 256) {
      const width = Math.min(256, count - start);
      const suffix = P.entryBundlePath(start / 256, width < 256 ? width : undefined);
      const bundle = P.parseEntryBundle(await fetchBytes(`${prefix}/${suffix}`), width);
      raw.push(...bundle);
    }
    if (raw.length !== count) throw new Error("entry count does not match checkpoint size");
    return {
      raw,
      entries: raw.map((bytes) => P.decodeEntry(bytes))
    };
  }

  function verifyEntryRoot(checkpoint, entries) {
    if (!compareBytes(P.rootFromLeaves(entries.raw), checkpoint.root)) {
      throw new Error("tree mismatch");
    }
  }

  async function readRecentRootEntries(size) {
    const count = Number(size);
    if (!Number.isSafeInteger(count) || count < 1) throw new Error("invalid checkpoint size");
    const bundleCount = Math.ceil(count / 256);
    const firstBundle = Math.max(0, bundleCount - 2);
    const entries = [];
    for (let bundleIndex = firstBundle; bundleIndex < bundleCount; bundleIndex += 1) {
      const start = bundleIndex * 256;
      const width = Math.min(256, count - start);
      const suffix = P.entryBundlePath(bundleIndex, width < 256 ? width : undefined);
      const raw = P.parseEntryBundle(await fetchBytes(`${ROOT_PATH}/${suffix}`), width);
      raw.forEach((bytes, offset) => {
        entries.push({
          raw: bytes,
          entry: P.decodeEntry(bytes),
          index: start + offset
        });
      });
    }
    return entries;
  }

  async function proveRootInclusion(checkpoint, entry) {
    const proof = await P.inclusionProofFromTiles(entry.index, checkpoint.size, {
      async readTiles(paths) {
        return Promise.all(paths.map(async (path) => {
          let response;
          try {
            response = await fetch(`${BASE}${ROOT_PATH}/${path}`, {
              signal: AbortSignal.timeout(10000)
            });
          } catch {
            throw new Error("network");
          }
          if (!response.ok) throw new Error("network");
          return new Uint8Array(await response.arrayBuffer());
        }));
      }
    });
    if (!P.verifyInclusion(
      P.hashTileEntry(entry.raw),
      entry.index,
      checkpoint.size,
      proof,
      checkpoint.root
    )) {
      throw new Error("root inclusion proof mismatch");
    }
  }

  function commitment(value) {
    return P.encodeHex(P.sha256(P.jcsBytes(value)));
  }

  function noteDigest(text) {
    return P.encodeHex(P.sha256(new TextEncoder().encode(text)));
  }

  Press.fig("fig-ledger", (root) => {
    const body = root.querySelector(".fig-body");
    body.innerHTML = `
      <div class="ledger">
        <section class="ledger-card" aria-live="polite">
          <p class="ledger-kicker">LIVE ELECTION · <span data-org></span></p>
          <h4 class="ledger-title" data-title>Loading the verified log…</h4>
          <p class="ledger-question" data-question></p>
          <ul class="ledger-options" data-options></ul>
          <div class="ledger-metrics">
            <p><span>Status</span><b data-status>Checking</b></p>
            <p><span>Cast entries</span><b data-count>—</b></p>
          </div>
          <p class="ledger-count-note">Counts every <code>ballot.cast</code> entry, including revotes. The tally uses the latest accepted cast per credential.</p>
          <a class="ledger-booth" href="/glass-ballot/e/reader-ledger-2026-12" rel="noopener">Vote in the booth <span aria-hidden="true">↗</span></a>
          <p class="ledger-credential">Voting needs a one-time credential from the organiser.</p>
        </section>
        <section class="tape" aria-label="Sealed ballot commitments">
          <div class="tape-h"><span>Sealed commitments</span><span data-refresh>Loading</span></div>
          <label class="ledger-search">Find a ballot by its log commitment
            <input type="search" data-search autocomplete="off" spellcheck="false" placeholder="Paste the full c value">
          </label>
          <p class="ledger-search-result" data-search-result aria-live="polite"></p>
          <div class="tape-list" data-list aria-live="polite"><p class="tape-empty">Loading the live log…</p></div>
        </section>
      </div>
      <section class="ledger-verify" aria-label="Browser verification">
        <div class="ledger-verify-head">
          <div><p class="ledger-kicker">INDEPENDENT CHECK</p><h4>Verify in your browser</h4></div>
          <div data-verify-button></div>
        </div>
        <ol class="ledger-steps">
          <li data-step="ballot"><span class="ledger-mark">·</span><span><b>Ballot checkpoint signature</b><small>Waiting for the signed checkpoint.</small></span></li>
          <li data-step="tree"><span class="ledger-mark">·</span><span><b>Tiles and entry bundles</b><small>Waiting to rebuild the Merkle root.</small></span></li>
          <li data-step="manifest"><span class="ledger-mark">·</span><span><b>Public manifest commitment</b><small>Waiting to compare the embedded public manifest with entry 0.</small></span></li>
          <li data-step="root"><span class="ledger-mark">·</span><span><b>Root checkpoint and witnesses</b><small>Waiting for the root log and witness signatures.</small></span></li>
          <li data-step="inclusion"><span class="ledger-mark">·</span><span><b>Ballot checkpoint in the root log</b><small>Waiting for the root-log inclusion check.</small></span></li>
        </ol>
        <p class="ledger-live-note" data-note aria-live="polite"></p>
      </section>`;

    const title = body.querySelector("[data-title]");
    const question = body.querySelector("[data-question]");
    const options = body.querySelector("[data-options]");
    const status = body.querySelector("[data-status]");
    const count = body.querySelector("[data-count]");
    const list = body.querySelector("[data-list]");
    const search = body.querySelector("[data-search]");
    const searchResult = body.querySelector("[data-search-result]");
    const refreshLabel = body.querySelector("[data-refresh]");
    const note = body.querySelector("[data-note]");
    let casts = [];
    let refreshTimer = null;
    let inFlight = null;
    let onScreen = false;
    let hasStarted = false;
    let lastBallot = null;
    let lastRoot = null;
    let lastInclusion = null;
    const autoStopAt = performance.timeOrigin + 15 * 60 * 1000;

    function checkpointKey(checkpoint) {
      return `${checkpoint.size}:${P.encodeHex(checkpoint.root)}`;
    }

    function canAutoRefresh() {
      return onScreen && document.visibilityState === "visible" && Date.now() < autoStopAt;
    }

    function scheduleAutoRefresh() {
      clearTimeout(refreshTimer);
      refreshTimer = null;
      if (canAutoRefresh()) {
        refreshTimer = setTimeout(() => {
          refreshTimer = null;
          if (canAutoRefresh()) void refresh();
        }, 60000);
      }
    }

    function setStep(name, state, text) {
      const item = body.querySelector(`[data-step="${name}"]`);
      item.dataset.state = state;
      item.querySelector(".ledger-mark").textContent =
        state === "ok" ? "✓" : state === "bad" ? "×" : state === "working" ? "…" : "·";
      item.querySelector("small").textContent = text;
    }

    function resetSteps() {
      setStep("ballot", "working", "Checking the signature with the pinned election key.");
      setStep("tree", "idle", "Waiting to rebuild the Merkle root.");
      setStep("manifest", "idle", "Waiting to compare the embedded public manifest with entry 0.");
      setStep("root", "idle", "Waiting for the root log and witness signatures.");
      setStep("inclusion", "idle", "Waiting for the root-log inclusion check.");
    }

    function showInvalidCastFailure() {
      const message = "A cast entry has an invalid commitment or event kind.";
      title.textContent = "The live log could not be verified";
      body.querySelector("[data-org]").textContent = "";
      question.textContent = "";
      options.replaceChildren();
      status.textContent = "Verification failed";
      count.textContent = "—";
      searchResult.textContent = "";
      refreshLabel.textContent = "Verification failed";
      note.textContent = message;
      setStep("tree", "bad", message);
      const empty = document.createElement("p");
      empty.className = "tape-empty";
      empty.textContent = "The signed log did not pass browser verification.";
      list.replaceChildren(empty);
    }

    function paintCasts() {
      if (casts.some((entry) =>
        typeof entry.c !== "string" ||
        !/^[0-9a-f]{64}$/.test(entry.c) ||
        typeof entry.kind !== "string" ||
        !/^[a-z][a-z.]{0,40}$/.test(entry.kind)
      )) {
        showInvalidCastFailure();
        return false;
      }
      const query = search.value.trim().toLowerCase();
      const matches = query ? casts.filter((entry) => entry.c.toLowerCase().includes(query)) : [];
      if (!casts.length) {
        const empty = document.createElement("p");
        empty.className = "tape-empty";
        empty.textContent = "No sealed cast commitments are in this checkpoint.";
        list.replaceChildren(empty);
      } else {
        const rows = casts.slice().reverse().map((entry) => {
          const row = document.createElement("div");
          row.className = "tline";
          row.dataset.c = entry.c;
          if (query && entry.c.toLowerCase().includes(query)) row.classList.add("match");
          const index = document.createElement("b");
          index.textContent = `#${entry.index}`;
          const kind = document.createElement("span");
          kind.className = "tline-kind";
          kind.textContent = entry.kind;
          const commitmentValue = document.createElement("span");
          commitmentValue.className = "h";
          commitmentValue.title = entry.c;
          commitmentValue.textContent = `${entry.c.slice(0, 12)}…`;
          const time = document.createElement("time");
          time.textContent = new Date(entry.t * 1000).toLocaleString(undefined, {
            dateStyle: "medium",
            timeStyle: "short"
          });
          row.append(index, kind, commitmentValue, time);
          return row;
        });
        list.replaceChildren(...rows);
      }
      searchResult.textContent = query
        ? matches.length
          ? `Found ${matches.length} cast ${matches.length === 1 ? "entry" : "entries"}.`
          : "No cast entry matches that log commitment."
        : "";
      return true;
    }

    function showManifest() {
      title.textContent = MANIFEST.title;
      body.querySelector("[data-org]").textContent = MANIFEST.org;
      question.textContent = MANIFEST.questions[0].title;
      options.replaceChildren();
      MANIFEST.questions[0].options.forEach((option) => {
        const item = document.createElement("li");
        item.textContent = option.label;
        options.appendChild(item);
      });
    }

    async function refresh() {
      if (inFlight) return inFlight;
      clearTimeout(refreshTimer);
      refreshTimer = null;
      const run = (async () => {
      if (!P) {
        note.textContent = "The browser verifier did not load.";
        return;
      }
      resetSteps();
      note.textContent = "Checking the live Proof Core log…";
      refreshLabel.textContent = "Checking";
      body.querySelector("[data-verify-button] button").disabled = true;
      let currentStep = "ballot";
      try {
        const ballotSigned = await fetchText(`${BALLOT_PATH}/checkpoint`);
        const ballotVerified = P.verifyCheckpoint(ballotSigned, [BALLOT_KEY]);
        if (ballotVerified.checkpoint.origin !== ORIGIN) throw new Error("checkpoint origin mismatch");
        setStep("ballot", "ok", "The signed ballot checkpoint verifies against the pinned election key.");
        const ballotKey = checkpointKey(ballotVerified.checkpoint);
        let ballotEntries;
        if (lastBallot?.key === ballotKey) {
          ballotEntries = lastBallot.entries;
          setStep("tree", "ok", "The signed checkpoint is unchanged; reusing the previously verified entries.");
        } else {
          setStep("tree", "working", "Rebuilding the root from the decoded Proof Core entries.");
        }
        currentStep = "tree";
        if (!ballotEntries) {
          const ballotBundle = await readEntries(BALLOT_PATH, ballotVerified.checkpoint.size);
          verifyEntryRoot(ballotVerified.checkpoint, ballotBundle);
          ballotEntries = ballotBundle.entries;
          lastBallot = { key: ballotKey, entries: ballotEntries };
          setStep("tree", "ok", `The ${ballotEntries.length} decoded entries match the signed checkpoint root.`);
        }
        currentStep = "manifest";
        const manifestEntry = ballotEntries[0];
        if (!manifestEntry || manifestEntry.kind !== "ballot.manifest") {
          setStep("manifest", "bad", "manifest does not match the log");
          throw new Error("manifest does not match the log");
        }
        setStep("manifest", "working", "Computing SHA-256 over the canonical JSON manifest.");
        if (commitment(MANIFEST) !== manifestEntry.c) {
          setStep("manifest", "bad", "manifest does not match the log");
          throw new Error("manifest does not match the log");
        }
        setStep("manifest", "ok", "The embedded public manifest commitment matches entry 0.");

        currentStep = "root";
        setStep("root", "working", "Checking the root checkpoint and pinned witness quorum.");
        const rootSigned = await fetchText(`${ROOT_PATH}/checkpoint`);
        const rootVerified = P.verifyCheckpoint(rootSigned, [ROOT_KEY], WITNESS_KEYS, {
          minCosigners: 2
        });
        if (rootVerified.checkpoint.origin !== ROOT_ORIGIN) throw new Error("root origin mismatch");
        const rootKey = checkpointKey(rootVerified.checkpoint);
        let recentRootEntries;
        if (lastRoot?.key === rootKey) {
          recentRootEntries = lastRoot.entries;
        } else {
          recentRootEntries = await readRecentRootEntries(rootVerified.checkpoint.size);
          lastRoot = { key: rootKey, entries: recentRootEntries };
        }
        const cosigners = rootVerified.cosigners.length;
        setStep(
          "root",
          "ok",
          `The root checkpoint verifies with the pinned root key and ${cosigners} pinned witness cosignature${cosigners === 1 ? "" : "s"} (2 required).`
        );

        currentStep = "inclusion";
        const digest = noteDigest(ballotVerified.note.body);
        const inclusionKey = `${ballotKey}:${rootKey}:${digest}`;
        if (lastInclusion?.key === inclusionKey) {
          setStep("inclusion", lastInclusion.state, lastInclusion.text);
        } else {
          setStep("inclusion", "working", "Looking for the ballot checkpoint commitment in the latest root entries.");
          const inclusion = recentRootEntries.find(
            (item) => item.entry.kind === "root.checkpoint" && item.entry.c === digest
          );
          if (inclusion) {
            await proveRootInclusion(rootVerified.checkpoint, inclusion);
            const text = `The ballot checkpoint is included at root-log entry #${inclusion.index}.`;
            lastInclusion = { key: inclusionKey, state: "ok", text };
            setStep("inclusion", "ok", text);
          } else {
            const text = "not in the latest root entries yet";
            lastInclusion = { key: inclusionKey, state: "idle", text };
            setStep("inclusion", "idle", text);
          }
        }

        currentStep = "ballot";
        const castEntries = ballotEntries
          .map((entry, index) => ({ ...entry, index }))
          .filter((entry) => entry.kind === "ballot.cast");
        currentStep = "tree";
        casts = castEntries;
        if (!paintCasts()) throw new Error("invalid cast entry");
        const latest = ballotEntries.at(-1)?.kind;
        status.textContent = ballotEntries.some((entry) => entry.kind === "ballot.result")
          ? "Complete"
          : ballotEntries.some((entry) => entry.kind === "ballot.close")
            ? "Closed"
            : ballotEntries.some((entry) => entry.kind === "ballot.open")
              ? "Open"
              : latest === "ballot.manifest"
                ? "Setup"
                : "Live";
        count.textContent = String(castEntries.length);
        showManifest();
        paintCasts();
        note.textContent =
          lastInclusion?.state === "ok"
            ? "Verified from Proof Core. This board shows sealed commitments, not ballot contents."
            : "Ballot log verified; root inclusion is pending. This board shows sealed commitments, not ballot contents.";
        refreshLabel.textContent = "Checks every 60 seconds while visible";
      } catch (error) {
        const message = error instanceof Error ? error.message : "";
        if (message === "manifest does not match the log") {
          setStep("manifest", "bad", "manifest does not match the log");
          title.textContent = "Manifest verification failed";
          body.querySelector("[data-org]").textContent = "";
          question.textContent = "";
          options.replaceChildren();
          status.textContent = "Unverified";
          count.textContent = "—";
          casts = [];
          paintCasts();
          refreshLabel.textContent = "Verification failed";
          note.textContent = "manifest does not match the log";
        } else if (message === "network") {
          if (currentStep) setStep(currentStep, "idle", "Waiting for the live log to return.");
          title.textContent = "The live log could not be reached";
          body.querySelector("[data-org]").textContent = "";
          question.textContent = "";
          options.replaceChildren();
          status.textContent = "Offline";
          count.textContent = "—";
          casts = [];
          searchResult.textContent = "";
          const empty = document.createElement("p");
          empty.className = "tape-empty";
          empty.textContent = "The live log could not be reached.";
          list.replaceChildren(empty);
          refreshLabel.textContent = "Offline";
          note.textContent = "The live log could not be reached.";
        } else {
          title.textContent = "The live log could not be verified";
          body.querySelector("[data-org]").textContent = "";
          question.textContent = "";
          options.replaceChildren();
          status.textContent = "Verification failed";
          count.textContent = "—";
          casts = [];
          const empty = document.createElement("p");
          empty.className = "tape-empty";
          empty.textContent = "The signed log did not pass browser verification.";
          list.replaceChildren(empty);
          refreshLabel.textContent = "Verification failed";
          note.textContent = `Verification failed: ${message || "unexpected proof data"}.`;
          setStep(currentStep, "bad", message === "invalid cast entry"
            ? "A cast entry has an invalid commitment or event kind."
            : `Verification failed: ${message || "unexpected proof data"}.`);
        }
      } finally {
        body.querySelector("[data-verify-button] button").disabled = false;
        scheduleAutoRefresh();
      }
      })();
      inFlight = run;
      try {
        return await run;
      } finally {
        if (inFlight === run) inFlight = null;
      }
    }

    const verifyButton = FK.button(
      body.querySelector("[data-verify-button]"),
      "Verify in your browser",
      () => {
        clearTimeout(refreshTimer);
        void refresh();
      },
      "solid"
    );
    verifyButton.setAttribute("data-verify", "");
    search.addEventListener("input", paintCasts);
    if (typeof IntersectionObserver === "function") {
      const observer = new IntersectionObserver((entries) => {
        onScreen = entries.some((entry) => entry.isIntersecting);
        if (!onScreen) {
          clearTimeout(refreshTimer);
          refreshTimer = null;
        } else if (canAutoRefresh() && document.visibilityState === "visible") {
          if (!hasStarted) {
            hasStarted = true;
            void refresh();
          } else {
            scheduleAutoRefresh();
          }
        }
      });
      observer.observe(root);
    }
    document.addEventListener("visibilitychange", () => {
      if (!canAutoRefresh()) {
        clearTimeout(refreshTimer);
        refreshTimer = null;
      } else if (hasStarted) {
        scheduleAutoRefresh();
      }
    });
  });
})();
