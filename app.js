/* ==========================================================================
   Packet Tracer Tudástár — Alkalmazásvezérlő (app.js)
   ========================================================================== */

(function () {
  const state = {
    grade: 13,
    topicId: "acl-std-ext",
    pasteReadyView: false,
    searchQuery: "",
    theme: localStorage.getItem("pt-theme") || "light"
  };

  // Support shareable URL hashes like #11/dhcpv4 or #13/nat-pat
  function loadStateFromHash() {
    const raw = (window.location.hash || "").replace(/^#/, "");
    if (!raw) return;
    const [gStr, tId] = raw.split("/");
    const gNum = Number(gStr);
    if ([10, 11, 12, 13].includes(gNum)) {
      state.grade = gNum;
      const list = window.PT_DATA.topicsByGrade[gNum] || [];
      if (tId && (tId === "cheatsheet" || list.some((t) => t.id === tId))) {
        state.topicId = tId;
      } else if (list.length > 0) {
        state.topicId = list[0].id;
      }
    }
  }

  function syncHash() {
    const list = window.PT_DATA.topicsByGrade[state.grade] || [];
    const suffix = list.length > 0 ? `/${state.topicId}` : "";
    const target = `#${state.grade}${suffix}`;
    if (window.location.hash !== target) {
      history.replaceState(null, "", target);
    }
  }

  document.documentElement.setAttribute("data-theme", state.theme);
  loadStateFromHash();

  const els = {
    gradeNav: document.getElementById("grade-selector"),
    appShell: document.getElementById("app-shell"),
    pasteToggle: document.getElementById("paste-mode-toggle"),
    themeToggle: document.getElementById("theme-toggle"),
    searchInput: document.getElementById("search-input"),
    toast: document.getElementById("toast")
  };

  let toastTimer = null;
  function showToast(msg) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2400);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function formatInline(str) {
    return escapeHtml(str)
      .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }

  function highlightIosCmd(cmd) {
    let html = escapeHtml(cmd);
    // IPv4 / IPv6 prefixes & addresses
    html = html.replace(
      /\b(\d{1,3}(?:\.\d{1,3}){3}(?:\/\d{1,2})?|2001:[0-9a-fA-F:/]+|fe80::[0-9a-fA-F:/]*|ff02::[0-9a-fA-F:]*)\b/gi,
      '<span class="cli-ip">$1</span>'
    );
    html = html.replace(/\b(permit)\b/g, '<span class="cli-permit">$1</span>');
    html = html.replace(/\b(deny)\b/g, '<span class="cli-deny">$1</span>');
    html = html.replace(
      /\b(access-list|ip access-list|ip access-group|access-class|ip nat|overload|encapsulation|ppp authentication|tunnel|crypto|isakmp|ipsec|transform-set|interface|line vty|transport input|username|hostname|show|debug|license|ip dhcp|ip helper-address|ipv6|switchport|vlan)\b/g,
      '<span class="cli-kw">$1</span>'
    );
    return html;
  }

  function buildPasteReadyText(block) {
    return block.lines
      .filter((l) => l.cmd)
      .map((l) => l.cmd)
      .join("\n");
  }

  function renderCliBlock(block) {
    const cleanText = buildPasteReadyText(block);
    const linesHtml = block.lines
      .map((line) => {
        if (line.comment) {
          if (state.pasteReadyView) return "";
          return `<span class="cli-line cli-comment">${escapeHtml(line.comment)}</span>`;
        }
        const promptPart = state.pasteReadyView
          ? ""
          : `<span class="cli-prompt">${escapeHtml(line.prompt)} </span>`;
        return `<span class="cli-line">${promptPart}${highlightIosCmd(line.cmd)}</span>`;
      })
      .filter(Boolean)
      .join("");

    return `
      <div class="cli-block">
        <div class="cli-bar">
          <div class="cli-bar-left">
            <span class="cli-host-tag">${escapeHtml(block.device)}</span>
            <span class="cli-title">${formatInline(block.title)}</span>
          </div>
          <button class="cli-copy" data-copy="${encodeURIComponent(cleanText)}">Másolás (CLI)</button>
        </div>
        ${block.desc && !state.pasteReadyView ? `<div class="cli-note">${formatInline(block.desc)}</div>` : ""}
        <pre class="cli-pre"><code>${linesHtml}</code></pre>
      </div>
    `;
  }

  function renderGradeSelector() {
    els.gradeNav.innerHTML = window.PT_DATA.grades
      .map((g) => {
        const count = (window.PT_DATA.topicsByGrade[g.id] || []).length;
        const active = g.id === state.grade && !state.searchQuery ? "active" : "";
        return `
          <button class="grade-btn ${active}" data-grade="${g.id}">
            <span>${g.label}</span>
            ${count > 0 ? `<span class="grade-count">[${count}]</span>` : ""}
          </button>
        `;
      })
      .join("");

    els.gradeNav.querySelectorAll(".grade-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const newGrade = Number(btn.dataset.grade);
        state.grade = newGrade;
        state.searchQuery = "";
        if (els.searchInput) els.searchInput.value = "";
        const list = window.PT_DATA.topicsByGrade[newGrade] || [];
        if (list.length > 0 && !list.some((t) => t.id === state.topicId)) {
          state.topicId = list[0].id;
        }
        syncHash();
        renderAll();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
  }

  function renderSidebar(topics) {
    return `
      <aside class="sidebar">
        <div>
          <div class="sidebar-heading">
            <span>${state.grade}. ÉVFOLYAM</span>
            <span>${topics.length} TÉMAKÖR</span>
          </div>
          <nav class="topic-nav">
            ${topics
              .map(
                (t) => `
              <button class="topic-link ${state.topicId === t.id ? "active" : ""}" data-topic="${t.id}">
                <span class="topic-num">${t.num}</span>
                <span>${escapeHtml(t.title)}</span>
              </button>
            `
              )
              .join("")}
            <button class="topic-link ${state.topicId === "cheatsheet" ? "active" : ""}" data-topic="cheatsheet" style="margin-top:4px; border-top:1px solid var(--border); padding-top:10px;">
              <span class="topic-num">ALL</span>
              <span>Összes parancs egyben</span>
            </button>
          </nav>
        </div>

        <div class="sidebar-note">
          <strong>Packet Tracer beillesztés</strong>
          A <code>Másolás (CLI)</code> gomb kizárólag a futtatható parancsokat másolja (prompt és kommentek nélkül), így közvetlenül beilleszthető a router/switch CLI fülére.
        </div>
      </aside>
    `;
  }

  function renderTopicMain(topic, topics) {
    const idx = topics.findIndex((t) => t.id === topic.id);
    const prev = idx > 0 ? topics[idx - 1] : null;
    const next = idx < topics.length - 1 ? topics[idx + 1] : null;

    return `
      <main class="main-content">
        <section class="panel">
          <div class="topic-meta-line">${state.grade}. ÉVFOLYAM / ${topic.num} — ${escapeHtml(topic.category.toUpperCase())}</div>
          <h1 class="topic-title">${escapeHtml(topic.title)}</h1>
          <p class="topic-lead">${formatInline(topic.lead)}</p>

          <div class="specs-grid">
            ${topic.keyRules
              .map(
                (r) => `
              <div class="spec-cell">
                <span class="spec-label">${escapeHtml(r.label)}</span>
                <span class="spec-val">${escapeHtml(r.val)}</span>
              </div>
            `
              )
              .join("")}
          </div>
        </section>

        <section class="panel">
          <h2 class="section-heading">
            <span>Topológia és Léptethető Csomagszimuláció</span>
            <small>Használd az Előző / Következő gombokat a folyamat léptetéséhez</small>
          </h2>
          <div id="simulator-mount"></div>
          ${topic.hasWildcardCalc ? '<div id="wildcard-mount"></div>' : ""}
        </section>

        <section class="panel">
          <h2 class="section-heading">
            <span>${escapeHtml(topic.comparisonTable.title)}</span>
          </h2>
          <div class="table-wrap">
            <table class="ref-table">
              <thead>
                <tr>${topic.comparisonTable.headers.map((h) => `<th>${h}</th>`).join("")}</tr>
              </thead>
              <tbody>
                ${topic.comparisonTable.rows
                  .map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`)
                  .join("")}
              </tbody>
            </table>
          </div>
        </section>

        <section class="panel">
          <h2 class="section-heading">
            <span>Cisco IOS Parancsok</span>
            <small>Packet Tracer kompatibilis parancssorok</small>
          </h2>
          <div class="cli-stack">
            ${topic.cliBlocks.map((b) => renderCliBlock(b)).join("")}
          </div>
        </section>

        <section class="panel">
          <h2 class="section-heading">
            <span>Fontos tudnivalók és hibaelhárítás</span>
          </h2>
          <div class="notes-grid">
            ${topic.tips
              .map(
                (tip) => `
              <div class="note-card ${tip.ok ? "ok" : ""}">
                <div class="note-title">${formatInline(tip.title)}</div>
                <p>${formatInline(tip.text)}</p>
              </div>
            `
              )
              .join("")}
          </div>
        </section>

        <nav class="pager-row">
          ${
            prev
              ? `<button class="pager-link" data-goto="${prev.id}">
                  <span class="pager-sub">← Előző</span>
                  <span class="pager-title">${prev.num}. ${escapeHtml(prev.title)}</span>
                </button>`
              : `<div></div>`
          }
          ${
            next
              ? `<button class="pager-link next" data-goto="${next.id}">
                  <span class="pager-sub">Következő →</span>
                  <span class="pager-title">${next.num}. ${escapeHtml(next.title)}</span>
                </button>`
              : `<button class="pager-link next" data-goto="cheatsheet">
                  <span class="pager-sub">Összesítés →</span>
                  <span class="pager-title">Összes parancs egyben</span>
                </button>`
          }
        </nav>
      </main>
    `;
  }

  function renderCheatsheet(topics) {
    return `
      <main class="main-content">
        <section class="panel">
          <div class="topic-meta-line">${state.grade}. ÉVFOLYAM — PARANCSGYŰJTEMÉNY</div>
          <h1 class="topic-title">${state.grade}. évfolyam — Összes parancs egyben</h1>
          <p class="topic-lead">Az évfolyam összes Cisco IOS konfigurációs és ellenőrző parancsa egy oldalon összegyűjtve.</p>
        </section>

        ${topics
          .map(
            (t) => `
          <section class="panel">
            <h2 class="section-heading">
              <span>${t.num}. ${escapeHtml(t.title)}</span>
              <button class="mode-btn" data-goto="${t.id}">Ábra és magyarázat megnyitása →</button>
            </h2>
            <div class="cli-stack">
              ${t.cliBlocks.map((b) => renderCliBlock(b)).join("")}
            </div>
          </section>
        `
          )
          .join("")}
      </main>
    `;
  }

  function renderEmptyGrade(gradeId) {
    return `
      <div class="empty-grade-wrap">
        <section class="panel" style="text-align:center; padding: 44px 28px;">
          <div class="topic-meta-line">${gradeId}. ÉVFOLYAM</div>
          <h1 class="topic-title" style="margin-bottom:8px;">${gradeId}. évfolyam</h1>
          <p class="topic-lead" style="margin:0 auto 22px;">Ehhez az évfolyamhoz jelenleg még nincs feltöltve tananyag.</p>
          <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">
            <button class="step-btn" data-jump-grade="11">11. évfolyam megnyitása (4 témakör)</button>
            <button class="step-btn primary" data-jump-grade="13">13. évfolyam megnyitása (6 témakör)</button>
          </div>
        </section>
      </div>
    `;
  }

  function renderGlobalSearch(query) {
    const q = query.toLowerCase().trim();
    const groups = [];

    [11, 13].forEach((gId) => {
      (window.PT_DATA.topicsByGrade[gId] || []).forEach((topic) => {
        const hitTopic =
          topic.title.toLowerCase().includes(q) ||
          topic.subtitle.toLowerCase().includes(q) ||
          topic.lead.toLowerCase().includes(q);

        const blocks = topic.cliBlocks.filter((b) => {
          if (hitTopic) return true;
          if (b.title.toLowerCase().includes(q) || (b.desc && b.desc.toLowerCase().includes(q))) return true;
          return b.lines.some(
            (l) => (l.cmd && l.cmd.toLowerCase().includes(q)) || (l.comment && l.comment.toLowerCase().includes(q))
          );
        });

        if (blocks.length > 0) {
          groups.push({ grade: gId, topic, blocks });
        }
      });
    });

    return `
      <main class="main-content" style="grid-column: 1 / -1;">
        <div class="panel" style="display:flex; align-items:center; justify-content:space-between; gap:12px; padding:12px 18px;">
          <span>Keresés az összes évfolyamban: <strong>${escapeHtml(query)}</strong> (${groups.length} témakör)</span>
          <button class="step-btn" id="clear-search-btn">Keresés törlése</button>
        </div>
        ${
          groups.length === 0
            ? `<section class="panel"><p style="margin:0;color:var(--text-muted);">Nincs találat. Próbáld pl.: <code>helper-address</code>, <code>dhcpv6</code>, <code>native</code>, <code>overload</code>, <code>chap</code>, <code>isakmp</code>.</p></section>`
            : groups
                .map(
                  (g) => `
              <section class="panel">
                <h2 class="section-heading">
                  <span>[${g.grade}. évf.] ${g.topic.num}. ${escapeHtml(g.topic.title)}</span>
                  <button class="mode-btn" data-open-grade="${g.grade}" data-open-topic="${g.topic.id}">Témakör megnyitása →</button>
                </h2>
                <div class="cli-stack">
                  ${g.blocks.map((b) => renderCliBlock(b)).join("")}
                </div>
              </section>
            `
                )
                .join("")
        }
      </main>
    `;
  }

  function bindEvents() {
    els.appShell.querySelectorAll("[data-topic], [data-goto]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.topicId = btn.dataset.topic || btn.dataset.goto;
        syncHash();
        renderAll();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    els.appShell.querySelectorAll("[data-jump-grade]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const g = Number(btn.dataset.jumpGrade);
        state.grade = g;
        const list = window.PT_DATA.topicsByGrade[g] || [];
        if (list.length > 0) state.topicId = list[0].id;
        syncHash();
        renderAll();
      });
    });

    els.appShell.querySelectorAll("[data-open-grade]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.grade = Number(btn.dataset.openGrade);
        state.topicId = btn.dataset.openTopic;
        state.searchQuery = "";
        if (els.searchInput) els.searchInput.value = "";
        syncHash();
        renderAll();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    const clearBtn = document.getElementById("clear-search-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        state.searchQuery = "";
        if (els.searchInput) els.searchInput.value = "";
        renderAll();
      });
    }

    els.appShell.querySelectorAll(".cli-copy").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const raw = decodeURIComponent(btn.dataset.copy);
        try {
          await navigator.clipboard.writeText(raw);
        } catch (_) {
          const ta = document.createElement("textarea");
          ta.value = raw;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
        }
        btn.classList.add("copied");
        const orig = btn.textContent;
        btn.textContent = "Másolva";
        showToast("Parancsok vágólapra másolva (Packet Tracerbe beilleszthető).");
        setTimeout(() => {
          btn.classList.remove("copied");
          btn.textContent = orig;
        }, 1600);
      });
    });
  }

  function renderAll() {
    window.PT_SIM.clearSimTimers();
    renderGradeSelector();

    if (state.searchQuery.trim().length > 0) {
      els.appShell.innerHTML = renderGlobalSearch(state.searchQuery);
      bindEvents();
      return;
    }

    const topics = window.PT_DATA.topicsByGrade[state.grade] || [];
    if (topics.length === 0) {
      els.appShell.innerHTML = renderEmptyGrade(state.grade);
      bindEvents();
      return;
    }

    if (state.topicId === "cheatsheet") {
      els.appShell.innerHTML = `${renderSidebar(topics)}${renderCheatsheet(topics)}`;
      bindEvents();
      return;
    }

    const activeTopic = topics.find((t) => t.id === state.topicId) || topics[0];
    state.topicId = activeTopic.id;

    els.appShell.innerHTML = `${renderSidebar(topics)}${renderTopicMain(activeTopic, topics)}`;
    bindEvents();

    const simMount = document.getElementById("simulator-mount");
    if (simMount) {
      window.PT_SIM.mount(activeTopic.simulatorType, simMount);
    }
    if (activeTopic.hasWildcardCalc) {
      const wcMount = document.getElementById("wildcard-mount");
      if (wcMount) window.PT_SIM.mountWildcardCalc(wcMount);
    }
  }

  if (els.pasteToggle) {
    els.pasteToggle.addEventListener("click", () => {
      state.pasteReadyView = !state.pasteReadyView;
      els.pasteToggle.classList.toggle("active", state.pasteReadyView);
      renderAll();
    });
  }

  if (els.themeToggle) {
    els.themeToggle.addEventListener("click", () => {
      state.theme = state.theme === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", state.theme);
      localStorage.setItem("pt-theme", state.theme);
      els.themeToggle.textContent = state.theme === "light" ? "Sötét mód" : "Világos mód";
    });
    els.themeToggle.textContent = state.theme === "light" ? "Sötét mód" : "Világos mód";
  }

  if (els.searchInput) {
    els.searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderAll();
    });
  }

  window.addEventListener("hashchange", () => {
    loadStateFromHash();
    renderAll();
  });

  syncHash();
  renderAll();
})();
