/* ==========================================================================
   Packet Tracer Tudástár — Részletes, Léptethető Hálózati Szimulátor Motor
   Minden témakör összes üzemmódjával és hibalehetőségével (11. és 13. évf.)
   ========================================================================== */

(function () {
  let autoTimer = null;
  let activeKeyHandler = null;

  function stopAuto() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  function cleanupAll() {
    stopAuto();
    if (activeKeyHandler) {
      window.removeEventListener("keydown", activeKeyHandler);
      activeKeyHandler = null;
    }
  }

  /* ========================================================================
     Cisco / Packet Tracer Technical Vector Symbols
     ======================================================================== */
  function ptRouter(x, y, id, name, sub1, sub2) {
    return `
      <g id="${id}" transform="translate(${x}, ${y})">
        <path d="M -27,-7 L -27,10 A 27,10 0 0,0 27,10 L 27,-7 Z" class="dev-body" />
        <ellipse cx="0" cy="-7" rx="27" ry="10" class="dev-body" />
        <line x1="-14" y1="-7" x2="-3" y2="-7" class="dev-detail" />
        <polyline points="-6,-9.5 -3,-7 -6,-4.5" class="dev-detail" />
        <line x1="14" y1="-7" x2="3" y2="-7" class="dev-detail" />
        <polyline points="6,-9.5 3,-7 6,-4.5" class="dev-detail" />
        <line x1="0" y1="-13.5" x2="0" y2="-9.5" class="dev-detail" />
        <line x1="0" y1="-0.5" x2="0" y2="-4.5" class="dev-detail" />
        <text x="0" y="32" text-anchor="middle" class="lbl-dev">${name}</text>
        ${sub1 ? `<text x="0" y="45" text-anchor="middle" class="lbl-ip">${sub1}</text>` : ""}
        ${sub2 ? `<text x="0" y="57" text-anchor="middle" class="lbl-ip">${sub2}</text>` : ""}
      </g>
    `;
  }

  function ptSwitch(x, y, id, name, sub1, sub2) {
    return `
      <g id="${id}" transform="translate(${x}, ${y})">
        <polygon points="-30,-6 -20,-15 30,-15 20,-6" class="dev-body" />
        <rect x="-30" y="-6" width="50" height="17" class="dev-body" />
        <polygon points="20,-6 30,-15 30,2 20,11" class="dev-body" />
        <line x1="-18" y1="-11" x2="2" y2="-11" class="dev-detail" />
        <polyline points="-1,-13 2,-11 -1,-9" class="dev-detail" />
        <line x1="15" y1="-9" x2="-5" y2="-9" class="dev-detail" />
        <polyline points="-2,-11 -5,-9 -2,-7" class="dev-detail" />
        <rect x="-24" y="-1" width="5.5" height="4.5" class="dev-detail" />
        <rect x="-15" y="-1" width="5.5" height="4.5" class="dev-detail" />
        <rect x="-6" y="-1" width="5.5" height="4.5" class="dev-detail" />
        <rect x="3" y="-1" width="5.5" height="4.5" class="dev-detail" />
        <circle cx="14" cy="2.5" r="2" fill="#16a34a" />
        <text x="-3" y="25" text-anchor="middle" class="lbl-dev">${name}</text>
        ${sub1 ? `<text x="-3" y="38" text-anchor="middle" class="lbl-ip">${sub1}</text>` : ""}
        ${sub2 ? `<text x="-3" y="50" text-anchor="middle" class="lbl-ip">${sub2}</text>` : ""}
      </g>
    `;
  }

  function ptPC(x, y, id, name, sub1, sub2) {
    return `
      <g id="${id}" transform="translate(${x}, ${y})">
        <rect x="-19" y="-21" width="38" height="26" rx="1.5" class="dev-body" />
        <rect x="-15" y="-17" width="30" height="18" class="dev-detail" />
        <line x1="-5" y1="5" x2="-5" y2="10" class="dev-detail" />
        <line x1="5" y1="5" x2="5" y2="10" class="dev-detail" />
        <polygon points="-21,10 21,10 25,15 -25,15" class="dev-body" />
        <text x="0" y="29" text-anchor="middle" class="lbl-dev">${name}</text>
        ${sub1 ? `<text x="0" y="42" text-anchor="middle" class="lbl-ip">${sub1}</text>` : ""}
        ${sub2 ? `<text x="0" y="54" text-anchor="middle" class="lbl-ip">${sub2}</text>` : ""}
      </g>
    `;
  }

  function ptServer(x, y, id, name, sub1, sub2) {
    return `
      <g id="${id}" transform="translate(${x}, ${y})">
        <rect x="-17" y="-24" width="34" height="42" rx="1.5" class="dev-body" />
        <rect x="-11" y="-18" width="22" height="5.5" class="dev-detail" />
        <rect x="-11" y="-9" width="22" height="5.5" class="dev-detail" />
        <line x1="-11" y1="4" x2="11" y2="4" class="dev-detail" />
        <circle cx="7" cy="11" r="2.2" fill="#16a34a" />
        <text x="0" y="32" text-anchor="middle" class="lbl-dev">${name}</text>
        ${sub1 ? `<text x="0" y="45" text-anchor="middle" class="lbl-ip">${sub1}</text>` : ""}
        ${sub2 ? `<text x="0" y="57" text-anchor="middle" class="lbl-ip">${sub2}</text>` : ""}
      </g>
    `;
  }

  function ptLinkTri(x, y, state = "up") {
    const cls = state === "down" ? "link-down" : state === "amber" ? "link-amber" : "link-up";
    return `<polygon points="${x},${y - 4} ${x + 4.2},${y + 3.4} ${x - 4.2},${y + 3.4}" class="${cls}" />`;
  }

  function ptPdu(id) {
    return `
      <g id="${id}" class="pdu-env" style="opacity:0; transform: translate(0px, 0px); pointer-events:none;">
        <rect id="${id}-env" x="-18" y="-12" width="36" height="22" rx="1.5" fill="#fef08a" stroke="#1f2937" stroke-width="1.5" />
        <polyline points="-18,-12 0,0 18,-12" fill="none" stroke="#1f2937" stroke-width="1.3" />
        <line id="${id}-x1" x1="-9" y1="-9" x2="9" y2="7" stroke="#b91c1c" stroke-width="2.4" style="display:none;" />
        <line id="${id}-x2" x1="9" y1="-9" x2="-9" y2="7" stroke="#b91c1c" stroke-width="2.4" style="display:none;" />
        <rect id="${id}-tagbg" x="-48" y="13" width="96" height="16" rx="2" fill="#1f2328" />
        <text id="${id}-txt" x="0" y="24.5" text-anchor="middle" fill="#ffffff" font-family="var(--font-mono)" font-size="9.8" font-weight="600">PDU</text>
      </g>
    `;
  }

  function updatePdu(id, cfg) {
    const g = document.getElementById(id);
    if (!g) return;
    if (!cfg || !cfg.show) {
      g.style.opacity = "0";
      return;
    }
    const env = document.getElementById(`${id}-env`);
    const tagbg = document.getElementById(`${id}-tagbg`);
    const txt = document.getElementById(`${id}-txt`);
    const x1 = document.getElementById(`${id}-x1`);
    const x2 = document.getElementById(`${id}-x2`);

    const palette = {
      normal: { env: "#fef08a", badge: "#1f2328" },
      ok: { env: "#bbf7d0", badge: "#166534" },
      err: { env: "#fecaca", badge: "#991b1b" },
      tag: { env: "#bae6fd", badge: "#075985" },
      enc: { env: "#d8b4fe", badge: "#581c87" }
    };
    const p = palette[cfg.tone || "normal"] || palette.normal;
    if (env) env.setAttribute("fill", p.env);
    if (tagbg) tagbg.setAttribute("fill", p.badge);

    const isDrop = cfg.tone === "err";
    if (x1) x1.style.display = isDrop ? "block" : "none";
    if (x2) x2.style.display = isDrop ? "block" : "none";

    if (txt && cfg.label) {
      txt.textContent = cfg.label;
      const w = Math.max(64, cfg.label.length * 6.2 + 14);
      tagbg.setAttribute("width", w);
      tagbg.setAttribute("x", -w / 2);
    }

    g.style.opacity = "1";
    g.style.transform = `translate(${cfg.x}px, ${cfg.y}px)`;
  }

  /* ========================================================================
     Step-by-Step Engine (Supports Multiple Scenarios, 3 PDUs & Keyboard Arrows)
     ======================================================================== */
  function mountStepEngine(container, spec) {
    cleanupAll();
    let modeIdx = 0;
    let stepIdx = 0;

    function currentScenario() {
      return spec.scenarios[modeIdx];
    }

    function renderShell() {
      const scen = currentScenario();
      container.innerHTML = `
        <div class="sim-box">
          <div class="sim-top-bar">
            <div class="sim-modes">
              ${spec.scenarios
                .map(
                  (s, i) =>
                    `<button class="mode-btn ${i === modeIdx ? "active" : ""}" data-mode="${i}">${s.title}</button>`
                )
                .join("")}
            </div>
            <div class="sim-stepper">
              <button class="step-btn" id="sim-reset" title="Ugrás az 1. lépésre">Alaphelyzet</button>
              <button class="step-btn" id="sim-prev" title="Előző lépés (Balra nyíl)">← Előző</button>
              <span class="step-counter" id="sim-counter">1 / ${scen.steps.length}</span>
              <button class="step-btn primary" id="sim-next" title="Következő lépés (Jobbra nyíl)">Következő →</button>
              <button class="step-btn" id="sim-auto" title="Automatikus léptetés indítása / megállítása">Auto</button>
            </div>
          </div>

          <div class="sim-stage">
            <svg viewBox="0 0 840 248" class="sim-svg" id="sim-svg-stage">
              ${scen.svgMarkup}
              ${ptPdu("pdu-1")}
              ${ptPdu("pdu-2")}
              ${ptPdu("pdu-3")}
            </svg>
          </div>

          <div class="step-dots-bar" id="sim-dots"></div>

          <div class="sim-explain-bar">
            <span class="step-tag" id="sim-tag">1. LÉPÉS</span>
            <span id="sim-text"></span>
          </div>

          <div class="pdu-inspector">
            <table>
              <thead>
                <tr>${scen.tableHeaders.map((h) => `<th>${h}</th>`).join("")}</tr>
              </thead>
              <tbody id="sim-tbody"></tbody>
            </table>
          </div>
        </div>
      `;

      container.querySelectorAll(".mode-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          stopAuto();
          modeIdx = Number(btn.dataset.mode);
          stepIdx = 0;
          renderShell();
          applyStep();
        });
      });

      container.querySelector("#sim-reset").addEventListener("click", () => {
        stopAuto();
        updateAutoBtn();
        stepIdx = 0;
        applyStep();
      });

      container.querySelector("#sim-prev").addEventListener("click", () => {
        stopAuto();
        updateAutoBtn();
        if (stepIdx > 0) {
          stepIdx--;
          applyStep();
        }
      });

      container.querySelector("#sim-next").addEventListener("click", () => {
        stopAuto();
        updateAutoBtn();
        const max = currentScenario().steps.length - 1;
        if (stepIdx < max) {
          stepIdx++;
          applyStep();
        }
      });

      container.querySelector("#sim-auto").addEventListener("click", () => {
        if (autoTimer) {
          stopAuto();
          updateAutoBtn();
          return;
        }
        const max = currentScenario().steps.length - 1;
        if (stepIdx >= max) stepIdx = 0;
        applyStep();
        autoTimer = setInterval(() => {
          if (stepIdx < currentScenario().steps.length - 1) {
            stepIdx++;
            applyStep();
          } else {
            stopAuto();
            updateAutoBtn();
          }
        }, 1600);
        updateAutoBtn();
      });
    }

    function updateAutoBtn() {
      const b = container.querySelector("#sim-auto");
      if (b) b.textContent = autoTimer ? "Szünet" : "Auto";
    }

    function applyStep() {
      const scen = currentScenario();
      const step = scen.steps[stepIdx];
      const total = scen.steps.length;

      container.querySelector("#sim-counter").textContent = `${stepIdx + 1} / ${total}`;
      container.querySelector("#sim-prev").disabled = stepIdx === 0;
      container.querySelector("#sim-next").disabled = stepIdx === total - 1;

      const dotsEl = container.querySelector("#sim-dots");
      dotsEl.innerHTML = scen.steps
        .map(
          (st, i) =>
            `<button class="step-seg ${i <= stepIdx ? "done" : ""}" data-step="${i}" title="${i + 1}. lépés: ${st.badge || ""}"></button>`
        )
        .join("");
      dotsEl.querySelectorAll(".step-seg").forEach((seg) => {
        seg.addEventListener("click", () => {
          stopAuto();
          updateAutoBtn();
          stepIdx = Number(seg.dataset.step);
          applyStep();
        });
      });

      (scen.deviceIds || []).forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.classList.remove("dev-active", "dev-ok", "dev-err");
      });

      if (step.highlights) {
        Object.entries(step.highlights).forEach(([id, cls]) => {
          const el = document.getElementById(id);
          if (el && cls) el.classList.add(cls);
        });
      }

      updatePdu("pdu-1", step.pdu1 || { show: false });
      updatePdu("pdu-2", step.pdu2 || { show: false });
      updatePdu("pdu-3", step.pdu3 || { show: false });

      const tagEl = container.querySelector("#sim-tag");
      tagEl.className = `step-tag ${step.tone || ""}`;
      tagEl.textContent = step.badge || `${stepIdx + 1}. LÉPÉS`;
      container.querySelector("#sim-text").innerHTML = step.text;

      const tbody = container.querySelector("#sim-tbody");
      tbody.innerHTML = (step.rows || [])
        .map((r) => `<tr class="${r.cls || ""}">${r.cells.map((c) => `<td>${c}</td>`).join("")}</tr>`)
        .join("");
    }

    activeKeyHandler = function (e) {
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") {
        const max = currentScenario().steps.length - 1;
        if (stepIdx < max) {
          stopAuto();
          updateAutoBtn();
          stepIdx++;
          applyStep();
        }
      } else if (e.key === "ArrowLeft") {
        if (stepIdx > 0) {
          stopAuto();
          updateAutoBtn();
          stepIdx--;
          applyStep();
        }
      }
    };
    window.addEventListener("keydown", activeKeyHandler);

    renderShell();
    applyStep();
  }

  /* ========================================================================
     11 / 01. DHCPv4 — 4 TELJES ESET (Router, Helyi Szerver, Relay, APIPA hiba)
     ======================================================================== */
  function buildDhcpv4Spec() {
    const svgRouterMode = `
      <line x1="108" y1="80" x2="310" y2="122" class="wire-eth" />
      <line x1="108" y1="176" x2="310" y2="130" class="wire-eth" />
      <line x1="368" y1="125" x2="645" y2="125" class="wire-eth" />
      ${ptLinkTri(125, 84)} ${ptLinkTri(296, 119)} ${ptLinkTri(382, 125)} ${ptLinkTri(630, 125)}
      <text x="595" y="112" class="lbl-port">G0/0 (192.168.10.1/24)</text>

      ${ptPC(76, 80, "d4-pc1", "PC1 (DHCP Kliens)", "MAC: 000A.F311.2201", "IP: 0.0.0.0 → ?")}
      ${ptPC(76, 176, "d4-pc2", "PC2 (Másik gép)", "192.168.10.11")}
      ${ptSwitch(338, 125, "d4-sw", "SW1", "LAN 192.168.10.0/24")}
      ${ptRouter(675, 125, "d4-r1", "R1 (IOS DHCP Szerver)", "Pool: LAN_10_POOL", "Excl: .10.1 – .10.9")}
    `;

    const svgLocalSrv = `
      <line x1="105" y1="78" x2="320" y2="122" class="wire-eth" />
      <line x1="105" y1="176" x2="320" y2="130" class="wire-eth" />
      <line x1="378" y1="125" x2="645" y2="125" class="wire-eth" />
      ${ptLinkTri(122, 82)} ${ptLinkTri(392, 125)} ${ptLinkTri(630, 125)}
      <text x="595" y="112" class="lbl-port">G0/0 (.10.1 — nincs helper)</text>

      ${ptPC(75, 78, "d4-pc1", "PC1 (DHCP Kliens)", "0.0.0.0 → ?")}
      ${ptServer(75, 176, "d4-localsrv", "Helyi DHCP Szerver", "192.168.10.2/24", "Services → DHCP ON")}
      ${ptSwitch(348, 125, "d4-sw", "SW1", "Azonos alhálózat (.10.0/24)")}
      ${ptRouter(675, 125, "d4-r1", "R1 (Alapértelmezett átjáró)", "192.168.10.1/24")}
    `;

    const svgRelayMode = `
      <rect x="18" y="18" width="445" height="206" fill="none" stroke="var(--border)" stroke-dasharray="4 3" />
      <text x="28" y="34" class="lbl-port">LAN 10 (192.168.10.0/24 — Broadcast tartomány)</text>

      <rect x="520" y="18" width="302" height="206" fill="none" stroke="var(--border)" stroke-dasharray="4 3" />
      <text x="810" y="34" text-anchor="end" class="lbl-port">SZERVER HÁLÓZAT (192.168.99.0/24)</text>

      <line x1="102" y1="125" x2="238" y2="125" class="wire-eth" />
      <line x1="295" y1="125" x2="462" y2="125" class="wire-eth" />
      <line x1="518" y1="125" x2="722" y2="125" class="wire-eth" />
      ${ptLinkTri(116, 125)} ${ptLinkTri(448, 125)} ${ptLinkTri(532, 125)} ${ptLinkTri(708, 125)}
      <text x="405" y="110" class="lbl-port">G0/0 (.10.1 + helper)</text>
      <text x="575" y="110" class="lbl-port">G0/1 (.99.1)</text>

      ${ptPC(70, 125, "d4-pc1", "PC1", "0.0.0.0 → ?")}
      ${ptSwitch(266, 125, "d4-sw", "SW1", "VLAN 10")}
      ${ptRouter(490, 125, "d4-r1", "R1 (DHCP Relay)", "ip helper-address", "192.168.99.10")}
      ${ptServer(752, 125, "d4-srv", "Központi Server-PT", "192.168.99.10/24", "Pool: 192.168.10.0")}
    `;

    return {
      scenarios: [
        {
          title: "1. Router mint DHCPv4 (Teljes DORA)",
          svgMarkup: svgRouterMode,
          deviceIds: ["d4-pc1", "d4-pc2", "d4-sw", "d4-r1"],
          tableHeaders: ["Lépés", "L2 Dst MAC", "L3 Src IP → Dst IP", "L4 UDP", "DHCP Mezők / Router Állapot"],
          steps: [
            {
              badge: "1. DISCOVER (PC1→SW1)",
              text: "<strong>DHCP Discover indítása:</strong> PC1-nek nincs IP-címe (<code>0.0.0.0</code>), ezért L2/L3 broadcast üzenetet küld a switchnek.",
              highlights: { "d4-pc1": "dev-active", "d4-sw": "dev-active" },
              pdu1: { show: true, x: 205, y: 92, label: "1. DISCOVER (Broadcast)", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["1. Discover", "FF:FF:FF:FF:FF:FF", "0.0.0.0 → 255.255.255.255", "68 → 67", "CIADDR=0.0.0.0, Client MAC=000A.F311.2201"] }]
            },
            {
              badge: "2. SWITCH FLOODING",
              text: "<strong>Broadcast elárasztás:</strong> Mivel a cél MAC <code>FF:FF:FF:FF:FF:FF</code>, SW1 minden portján kiküldi: PC2 eldobja (nem DHCP szerver), R1 G0/0 viszont feldolgozza!",
              highlights: { "d4-sw": "dev-active", "d4-r1": "dev-active" },
              pdu1: { show: true, x: 510, y: 102, label: "DISCOVER → R1 G0/0", tone: "normal" },
              pdu2: { show: true, x: 190, y: 162, label: "PC2 eldobja ✕", tone: "err" },
              rows: [{ cls: "row-active", cells: ["2. Flood", "FF:FF:FF:FF:FF:FF", "0.0.0.0 → 255.255.255.255", "68 → 67", "R1 felismeri az UDP 67 kérést a G0/0-n"] }]
            },
            {
              badge: "3. OFFER (R1→PC1)",
              tone: "warn",
              text: "<strong>DHCP Offer:</strong> R1 ellenőrzi az <code>excluded-address (.1–.9)</code> listát, és az első szabad címet (<code>192.168.10.10</code>) ajánlja fel.",
              highlights: { "d4-r1": "dev-active", "d4-pc1": "dev-active" },
              pdu1: { show: true, x: 340, y: 102, label: "2. OFFER (192.168.10.10)", tone: "tag" },
              rows: [{ cls: "row-active", cells: ["3. Offer", "000A.F311.2201 / FF..", "192.168.10.1 → 255.255.255.255", "67 → 68", "YIADDR=192.168.10.10, Mask=/24, GW=.10.1, DNS=8.8.8.8"] }]
            },
            {
              badge: "4. REQUEST (PC1→R1)",
              text: "<strong>DHCP Request:</strong> PC1 még mindig <code>0.0.0.0</code> forrásból <strong>broadcastként</strong> küldi vissza a Requestet (hogy ha több DHCP szerver is adott ajánlatot, mind tudja, melyiket fogadta el!).",
              highlights: { "d4-pc1": "dev-active", "d4-r1": "dev-active" },
              pdu1: { show: true, x: 510, y: 102, label: "3. REQUEST (.10.10)", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["4. Request", "FF:FF:FF:FF:FF:FF", "0.0.0.0 → 255.255.255.255", "68 → 67", "Requested IP=192.168.10.10, Server ID=192.168.10.1"] }]
            },
            {
              badge: "5. ACK (BINDING KÉSZ)",
              tone: "ok",
              text: "<strong>DHCP Acknowledge:</strong> R1 véglegesíti a bérletet a <code>show ip dhcp binding</code> táblában, PC1 pedig beállítja az IP-címet, maszkot, átjárót és DNS-t!",
              highlights: { "d4-pc1": "dev-ok", "d4-r1": "dev-ok" },
              pdu1: { show: true, x: 135, y: 74, label: "4. ACK (192.168.10.10 ✓)", tone: "ok" },
              rows: [{ cls: "row-ok", cells: ["5. ACK", "000A.F311.2201", "192.168.10.1 → 192.168.10.10", "67 → 68", "Binding aktív: 192.168.10.10 ↔ 000A.F311.2201"] }]
            }
          ]
        },
        {
          title: "2. Helyi Server-PT (Azonos LAN)",
          svgMarkup: svgLocalSrv,
          deviceIds: ["d4-pc1", "d4-localsrv", "d4-sw", "d4-r1"],
          tableHeaders: ["Lépés", "Eszköz", "Mi történik?", "Kell ip helper-address?"],
          steps: [
            {
              badge: "1. LAN BROADCAST",
              text: "PC1 kiküldi a <strong>DHCP Discover</strong> broadcastot. SW1 mind a helyi Server-PT-nek (<code>.10.2</code>), mind R1-nek továbbítja.",
              highlights: { "d4-pc1": "dev-active", "d4-sw": "dev-active" },
              pdu1: { show: true, x: 205, y: 156, label: "DISCOVER → Server-PT", tone: "normal" },
              pdu2: { show: true, x: 520, y: 102, label: "R1 eldobja (nem kell)", tone: "err" },
              rows: [{ cls: "row-active", cells: ["1. Discover", "SW1 → Minden port", "A Server-PT közvetlenül ugyanabban a VLAN-ban van", "NEM kell helper-address!"] }]
            },
            {
              badge: "2. SZERVER DORA VÁLASZ",
              tone: "ok",
              text: "A helyi Server-PT (<code>192.168.10.2</code>) közvetlenül válaszol SW1-en keresztül (Offer → Request → ACK), a router közbeavatkozása nélkül!",
              highlights: { "d4-localsrv": "dev-ok", "d4-pc1": "dev-ok" },
              pdu1: { show: true, x: 140, y: 80, label: "ACK (.10.10, GW:.10.1) ✓", tone: "ok" },
              rows: [{ cls: "row-ok", cells: ["2–4. Offer/Req/ACK", "Server-PT (.10.2) ↔ PC1", "Kiosztva: 192.168.10.10/24, Default GW: 192.168.10.1", "NEM kell helper-address!"] }]
            }
          ]
        },
        {
          title: "3. Távoli Szerver + ip helper-address",
          svgMarkup: svgRelayMode,
          deviceIds: ["d4-pc1", "d4-sw", "d4-r1", "d4-srv"],
          tableHeaders: ["Fázis", "Forrás IP → Cél IP", "Típus", "GIADDR (Relay IP)", "Magyarázat"],
          steps: [
            {
              badge: "1. DISCOVER (BROADCAST)",
              text: "PC1 broadcast <strong>Discover</strong> üzenete megérkezik R1 G0/0 (<code>192.168.10.1</code>) interfészére.",
              highlights: { "d4-pc1": "dev-active", "d4-r1": "dev-active" },
              pdu1: { show: true, x: 375, y: 100, label: "1. DISCOVER (255.255.255.255)", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["1. Discover", "0.0.0.0 → 255.255.255.255", "Broadcast", "0.0.0.0", "Beérkezik R1 G0/0-ra"] }]
            },
            {
              badge: "2. RELAY UNICAST (DISCOVER)",
              tone: "warn",
              text: "R1 az <code>ip helper-address 192.168.99.10</code> hatására <strong>Unicast</strong> csomaggá alakítja, és kitölti a <code>GIADDR = 192.168.10.1</code> mezőt!",
              highlights: { "d4-r1": "dev-active", "d4-srv": "dev-active" },
              pdu1: { show: true, x: 620, y: 100, label: "2. UNICAST → .99.10", tone: "tag" },
              rows: [{ cls: "row-active", cells: ["2. Relay Discover", "192.168.10.1 → 192.168.99.10", "Unicast", "192.168.10.1", "A GIADDR árulja el a szervernek, melyik poolból osszon!"] }]
            },
            {
              badge: "3. UNICAST OFFER (SZERVER→R1)",
              tone: "warn",
              text: "A Server-PT a <code>GIADDR=192.168.10.1</code> alapján kikeresi a 10-es poolt, és <strong>Unicast Offer</strong> üzenetet küld vissza R1-nek.",
              highlights: { "d4-srv": "dev-active", "d4-r1": "dev-active" },
              pdu1: { show: true, x: 620, y: 100, label: "3. Unicast OFFER → R1", tone: "tag" },
              rows: [{ cls: "row-active", cells: ["3. Relay Offer", "192.168.99.10 → 192.168.10.1", "Unicast", "192.168.10.1", "Ajánlat: 192.168.10.10/24"] }]
            },
            {
              badge: "4. OFFER TOVÁBBÍTÁS (R1→PC1)",
              text: "R1 kicsomagolja és a G0/0 interfészen kiküldi az <strong>Offer</strong> üzenetet a 10-es LAN-ra PC1-nek.",
              highlights: { "d4-r1": "dev-active", "d4-pc1": "dev-active" },
              pdu1: { show: true, x: 180, y: 100, label: "4. OFFER → PC1", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["4. LAN Offer", "192.168.10.1 → 255.255.255.255", "Broadcast", "192.168.10.1", "PC1 megkapja az ajánlatot"] }]
            },
            {
              badge: "5. REQUEST + ACK (KÉSZ)",
              tone: "ok",
              text: "Ugyanígy lezajlik a <strong>Request</strong> (Broadcast → Relay Unicast) és az <strong>ACK</strong> (Unicast → LAN) pár is → PC1 megkapja a <code>192.168.10.10</code> címet!",
              highlights: { "d4-pc1": "dev-ok", "d4-r1": "dev-ok", "d4-srv": "dev-ok" },
              pdu1: { show: true, x: 115, y: 100, label: "5. ACK: 192.168.10.10 ✓", tone: "ok" },
              rows: [{ cls: "row-ok", cells: ["5. Request & ACK", "Teljes DORA lezajlott", "Relay OK", "192.168.10.1", "PC1 = 192.168.10.10/24, GW = .10.1"] }]
            }
          ]
        },
        {
          title: "4. Hibaeset: Hiányzó helper-address (APIPA)",
          svgMarkup: svgRelayMode,
          deviceIds: ["d4-pc1", "d4-sw", "d4-r1", "d4-srv"],
          tableHeaders: ["Esemény", "Router döntés", "PC1 IP-címe Packet Tracerben"],
          steps: [
            {
              badge: "1. BROADCAST MEGÁLL R1-NÉL",
              tone: "err",
              text: "Ha lemaradt az <code>ip helper-address</code> (vagy rossz interfészre, a G0/1-re írtad!), R1 alapból <strong>eldob minden 255.255.255.255 broadcastot</strong>!",
              highlights: { "d4-pc1": "dev-active", "d4-r1": "dev-err" },
              pdu1: { show: true, x: 455, y: 95, label: "Broadcast DROP ✕", tone: "err" },
              rows: [{ cls: "row-err", cells: ["DHCP Discover", "R1 eldobja a L3 broadcastot", "A kérés el sem jut a 192.168.99.10 szerverig!"] }]
            },
            {
              badge: "2. APIPA CÍM (169.254.x.x)",
              tone: "err",
              text: "Mivel nem érkezik DHCP Offer, PC1-en megjelenik: <code>DHCP failed. APIPA is being used</code> és <strong>169.254.x.x/16</strong> címet oszt magának!",
              highlights: { "d4-pc1": "dev-err", "d4-r1": "dev-err" },
              pdu1: { show: true, x: 95, y: 95, label: "APIPA: 169.254.45.12 ✕", tone: "err" },
              rows: [{ cls: "row-err", cells: ["Időtúllépés", "Nincs válasz", "169.254.x.x / 255.255.0.0, Default GW: 0.0.0.0 (Azonnali jelzés, hogy hiányzik a helper vagy trunk!)"] }]
            }
          ]
        }
      ]
    };
  }

  /* ========================================================================
     11 / 02. DHCPv6 — 4 TELJES ESET (SLAAC, Stateless, Stateful, Relay)
     ======================================================================== */
  function buildDhcpv6Spec() {
    const svgLocal = `
      <line x1="118" y1="122" x2="365" y2="122" class="wire-eth" />
      <line x1="422" y1="122" x2="655" y2="122" class="wire-eth" />
      ${ptLinkTri(136, 122)} ${ptLinkTri(640, 122)}
      <text x="565" y="108" class="lbl-port">G0/0 (FE80::1 | 2001:db8:acad:1::1/64)</text>

      ${ptPC(85, 122, "v6-pc", "PC1 (Auto Config)", "Link-Local: FE80::201")}
      ${ptSwitch(394, 122, "v6-sw", "SW1", "LAN 2001:db8:acad:1::/64")}
      ${ptRouter(688, 122, "v6-r1", "R1 (IPv6 Router)", "ipv6 unicast-routing")}
    `;

    const svgRelay = `
      <line x1="95" y1="122" x2="245" y2="122" class="wire-eth" />
      <line x1="302" y1="122" x2="462" y2="122" class="wire-eth" />
      <line x1="518" y1="122" x2="712" y2="122" class="wire-eth" />
      ${ptLinkTri(112, 122)} ${ptLinkTri(448, 122)} ${ptLinkTri(532, 122)} ${ptLinkTri(698, 122)}
      <text x="392" y="108" class="lbl-port">G0/0 (ipv6 dhcp relay)</text>
      <text x="572" y="108" class="lbl-port">G0/1 (:99::1/64)</text>

      ${ptPC(66, 122, "v6-pc", "PC1", "FE80::201")}
      ${ptSwitch(274, 122, "v6-sw", "SW1", ":1::/64")}
      ${ptRouter(490, 122, "v6-r1", "R1 (DHCPv6 Relay)", "relay destination", "2001:db8:acad:99::10")}
      ${ptServer(745, 122, "v6-srv", "DHCPv6 Szerver", "2001:db8:acad:99::10")}
    `;

    return {
      scenarios: [
        {
          title: "1. Csak SLAAC (M=0, O=0)",
          svgMarkup: svgLocal,
          deviceIds: ["v6-pc", "v6-sw", "v6-r1"],
          tableHeaders: ["Lépés", "Forrás → Cél", "RA Bitek", "Mit kap meg PC1?"],
          steps: [
            {
              badge: "1. RS (FF02::2)",
              text: "PC1 elküldi az <strong>ICMPv6 Router Solicitation (RS)</strong> üzenetet az <code>FF02::2</code> (Minden IPv6 router) címre.",
              highlights: { "v6-pc": "dev-active" },
              pdu1: { show: true, x: 260, y: 96, label: "1. RS → FF02::2", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["1. RS", "FE80::201 → FF02::2", "—", "Előtag (Prefix) kérése a routertől"] }]
            },
            {
              badge: "2. RA (M=0, O=0)",
              tone: "ok",
              text: "R1 válaszol az <strong>RA</strong> üzenettel: benne van a <code>2001:db8:acad:1::/64</code> prefix és az átjáró (<code>FE80::1</code>). Mivel <code>M=0, O=0</code>, PC1 nem is keres DHCPv6 szervert (DNS nincs!).",
              highlights: { "v6-r1": "dev-ok", "v6-pc": "dev-ok" },
              pdu1: { show: true, x: 220, y: 96, label: "2. RA (SLAAC kész, nincs DNS)", tone: "ok" },
              rows: [{ cls: "row-ok", cells: ["2. RA", "FE80::1 → FF02::1", "A=1, M=0, O=0", "IPv6: 2001:db8:acad:1::... (SLAAC), GW: FE80::1, DNS: üres!"] }]
            }
          ]
        },
        {
          title: "2. Stateless DHCPv6 (M=0, O=1)",
          svgMarkup: svgLocal,
          deviceIds: ["v6-pc", "v6-sw", "v6-r1"],
          tableHeaders: ["Lépés", "Üzenet", "Célcím", "Eredmény"],
          steps: [
            {
              badge: "1. RS → RA (O=1)",
              tone: "warn",
              text: "Az <code>ipv6 nd other-config-flag</code> miatt R1 RA üzenetében <strong><code>O = 1</code></strong>! PC1 az IPv6-címét SLAAC-kel legenerálja, de tudja, hogy a DNS-t DHCPv6-tól kell kérnie.",
              highlights: { "v6-r1": "dev-active", "v6-pc": "dev-active" },
              pdu1: { show: true, x: 520, y: 96, label: "RA: Prefix + O-flag=1", tone: "tag" },
              rows: [{ cls: "row-active", cells: ["1–2. RS / RA", "Router Advertisement", "FF02::1", "IP-cím megvan SLAAC-ből, de további opciók (DNS) kellenek"] }]
            },
            {
              badge: "2. INFORMATION-REQUEST",
              text: "PC1 <strong>DHCPv6 Information-Request</strong> üzenetet küld az <code>FF02::1:2</code> címre (nem kér IP-címet, csak DNS-t és domain nevet!).",
              highlights: { "v6-pc": "dev-active", "v6-r1": "dev-active" },
              pdu1: { show: true, x: 394, y: 96, label: "INFO-REQUEST → FF02::1:2", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["3. Info-Request", "UDP 546 → 547", "FF02::1:2", "Csak DNS és domain-name lekérése"] }]
            },
            {
              badge: "3. REPLY (DNS KÉSZ)",
              tone: "ok",
              text: "R1 <strong>Reply</strong> üzenetben elküldi a DNS-t (<code>2001:4860:4860::8888</code>). A <code>show ipv6 dhcp binding</code> üres marad, mert a router nem osztott IP-t!",
              highlights: { "v6-pc": "dev-ok", "v6-r1": "dev-ok" },
              pdu1: { show: true, x: 180, y: 96, label: "REPLY (DNS + Domain ✓)", tone: "ok" },
              rows: [{ cls: "row-ok", cells: ["4. Reply", "UDP 547 → 546", "FE80::201", "SLAAC IPv6 + GW: FE80::1 + DNS: 2001:4860:4860::8888"] }]
            }
          ]
        },
        {
          title: "3. Stateful DHCPv6 (M=1 — Teljes SARR)",
          svgMarkup: svgLocal,
          deviceIds: ["v6-pc", "v6-sw", "v6-r1"],
          tableHeaders: ["Lépés", "DHCPv6 SARR Üzenet", "Portok / Cím", "Magyarázat"],
          steps: [
            {
              badge: "1. RA (M=1)",
              tone: "warn",
              text: "Az <code>ipv6 nd managed-config-flag</code> miatt R1 RA üzenetében <strong><code>M = 1</code></strong>! PC1 az átjárót (<code>FE80::1</code>) megjegyzi az RA-ból, de az IPv6-címét DHCPv6 szervertől kéri.",
              highlights: { "v6-r1": "dev-active", "v6-pc": "dev-active" },
              pdu1: { show: true, x: 520, y: 96, label: "RA: GW=FE80::1, M=1", tone: "tag" },
              rows: [{ cls: "row-active", cells: ["1. RA", "M-flag = 1", "FF02::1", "Utasítás teljes Stateful DHCPv6 címkérésre"] }]
            },
            {
              badge: "2. SOLICIT",
              text: "<strong>1. Solicit:</strong> PC1 DHCPv6 szervert keres az <code>FF02::1:2</code> multicast címen (a DHCPv4 Discover megfelelője).",
              highlights: { "v6-pc": "dev-active" },
              pdu1: { show: true, x: 260, y: 96, label: "1. SOLICIT (FF02::1:2)", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["2. Solicit", "Kliens → Szerverek", "UDP 546→547 (FF02::1:2)", "DHCPv6 szerver keresése"] }]
            },
            {
              badge: "3. ADVERTISE",
              tone: "warn",
              text: "<strong>2. Advertise:</strong> R1 felajánl egy címet az <code>address prefix 2001:db8:acad:1::/64</code> tartományból (a DHCPv4 Offer megfelelője).",
              highlights: { "v6-r1": "dev-active" },
              pdu1: { show: true, x: 520, y: 96, label: "2. ADVERTISE (:1::A)", tone: "tag" },
              rows: [{ cls: "row-active", cells: ["3. Advertise", "R1 → PC1", "UDP 547→546", "Felajánlott IPv6: 2001:db8:acad:1::A"] }]
            },
            {
              badge: "4. REQUEST & REPLY",
              tone: "ok",
              text: "<strong>3. Request & 4. Reply:</strong> PC1 elkéri a címet, R1 pedig visszaigazolja és beírja a <code>show ipv6 dhcp binding</code> táblába!",
              highlights: { "v6-pc": "dev-ok", "v6-r1": "dev-ok" },
              pdu1: { show: true, x: 180, y: 96, label: "3–4. REQUEST & REPLY ✓", tone: "ok" },
              rows: [{ cls: "row-ok", cells: ["4. Request + Reply", "Bérlet rögzítve", "show ipv6 dhcp binding", "PC1 = 2001:db8:acad:1::A/128, GW = FE80::1, DNS kész"] }]
            }
          ]
        },
        {
          title: "4. Távoli DHCPv6 Szerver + Relay",
          svgMarkup: svgRelay,
          deviceIds: ["v6-pc", "v6-sw", "v6-r1", "v6-srv"],
          tableHeaders: ["Lépés", "Forrás → Cél", "Üzenet", "Magyarázat"],
          steps: [
            {
              badge: "1. SOLICIT A LAN-ON",
              text: "Az RA (<code>M=1</code>) után PC1 kiküldi a <strong>Solicit</strong> csomagot az <code>FF02::1:2</code> link-local multicast címre (ez nem menne át a routeren alapból!).",
              highlights: { "v6-pc": "dev-active", "v6-r1": "dev-active" },
              pdu1: { show: true, x: 375, y: 96, label: "SOLICIT → FF02::1:2", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["1.", "FE80::201 → FF02::1:2", "Solicit", "Megérkezik R1 G0/0 interfészére"] }]
            },
            {
              badge: "2. RELAY-FORWARD",
              tone: "warn",
              text: "R1 G0/0 lábán az <code>ipv6 dhcp relay destination 2001:db8:acad:99::10</code> Unicast <strong>Relay-Forward</strong> üzenetként küldi tovább a szervernek!",
              highlights: { "v6-r1": "dev-active", "v6-srv": "dev-active" },
              pdu1: { show: true, x: 618, y: 96, label: "RELAY-FORWARD → :99::10", tone: "tag" },
              rows: [{ cls: "row-active", cells: ["2.", "2001:db8:acad:1::1 → :99::10", "Relay-Forward (UDP 547)", "Link-address mező = 2001:db8:acad:1::1"] }]
            },
            {
              badge: "3. RELAY-REPLY (KÉSZ)",
              tone: "ok",
              text: "A Server-PT válaszol (<strong>Relay-Reply</strong>), R1 pedig átadja a <code>2001:db8:acad:1::...</code> címet PC1-nek!",
              highlights: { "v6-pc": "dev-ok", "v6-r1": "dev-ok", "v6-srv": "dev-ok" },
              pdu1: { show: true, x: 140, y: 96, label: "REPLY: 2001:db8:acad:1::A ✓", tone: "ok" },
              rows: [{ cls: "row-ok", cells: ["3.", "Szerver → R1 → PC1", "Relay-Reply → Reply", "Távoli DHCPv6 címkiosztás sikeres"] }]
            }
          ]
        }
      ]
    };
  }

  /* ========================================================================
     11 / 03. VLAN & 802.1Q TRUNK — 4 TELJES ESET
     ======================================================================== */
  function buildVlanSpec() {
    const svg = `
      <!-- Optional Router-on-a-Stick on top of SW1 -->
      <line x1="305" y1="95" x2="305" y2="52" class="wire-trunk" />
      <text x="358" y="76" class="lbl-port">G0/2 Trunk (RoAS)</text>
      ${ptRouter(305, 34, "vl-r1", "R1 (G0/0.10 & .20)", "")}

      <line x1="112" y1="92" x2="274" y2="132" class="wire-eth" />
      <line x1="112" y1="194" x2="274" y2="142" class="wire-eth" />
      <line x1="336" y1="138" x2="508" y2="138" class="wire-trunk" />
      <line x1="564" y1="132" x2="725" y2="92" class="wire-eth" />
      <line x1="564" y1="142" x2="725" y2="194" class="wire-eth" />
      ${ptLinkTri(262, 129)} ${ptLinkTri(348, 138)} ${ptLinkTri(495, 138)} ${ptLinkTri(576, 129)}
      <text x="422" y="125" text-anchor="middle" class="lbl-port">G0/1 — 802.1Q TRUNK</text>

      ${ptPC(78, 92, "vl-pc1", "PC1 (VLAN 10)", "192.168.10.11")}
      ${ptPC(78, 194, "vl-pc2", "PC2 (VLAN 20)", "192.168.20.11")}
      ${ptSwitch(305, 138, "vl-sw1", "SW1", "Fa0/1:v10 | Fa0/11:v20")}
      ${ptSwitch(536, 138, "vl-sw2", "SW2", "Fa0/1:v10 | Fa0/11:v20")}
      ${ptPC(758, 92, "vl-pc3", "PC3 (VLAN 10)", "192.168.10.12")}
      ${ptPC(758, 194, "vl-pc4", "PC4 (VLAN 20)", "192.168.20.12")}
    `;

    return {
      scenarios: [
        {
          title: "1. Azonos VLAN Unicast (PC1 → PC3)",
          svgMarkup: svg,
          deviceIds: ["vl-r1", "vl-pc1", "vl-pc2", "vl-sw1", "vl-sw2", "vl-pc3", "vl-pc4"],
          tableHeaders: ["Szakasz", "Port mód", "802.1Q Tag", "Művelet"],
          steps: [
            {
              badge: "1. ACCESS PORT (UNTAGGED)",
              text: "PC1 normál, címke nélküli Ethernet keretet küld PC3-nak. SW1 az Fa0/1 port beállításából (<code>switchport access vlan 10</code>) tudja, hogy ez VLAN 10.",
              highlights: { "vl-pc1": "dev-active", "vl-sw1": "dev-active" },
              pdu1: { show: true, x: 190, y: 102, label: "Untagged (PC1→PC3)", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["PC1 → SW1 Fa0/1", "Access (VLAN 10)", "Nincs", "Besorolás a 10-es VLAN-ba"] }]
            },
            {
              badge: "2. TRUNK 802.1Q CÍMKÉZÉS",
              tone: "warn",
              text: "SW1 a G0/1 Trunk porton beszúrja a 4 bájtos <strong>IEEE 802.1Q címkét (<code>VID = 10</code>)</strong> a Forrás MAC és a Type mező közé!",
              highlights: { "vl-sw1": "dev-active", "vl-sw2": "dev-active" },
              pdu1: { show: true, x: 422, y: 138, label: "802.1Q Tag [VID=10]", tone: "tag" },
              rows: [{ cls: "row-active", cells: ["SW1 G0/1 → SW2 G0/1", "802.1Q Trunk", "TPID=0x8100, VID=10", "A keret megőrzi a VLAN azonosítóját a kábelen"] }]
            },
            {
              badge: "3. CÍMKE ELTÁVOLÍTÁS",
              tone: "ok",
              text: "SW2 leolvassa a <code>VID=10</code> értéket, <strong>leveszi a 802.1Q címkét</strong>, és a VLAN 10 MAC-táblája alapján kiküldi PC3-nak!",
              highlights: { "vl-sw2": "dev-ok", "vl-pc3": "dev-ok" },
              pdu1: { show: true, x: 655, y: 102, label: "Untagged → PC3 ✓", tone: "ok" },
              rows: [{ cls: "row-ok", cells: ["SW2 Fa0/1 → PC3", "Access (VLAN 10)", "Eltávolítva", "Kézbesítve PC3 részére"] }]
            }
          ]
        },
        {
          title: "2. Broadcast elszigetelés (VLAN 10 vs 20)",
          svgMarkup: svg,
          deviceIds: ["vl-r1", "vl-pc1", "vl-pc2", "vl-sw1", "vl-sw2", "vl-pc3", "vl-pc4"],
          tableHeaders: ["Eszköz", "VLAN tagság", "Megkapja a VLAN 10 Broadcastot?"],
          steps: [
            {
              badge: "1. ARP BROADCAST (VLAN 10)",
              text: "PC1 L2 Broadcast keretet (<code>FF:FF:FF:FF:FF:FF</code>) küld. SW1 <strong>NEM küldi ki PC2-nek</strong> (mert PC2 VLAN 20!), csak a Trunkre teszi ki <code>VID=10</code> címkével.",
              highlights: { "vl-pc1": "dev-active", "vl-sw1": "dev-active" },
              pdu1: { show: true, x: 422, y: 138, label: "Broadcast [VID=10]", tone: "tag" },
              pdu2: { show: true, x: 185, y: 182, label: "VLAN 20 védett ✕", tone: "err" },
              rows: [
                { cls: "row-active", cells: ["SW1 Trunk", "VLAN 10", "IGEN (VID=10 címkével továbbítva)"] },
                { cells: ["PC2 (SW1 Fa0/11)", "VLAN 20", "NEM! Külön broadcast tartomány"] }
              ]
            },
            {
              badge: "2. CSAK VLAN 10 KAPJA MEG",
              tone: "ok",
              text: "SW2 megkapja a <code>VID=10</code> broadcastot: kiküldi PC3-nak (VLAN 10), de <strong>PC4 (VLAN 20) felé blokkolja</strong>!",
              highlights: { "vl-sw2": "dev-ok", "vl-pc3": "dev-ok" },
              pdu1: { show: true, x: 655, y: 102, label: "PC3 megkapja ✓", tone: "ok" },
              pdu2: { show: true, x: 655, y: 182, label: "PC4 nem kapja ✕", tone: "err" },
              rows: [
                { cls: "row-ok", cells: ["PC3 (SW2 Fa0/1)", "VLAN 10", "IGEN — megkapja a broadcastot"] },
                { cells: ["PC4 (SW2 Fa0/11)", "VLAN 20", "NEM — teljesen elszigetelve"] }
              ]
            }
          ]
        },
        {
          title: "3. Inter-VLAN Routing (PC1 v10 → PC4 v20)",
          svgMarkup: svg,
          deviceIds: ["vl-r1", "vl-pc1", "vl-pc2", "vl-sw1", "vl-sw2", "vl-pc3", "vl-pc4"],
          tableHeaders: ["Lépés", "Szakasz", "802.1Q Tag", "L3 / L2 Művelet"],
          steps: [
            {
              badge: "1. PC1 → ÁTJÁRÓ (SW1→R1)",
              text: "PC1 (<code>.10.11</code>) látja, hogy PC4 (<code>.20.12</code>) másik hálózatban van, ezért az átjárónak küldi. SW1 <code>VID=10</code> címkével felküldi <strong>R1 G0/0.10</strong> alinterfészére!",
              highlights: { "vl-pc1": "dev-active", "vl-sw1": "dev-active", "vl-r1": "dev-active" },
              pdu1: { show: true, x: 305, y: 74, label: "Fel R1-re [VID=10]", tone: "tag" },
              rows: [{ cls: "row-active", cells: ["1.", "SW1 G0/2 → R1 G0/0.10", "VID = 10", "encapsulation dot1Q 10 fogadja"] }]
            },
            {
              badge: "2. ROUTING + ÚJ CÍMKE (VID=20)",
              tone: "warn",
              text: "R1 irányít a 10-es és 20-as hálózat között, majd a <strong>G0/0.20</strong> alinterfészen <strong><code>VID = 20</code> címkével</strong> küldi vissza SW1-nek!",
              highlights: { "vl-r1": "dev-active", "vl-sw1": "dev-active" },
              pdu1: { show: true, x: 305, y: 88, label: "Le R1-ről [VID=20]", tone: "tag" },
              rows: [{ cls: "row-active", cells: ["2.", "R1 G0/0.20 → SW1 G0/2", "VID = 20", "Címke átírva 10 → 20, TTL-1, új L2 MAC"] }]
            },
            {
              badge: "3. TRUNK → SW2 → PC4",
              tone: "ok",
              text: "SW1 átküldi a <code>VID=20</code> keretet a Trunkön SW2-nek, SW2 leveszi a címkét és kézbesíti PC4-nek (<code>192.168.20.12</code>)!",
              highlights: { "vl-sw2": "dev-ok", "vl-pc4": "dev-ok" },
              pdu1: { show: true, x: 655, y: 175, label: "Kézbesítve PC4-nek ✓", tone: "ok" },
              rows: [{ cls: "row-ok", cells: ["3.", "SW1 → SW2 → PC4", "VID=20 → Untagged", "Sikeres VLAN-ok közötti kommunikáció"] }]
            }
          ]
        },
        {
          title: "4. Hibaeset: Hiányzó allowed vlan",
          svgMarkup: svg,
          deviceIds: ["vl-r1", "vl-pc1", "vl-pc2", "vl-sw1", "vl-sw2", "vl-pc3", "vl-pc4"],
          tableHeaders: ["Hiba oka", "Parancs a Trunkön", "Következmény"],
          steps: [
            {
              badge: "1. PC2 (VLAN 20) INDÍT",
              text: "PC2 (<code>VLAN 20</code>) küld csomagot PC4-nek, de SW1 G0/1 trunk portján véletlenül csak <code>switchport trunk allowed vlan 10</code> lett beállítva!",
              highlights: { "vl-pc2": "dev-active", "vl-sw1": "dev-err" },
              pdu1: { show: true, x: 335, y: 138, label: "VLAN 20 TILTOTT ✕", tone: "err" },
              rows: [{ cls: "row-err", cells: ["Trunk szűrés", "allowed vlan 10 (20 hiányzik!)", "SW1 G0/1 eldobja a 20-as VLAN összes keretét!"] }]
            }
          ]
        }
      ]
    };
  }

  /* ========================================================================
     11 / 04. NATIVE VLAN — 4 TELJES ESET (Tagged, Native 99, Mismatch, Hopping)
     ======================================================================== */
  function buildNativeVlanSpec() {
    const svg = `
      <line x1="115" y1="122" x2="265" y2="122" class="wire-eth" />
      <line x1="326" y1="122" x2="514" y2="122" class="wire-trunk" />
      <line x1="572" y1="122" x2="722" y2="122" class="wire-eth" />
      ${ptLinkTri(252, 122)} ${ptLinkTri(340, 122)} ${ptLinkTri(500, 122)} ${ptLinkTri(586, 122)}
      <text x="420" y="106" text-anchor="middle" class="lbl-port">G0/1 — 802.1Q TRUNK</text>

      ${ptPC(80, 122, "nv-h1", "Küldő oldal", "Forrás végpont")}
      ${ptSwitch(295, 122, "nv-sw1", "SW1", "G0/1 Trunk")}
      ${ptSwitch(544, 122, "nv-sw2", "SW2", "G0/1 Trunk")}
      ${ptPC(758, 122, "nv-h2", "Fogadó oldal", "Cél végpont")}
    `;

    return {
      scenarios: [
        {
          title: "1. Normál VLAN 10 (Címkézett)",
          svgMarkup: svg,
          deviceIds: ["nv-h1", "nv-sw1", "nv-sw2", "nv-h2"],
          tableHeaders: ["Keret VLAN-ja", "SW1 Native VLAN", "Trunk kábelen", "SW2 besorolás"],
          steps: [
            {
              badge: "1. NEM NATIVE VLAN",
              tone: "warn",
              text: "A keret <code>VLAN 10</code>-es, a Native VLAN viszont <code>99</code> → SW1 <strong>ráteszi a 4 bájtos <code>VID=10</code> címkét</strong>.",
              highlights: { "nv-sw1": "dev-active", "nv-sw2": "dev-active" },
              pdu1: { show: true, x: 420, y: 96, label: "TAGGED [VID=10]", tone: "tag" },
              rows: [{ cls: "row-active", cells: ["VLAN 10", "VLAN 99", "802.1Q címkézett (VID=10)", "VLAN 10"] }]
            },
            {
              badge: "2. HELYES FOGADÁS",
              tone: "ok",
              text: "SW2 a címke alapján egyértelműen azonosítja a 10-es VLAN-t.",
              highlights: { "nv-sw2": "dev-ok", "nv-h2": "dev-ok" },
              pdu1: { show: true, x: 650, y: 96, label: "VLAN 10 ✓", tone: "ok" },
              rows: [{ cls: "row-ok", cells: ["VLAN 10", "VLAN 99", "Címke levéve", "VLAN 10 (OK)"] }]
            }
          ]
        },
        {
          title: "2. Dedikált Native VLAN 99 (Untagged)",
          svgMarkup: svg,
          deviceIds: ["nv-h1", "nv-sw1", "nv-sw2", "nv-h2"],
          tableHeaders: ["Keret VLAN-ja", "SW1 Native", "Trunk kábelen", "SW2 Native"],
          steps: [
            {
              badge: "1. NATIVE = UNTAGGED",
              tone: "warn",
              text: "A keret a <code>VLAN 99</code>-ből érkezik, ami megegyezik SW1 <code>switchport trunk native vlan 99</code> beállításával → <strong>címke nélkül (Untagged)</strong> megy ki a trunkre!",
              highlights: { "nv-sw1": "dev-active", "nv-sw2": "dev-active" },
              pdu1: { show: true, x: 420, y: 96, label: "UNTAGGED (Nincs címke!)", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["VLAN 99", "99", "UNTAGGED (0B extra fejléc)", "99"] }]
            },
            {
              badge: "2. SW2 NATIVE VLAN 99-BE SOROLJA",
              tone: "ok",
              text: "SW2 látja, hogy nincs 802.1Q címke a kereten, ezért beteszi a saját Native VLAN-jába (<code>99</code>). Mindkét oldal egyezik!",
              highlights: { "nv-sw2": "dev-ok", "nv-h2": "dev-ok" },
              pdu1: { show: true, x: 650, y: 96, label: "VLAN 99 ✓", tone: "ok" },
              rows: [{ cls: "row-ok", cells: ["VLAN 99", "99", "UNTAGGED", "99 (Egyezik, hibátlan)"] }]
            }
          ]
        },
        {
          title: "3. Hibaeset: Native VLAN Mismatch (99 ≠ 1)",
          svgMarkup: svg,
          deviceIds: ["nv-h1", "nv-sw1", "nv-sw2", "nv-h2"],
          tableHeaders: ["SW1 G0/1", "SW2 G0/1", "Konzol hibaüzenet", "Következmény"],
          steps: [
            {
              badge: "1. UNTAGGED KERET INDUL (v99)",
              text: "SW1-en beállítottad a <code>native vlan 99</code>-et, de SW2-n elfelejtetted (ott maradt a gyári <code>native vlan 1</code>). SW1 címke nélkül küldi át a 99-es keretet.",
              highlights: { "nv-sw1": "dev-active", "nv-sw2": "dev-err" },
              pdu1: { show: true, x: 420, y: 96, label: "UNTAGGED (v99-ből)", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["native vlan 99", "native vlan 1 (gyári)", "Eltérő konfiguráció!", "Címke nélküli keret átér SW2-re"] }]
            },
            {
              badge: "2. ROSSZ VLAN + STP BLOKKOLÁS",
              tone: "err",
              text: "SW2 a címkézetlen keretet <strong>átömleszti a VLAN 1-be</strong>! A CDP azonnal riaszt: <code>%CDP-4-NATIVE_VLAN_MISMATCH</code>, a Rapid-PVST+ pedig <code>PVID_Inc</code> miatt blokkolja a VLAN-okat!",
              highlights: { "nv-sw1": "dev-err", "nv-sw2": "dev-err" },
              pdu1: { show: true, x: 544, y: 88, label: "MISMATCH: v99→v1 ✕", tone: "err" },
              rows: [{ cls: "row-err", cells: ["99", "1", "%CDP-4-NATIVE_VLAN_MISMATCH", "VLAN szivárgás + STP Inconsistent blokkolás!"] }]
            }
          ]
        },
        {
          title: "4. Támadás: Double Tagging (Miért tilos a VLAN 1?)",
          svgMarkup: svg,
          deviceIds: ["nv-h1", "nv-sw1", "nv-sw2", "nv-h2"],
          tableHeaders: ["Lépés", "Külső címke", "Belső címke", "Mi történik?"],
          steps: [
            {
              badge: "1. DUPLA CÍMKÉS KERET",
              tone: "warn",
              text: "Ha egy támadó PC a Native VLAN-ban (pl. <code>VLAN 1</code>) ül, küldhet egy <strong>duplán címkézett</strong> keretet: <code>[VID=1][VID=20]</code>.",
              highlights: { "nv-h1": "dev-err", "nv-sw1": "dev-active" },
              pdu1: { show: true, x: 195, y: 96, label: "[Külső:1][Belső:20]", tone: "err" },
              rows: [{ cls: "row-active", cells: ["1.", "VID = 1 (Native)", "VID = 20 (Cél VLAN)", "Támadó keret beérkezik SW1-re"] }]
            },
            {
              badge: "2. SW1 LEVESZI A KÜLSŐT → ÁTUGRÁS!",
              tone: "err",
              text: "SW1 leveszi a külső <code>VID=1</code> címkét (mert az a Native VLAN!), így a kábelre már a <strong>belső <code>[VID=20]</code> címke</strong> kerül ki, és SW2 átengedi a védett VLAN 20-ba! <em>(Védekezés: dedikált, üres Native VLAN 99!)</em>",
              highlights: { "nv-sw1": "dev-err", "nv-sw2": "dev-err", "nv-h2": "dev-err" },
              pdu1: { show: true, x: 420, y: 96, label: "Maradt: [VID=20] → Hop!", tone: "err" },
              rows: [{ cls: "row-err", cells: ["2.", "(SW1 levette)", "VID = 20 rajta maradt!", "VLAN Hopping! Ezért tilos PC-t tenni a Native VLAN-ba."] }]
            }
          ]
        }
      ]
    };
  }

  /* ========================================================================
     13 / 01. ACL STANDARD + EXTENDED — 5 TELJES ESET
     ======================================================================== */
  function buildAclSpec() {
    const svg = `
      <!-- Internet branch off R1 to prove why Standard ACL placement matters! -->
      <line x1="316" y1="112" x2="316" y2="52" class="wire-eth" />
      ${ptServer(316, 30, "acl-net", "Másik LAN / Internet", "10.0.0.100")}

      <line x1="110" y1="84" x2="288" y2="128" class="wire-eth" />
      <line x1="110" y1="188" x2="288" y2="136" class="wire-eth" />
      <polyline points="344,132 425,132 435,121 445,143 455,132 522,132" class="wire-serial" />
      <line x1="578" y1="132" x2="722" y2="132" class="wire-eth" />
      ${ptLinkTri(275, 125)} ${ptLinkTri(592, 132)}
      <text x="242" y="114" class="lbl-port">G0/0 (Ext ACL IN)</text>
      <text x="615" y="120" class="lbl-port">G0/0 (Std ACL OUT)</text>

      ${ptPC(76, 84, "acl-pc1", "PC1 (LAN 10)", "192.168.10.10")}
      ${ptPC(76, 188, "acl-pc2", "PC2 (LAN 20)", "192.168.20.10")}
      ${ptRouter(316, 132, "acl-r1", "R1 (Forráshoz közel)", "Extended ACL helye")}
      ${ptRouter(550, 132, "acl-r2", "R2 (Célhoz közel)", "Standard ACL helye")}
      ${ptServer(752, 132, "acl-srv", "Web / FTP Szerver", "192.168.30.100")}
    `;

    return {
      scenarios: [
        {
          title: "1. Standard ACL helyesen (Célhoz közel: R2 OUT)",
          svgMarkup: svg,
          deviceIds: ["acl-net", "acl-pc1", "acl-pc2", "acl-r1", "acl-r2", "acl-srv"],
          tableHeaders: ["R2 ACL 10 szabály", "PC2 → 30-as Szerver", "PC2 → Internet (10.0.0.100)"],
          steps: [
            {
              badge: "1. PC2 ELÉRI AZ INTERNETET",
              tone: "ok",
              text: "Mivel a Standard ACL (<code>deny 192.168.20.0</code>) <strong>R2 G0/0 out</strong> interfészén van (célhoz közel), PC2 gond nélkül eléri az R1-hez kapcsolódó Internetet!",
              highlights: { "acl-pc2": "dev-active", "acl-r1": "dev-ok", "acl-net": "dev-ok" },
              pdu1: { show: true, x: 316, y: 74, label: "PC2 → Internet OK ✓", tone: "ok" },
              rows: [{ cls: "row-ok", cells: ["R2 G0/0 out", "—", "ENGEDÉLYEZVE (R1-en nincs tiltva)"] }]
            },
            {
              badge: "2. PC2 → 30.100 SZERVER BLOKKOLVA",
              tone: "err",
              text: "Amikor viszont PC2 a védett <code>192.168.30.100</code> szervert célozza, <strong>R2 G0/0 out</strong> megfogja és eldobja!",
              highlights: { "acl-pc2": "dev-active", "acl-r1": "dev-active", "acl-r2": "dev-err" },
              pdu1: { show: true, x: 585, y: 105, label: "R2 ACL 10: DENY ✕", tone: "err" },
              rows: [{ cls: "row-err", cells: ["deny 192.168.20.0 0.0.0.255", "ELDOBVA R2 G0/0 out-nál!", "Továbbra is működik!"] }]
            }
          ]
        },
        {
          title: "2. Hibaeset: Standard ACL rossz helyen (R1-en)",
          svgMarkup: svg,
          deviceIds: ["acl-net", "acl-pc1", "acl-pc2", "acl-r1", "acl-r2", "acl-srv"],
          tableHeaders: ["Hiba", "Miért történik?", "Következmény"],
          steps: [
            {
              badge: "MINDENT LETILT R1-NÉL!",
              tone: "err",
              text: "Ha a Standard ACL-t (<code>deny 192.168.20.0</code>) R1-re teszed: mivel a Standard ACL <strong>nem látja a cél IP-t</strong>, PC2-t az Internetről (<code>10.0.0.100</code>) is teljesen kitiltja!",
              highlights: { "acl-pc2": "dev-err", "acl-r1": "dev-err", "acl-net": "dev-err" },
              pdu1: { show: true, x: 265, y: 132, label: "Minden irány DROP ✕", tone: "err" },
              rows: [{ cls: "row-err", cells: ["Standard ACL forrásnál", "Csak Forrás IP-t vizsgál", "PC2 semmilyen más hálózatot sem ér el!"] }]
            }
          ]
        },
        {
          title: "3. Extended ACL: Engedett HTTP (:80)",
          svgMarkup: svg,
          deviceIds: ["acl-net", "acl-pc1", "acl-pc2", "acl-r1", "acl-r2", "acl-srv"],
          tableHeaders: ["Sor", "R1 Extended ACL 100 (G0/0 IN)", "Találat"],
          steps: [
            {
              badge: "1. SORRÓL SORRA VIZSGÁLAT",
              tone: "warn",
              text: "PC1 (<code>.10.10</code>) HTTP kérést (<code>:80</code>) küld a <code>.30.100</code> szerverre. R1 G0/0 <code>in</code> rögtön a <strong>10-es sorban</strong> találatot ér el!",
              highlights: { "acl-pc1": "dev-active", "acl-r1": "dev-ok" },
              pdu1: { show: true, x: 280, y: 105, label: "10-es sor: PERMIT (:80)", tone: "ok" },
              rows: [
                { cls: "row-ok", cells: ["10", "permit tcp 192.168.10.0 0.0.0.255 host 192.168.30.100 eq 80", "MATCH (1 packet)"] },
                { cells: ["20", "deny tcp 192.168.10.0 0.0.0.255 host 192.168.30.100 eq 21", "— (nem fut le)"] },
                { cells: ["30", "permit ip any any", "—"] }
              ]
            },
            {
              badge: "2. ELJUT A SZERVERIG + VÁLASZ",
              tone: "ok",
              text: "A csomag eljut a szerverig, és a visszatérő HTTP válasz is szabadon visszatér PC1-hez!",
              highlights: { "acl-r1": "dev-ok", "acl-r2": "dev-ok", "acl-srv": "dev-ok", "acl-pc1": "dev-ok" },
              pdu1: { show: true, x: 690, y: 105, label: "HTTP 200 OK ✓", tone: "ok" },
              rows: [{ cls: "row-ok", cells: ["10", "permit tcp ... eq 80", "Sikeres oda-vissza adatátvitel"] }]
            }
          ]
        },
        {
          title: "4. Extended ACL: Tiltott FTP (:21) + ICMP válasz",
          svgMarkup: svg,
          deviceIds: ["acl-net", "acl-pc1", "acl-pc2", "acl-r1", "acl-r2", "acl-srv"],
          tableHeaders: ["Sor", "R1 Extended ACL 100 (G0/0 IN)", "Találat"],
          steps: [
            {
              badge: "1. 20-AS SOR DENY",
              tone: "err",
              text: "PC1 FTP-vel (<code>:21</code>) próbálkozik. A 10-es sor (<code>:80</code>) nem illeszkedik, a <strong>20-as sor (<code>deny ... eq 21</code>) viszont igen</strong> → R1 eldobja!",
              highlights: { "acl-pc1": "dev-active", "acl-r1": "dev-err" },
              pdu1: { show: true, x: 280, y: 105, label: "20-as sor: DENY (:21) ✕", tone: "err" },
              rows: [
                { cells: ["10", "permit tcp ... eq 80", "Nem egyezik (port 21 ≠ 80)"] },
                { cls: "row-err", cells: ["20", "deny tcp 192.168.10.0 0.0.0.255 host 192.168.30.100 eq 21", "MATCH → DROP!"] }
              ]
            },
            {
              badge: "2. ICMP ADMIN PROHIBITED",
              tone: "warn",
              text: "R1 azonnal visszaküld PC1-nek egy <strong>ICMP Destination Unreachable (Administratively Prohibited)</strong> üzenetet, a WAN vonalra ki sem megy a csomag!",
              highlights: { "acl-r1": "dev-err", "acl-pc1": "dev-err" },
              pdu1: { show: true, x: 165, y: 82, label: "ICMP Unreachable (U)", tone: "err" },
              rows: [{ cls: "row-err", cells: ["ICMP", "R1 → PC1", "Destination host unreachable / Administratively prohibited"] }]
            }
          ]
        },
        {
          title: "5. Hibaeset: Implicit Deny Any csapda",
          svgMarkup: svg,
          deviceIds: ["acl-net", "acl-pc1", "acl-pc2", "acl-r1", "acl-r2", "acl-srv"],
          tableHeaders: ["Sor", "Beírt ACL szabály", "Mi történik PC1 HTTP csomagjával?"],
          steps: [
            {
              badge: "ELFELEJTETT PERMIT IP ANY ANY",
              tone: "err",
              text: "Ha csak annyit írtál be, hogy <code>access-list 100 deny tcp any host .30.100 eq 21</code>, és lemaradt a <code>permit ip any any</code>, a lista végén lévő láthatatlan <strong>implicit deny any</strong> a HTTP-t is eldobja!",
              highlights: { "acl-pc1": "dev-err", "acl-r1": "dev-err" },
              pdu1: { show: true, x: 280, y: 105, label: "IMPLICIT DENY ANY ✕", tone: "err" },
              rows: [
                { cells: ["10", "deny tcp any host 192.168.30.100 eq 21", "Nem egyezik"] },
                { cls: "row-err", cells: ["(végén)", "(láthatatlan: deny ip any any)", "MINDENT ELDOB! Legalább 1 permit sor kötelező!"] }
              ]
            }
          ]
        }
      ]
    };
  }

  /* ========================================================================
     13 / 02. ACLs FOR VTY — 4 TELJES ESET
     ======================================================================== */
  function buildVtySpec() {
    const svg = `
      <line x1="112" y1="74" x2="288" y2="122" class="wire-eth" />
      <line x1="112" y1="180" x2="288" y2="130" class="wire-eth" />
      <line x1="344" y1="126" x2="508" y2="126" class="wire-eth" />
      <line x1="564" y1="126" x2="735" y2="182" class="wire-eth" />
      <line x1="564" y1="116" x2="665" y2="72" class="wire-eth" />
      ${ptLinkTri(275, 120)} ${ptLinkTri(494, 126)}

      ${ptPC(78, 74, "vty-admin", "Admin PC", "192.168.10.5")}
      ${ptPC(78, 180, "vty-guest", "Vendég PC", "192.168.10.50")}
      ${ptSwitch(316, 126, "vty-sw", "SW1", "192.168.10.0/24")}
      ${ptRouter(536, 126, "vty-r1", "R1", "G0/0: 192.168.10.1")}
      ${ptServer(765, 182, "vty-web", "Internet Szerver", "8.8.8.8")}

      <g id="vty-line" transform="translate(725, 62)">
        <rect x="-64" y="-24" width="128" height="48" rx="2" class="dev-body" />
        <text x="0" y="-5" text-anchor="middle" class="lbl-dev">R1: line vty 0 4</text>
        <text x="0" y="9" text-anchor="middle" class="lbl-ip">transport input ssh</text>
        <text x="0" y="20" text-anchor="middle" class="lbl-ip">access-class in</text>
      </g>
    `;

    return {
      scenarios: [
        {
          title: "1. Admin PC SSH (:22) – Engedélyezve",
          svgMarkup: svg,
          deviceIds: ["vty-admin", "vty-guest", "vty-sw", "vty-r1", "vty-line", "vty-web"],
          tableHeaders: ["Ellenőrzés", "Beállítás", "Állapot"],
          steps: [
            {
              badge: "1. SSH KÉRÉS (.10.5 → .10.1:22)",
              text: "Admin PC (<code>192.168.10.5</code>) SSHv2 kapcsolatot nyit R1 menedzsment IP-címére (TCP 22).",
              highlights: { "vty-admin": "dev-active", "vty-r1": "dev-active" },
              pdu1: { show: true, x: 420, y: 102, label: "TCP .10.5 → .10.1:22", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["Cél IP = R1 saját címe", "Továbbítás a VTY vonalra", "Vizsgálat indul..."] }]
            },
            {
              badge: "2. ACCESS-CLASS + SSH OK",
              tone: "ok",
              text: "A <code>line vty 0 4</code> ellenőrzi: 1) Protokoll = SSH (<code>transport input ssh</code> ✓), 2) Forrás IP szerepel az ACL-ben (<code>permit host 192.168.10.5</code> ✓) → <strong>Sikeres belépés!</strong>",
              highlights: { "vty-r1": "dev-ok", "vty-line": "dev-ok", "vty-admin": "dev-ok" },
              pdu1: { show: true, x: 645, y: 62, label: "SSH PROMPT: R1# ✓", tone: "ok" },
              rows: [
                { cls: "row-ok", cells: ["1. transport input ssh", "TCP port 22", "ENGEDÉLYEZVE"] },
                { cls: "row-ok", cells: ["2. access-class ADMIN_SSH in", "permit host 192.168.10.5", "MATCH → Belépés!"] }
              ]
            }
          ]
        },
        {
          title: "2. Vendég PC: SSH tiltva, de Internet működik!",
          svgMarkup: svg,
          deviceIds: ["vty-admin", "vty-guest", "vty-sw", "vty-r1", "vty-line", "vty-web"],
          tableHeaders: ["Forgalom típusa", "Érinti az access-class?", "Eredmény"],
          steps: [
            {
              badge: "1. VENDÉG SSH → ELUTASÍTVA",
              tone: "err",
              text: "Vendég PC (<code>.10.50</code>) SSH-zni próbál R1-re → a <code>line vty</code> <code>access-class</code> szabálya <strong>megfogja és elutasítja</strong>!",
              highlights: { "vty-guest": "dev-active", "vty-line": "dev-err" },
              pdu1: { show: true, x: 635, y: 68, label: "SSH Refused ✕", tone: "err" },
              rows: [{ cls: "row-err", cells: ["Vendég PC → R1 SSH (:22)", "IGEN (VTY forgalom)", "Connection refused!"] }]
            },
            {
              badge: "2. VENDÉG INTERNET → MŰKÖDIK!",
              tone: "ok",
              text: "Amikor viszont Vendég PC a <code>8.8.8.8</code> szervert éri el R1-en <strong>keresztül</strong>, az nem érinti a VTY vonalat, így zavartalanul működik!",
              highlights: { "vty-guest": "dev-ok", "vty-r1": "dev-ok", "vty-web": "dev-ok" },
              pdu1: { show: true, x: 665, y: 158, label: "Átmenő Web OK ✓", tone: "ok" },
              rows: [
                { cls: "row-err", cells: ["Vendég PC → R1 SSH (:22)", "IGEN", "Tiltva"] },
                { cls: "row-ok", cells: ["Vendég PC → 8.8.8.8 (:443)", "NEM (Data Plane)", " Zavartalanul átmegy R1-en!"] }
              ]
            }
          ]
        },
        {
          title: "3. Admin PC Telnet (:23) – Tiltva",
          svgMarkup: svg,
          deviceIds: ["vty-admin", "vty-guest", "vty-sw", "vty-r1", "vty-line", "vty-web"],
          tableHeaders: ["Forrás IP", "Protokoll", "VTY Döntés"],
          steps: [
            {
              badge: "TELNET PORT ZÁRVA",
              tone: "err",
              text: "Hiába Admin PC (<code>192.168.10.5</code>), a <code>transport input ssh</code> parancs letiltotta a nyílt szövegű Telnetet (TCP 23)!",
              highlights: { "vty-admin": "dev-active", "vty-line": "dev-err" },
              pdu1: { show: true, x: 635, y: 68, label: "Telnet :23 Tiltva ✕", tone: "err" },
              rows: [{ cls: "row-err", cells: ["192.168.10.5 (Admin)", "Telnet (TCP 23)", "Elutasítva (csak SSH megengedett)"] }]
            }
          ]
        },
        {
          title: "4. Hibaeset: ip access-group a G0/0-n!",
          svgMarkup: svg,
          deviceIds: ["vty-admin", "vty-guest", "vty-sw", "vty-r1", "vty-line", "vty-web"],
          tableHeaders: ["Hibás parancs", "Mi történik?", "Helyes parancs"],
          steps: [
            {
              badge: "VENDÉG PC INTERNETE IS LEÁLL!",
              tone: "err",
              text: "Ha véletlenül a G0/0 interfészre teszed rá az <code>ADMIN_SSH</code> ACL-t (<code>ip access-group ADMIN_SSH in</code>), akkor a Vendég PC-t <strong>az internetről is kitiltod</strong>! VTY szűréshez mindig <code>line vty</code> + <code>access-class</code> kell!",
              highlights: { "vty-guest": "dev-err", "vty-r1": "dev-err", "vty-web": "dev-err" },
              pdu1: { show: true, x: 495, y: 126, label: "G0/0 mindent tilt ✕", tone: "err" },
              rows: [{ cls: "row-err", cells: ["G0/0: ip access-group", "Az egész LAN internetelérése megszakad!", "line vty 0 4 → access-class ADMIN_SSH in"] }]
            }
          ]
        }
      ]
    };
  }

  /* ========================================================================
     13 / 03. NAT / PAT — 4 TELJES ESET (Static, Dynamic+ telítődés, PAT, Hiba)
     ======================================================================== */
  function buildNatSpec() {
    const svg = `
      <rect x="16" y="14" width="362" height="214" fill="none" stroke="var(--border)" stroke-dasharray="4 3" />
      <text x="26" y="30" class="lbl-port">ip nat inside (192.168.1.0/24)</text>

      <rect x="428" y="14" width="396" height="214" fill="none" stroke="var(--border)" stroke-dasharray="4 3" />
      <text x="812" y="30" text-anchor="end" class="lbl-port">ip nat outside (Publikus WAN)</text>

      <line x1="108" y1="62" x2="376" y2="118" class="wire-eth" />
      <line x1="108" y1="126" x2="376" y2="124" class="wire-eth" />
      <line x1="108" y1="192" x2="376" y2="130" class="wire-eth" />
      <polyline points="432,124 535,124 545,112 555,136 565,124 720,124" class="wire-serial" />
      ${ptLinkTri(362, 118)}

      ${ptPC(74, 62, "nat-pc1", "PC1", "192.168.1.10")}
      ${ptPC(74, 126, "nat-pc2", "PC2", "192.168.1.11")}
      ${ptServer(74, 192, "nat-srv-in", "Belső Szerver / PC3", "192.168.1.100")}
      ${ptRouter(404, 124, "nat-r1", "R1 (NAT Határrouter)", "In:G0/0 | Out:S0/0/0", "WAN: 209.165.200.226")}
      ${ptServer(758, 124, "nat-ext", "Külső Host / Web", "8.8.8.8")}
    `;

    return {
      scenarios: [
        {
          title: "1. Static NAT (Kívülről befelé + Válasz)",
          svgMarkup: svg,
          deviceIds: ["nat-pc1", "nat-pc2", "nat-srv-in", "nat-r1", "nat-ext"],
          tableHeaders: ["Irány", "Forrás IP → Cél IP (Fordítás előtt)", "Forrás IP → Cél IP (Fordítás után)"],
          steps: [
            {
              badge: "1. KÜLSŐ KÉRÉS ÉRKEZIK",
              text: "A külső <code>8.8.8.8</code> kliens megnyitja a <code>http://209.165.200.230</code> (Inside Global) címet.",
              highlights: { "nat-ext": "dev-active", "nat-r1": "dev-active" },
              pdu1: { show: true, x: 585, y: 100, label: "8.8.8.8 → 209.165.200.230:80", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["Outside → Inside", "8.8.8.8 → 209.165.200.230:80", "(R1 ellenőrzi a Static NAT táblát)"] }]
            },
            {
              badge: "2. CÉLCÍM ÁTFORDÍTÁSA",
              tone: "warn",
              text: "R1 a <strong>cél IP-címet</strong> átfordítja a belső szerver privát címére (<code>192.168.1.100:80</code>), és beküldi a LAN-ra!",
              highlights: { "nat-r1": "dev-ok", "nat-srv-in": "dev-ok" },
              pdu1: { show: true, x: 235, y: 168, label: "8.8.8.8 → 192.168.1.100:80 ✓", tone: "ok" },
              rows: [{ cls: "row-ok", cells: ["Outside → Inside", "8.8.8.8 → 209.165.200.230:80", "8.8.8.8 → 192.168.1.100:80"] }]
            },
            {
              badge: "3. VÁLASZ KIFELÉ",
              tone: "ok",
              text: "A belső szerver válaszol: R1 kifelé a <strong>forrás IP-t</strong> cseréli le <code>192.168.1.100</code>-ról <code>209.165.200.230</code>-ra!",
              highlights: { "nat-srv-in": "dev-ok", "nat-r1": "dev-ok", "nat-ext": "dev-ok" },
              pdu1: { show: true, x: 585, y: 100, label: "Src: 209.165.200.230:80 ✓", tone: "ok" },
              rows: [{ cls: "row-ok", cells: ["Inside → Outside", "192.168.1.100:80 → 8.8.8.8", "209.165.200.230:80 → 8.8.8.8"] }]
            }
          ]
        },
        {
          title: "2. Dynamic NAT + Pool kimerülése!",
          svgMarkup: svg,
          deviceIds: ["nat-pc1", "nat-pc2", "nat-srv-in", "nat-r1", "nat-ext"],
          tableHeaders: ["Belső gép (Inside Local)", "Kiosztott Publikus IP (Pool: .226–.227)", "Állapot"],
          steps: [
            {
              badge: "1. PC1 & PC2 KAP PUBLIKUS IP-T",
              tone: "warn",
              text: "Tegyük fel, hogy a NAT Poolban csak <strong>2 publikus IP van (<code>.226</code> és <code>.227</code>)</strong>, és nincs <code>overload</code>! PC1 megkapja a <code>.226</code>-ot, PC2 pedig a <code>.227</code>-et.",
              highlights: { "nat-pc1": "dev-ok", "nat-pc2": "dev-ok", "nat-r1": "dev-active" },
              pdu1: { show: true, x: 580, y: 86, label: "PC1 → .200.226", tone: "tag" },
              pdu2: { show: true, x: 580, y: 142, label: "PC2 → .200.227", tone: "tag" },
              rows: [
                { cls: "row-ok", cells: ["PC1 (192.168.1.10)", "209.165.200.226 (1. szabad cím)", "Kijutott"] },
                { cls: "row-ok", cells: ["PC2 (192.168.1.11)", "209.165.200.227 (2. szabad cím)", "Kijutott (Pool betelt!)"] }
              ]
            },
            {
              badge: "2. 3. GÉP ELDOBVA (POOL EXHAUSTED)",
              tone: "err",
              text: "Amikor a 3. gép (<code>.1.100</code>) is ki akar menni, <strong>elfogyott a szabad publikus IP a Poolból</strong> → R1 eldobja a csomagot! <em>(Ezért használunk PAT / overload-ot!)</em>",
              highlights: { "nat-srv-in": "dev-err", "nat-r1": "dev-err" },
              pdu1: { show: true, x: 355, y: 155, label: "Pool betelt: DROP ✕", tone: "err" },
              rows: [
                { cells: ["PC1 & PC2", ".226 és .227 foglalt", "Aktív"] },
                { cls: "row-err", cells: ["3. gép (192.168.1.100)", "Nincs szabad IP (misses +1)", "ELDOBVA!"] }
              ]
            }
          ]
        },
        {
          title: "3. PAT / Overload (3 gép → 1 IP + Portok)",
          svgMarkup: svg,
          deviceIds: ["nat-pc1", "nat-pc2", "nat-srv-in", "nat-r1", "nat-ext"],
          tableHeaders: ["Protokoll", "Inside Global (1 közös IP!)", "Inside Local", "Outside Global"],
          steps: [
            {
              badge: "1. 3 GÉP INDÍT EGYSZERRE",
              text: "Mindhárom belső eszköz egyszerre indít kapcsolatot a <code>8.8.8.8:443</code> felé.",
              highlights: { "nat-pc1": "dev-active", "nat-pc2": "dev-active", "nat-srv-in": "dev-active" },
              pdu1: { show: true, x: 215, y: 74, label: ".1.10:1025", tone: "normal" },
              pdu2: { show: true, x: 215, y: 124, label: ".1.11:1025", tone: "normal" },
              pdu3: { show: true, x: 215, y: 174, label: ".1.100:1025", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["tcp", "(fordítás előtt)", ".1.10, .1.11, .1.100", "8.8.8.8:443"] }]
            },
            {
              badge: "2. EGYETLEN IP, EGYEDI PORTOK",
              tone: "ok",
              text: "Az <code>overload</code> miatt R1 mindhármat a WAN interfész <strong>egyetlen <code>209.165.200.226</code></strong> címére fordítja, de különböző portszámokkal (<code>:1025</code>, <code>:1026</code>, <code>:1027</code>)!",
              highlights: { "nat-r1": "dev-ok", "nat-ext": "dev-ok" },
              pdu1: { show: true, x: 590, y: 74, label: ".200.226:1025 ✓", tone: "ok" },
              pdu2: { show: true, x: 590, y: 124, label: ".200.226:1026 ✓", tone: "ok" },
              pdu3: { show: true, x: 590, y: 174, label: ".200.226:1027 ✓", tone: "ok" },
              rows: [
                { cls: "row-ok", cells: ["tcp", "209.165.200.226:1025", "192.168.1.10:1025", "8.8.8.8:443"] },
                { cls: "row-ok", cells: ["tcp", "209.165.200.226:1026", "192.168.1.11:1025", "8.8.8.8:443"] },
                { cls: "row-ok", cells: ["tcp", "209.165.200.226:1027", "192.168.1.100:1025", "8.8.8.8:443"] }
              ]
            }
          ]
        },
        {
          title: "4. Hibaeset: Lemaradt ip nat inside/outside",
          svgMarkup: svg,
          deviceIds: ["nat-pc1", "nat-pc2", "nat-srv-in", "nat-r1", "nat-ext"],
          tableHeaders: ["Hiba", "Kimenő Forrás IP", "ISP reakciója"],
          steps: [
            {
              badge: "PRIVÁT IP KIMEGY A WAN-RA → DROP!",
              tone: "err",
              text: "Ha elfelejted az <code>ip nat inside</code> / <code>outside</code> parancsot, R1 címfordítás nélkül, <strong>privát <code>192.168.1.10</code> forráscímmel</strong> küldi ki a csomagot, amit az ISP eldob (visszaút sincs)!",
              highlights: { "nat-r1": "dev-err", "nat-ext": "dev-err" },
              pdu1: { show: true, x: 585, y: 100, label: "Privát Src: 192.168.1.10 ✕", tone: "err" },
              rows: [{ cls: "row-err", cells: ["Nincs NAT fordítás", "192.168.1.10 (RFC 1918)", "Az interneten nem irányítható → ELDOBVA!"] }]
            }
          ]
        }
      ]
    };
  }

  /* ========================================================================
     13 / 04. WAN PPP – CHAP — 4 TELJES ESET (CHAP, PAP, Rossz jelszó, HDLC mismatch)
     ======================================================================== */
  function buildChapSpec() {
    const svg = `
      <polyline points="238,120 390,120 404,102 418,138 432,120 582,120" class="wire-serial" />
      <text x="410" y="84" text-anchor="middle" class="lbl-port">Serial 0/0/0 — 10.1.1.0/30</text>
      <text x="280" y="108" class="lbl-port">DCE (clock rate 128000)</text>
      <text x="535" y="108" class="lbl-port">DTE</text>

      ${ptRouter(205, 120, "ch-r1", "hostname R1", "10.1.1.1/30", "username R2 password ...")}
      ${ptRouter(615, 120, "ch-r2", "hostname R2", "10.1.1.2/30", "username R1 password ...")}
    `;

    return {
      scenarios: [
        {
          title: "1. Teljes PPP + CHAP felépülés (5 fázis)",
          svgMarkup: svg,
          deviceIds: ["ch-r1", "ch-r2"],
          tableHeaders: ["Fázis", "Protokoll", "Üzenet a kábelen", "Interfész állapot"],
          steps: [
            {
              badge: "1. FIZIKAI + LCP",
              text: "A <code>no shutdown</code> és DCE <code>clock rate</code> után a fizikai vonal feléled, majd az <strong>LCP</strong> megegyezik a PPP kapszulázásban és abban, hogy <strong>CHAP</strong> hitelesítés következik.",
              highlights: { "ch-r1": "dev-active", "ch-r2": "dev-active" },
              pdu1: { show: true, x: 410, y: 95, label: "LCP Configure-Request (CHAP)", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["1. LCP", "PPP LCP", "Auth-Protocol = CHAP (0xC223)", "Serial0/0/0 up, line protocol negotiating"] }]
            },
            {
              badge: "2. CHAP CHALLENGE",
              text: "<strong>1. kézfogás (Challenge):</strong> R1 küld egy véletlen számot (Nonce) és a saját hostname-jét (<code>R1</code>) R2-nek (kölcsönösen R2 is R1-nek).",
              highlights: { "ch-r1": "dev-active", "ch-r2": "dev-active" },
              pdu1: { show: true, x: 410, y: 95, label: "1. Challenge (ID=1, Rnd=7f3a, R1)", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["2. Auth", "CHAP (1)", "Challenge: Nonce + Hostname 'R1'", "Hitelesítés folyamatban"] }]
            },
            {
              badge: "3. CHAP RESPONSE (MD5)",
              tone: "warn",
              text: "<strong>2. kézfogás (Response):</strong> R2 megkeresi a <code>username R1 password ...</code> sort, képez egy <strong>MD5 hash</strong>-t (<code>ID + Jelszó + Nonce</code>), és <strong>csak a hash-t</strong> küldi vissza!",
              highlights: { "ch-r2": "dev-active", "ch-r1": "dev-active" },
              pdu1: { show: true, x: 410, y: 95, label: "2. Response (MD5: 9c81e4...)", tone: "tag" },
              rows: [{ cls: "row-active", cells: ["3. Auth", "CHAP (2)", "MD5 Hash + Hostname 'R2' (NINCS nyílt jelszó!)", "Hash ellenőrzése R1-en"] }]
            },
            {
              badge: "4. CHAP SUCCESS + IPCP OPEN",
              tone: "ok",
              text: "<strong>3. kézfogás (Success) + NCP/IPCP:</strong> Az MD5 egyezik! Megnyílik az <strong>IPCP</strong> (L3 IPv4 réteg) → a vonal <code>up/up (LCP Open, Open: IPCP)</code>!",
              highlights: { "ch-r1": "dev-ok", "ch-r2": "dev-ok" },
              pdu1: { show: true, x: 410, y: 95, label: "3. SUCCESS + IPCP OPEN ✓", tone: "ok" },
              rows: [{ cls: "row-ok", cells: ["4. Ready", "CHAP (3) + IPCP", "CHAP Success → IPCP Open", "Serial0/0/0 is up, line protocol is UP"] }]
            }
          ]
        },
        {
          title: "2. Összehasonlítás: PAP (Nyílt szöveg!)",
          svgMarkup: svg,
          deviceIds: ["ch-r1", "ch-r2"],
          tableHeaders: ["Lépés", "PAP Üzenet", "Biztonsági kockázat"],
          steps: [
            {
              badge: "1. PAP AUTH-REQ (PLAINTEXT!)",
              tone: "warn",
              text: "PAP esetén nincs Challenge és nincs MD5: R2 <strong>olvasható nyílt szövegként</strong> küldi át a felhasználónevet és a jelszót a soros vonalon!",
              highlights: { "ch-r2": "dev-active", "ch-r1": "dev-active" },
              pdu1: { show: true, x: 410, y: 95, label: "PAP: user=R2 pass=Titkos123!", tone: "err" },
              rows: [{ cls: "row-err", cells: ["1. lépés (2-utas)", "Auth-Request (Plaintext)", "Bárki lehallgatja a vonalat, látja a jelszót!"] }]
            },
            {
              badge: "2. PAP ACK",
              text: "R1 összeveti az adatbázissal és visszaküldi az Auth-ACK üzenetet (és többé nem is ellenőrzi újra a kapcsolat alatt).",
              highlights: { "ch-r1": "dev-ok", "ch-r2": "dev-ok" },
              pdu1: { show: true, x: 410, y: 95, label: "2. PAP Auth-ACK", tone: "ok" },
              rows: [{ cls: "row-active", cells: ["2. lépés", "Auth-ACK", "Ezért használunk mindig CHAP-ot PAP helyett!"] }]
            }
          ]
        },
        {
          title: "3. Hibaeset: Rossz jelszó / hostname",
          svgMarkup: svg,
          deviceIds: ["ch-r1", "ch-r2"],
          tableHeaders: ["Hiba oka", "debug ppp authentication", "Interfész állapot"],
          steps: [
            {
              badge: "CHAP FAILURE (UP / DOWN)",
              tone: "err",
              text: "Ha elírod a jelszót, vagy a <code>username</code> nem pontosan a túloldali router <code>hostname</code>-je (kis/nagybetű is számít!), az MD5 eltér → <strong>CHAP Failure</strong>!",
              highlights: { "ch-r1": "dev-err", "ch-r2": "dev-err" },
              pdu1: { show: true, x: 410, y: 95, label: "CHAP FAILURE (LCP Closed) ✕", tone: "err" },
              rows: [{ cls: "row-err", cells: ["MD5 eltérés / secret hiba", "CHAP: O FAILURE ... Authentication failed", "Serial0/0/0 is up, line protocol is DOWN"] }]
            }
          ]
        },
        {
          title: "4. Hibaeset: PPP vs. HDLC eltérés",
          svgMarkup: svg,
          deviceIds: ["ch-r1", "ch-r2"],
          tableHeaders: ["R1 S0/0/0", "R2 S0/0/0", "Jelenség"],
          steps: [
            {
              badge: "ENCAPSULATION MISMATCH",
              tone: "err",
              text: "Ha R1-en beírtad az <code>encapsulation ppp</code> parancsot, de R2-n maradt a gyári Cisco <code>HDLC</code>, a két router nem érti egymás L2 kereteit → <code>up / down</code>!",
              highlights: { "ch-r1": "dev-active", "ch-r2": "dev-err" },
              pdu1: { show: true, x: 410, y: 95, label: "R1:PPP ≠ R2:HDLC ✕", tone: "err" },
              rows: [{ cls: "row-err", cells: ["Encapsulation PPP", "Encapsulation HDLC (gyári)", "Line protocol is DOWN mindkét oldalon!"] }]
            }
          ]
        }
      ]
    };
  }

  /* ========================================================================
     13 / 05. WAN GRE VPN — 3 TELJES ESET (Adat, OSPF Multicast, Recursive hiba)
     ======================================================================== */
  function buildGreSpec() {
    const svg = `
      <path d="M 225 72 Q 415 30 605 72" fill="none" stroke="var(--accent)" stroke-width="2" stroke-dasharray="6 4" />
      <text x="415" y="40" text-anchor="middle" class="lbl-port">Virtuális Tunnel 0 (10.0.0.1/30 ↔ 10.0.0.2/30) — MTU 1476B</text>

      <line x1="106" y1="140" x2="195" y2="140" class="wire-eth" />
      <polyline points="251,140 312,140 320,129 328,151 336,140 388,140" class="wire-serial" />
      <polyline points="444,140 502,140 510,129 518,151 526,140 577,140" class="wire-serial" />
      <line x1="633" y1="140" x2="722" y2="140" class="wire-eth" />

      ${ptPC(74, 140, "gre-pc1", "HQ PC1", "192.168.1.10")}
      ${ptRouter(223, 140, "gre-r1", "R1", "WAN: 209.165.200.225", "Tun0: 10.0.0.1")}
      ${ptRouter(416, 140, "gre-isp", "ISP Router", "Csak 209.165.x.x-et ismer")}
      ${ptRouter(605, 140, "gre-r2", "R2", "WAN: 209.165.201.1", "Tun0: 10.0.0.2")}
      ${ptPC(756, 140, "gre-pc2", "Branch PC2", "192.168.2.10")}
    `;

    return {
      scenarios: [
        {
          title: "1. Privát LAN ↔ LAN kapszulázás",
          svgMarkup: svg,
          deviceIds: ["gre-pc1", "gre-r1", "gre-isp", "gre-r2", "gre-pc2"],
          tableHeaders: ["Szakasz", "Külső Szállító IP (20B)", "GRE Fejléc (4B)", "Belső Csomag (Payload)"],
          steps: [
            {
              badge: "1. PRIVÁT CSOMAG",
              text: "HQ PC1 (<code>192.168.1.10</code>) csomagot küld Branch PC2-nek (<code>192.168.2.10</code>). Az ISP ezt a privát címet eldobná!",
              highlights: { "gre-pc1": "dev-active", "gre-r1": "dev-active" },
              pdu1: { show: true, x: 150, y: 115, label: "192.168.1.10 → .2.10", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["HQ LAN", "—", "—", "192.168.1.10 → 192.168.2.10"] }]
            },
            {
              badge: "2. GRE KAPSZULÁZÁS (R1)",
              tone: "warn",
              text: "R1 a <code>Tunnel0</code> interfészen becsomagolja: elé tesz egy 4B <strong>GRE fejlécet (Proto 47)</strong> és egy új 20B <strong>publikus IP fejlécet</strong>!",
              highlights: { "gre-r1": "dev-active" },
              pdu1: { show: true, x: 265, y: 68, label: "[209.165..][GRE][192.168..]", tone: "tag" },
              rows: [{ cls: "row-active", cells: ["R1 Tunnel0", "209.165.200.225 → 209.165.201.1", "Protocol 47 (GRE)", "192.168.1.10 → 192.168.2.10 (olvasható!)"] }]
            },
            {
              badge: "3. ISP TOVÁBBÍTÁS",
              text: "Az ISP Router csak a külső <code>209.165.201.1</code> célcímet vizsgálja, és átküldi R2-nek.",
              highlights: { "gre-isp": "dev-active" },
              pdu1: { show: true, x: 416, y: 58, label: "Külső Dst: 209.165.201.1", tone: "tag" },
              rows: [{ cls: "row-active", cells: ["ISP WAN", "209.165.200.225 → 209.165.201.1", "Protocol 47", "Belső privát csomag érintetlen"] }]
            },
            {
              badge: "4. DEKAPSZULÁZÁS (R2 → PC2)",
              tone: "ok",
              text: "R2 leveszi a külső IP + GRE fejlécet, és az eredeti privát csomagot átadja Branch PC2-nek!",
              highlights: { "gre-r2": "dev-ok", "gre-pc2": "dev-ok" },
              pdu1: { show: true, x: 685, y: 115, label: "192.168.1.10 → .2.10 ✓", tone: "ok" },
              rows: [{ cls: "row-ok", cells: ["Branch LAN", "(eltávolítva)", "(eltávolítva)", "192.168.1.10 → 192.168.2.10 ✓"] }]
            }
          ]
        },
        {
          title: "2. OSPF Multicast (224.0.0.5) GRE felett",
          svgMarkup: svg,
          deviceIds: ["gre-pc1", "gre-r1", "gre-isp", "gre-r2", "gre-pc2"],
          tableHeaders: ["Külső IP fejléc", "GRE Fejléc", "Belső OSPF csomag", "Eredmény"],
          steps: [
            {
              badge: "1. OSPF HELLO BEÁGYAZÁSA",
              tone: "warn",
              text: "A GRE nagy előnye: az <strong>OSPF Multicast Hello (<code>224.0.0.5</code>)</strong> csomagot is képes unicast publikus IP-be csomagolni!",
              highlights: { "gre-r1": "dev-active", "gre-isp": "dev-active" },
              pdu1: { show: true, x: 416, y: 58, label: "[Unicast 209.165..][GRE][OSPF 224.0.0.5]", tone: "tag" },
              rows: [{ cls: "row-active", cells: ["209.165.200.225 → 209.165.201.1", "GRE (0x0800)", "Src: 10.0.0.1 → Dst: 224.0.0.5 (OSPF Hello)", "Átmegy az interneten!"] }]
            },
            {
              badge: "2. OSPF FULL ADJACENCY",
              tone: "ok",
              text: "R1 és R2 közvetlen OSPF szomszédokká válnak a <code>Tunnel0</code>-n keresztül (<code>%OSPF-5-ADJCHG: Neighbor 10.0.0.2 FULL</code>), és automatikusan kicserélik a LAN útvonalakat!",
              highlights: { "gre-r1": "dev-ok", "gre-r2": "dev-ok" },
              pdu1: { show: true, x: 605, y: 86, label: "OSPF Neighbor FULL ✓", tone: "ok" },
              rows: [{ cls: "row-ok", cells: ["Tunnel 0 kapcsolat", "GRE", "OSPF Area 0", "Dinamikus útvonalcsere működik"] }]
            }
          ]
        },
        {
          title: "3. Hibaeset: Recursive Routing (%TUN-5-RECURDOWN)",
          svgMarkup: svg,
          deviceIds: ["gre-pc1", "gre-r1", "gre-isp", "gre-r2", "gre-pc2"],
          tableHeaders: ["Hibás konfiguráció", "Konzol hibaüzenet", "Megoldás"],
          steps: [
            {
              badge: "VÉGTELEN CIKLUS → TUNNEL DOWN!",
              tone: "err",
              text: "Ha véletlenül a publikus <code>209.165.201.0</code> WAN hálózatot is behirdeted az OSPF-be, R1 a <code>tunnel destination</code> elérését <strong>saját magán (a Tunnel0-n) keresztül</strong> tanulja meg → az alagút összeomlik!",
              highlights: { "gre-r1": "dev-err", "gre-r2": "dev-err" },
              pdu1: { show: true, x: 416, y: 58, label: "%TUN-5-RECURDOWN ✕", tone: "err" },
              rows: [{ cls: "row-err", cells: ["Publikus WAN IP OSPF-be hirdetve", "%TUN-5-RECURDOWN: Tunnel0 temporarily disabled", "Csak a privát LAN-t és a 10.0.0.0/30-at hirdesd OSPF-ben!"] }]
            }
          ]
        }
      ]
    };
  }

  /* ========================================================================
     13 / 06. WAN SITE-TO-SITE IPSEC VPN — 4 TELJES ESET
     ======================================================================== */
  function buildIpsecSpec() {
    const svg = `
      <!-- Public Web server off ISP to show non-interesting split traffic! -->
      <line x1="416" y1="120" x2="416" y2="54" class="wire-eth" />
      ${ptServer(416, 30, "vpn-pub", "Publikus Web", "8.8.8.8")}

      <rect x="225" y="114" width="380" height="54" rx="3" fill="none" stroke="var(--ok)" stroke-width="1.6" stroke-dasharray="6 4" />
      <text x="415" y="106" text-anchor="middle" class="lbl-port">IPsec ESP Alagút (209.165.200.225 ⇔ 209.165.201.1)</text>

      <line x1="106" y1="142" x2="195" y2="142" class="wire-eth" />
      <polyline points="251,142 312,142 320,131 328,153 336,142 388,142" class="wire-serial" />
      <polyline points="444,142 502,142 510,131 518,153 526,142 577,142" class="wire-serial" />
      <line x1="633" y1="142" x2="722" y2="142" class="wire-eth" />

      ${ptPC(74, 142, "vpn-pc1", "HQ PC1", "192.168.1.10")}
      ${ptRouter(223, 142, "vpn-r1", "R1 (HQ)", "crypto map VPN-MAP", "ACL 110: .1.0 → .2.0")}
      ${ptRouter(416, 142, "vpn-isp", "ISP Router", "Internet")}
      ${ptRouter(605, 142, "vpn-r2", "R2 (Branch)", "crypto map VPN-MAP", "ACL 110: .2.0 → .1.0")}
      ${ptPC(756, 142, "vpn-pc2", "Branch PC2", "192.168.2.10")}
    `;

    return {
      scenarios: [
        {
          title: "1. Teljes IPsec felépülés + ESP (5 lépés)",
          svgMarkup: svg,
          deviceIds: ["vpn-pub", "vpn-pc1", "vpn-r1", "vpn-isp", "vpn-r2", "vpn-pc2"],
          tableHeaders: ["Lépés", "Protokoll / Port", "CLI Állapot (show crypto...)", "Magyarázat"],
          steps: [
            {
              badge: "1. ÉRDEKES FORGALOM (ACL 110)",
              text: "HQ PC1 pingeli Branch PC2-t (<code>.1.10 → .2.10</code>). R1 S0/0/0 kimenetén a <code>crypto map</code> látja, hogy a csomag illeszkedik az <strong>ACL 110</strong>-re! <em>(Az 1. ping várakozik/időtúlléphet, amíg az alagút felépül!)</em>",
              highlights: { "vpn-pc1": "dev-active", "vpn-r1": "dev-active" },
              pdu1: { show: true, x: 165, y: 116, label: "Ping .1.10 → .2.10 (Trigger)", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["1. Trigger", "ICMP Echo", "ACL 110 match (1)", "Elindul az IKE tárgyalás R1 és R2 között"] }]
            },
            {
              badge: "2. IKE PHASE 1 (ISAKMP SA)",
              tone: "warn",
              text: "<strong>IKE Phase 1:</strong> R1 és R2 UDP 500 porton egyezteti a HAGLE paramétereket (AES-256, SHA, PSK <code>VpnTitok123</code>, DH Group 5) → felépül az ISAKMP csatorna!",
              highlights: { "vpn-r1": "dev-active", "vpn-r2": "dev-active" },
              pdu1: { show: true, x: 416, y: 118, label: "IKE Phase 1 (UDP 500)", tone: "tag" },
              rows: [{ cls: "row-active", cells: ["2. Phase 1", "ISAKMP (UDP 500)", "status: QM_IDLE (ACTIVE)", "Hitelesített menedzsment csatorna kész"] }]
            },
            {
              badge: "3. IKE PHASE 2 (IPSEC SA)",
              tone: "warn",
              text: "<strong>IKE Phase 2:</strong> A védett Phase 1 csatornán belül megegyeznek a <code>VPN-SET</code> (<code>esp-aes 256 esp-sha-hmac</code>) adattitkosításban, és létrejön a kétirányú IPsec SA pár!",
              highlights: { "vpn-r1": "dev-ok", "vpn-r2": "dev-ok" },
              pdu1: { show: true, x: 416, y: 118, label: "IKE Phase 2 (Quick Mode)", tone: "tag" },
              rows: [{ cls: "row-active", cells: ["3. Phase 2", "IPsec Quick Mode", "inbound/outbound esp sas: ACTIVE", "Kész az egyirányú/kétirányú ESP kulcspár"] }]
            },
            {
              badge: "4. ESP TITKOSÍTOTT ÁTVITEL",
              tone: "enc",
              text: "R1 <strong>AES-256-tal titkosítja a teljes privát IP csomagot</strong>, SHA-HMAC-kel hitelesíti, és publikus ESP (IP Proto 50) csomagként küldi át az ISP-n!",
              highlights: { "vpn-r1": "dev-ok", "vpn-isp": "dev-active", "vpn-r2": "dev-ok" },
              pdu1: { show: true, x: 416, y: 118, label: "ESP [AES-256 Titkosított]", tone: "enc" },
              rows: [{ cls: "row-active", cells: ["4. ESP Adat", "IP Proto 50 (ESP)", "#pkts encaps: 4, #pkts encrypt: 4", "Az ISP nem látja sem az adatot, sem a 192.168.x.x címeket!"] }]
            },
            {
              badge: "5. VISSZAFEJTÉS & VÁLASZ",
              tone: "ok",
              text: "R2 ellenőrzi a HMAC-et, visszafejti a csomagot (<code>#pkts decaps: 4</code>), kézbesíti PC2-nek, és a ping válasz is titkosítva tér vissza!",
              highlights: { "vpn-pc1": "dev-ok", "vpn-r1": "dev-ok", "vpn-r2": "dev-ok", "vpn-pc2": "dev-ok" },
              pdu1: { show: true, x: 685, y: 116, label: "Dekódolva → PC2 ✓", tone: "ok" },
              rows: [{ cls: "row-ok", cells: ["5. Kész", "Kétirányú ESP", "#pkts encaps: 4 / #pkts decaps: 4", "Ping: .!!!! (80%, majd 100%!)"] }]
            }
          ]
        },
        {
          title: "2. Nem érdekes forgalom (PC1 → 8.8.8.8)",
          svgMarkup: svg,
          deviceIds: ["vpn-pub", "vpn-pc1", "vpn-r1", "vpn-isp", "vpn-r2", "vpn-pc2"],
          tableHeaders: ["Cél IP", "ACL 110 egyezés?", "Hogyan megy ki R1-ről?"],
          steps: [
            {
              badge: "ACL NEM ILLESZKEDIK → NEM TITKOSÍTJA",
              tone: "ok",
              text: "Ha HQ PC1 a nyilvános <code>8.8.8.8</code> webszervert nyitja meg: az ACL 110 (<code>.1.0 → .2.0</code>) <strong>nem illeszkedik rá</strong>, így R1 normál (VPN-en kívüli) forgalomként küldi fel az internetre!",
              highlights: { "vpn-pc1": "dev-active", "vpn-r1": "dev-ok", "vpn-isp": "dev-ok", "vpn-pub": "dev-ok" },
              pdu1: { show: true, x: 416, y: 74, label: "Normál Web → 8.8.8.8 ✓", tone: "ok" },
              rows: [{ cls: "row-ok", cells: ["8.8.8.8", "NEM (csak 192.168.2.0/24-re él)", "IPsec nélkül, normál WAN/NAT forgalomként halad"] }]
            }
          ]
        },
        {
          title: "3. Hibaeset A: Phase 1 hiba (MM_NO_STATE)",
          svgMarkup: svg,
          deviceIds: ["vpn-pub", "vpn-pc1", "vpn-r1", "vpn-isp", "vpn-r2", "vpn-pc2"],
          tableHeaders: ["Hiba oka", "show crypto isakmp sa", "Javítás"],
          steps: [
            {
              badge: "ELTÉRŐ PSK VAGY POLICY",
              tone: "err",
              text: "Ha elírtad a <code>crypto isakmp key</code> jelszót, a <code>peer</code> IP-címet, vagy eltér a HAGLE (pl. egyik oldalon <code>group 2</code>, másikon <code>group 5</code>), a Phase 1 elakad!",
              highlights: { "vpn-r1": "dev-err", "vpn-r2": "dev-err" },
              pdu1: { show: true, x: 416, y: 118, label: "Phase 1: MM_NO_STATE ✕", tone: "err" },
              rows: [{ cls: "row-err", cells: ["PSK / HAGLE / Peer IP hiba", "MM_NO_STATE vagy MM_KEY_EXCH", "Ellenőrizd mindkét routeren az isakmp policy és key sorokat!"] }]
            }
          ]
        },
        {
          title: "4. Hibaeset B: Nem tükörkép az ACL R2-n!",
          svgMarkup: svg,
          deviceIds: ["vpn-pub", "vpn-pc1", "vpn-r1", "vpn-isp", "vpn-r2", "vpn-pc2"],
          tableHeaders: ["R1 ACL 110", "R2 Hibás ACL 110", "Tünet (show crypto ipsec sa)"],
          steps: [
            {
              badge: "ASZIMMETRIKUS CRYPTO ACL",
              tone: "err",
              text: "Ha R2-re véletlenül <strong>ugyanazt</strong> másoltad be (<code>1.0 → 2.0</code> a fordított <code>2.0 → 1.0</code> helyett), az alagút visszafelé nem működik (<code>decaps: 0</code>)!",
              highlights: { "vpn-r1": "dev-active", "vpn-r2": "dev-err" },
              pdu1: { show: true, x: 565, y: 118, label: "R2 ACL nem tükörkép ✕", tone: "err" },
              rows: [{ cls: "row-err", cells: ["permit ip .1.0 .2.0", "permit ip .1.0 .2.0 (HIBÁS!)", "R2-n kötelező megfordítani: permit ip 192.168.2.0 ... 192.168.1.0 ..."] }]
            }
          ]
        }
      ]
    };
  }

  /* ========================================================================
     Wildcard Mask Calculator
     ======================================================================== */
  function renderWildcardCalculator(container) {
    const presets = [
      { cidr: "/24", mask: "255.255.255.0" },
      { cidr: "/25", mask: "255.255.255.128" },
      { cidr: "/26", mask: "255.255.255.192" },
      { cidr: "/27", mask: "255.255.255.224" },
      { cidr: "/28", mask: "255.255.255.240" },
      { cidr: "/29", mask: "255.255.255.248" },
      { cidr: "/30", mask: "255.255.255.252" },
      { cidr: "/32 (host)", mask: "255.255.255.255" },
      { cidr: "/16", mask: "255.255.0.0" }
    ];

    container.innerHTML = `
      <div class="wc-bar">
        <div>
          <strong style="font-size:13px; display:block;">Wildcard Maszk Kalkulátor</strong>
          <span style="font-size:12px; color:var(--text-muted);">Számítás: <code>255.255.255.255 − Alhálózati maszk</code></span>
        </div>
        <div class="wc-controls">
          <select class="wc-select" id="wc-preset">
            ${presets.map((p) => `<option value="${p.mask}">${p.cidr} (${p.mask})</option>`).join("")}
          </select>
          <input type="text" class="wc-input" id="wc-custom" value="255.255.255.0" aria-label="Alhálózati maszk" />
          <div class="wc-output" id="wc-out">0.0.0.255</div>
        </div>
      </div>
    `;

    const presetEl = container.querySelector("#wc-preset");
    const inputEl = container.querySelector("#wc-custom");
    const outEl = container.querySelector("#wc-out");

    function updateWc(val) {
      const parts = val.trim().split(".").map((n) => Number(n));
      if (parts.length === 4 && parts.every((n) => Number.isInteger(n) && n >= 0 && n <= 255)) {
        outEl.textContent = parts.map((n) => 255 - n).join(".");
      } else {
        outEl.textContent = "Hibás maszk";
      }
    }

    presetEl.addEventListener("change", () => {
      inputEl.value = presetEl.value;
      updateWc(presetEl.value);
    });
    inputEl.addEventListener("input", () => updateWc(inputEl.value));
  }

  const SPEC_BUILDERS = {
    dhcpv4: buildDhcpv4Spec,
    dhcpv6: buildDhcpv6Spec,
    vlan: buildVlanSpec,
    nativevlan: buildNativeVlanSpec,
    acl: buildAclSpec,
    vty: buildVtySpec,
    nat: buildNatSpec,
    chap: buildChapSpec,
    gre: buildGreSpec,
    ipsec: buildIpsecSpec
  };

  window.PT_SIM = {
    clearSimTimers: cleanupAll,
    mount(type, container) {
      cleanupAll();
      if (!container || !SPEC_BUILDERS[type]) return;
      mountStepEngine(container, SPEC_BUILDERS[type]());
    },
    mountWildcardCalc: renderWildcardCalculator
  };
})();
