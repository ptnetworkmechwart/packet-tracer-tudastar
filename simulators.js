/* ==========================================================================
   Packet Tracer Tudástár — Léptethető Topológia Szimulátorok (CCNA / PT stílus)
   ========================================================================== */

(function () {
  let autoTimer = null;

  function stopAuto() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  /* ========================================================================
     Authentic Cisco / Packet Tracer Technical Vector Symbols
     ======================================================================== */
  function ptRouter(x, y, id, name, sub1, sub2) {
    return `
      <g id="${id}" transform="translate(${x}, ${y})">
        <!-- Cisco Cylindrical Router Puck -->
        <path d="M -28,-7 L -28,11 A 28,11 0 0,0 28,11 L 28,-7 Z" class="dev-body" />
        <ellipse cx="0" cy="-7" rx="28" ry="11" class="dev-body" />
        <!-- 4 Router Cross Arrows on Top -->
        <line x1="-15" y1="-7" x2="-3" y2="-7" class="dev-detail" />
        <polyline points="-6,-9.5 -3,-7 -6,-4.5" class="dev-detail" />
        <line x1="15" y1="-7" x2="3" y2="-7" class="dev-detail" />
        <polyline points="6,-9.5 3,-7 6,-4.5" class="dev-detail" />
        <line x1="0" y1="-14" x2="0" y2="-9.5" class="dev-detail" />
        <line x1="0" y1="0" x2="0" y2="-4.5" class="dev-detail" />
        <text x="0" y="34" text-anchor="middle" class="lbl-dev">${name}</text>
        ${sub1 ? `<text x="0" y="47" text-anchor="middle" class="lbl-ip">${sub1}</text>` : ""}
        ${sub2 ? `<text x="0" y="59" text-anchor="middle" class="lbl-ip">${sub2}</text>` : ""}
      </g>
    `;
  }

  function ptSwitch(x, y, id, name, sub1) {
    return `
      <g id="${id}" transform="translate(${x}, ${y})">
        <!-- Cisco 2960 Workgroup Switch Box -->
        <polygon points="-32,-6 -22,-15 32,-15 22,-6" class="dev-body" />
        <rect x="-32" y="-6" width="54" height="18" class="dev-body" />
        <polygon points="22,-6 32,-15 32,3 22,12" class="dev-body" />
        <!-- Switch Arrows -->
        <line x1="-20" y1="-11" x2="2" y2="-11" class="dev-detail" />
        <polyline points="-1,-13 2,-11 -1,-9" class="dev-detail" />
        <line x1="16" y1="-9" x2="-6" y2="-9" class="dev-detail" />
        <polyline points="-3,-11 -6,-9 -3,-7" class="dev-detail" />
        <!-- Switch Ports Row -->
        <rect x="-26" y="-1" width="6" height="5" class="dev-detail" />
        <rect x="-17" y="-1" width="6" height="5" class="dev-detail" />
        <rect x="-8" y="-1" width="6" height="5" class="dev-detail" />
        <rect x="1" y="-1" width="6" height="5" class="dev-detail" />
        <circle cx="15" cy="3" r="2" fill="#16a34a" />
        <text x="-3" y="26" text-anchor="middle" class="lbl-dev">${name}</text>
        ${sub1 ? `<text x="-3" y="39" text-anchor="middle" class="lbl-ip">${sub1}</text>` : ""}
      </g>
    `;
  }

  function ptPC(x, y, id, name, sub1, sub2) {
    return `
      <g id="${id}" transform="translate(${x}, ${y})">
        <!-- Monitor + Stand + Keyboard (PC-PT style) -->
        <rect x="-20" y="-22" width="40" height="27" rx="1.5" class="dev-body" />
        <rect x="-16" y="-18" width="32" height="19" class="dev-detail" />
        <line x1="-5" y1="5" x2="-5" y2="10" class="dev-detail" />
        <line x1="5" y1="5" x2="5" y2="10" class="dev-detail" />
        <polygon points="-22,10 22,10 26,16 -26,16" class="dev-body" />
        <text x="0" y="30" text-anchor="middle" class="lbl-dev">${name}</text>
        ${sub1 ? `<text x="0" y="43" text-anchor="middle" class="lbl-ip">${sub1}</text>` : ""}
        ${sub2 ? `<text x="0" y="55" text-anchor="middle" class="lbl-ip">${sub2}</text>` : ""}
      </g>
    `;
  }

  function ptServer(x, y, id, name, sub1, sub2) {
    return `
      <g id="${id}" transform="translate(${x}, ${y})">
        <!-- Server-PT Chassis -->
        <rect x="-18" y="-25" width="36" height="44" rx="1.5" class="dev-body" />
        <rect x="-12" y="-19" width="24" height="6" class="dev-detail" />
        <rect x="-12" y="-9" width="24" height="6" class="dev-detail" />
        <line x1="-12" y1="5" x2="12" y2="5" class="dev-detail" />
        <circle cx="8" cy="12" r="2.2" fill="#16a34a" />
        <text x="0" y="33" text-anchor="middle" class="lbl-dev">${name}</text>
        ${sub1 ? `<text x="0" y="46" text-anchor="middle" class="lbl-ip">${sub1}</text>` : ""}
        ${sub2 ? `<text x="0" y="58" text-anchor="middle" class="lbl-ip">${sub2}</text>` : ""}
      </g>
    `;
  }

  function ptLinkTri(x, y, state = "up") {
    const cls = state === "down" ? "link-down" : (state === "amber" ? "link-amber" : "link-up");
    return `<polygon points="${x},${y - 4} ${x + 4.5},${y + 3.5} ${x - 4.5},${y + 3.5}" class="${cls}" />`;
  }

  /* Packet Tracer Simulation Mode PDU Envelope */
  function ptPdu(id) {
    return `
      <g id="${id}" class="pdu-env" style="opacity:0; transform: translate(0px, 0px);">
        <rect id="${id}-env" x="-19" y="-13" width="38" height="24" rx="1.5" fill="#fef08a" stroke="#1f2937" stroke-width="1.5" />
        <polyline points="-19,-13 0,0 19,-13" fill="none" stroke="#1f2937" stroke-width="1.3" />
        <rect id="${id}-tagbg" x="-48" y="14" width="96" height="17" rx="2" fill="#1f2328" />
        <text id="${id}-txt" x="0" y="26" text-anchor="middle" fill="#ffffff" font-family="var(--font-mono)" font-size="10" font-weight="600">PDU</text>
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

    const palette = {
      normal: { env: "#fef08a", badge: "#1f2328" },
      ok: { env: "#bbf7d0", badge: "#166534" },
      err: { env: "#fecaca", badge: "#991b1b" },
      tag: { env: "#bae6fd", badge: "#075985" }
    };
    const p = palette[cfg.tone || "normal"] || palette.normal;
    if (env) env.setAttribute("fill", p.env);
    if (tagbg) tagbg.setAttribute("fill", p.badge);

    if (txt && cfg.label) {
      txt.textContent = cfg.label;
      const w = Math.max(66, cfg.label.length * 6.5 + 14);
      tagbg.setAttribute("width", w);
      tagbg.setAttribute("x", -w / 2);
    }

    g.style.opacity = "1";
    g.style.transform = `translate(${cfg.x}px, ${cfg.y}px)`;
  }

  /* ========================================================================
     Unified Step-by-Step Simulation Engine
     ======================================================================== */
  function mountStepEngine(container, spec) {
    stopAuto();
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
              <button class="step-btn" id="sim-reset" title="Vissza az elejére">Alaphelyzet</button>
              <button class="step-btn" id="sim-prev">← Előző</button>
              <span class="step-counter" id="sim-counter">1 / ${scen.steps.length}</span>
              <button class="step-btn primary" id="sim-next">Következő →</button>
              <button class="step-btn" id="sim-auto">Auto</button>
            </div>
          </div>

          <div class="sim-stage">
            <svg viewBox="0 0 820 235" class="sim-svg" id="sim-svg-stage">
              ${scen.svgMarkup}
              ${ptPdu("pdu-1")}
              ${ptPdu("pdu-2")}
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

      // Mode buttons
      container.querySelectorAll(".mode-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          stopAuto();
          modeIdx = Number(btn.dataset.mode);
          stepIdx = 0;
          renderShell();
          applyStep();
        });
      });

      // Stepper controls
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
        }, 1450);
        updateAutoBtn();
      });
    }

    function updateAutoBtn() {
      const b = container.querySelector("#sim-auto");
      if (!b) return;
      b.textContent = autoTimer ? "Szünet" : "Auto";
    }

    function applyStep() {
      const scen = currentScenario();
      const step = scen.steps[stepIdx];
      const total = scen.steps.length;

      // Counter & buttons
      container.querySelector("#sim-counter").textContent = `${stepIdx + 1} / ${total}`;
      container.querySelector("#sim-prev").disabled = stepIdx === 0;
      container.querySelector("#sim-next").disabled = stepIdx === total - 1;

      // Step progress segments
      const dotsEl = container.querySelector("#sim-dots");
      dotsEl.innerHTML = scen.steps
        .map(
          (_, i) =>
            `<button class="step-seg ${i <= stepIdx ? "done" : ""}" data-step="${i}" title="${i + 1}. lépés"></button>`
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

      // Reset all device highlights
      (scen.deviceIds || []).forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.classList.remove("dev-active", "dev-ok", "dev-err");
      });

      // Apply device highlights
      if (step.highlights) {
        Object.entries(step.highlights).forEach(([id, cls]) => {
          const el = document.getElementById(id);
          if (el && cls) el.classList.add(cls);
        });
      }

      // Apply PDUs
      updatePdu("pdu-1", step.pdu1 || { show: false });
      updatePdu("pdu-2", step.pdu2 || { show: false });

      // Explain text
      const tagEl = container.querySelector("#sim-tag");
      tagEl.className = `step-tag ${step.tone || ""}`;
      tagEl.textContent = step.badge || `${stepIdx + 1}. LÉPÉS`;
      container.querySelector("#sim-text").innerHTML = step.text;

      // Inspector Table
      const tbody = container.querySelector("#sim-tbody");
      tbody.innerHTML = (step.rows || scen.defaultRows || [])
        .map(
          (r) =>
            `<tr class="${r.cls || ""}">${r.cells.map((c) => `<td>${c}</td>`).join("")}</tr>`
        )
        .join("");
    }

    renderShell();
    applyStep();
  }

  /* ========================================================================
     GRADE 11 SIMULATORS (1. DHCPv4, 2. DHCPv6, 3. VLAN, 4. Native VLAN)
     ======================================================================== */

  function buildDhcpv4Spec() {
    const routerSvg = `
      <line x1="115" y1="112" x2="355" y2="112" class="wire-eth" />
      <line x1="415" y1="112" x2="645" y2="112" class="wire-eth" />
      ${ptLinkTri(135, 112)} ${ptLinkTri(340, 112)} ${ptLinkTri(430, 112)} ${ptLinkTri(632, 112)}
      <text x="605" y="102" class="lbl-port">G0/0 (.10.1)</text>
      ${ptPC(85, 112, "d4-pc", "PC1 (DHCP Kliens)", "0.0.0.0 → ?")}
      ${ptSwitch(385, 112, "d4-sw", "SW1", "LAN 192.168.10.0/24")}
      ${ptRouter(675, 112, "d4-r1", "R1 (DHCP Szerver)", "Pool: 192.168.10.0/24", "Excl: .1 – .9")}
    `;

    const relaySvg = `
      <line x1="95" y1="112" x2="245" y2="112" class="wire-eth" />
      <line x1="305" y1="112" x2="462" y2="112" class="wire-eth" />
      <line x1="518" y1="112" x2="705" y2="112" class="wire-eth" />
      ${ptLinkTri(115, 112)} ${ptLinkTri(448, 112)} ${ptLinkTri(532, 112)} ${ptLinkTri(692, 112)}
      <text x="412" y="100" class="lbl-port">G0/0 (ip helper)</text>
      <text x="565" y="100" class="lbl-port">G0/1 (.99.1)</text>
      ${ptPC(68, 112, "d4-pc", "PC1", "192.168.10.x ?")}
      ${ptSwitch(275, 112, "d4-sw", "SW1", "192.168.10.0/24")}
      ${ptRouter(490, 112, "d4-r1", "R1 (DHCP Relay)", "G0/0: .10.1", "helper: 192.168.99.10")}
      ${ptServer(735, 112, "d4-srv", "DHCP Szerver", "192.168.99.10", "Services → DHCP ON")}
    `;

    return {
      scenarios: [
        {
          title: "1. mód: Router mint DHCPv4 szerver",
          svgMarkup: routerSvg,
          deviceIds: ["d4-pc", "d4-sw", "d4-r1"],
          tableHeaders: ["DORA Lépés", "Forrás IP", "Cél IP", "UDP Portok", "Üzenet tartalma"],
          steps: [
            {
              badge: "1. DISCOVER",
              text: "<strong>DHCP Discover:</strong> PC1-nek még nincs IP-címe (<code>0.0.0.0</code>), ezért L2/L3 broadcast üzenettel (<code>255.255.255.255</code>) keres DHCP szervert.",
              highlights: { "d4-pc": "dev-active", "d4-sw": "dev-active" },
              pdu1: { show: true, x: 250, y: 88, label: "1. DISCOVER (Broadcast)", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["1. Discover", "0.0.0.0", "255.255.255.255", "68 → 67", "Keresek DHCP kiszolgálót!"] }]
            },
            {
              badge: "2. OFFER",
              tone: "warn",
              text: "<strong>DHCP Offer:</strong> R1 megkapja a kérést a G0/0-n, kihagyja a kizárt (<code>.1–.9</code>) címeket, és felajánlja a <code>192.168.10.10/24</code> címet.",
              highlights: { "d4-r1": "dev-active" },
              pdu1: { show: true, x: 525, y: 88, label: "2. OFFER (.10.10)", tone: "tag" },
              rows: [
                { cells: ["1. Discover", "0.0.0.0", "255.255.255.255", "68 → 67", "Keresek DHCP kiszolgálót!"] },
                { cls: "row-active", cells: ["2. Offer", "192.168.10.1", "255.255.255.255", "67 → 68", "Ajánlat: 192.168.10.10, GW: .10.1"] }
              ]
            },
            {
              badge: "3. REQUEST",
              text: "<strong>DHCP Request:</strong> PC1 hivatalosan igényli a felajánlott <code>192.168.10.10</code> címet R1-től.",
              highlights: { "d4-pc": "dev-active" },
              pdu1: { show: true, x: 385, y: 88, label: "3. REQUEST (.10.10)", tone: "normal" },
              rows: [
                { cells: ["1. Discover", "0.0.0.0", "255.255.255.255", "68 → 67", "Keresek DHCP kiszolgálót!"] },
                { cells: ["2. Offer", "192.168.10.1", "255.255.255.255", "67 → 68", "Ajánlat: 192.168.10.10"] },
                { cls: "row-active", cells: ["3. Request", "0.0.0.0", "255.255.255.255", "68 → 67", "Kérem a 192.168.10.10 címet!"] }
              ]
            },
            {
              badge: "4. ACK (KÉSZ)",
              tone: "ok",
              text: "<strong>DHCP Acknowledge:</strong> R1 bejegyzi a címet a <code>show ip dhcp binding</code> táblába és visszaigazolja PC1-nek!",
              highlights: { "d4-pc": "dev-ok", "d4-r1": "dev-ok" },
              pdu1: { show: true, x: 140, y: 88, label: "4. ACK (192.168.10.10)", tone: "ok" },
              rows: [
                { cells: ["1–3. D-O-R", "0.0.0.0", "255.255.255.255", "68 ↔ 67", "Discover → Offer → Request kész"] },
                { cls: "row-ok", cells: ["4. Ack", "192.168.10.1", "192.168.10.10", "67 → 68", "Kiosztva: 192.168.10.10/24, DNS: 8.8.8.8"] }
              ]
            }
          ]
        },
        {
          title: "2. mód: Távoli Szerver + ip helper-address",
          svgMarkup: relaySvg,
          deviceIds: ["d4-pc", "d4-sw", "d4-r1", "d4-srv"],
          tableHeaders: ["Szakasz", "Forrás IP", "Cél IP", "Típus", "Magyarázat"],
          steps: [
            {
              badge: "1. BROADCAST",
              text: "PC1 kiküldi a <strong>DHCP Discover</strong> broadcastot (<code>255.255.255.255</code>). Alapból R1 eldobná a broadcastot a határán!",
              highlights: { "d4-pc": "dev-active", "d4-sw": "dev-active" },
              pdu1: { show: true, x: 275, y: 86, label: "DISCOVER (Broadcast)", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["LAN 10", "0.0.0.0", "255.255.255.255", "Broadcast", "Beérkezik R1 G0/0 interfészére"] }]
            },
            {
              badge: "2. RELAY (UNICAST)",
              tone: "warn",
              text: "R1 G0/0 interfészén ott az <code>ip helper-address 192.168.99.10</code>! R1 <strong>unicast csomaggá</strong> csomagolja át, és beleírja a G0/0 címét (<code>GIADDR=192.168.10.1</code>), hogy a szerver tudja, melyik poolból osszon!",
              highlights: { "d4-r1": "dev-active", "d4-srv": "dev-active" },
              pdu1: { show: true, x: 615, y: 86, label: "UNICAST → 192.168.99.10", tone: "tag" },
              rows: [
                { cells: ["LAN 10", "0.0.0.0", "255.255.255.255", "Broadcast", "Beérkezett R1 G0/0-ra"] },
                { cls: "row-active", cells: ["WAN/Szerver ág", "192.168.10.1", "192.168.99.10", "Unicast (Relay)", "R1 továbbítja a központi Server-PT-nek"] }
              ]
            },
            {
              badge: "3. SZERVER POOL",
              text: "A <code>192.168.99.10</code> DHCP Szerver megnézi a <code>GIADDR</code> mezőt (<code>192.168.10.1</code>), kiválasztja a 10-es hálózat poolját, és visszaküldi az <strong>Offer / Ack</strong> választ R1-nek.",
              highlights: { "d4-srv": "dev-ok", "d4-r1": "dev-active" },
              pdu1: { show: true, x: 615, y: 86, label: "OFFER/ACK (.10.10)", tone: "ok" },
              rows: [
                { cls: "row-active", cells: ["Szerver válasz", "192.168.99.10", "192.168.10.1", "Unicast", "Kiválasztott pool: 192.168.10.0/24"] }
              ]
            },
            {
              badge: "4. KIOSZTVA",
              tone: "ok",
              text: "R1 visszatovábbítja a választ a 10-es LAN-ra, így PC1 megkapja a <code>192.168.10.10</code> címet a másik alhálózatban lévő szervertől!",
              highlights: { "d4-pc": "dev-ok", "d4-r1": "dev-ok", "d4-srv": "dev-ok" },
              pdu1: { show: true, x: 115, y: 86, label: "IP: 192.168.10.10 ✓", tone: "ok" },
              rows: [
                { cls: "row-ok", cells: ["Végeredmény", "PC1 = 192.168.10.10/24", "GW = 192.168.10.1", "DHCP OK", "Távoli DHCP Relay sikeres"] }
              ]
            }
          ]
        }
      ]
    };
  }

  function buildDhcpv6Spec() {
    const svgLocal = `
      <line x1="120" y1="112" x2="365" y2="112" class="wire-eth" />
      <line x1="425" y1="112" x2="655" y2="112" class="wire-eth" />
      ${ptLinkTri(138, 112)} ${ptLinkTri(640, 112)}
      <text x="580" y="100" class="lbl-port">G0/0 (FE80::1)</text>
      ${ptPC(88, 112, "v6-pc", "PC1 (Auto Config)", "FE80::... Link-Local")}
      ${ptSwitch(395, 112, "v6-sw", "SW1", "2001:db8:acad:1::/64")}
      ${ptRouter(685, 112, "v6-r1", "R1 (DHCPv6)", "ipv6 unicast-routing", "M=1 vagy O=1 flag")}
    `;

    const svgRelay = `
      <line x1="95" y1="112" x2="245" y2="112" class="wire-eth" />
      <line x1="305" y1="112" x2="462" y2="112" class="wire-eth" />
      <line x1="518" y1="112" x2="705" y2="112" class="wire-eth" />
      ${ptLinkTri(112, 112)} ${ptLinkTri(448, 112)} ${ptLinkTri(532, 112)} ${ptLinkTri(692, 112)}
      <text x="395" y="100" class="lbl-port">G0/0 (dhcp relay)</text>
      ${ptPC(68, 112, "v6-pc", "PC1", "2001:db8:acad:1::?")}
      ${ptSwitch(275, 112, "v6-sw", "SW1", "LAN :1::/64")}
      ${ptRouter(490, 112, "v6-r1", "R1 (DHCPv6 Relay)", "relay destination", "2001:db8:acad:99::10")}
      ${ptServer(735, 112, "v6-srv", "DHCPv6 Szerver", "2001:db8:acad:99::10", "Services → DHCPv6")}
    `;

    return {
      scenarios: [
        {
          title: "1. mód: Router Stateful / Stateless DHCPv6",
          svgMarkup: svgLocal,
          deviceIds: ["v6-pc", "v6-sw", "v6-r1"],
          tableHeaders: ["Üzenet", "Cél Multicast / Unicast", "Protokoll", "Mit közöl?"],
          steps: [
            {
              badge: "1. RS (FF02::2)",
              text: "<strong>Router Solicitation (RS):</strong> PC1 belép a hálózatba és az <code>FF02::2</code> (Minden IPv6 router) multicast címre kérdez.",
              highlights: { "v6-pc": "dev-active" },
              pdu1: { show: true, x: 260, y: 88, label: "1. ICMPv6 RS → FF02::2", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["1. Router Solicitation", "FF02::2", "ICMPv6", "Van itt IPv6 router?"] }]
            },
            {
              badge: "2. RA (M / O FLAG)",
              tone: "warn",
              text: "<strong>Router Advertisement (RA):</strong> R1 válaszol! Ebből tanulja meg PC1 az átjárót (<code>FE80::1</code>), és az <code>M=1</code> (Stateful) vagy <code>O=1</code> (Stateless) bit utasítja DHCPv6 használatára.",
              highlights: { "v6-r1": "dev-active" },
              pdu1: { show: true, x: 520, y: 88, label: "2. RA (GW=FE80::1, M=1)", tone: "tag" },
              rows: [
                { cells: ["1. Router Solicitation", "FF02::2", "ICMPv6", "Router keresése"] },
                { cls: "row-active", cells: ["2. Router Advertisement", "FF02::1", "ICMPv6", "GW: FE80::1 + Kérj címet DHCPv6-tól (M=1 / O=1)!"] }
              ]
            },
            {
              badge: "3. SOLICIT (FF02::1:2)",
              text: "<strong>DHCPv6 Solicit:</strong> PC1 az <code>FF02::1:2</code> (Minden DHCPv6 szerver) multicast címre küld kérést (UDP 546 → 547).",
              highlights: { "v6-pc": "dev-active", "v6-r1": "dev-active" },
              pdu1: { show: true, x: 395, y: 88, label: "3. SOLICIT → FF02::1:2", tone: "normal" },
              rows: [
                { cls: "row-active", cells: ["3. Solicit + Request", "FF02::1:2", "UDP 546→547", "IPv6 cím és DNS igénylése a poolból"] }
              ]
            },
            {
              badge: "4. ADVERTISE & REPLY",
              tone: "ok",
              text: "<strong>DHCPv6 Reply:</strong> R1 kiosztja a <code>2001:db8:acad:1::...</code> címet (Stateful) és a DNS-szervert (<code>2001:4860:4860::8888</code>)!",
              highlights: { "v6-pc": "dev-ok", "v6-r1": "dev-ok" },
              pdu1: { show: true, x: 165, y: 88, label: "4. REPLY (IPv6 + DNS ✓)", tone: "ok" },
              rows: [
                { cls: "row-ok", cells: ["4. Advertise & Reply", "PC1 Link-Local", "UDP 547→546", "IPv6: 2001:db8:acad:1::A, GW: FE80::1, DNS kész"] }
              ]
            }
          ]
        },
        {
          title: "2. mód: Távoli DHCPv6 Szerver + Relay",
          svgMarkup: svgRelay,
          deviceIds: ["v6-pc", "v6-sw", "v6-r1", "v6-srv"],
          tableHeaders: ["Lépés", "Forrás → Cél", "Üzenet", "Működés"],
          steps: [
            {
              badge: "1. RS / RA + SOLICIT",
              text: "Az RA üzenet után PC1 elküldi a <strong>DHCPv6 Solicit</strong> üzenetet az <code>FF02::1:2</code> helyi multicast címre.",
              highlights: { "v6-pc": "dev-active" },
              pdu1: { show: true, x: 275, y: 86, label: "SOLICIT (FF02::1:2)", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["1.", "PC1 → FF02::1:2", "Solicit", "Beérkezik R1 G0/0 interfészére"] }]
            },
            {
              badge: "2. RELAY-FORWARD",
              tone: "warn",
              text: "R1 G0/0 lábán az <code>ipv6 dhcp relay destination 2001:db8:acad:99::10</code> parancs <strong>Relay-Forward</strong> üzenetbe csomagolja és átküldi a távoli szervernek!",
              highlights: { "v6-r1": "dev-active", "v6-srv": "dev-active" },
              pdu1: { show: true, x: 610, y: 86, label: "RELAY-FWD → :99::10", tone: "tag" },
              rows: [{ cls: "row-active", cells: ["2.", "R1 → 2001:db8:acad:99::10", "Relay-Forward", "Unicast továbbítás a DHCPv6 szervernek"] }]
            },
            {
              badge: "3. RELAY-REPLY (KÉSZ)",
              tone: "ok",
              text: "A Server-PT visszaküldi a <strong>Relay-Reply</strong> választ R1-nek, R1 pedig átadja PC1-nek a kész IPv6 konfigurációt!",
              highlights: { "v6-pc": "dev-ok", "v6-r1": "dev-ok", "v6-srv": "dev-ok" },
              pdu1: { show: true, x: 140, y: 86, label: "2001:db8:acad:1::... ✓", tone: "ok" },
              rows: [{ cls: "row-ok", cells: ["3.", "Szerver → R1 → PC1", "Relay-Reply", "PC1 megkapta az IPv6-címet és a DNS-t"] }]
            }
          ]
        }
      ]
    };
  }

  function buildVlanSpec() {
    const svg = `
      <line x1="115" y1="62" x2="275" y2="108" class="wire-eth" />
      <line x1="115" y1="172" x2="275" y2="118" class="wire-eth" />
      <line x1="335" y1="112" x2="505" y2="112" class="wire-trunk" />
      <line x1="560" y1="108" x2="715" y2="62" class="wire-eth" />
      <line x1="560" y1="118" x2="715" y2="172" class="wire-eth" />
      ${ptLinkTri(262, 105)} ${ptLinkTri(348, 112)} ${ptLinkTri(492, 112)} ${ptLinkTri(574, 105)}
      <text x="420" y="98" text-anchor="middle" class="lbl-port">G0/1 — 802.1Q TRUNK (VLAN 10, 20)</text>

      ${ptPC(82, 62, "vl-pc1", "PC1 (VLAN 10)", "192.168.10.11")}
      ${ptPC(82, 172, "vl-pc2", "PC2 (VLAN 20)", "192.168.20.11")}
      ${ptSwitch(305, 112, "vl-sw1", "SW1", "Fa0/1:v10 | Fa0/11:v20")}
      ${ptSwitch(535, 112, "vl-sw2", "SW2", "Fa0/1:v10 | Fa0/11:v20")}
      ${ptPC(745, 62, "vl-pc3", "PC3 (VLAN 10)", "192.168.10.12")}
      ${ptPC(745, 172, "vl-pc4", "PC4 (VLAN 20)", "192.168.20.12")}
    `;

    return {
      scenarios: [
        {
          title: "VLAN 10 keret átvitele 802.1Q Trunk vonalon",
          svgMarkup: svg,
          deviceIds: ["vl-pc1", "vl-pc2", "vl-sw1", "vl-sw2", "vl-pc3", "vl-pc4"],
          tableHeaders: ["Szakasz", "Port típusa", "802.1Q VLAN Tag", "Mi történik a kerettel?"],
          steps: [
            {
              badge: "1. ACCESS BEJÖVŐ",
              text: "PC1 normál, <strong>címkézetlen</strong> Ethernet keretet küld PC3-nak. A PC nem is tud arról, hogy VLAN-ban van!",
              highlights: { "vl-pc1": "dev-active", "vl-sw1": "dev-active" },
              pdu1: { show: true, x: 185, y: 74, label: "Untagged Ethernet", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["PC1 → SW1 Fa0/1", "Access (VLAN 10)", "Nincs címke", "SW1 a port alapján tudja, hogy ez VLAN 10"] }]
            },
            {
              badge: "2. 802.1Q TAGGING",
              tone: "warn",
              text: "Mielőtt SW1 kiküldené a keretet a G0/1 <strong>Trunk</strong> porton, beszúr a fejlécbe egy 4 bájtos <strong>802.1Q címkét (<code>VID = 10</code>)</strong>!",
              highlights: { "vl-sw1": "dev-active", "vl-sw2": "dev-active" },
              pdu1: { show: true, x: 420, y: 112, label: "802.1Q Tag: VID=10", tone: "tag" },
              rows: [
                { cells: ["PC1 → SW1 Fa0/1", "Access (VLAN 10)", "Nincs címke", "Beérkezés VLAN 10-be"] },
                { cls: "row-active", cells: ["SW1 G0/1 → SW2 G0/1", "802.1Q Trunk", "VID = 10 (4 bájt)", "Címkézve halad át a két switch között"] }
              ]
            },
            {
              badge: "3. UNTAG & SZŰRÉS",
              tone: "ok",
              text: "SW2 leolvassa a <code>VID=10</code> címkét, <strong>eltávolítja azt</strong>, és kizárólag a VLAN 10-es PC3 felé továbbítja (PC4 a VLAN 20-ban semmit sem kap belőle)!",
              highlights: { "vl-sw2": "dev-ok", "vl-pc3": "dev-ok" },
              pdu1: { show: true, x: 655, y: 74, label: "Untagged → PC3 ✓", tone: "ok" },
              rows: [
                { cells: ["SW1 → SW2", "802.1Q Trunk", "VID = 10", "Azonosítva: DIAKOK (VLAN 10)"] },
                { cls: "row-ok", cells: ["SW2 Fa0/1 → PC3", "Access (VLAN 10)", "Címke levéve", "Kézbesítve PC3-nak (VLAN 20 elszigetelve)"] }
              ]
            }
          ]
        }
      ]
    };
  }

  function buildNativeVlanSpec() {
    const svg = `
      <line x1="115" y1="112" x2="265" y2="112" class="wire-eth" />
      <line x1="325" y1="112" x2="515" y2="112" class="wire-trunk" />
      <line x1="570" y1="112" x2="715" y2="112" class="wire-eth" />
      ${ptLinkTri(252, 112)} ${ptLinkTri(338, 112)} ${ptLinkTri(502, 112)} ${ptLinkTri(584, 112)}
      <text x="420" y="96" text-anchor="middle" class="lbl-port">G0/1 — 802.1Q TRUNK</text>

      ${ptPC(82, 112, "nv-h1", "Forrás Végpont", "Keret indítása")}
      ${ptSwitch(295, 112, "nv-sw1", "SW1", "native vlan 99")}
      ${ptSwitch(545, 112, "nv-sw2", "SW2", "native vlan 99 / 1")}
      ${ptPC(748, 112, "nv-h2", "Cél Végpont", "Fogadó oldal")}
    `;

    return {
      scenarios: [
        {
          title: "1. Helyes Native VLAN 99 (Untagged)",
          svgMarkup: svg,
          deviceIds: ["nv-h1", "nv-sw1", "nv-sw2", "nv-h2"],
          tableHeaders: ["Hely", "SW1 Native VLAN", "Keret a Trunkön", "SW2 Döntése"],
          steps: [
            {
              badge: "1. NATIVE KERET",
              text: "A Native VLAN-ba (<code>VLAN 99</code>) tartozó keret megérkezik SW1-hez.",
              highlights: { "nv-h1": "dev-active", "nv-sw1": "dev-active" },
              pdu1: { show: true, x: 190, y: 90, label: "VLAN 99 keret", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["SW1 bemenet", "VLAN 99", "—", "SW1 látja, hogy VLAN 99 = Native VLAN"] }]
            },
            {
              badge: "2. UNTAGGED TRUNK",
              tone: "warn",
              text: "Mivel a 99-es a <strong>Native VLAN</strong>, SW1 <strong>NEM tesz rá 802.1Q címkét</strong>! A keret jelöletlenül (Untagged) halad át a trunkön.",
              highlights: { "nv-sw1": "dev-active", "nv-sw2": "dev-active" },
              pdu1: { show: true, x: 420, y: 90, label: "UNTAGGED (Nincs 802.1Q Tag!)", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["Trunk kábel", "VLAN 99", "UNTAGGED (0 bájt tag)", "Címke nélkül utazik a G0/1 trunkön"] }]
            },
            {
              badge: "3. EGYEZÉS (OK)",
              tone: "ok",
              text: "SW2-n is <code>switchport trunk native vlan 99</code> van beállítva, így a címke nélküli keretet helyesen a <strong>VLAN 99</strong>-be helyezi!",
              highlights: { "nv-sw2": "dev-ok", "nv-h2": "dev-ok" },
              pdu1: { show: true, x: 645, y: 90, label: "VLAN 99 ✓", tone: "ok" },
              rows: [{ cls: "row-ok", cells: ["SW2 kimenet", "SW1=99, SW2=99", "UNTAGGED", "Helyesen a 99-es Native VLAN-ba került"] }]
            }
          ]
        },
        {
          title: "2. Native VLAN Mismatch Hiba (99 vs. 1)",
          svgMarkup: svg,
          deviceIds: ["nv-h1", "nv-sw1", "nv-sw2", "nv-h2"],
          tableHeaders: ["Eszköz", "Beállított Native VLAN", "Jelenség Packet Tracerben"],
          steps: [
            {
              badge: "1. ELFELEJTETT SW2",
              text: "SW1-en beállítottuk a <code>switchport trunk native vlan 99</code> parancsot, de SW2-n maradt a gyári <code>VLAN 1</code>!",
              highlights: { "nv-sw1": "dev-active", "nv-sw2": "dev-err" },
              pdu1: { show: true, x: 420, y: 90, label: "UNTAGGED (SW1: v99)", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["SW1 → SW2", "SW1: 99 ≠ SW2: 1", "SW1 címke nélkül küldi a 99-es keretet"] }]
            },
            {
              badge: "2. MISMATCH HIBA!",
              tone: "err",
              text: "SW2 címke nélkül kapja meg a keretet, ezért beteszi a <strong>saját</strong> Native VLAN-jába (<code>VLAN 1</code>)! A konzolon megjelenik: <code>%CDP-4-NATIVE_VLAN_MISMATCH</code> és az STP blokkolja a portot!",
              highlights: { "nv-sw1": "dev-err", "nv-sw2": "dev-err" },
              pdu1: { show: true, x: 545, y: 90, label: "MISMATCH: v99 → v1 ✕", tone: "err" },
              rows: [
                { cls: "row-err", cells: ["SW2 G0/1", "Native VLAN Mismatch!", "%CDP-4-NATIVE_VLAN_MISMATCH + STP PVID_Inc blokkolás!"] }
              ]
            }
          ]
        }
      ]
    };
  }

  /* ========================================================================
     GRADE 13 SIMULATORS (5. ACL, 6. VTY, 7. NAT, 8. CHAP, 9. GRE, 10. IPsec)
     ======================================================================== */

  function buildAclSpec() {
    const svg = `
      <line x1="110" y1="68" x2="288" y2="115" class="wire-eth" />
      <line x1="110" y1="175" x2="288" y2="122" class="wire-eth" />
      <polyline points="344,118 425,118 435,107 445,129 455,118 522,118" class="wire-serial" />
      <line x1="578" y1="118" x2="718" y2="118" class="wire-eth" />
      ${ptLinkTri(275, 112)} ${ptLinkTri(592, 118)}
      <text x="255" y="96" class="lbl-port">G0/0 (ACL 100 IN)</text>
      <text x="615" y="106" class="lbl-port">G0/0 (Std ACL OUT)</text>

      ${ptPC(78, 68, "acl-pc1", "PC1", "192.168.10.10")}
      ${ptPC(78, 175, "acl-pc2", "PC2", "192.168.20.10")}
      ${ptRouter(316, 118, "acl-r1", "R1 (Forráshoz közel)", "Extended ACL 100 IN")}
      ${ptRouter(550, 118, "acl-r2", "R2 (Célhoz közel)", "Standard ACL helye")}
      ${ptServer(745, 118, "acl-srv", "Web / FTP Szerver", "192.168.30.100")}
    `;

    const baseRules = [
      ["10", "permit tcp 192.168.10.0 0.0.0.255 host 192.168.30.100 eq 80", "PERMIT"],
      ["20", "deny tcp 192.168.10.0 0.0.0.255 host 192.168.30.100 eq 21", "DENY"],
      ["30", "permit ip any any (különben implicit deny any!)", "PERMIT"]
    ];

    return {
      scenarios: [
        {
          title: "1. Engedélyezett: PC1 → HTTP (:80)",
          svgMarkup: svg,
          deviceIds: ["acl-pc1", "acl-pc2", "acl-r1", "acl-r2", "acl-srv"],
          tableHeaders: ["ACE Sor", "ACL 100 szabály (R1 G0/0 IN)", "Kiértékelés"],
          steps: [
            {
              badge: "1. CSOMAG INDUL",
              text: "PC1 (<code>192.168.10.10</code>) TCP port 80 (HTTP) kérést indít a <code>192.168.30.100</code> szerver felé.",
              highlights: { "acl-pc1": "dev-active" },
              pdu1: { show: true, x: 185, y: 82, label: "TCP .10.10 → .30.100:80", tone: "normal" },
              rows: baseRules.map((c) => ({ cells: c }))
            },
            {
              badge: "2. ACL VIZSGÁLAT (R1)",
              tone: "warn",
              text: "R1 G0/0 bejáratánál (<code>in</code>) felülről lefelé lefut az ACL 100: már a <strong>10-es sorra illeszkedik</strong> (<code>permit</code>)!",
              highlights: { "acl-r1": "dev-ok" },
              pdu1: { show: true, x: 316, y: 85, label: "10-es sor: PERMIT ✓", tone: "ok" },
              rows: baseRules.map((c, i) => ({ cls: i === 0 ? "row-ok" : "", cells: c }))
            },
            {
              badge: "3. KÉZBESÍTVE",
              tone: "ok",
              text: "A csomag átmegy a WAN vonalon R2-n át, és eléri a Webszervert!",
              highlights: { "acl-r1": "dev-ok", "acl-r2": "dev-ok", "acl-srv": "dev-ok" },
              pdu1: { show: true, x: 700, y: 92, label: "HTTP 200 OK ✓", tone: "ok" },
              rows: baseRules.map((c, i) => ({ cls: i === 0 ? "row-ok" : "", cells: c }))
            }
          ]
        },
        {
          title: "2. Tiltott: PC1 → FTP (:21)",
          svgMarkup: svg,
          deviceIds: ["acl-pc1", "acl-pc2", "acl-r1", "acl-r2", "acl-srv"],
          tableHeaders: ["ACE Sor", "ACL 100 szabály (R1 G0/0 IN)", "Kiértékelés"],
          steps: [
            {
              badge: "1. FTP KÉRÉS",
              text: "PC1 FTP kapcsolatot (TCP port <code>21</code>) próbál nyitni a <code>192.168.30.100</code> szerverre.",
              highlights: { "acl-pc1": "dev-active" },
              pdu1: { show: true, x: 185, y: 82, label: "TCP .10.10 → .30.100:21", tone: "normal" },
              rows: baseRules.map((c) => ({ cells: c }))
            },
            {
              badge: "2. 10-ES SOR NEM ILLESZKEDIK",
              text: "R1 ellenőrzi a 10-es sort (<code>eq 80</code> → nem egyezik), ezért továbbmegy a <strong>20-as sorra</strong>.",
              highlights: { "acl-r1": "dev-active" },
              pdu1: { show: true, x: 316, y: 85, label: "Vizsgálat: 20-as sor...", tone: "normal" },
              rows: baseRules.map((c, i) => ({ cls: i === 1 ? "row-active" : "", cells: c }))
            },
            {
              badge: "3. DENY (ELDOBVA)",
              tone: "err",
              text: "A 20-as szabály (<code>deny tcp ... eq 21</code>) illeszkedik! R1 már a forrásnál eldobja a csomagot, így nem terheli a WAN vonalat.",
              highlights: { "acl-r1": "dev-err" },
              pdu1: { show: true, x: 316, y: 85, label: "DROP ✕ (DENY)", tone: "err" },
              rows: baseRules.map((c, i) => ({ cls: i === 1 ? "row-err" : "", cells: c }))
            }
          ]
        }
      ]
    };
  }

  function buildVtySpec() {
    const svg = `
      <line x1="115" y1="68" x2="310" y2="115" class="wire-eth" />
      <line x1="115" y1="172" x2="310" y2="122" class="wire-eth" />
      <line x1="365" y1="118" x2="555" y2="118" class="wire-eth" />
      <line x1="612" y1="118" x2="672" y2="118" class="wire-eth" />
      ${ptLinkTri(300, 114)} ${ptLinkTri(542, 118)}

      ${ptPC(82, 68, "vty-admin", "Admin PC", "192.168.10.5 (Engedett)")}
      ${ptPC(82, 172, "vty-guest", "Vendég PC", "192.168.10.50 (Tiltott)")}
      ${ptSwitch(338, 118, "vty-sw", "SW1", "LAN 192.168.10.0/24")}
      ${ptRouter(584, 118, "vty-r1", "R1", "192.168.10.1")}

      <g id="vty-line" transform="translate(730, 118)">
        <rect x="-56" y="-24" width="112" height="48" rx="2" class="dev-body" />
        <text x="0" y="-5" text-anchor="middle" class="lbl-dev">line vty 0 4</text>
        <text x="0" y="9" text-anchor="middle" class="lbl-ip">transport input ssh</text>
        <text x="0" y="20" text-anchor="middle" class="lbl-ip">access-class in</text>
      </g>
    `;

    return {
      scenarios: [
        {
          title: "1. Admin PC SSH (:22) – Engedélyezve",
          svgMarkup: svg,
          deviceIds: ["vty-admin", "vty-guest", "vty-sw", "vty-r1", "vty-line"],
          tableHeaders: ["Forrás IP", "Cél Port", "VTY Szabály", "Eredmény"],
          steps: [
            {
              badge: "1. SSH KÉRÉS",
              text: "Az Admin PC (<code>192.168.10.5</code>) kiadja az <code>ssh -l admin 192.168.10.1</code> parancsot (TCP 22).",
              highlights: { "vty-admin": "dev-active" },
              pdu1: { show: true, x: 220, y: 82, label: "SSH .10.5 → .10.1:22", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["192.168.10.5", "TCP 22 (SSH)", "Ellenőrzés folyamatban...", "—"] }]
            },
            {
              badge: "2. ACCESS-CLASS OK",
              tone: "ok",
              text: "R1 <code>line vty 0 4</code> vonalán az <code>access-class ADMIN_SSH in</code> engedélyezi a <code>192.168.10.5</code> címet, megnyílik az R1 CLI!",
              highlights: { "vty-r1": "dev-ok", "vty-line": "dev-ok" },
              pdu1: { show: true, x: 730, y: 78, label: "SSH BELÉPVE ✓", tone: "ok" },
              rows: [{ cls: "row-ok", cells: ["192.168.10.5", "TCP 22 (SSH)", "permit host 192.168.10.5", "Sikeres SSH bejelentkezés"] }]
            }
          ]
        },
        {
          title: "2. Vendég PC SSH (:22) – Elutasítva",
          svgMarkup: svg,
          deviceIds: ["vty-admin", "vty-guest", "vty-sw", "vty-r1", "vty-line"],
          tableHeaders: ["Forrás IP", "Cél Port", "VTY Szabály", "Eredmény"],
          steps: [
            {
              badge: "1. ILLETÉKTELEN SSH",
              text: "A Vendég PC (<code>192.168.10.50</code>) megpróbál SSH-n belépni R1-re.",
              highlights: { "vty-guest": "dev-active" },
              pdu1: { show: true, x: 220, y: 152, label: "SSH .10.50 → .10.1:22", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["192.168.10.50", "TCP 22 (SSH)", "Ellenőrzés...", "—"] }]
            },
            {
              badge: "2. VTY REFUSED",
              tone: "err",
              text: "A csomag eléri R1-et, de a <code>line vty 0 4</code> elutasítja (<code>Connection refused by remote host</code>), mert a <code>.10.50</code> tiltva van az ACL-ben!",
              highlights: { "vty-r1": "dev-active", "vty-line": "dev-err" },
              pdu1: { show: true, x: 675, y: 78, label: "REFUSED ✕", tone: "err" },
              rows: [{ cls: "row-err", cells: ["192.168.10.50", "TCP 22 (SSH)", "deny any (access-class in)", "Kapcsolat elutasítva!"] }]
            }
          ]
        }
      ]
    };
  }

  function buildNatSpec() {
    const svg = `
      <rect x="18" y="16" width="356" height="200" fill="none" stroke="var(--border)" stroke-dasharray="4 3" />
      <text x="28" y="34" class="lbl-port">INSIDE (Privát LAN: 192.168.1.0/24)</text>

      <rect x="424" y="16" width="378" height="200" fill="none" stroke="var(--border)" stroke-dasharray="4 3" />
      <text x="790" y="34" text-anchor="end" class="lbl-port">OUTSIDE (Publikus Internet)</text>

      <line x1="115" y1="78" x2="372" y2="118" class="wire-eth" />
      <line x1="115" y1="168" x2="372" y2="124" class="wire-eth" />
      <polyline points="428,120 530,120 540,108 550,132 560,120 708,120" class="wire-serial" />
      ${ptLinkTri(358, 116)}

      ${ptPC(82, 78, "nat-pc1", "PC1", "192.168.1.10")}
      ${ptPC(82, 168, "nat-pc2", "PC2 / Szerver", "192.168.1.11 / .100")}
      ${ptRouter(400, 120, "nat-r1", "R1 (NAT Router)", "In: G0/0 | Out: S0/0/0", "Pub: 209.165.200.226")}
      ${ptServer(740, 120, "nat-srv", "Web Szerver", "8.8.8.8:443")}
    `;

    return {
      scenarios: [
        {
          title: "1. PAT (NAT Overload)",
          svgMarkup: svg,
          deviceIds: ["nat-pc1", "nat-pc2", "nat-r1", "nat-srv"],
          tableHeaders: ["Protokoll", "Inside Global (Publikus)", "Inside Local (Privát)", "Outside Global"],
          steps: [
            {
              badge: "1. PRIVÁT FORRÁSOK",
              text: "PC1 (<code>.1.10:1025</code>) és PC2 (<code>.1.11:1025</code>) egyszerre küld csomagot a <code>8.8.8.8:443</code> célra.",
              highlights: { "nat-pc1": "dev-active", "nat-pc2": "dev-active" },
              pdu1: { show: true, x: 210, y: 76, label: "Src: 192.168.1.10:1025", tone: "normal" },
              pdu2: { show: true, x: 210, y: 162, label: "Src: 192.168.1.11:1025", tone: "normal" },
              rows: [{ cells: ["—", "(még nincs lefordítva)", "192.168.1.10 & .11", "8.8.8.8:443"] }]
            },
            {
              badge: "2. PAT FORDÍTÁS",
              tone: "warn",
              text: "R1 az <code>overload</code> miatt mindkét gépet <strong>ugyanarra</strong> a <code>209.165.200.226</code> publikus IP-re fordítja, de eltérő portszámot (<code>:49152</code> és <code>:49153</code>) oszt nekik!",
              highlights: { "nat-r1": "dev-active" },
              pdu1: { show: true, x: 560, y: 88, label: "209.165.200.226:49152", tone: "tag" },
              pdu2: { show: true, x: 560, y: 152, label: "209.165.200.226:49153", tone: "tag" },
              rows: [
                { cls: "row-active", cells: ["tcp", "209.165.200.226:49152", "192.168.1.10:1025", "8.8.8.8:443"] },
                { cls: "row-active", cells: ["tcp", "209.165.200.226:49153", "192.168.1.11:1025", "8.8.8.8:443"] }
              ]
            },
            {
              badge: "3. VÁLASZ VISSZAFORDÍTÁSA",
              tone: "ok",
              text: "Amikor a <code>8.8.8.8</code> válaszol a <code>:49152</code> és <code>:49153</code> portokra, R1 a NAT tábla alapján pontosan tudja, melyik csomag melyik belső PC-é!",
              highlights: { "nat-r1": "dev-ok", "nat-pc1": "dev-ok", "nat-pc2": "dev-ok", "nat-srv": "dev-ok" },
              pdu1: { show: true, x: 145, y: 76, label: "Cél: 192.168.1.10 ✓", tone: "ok" },
              pdu2: { show: true, x: 145, y: 162, label: "Cél: 192.168.1.11 ✓", tone: "ok" },
              rows: [
                { cls: "row-ok", cells: ["tcp", "209.165.200.226:49152", "192.168.1.10:1025", "8.8.8.8:443"] },
                { cls: "row-ok", cells: ["tcp", "209.165.200.226:49153", "192.168.1.11:1025", "8.8.8.8:443"] }
              ]
            }
          ]
        },
        {
          title: "2. Static NAT (1:1 Szerver)",
          svgMarkup: svg,
          deviceIds: ["nat-pc1", "nat-pc2", "nat-r1", "nat-srv"],
          tableHeaders: ["Protokoll", "Inside Global", "Inside Local", "Típus"],
          steps: [
            {
              badge: "1. ÁLLANDÓ BEJEGYZÉS",
              text: "Az <code>ip nat inside source static 192.168.1.100 209.165.200.230</code> parancs állandó 1:1 bejegyzést hoz létre a NAT táblában.",
              highlights: { "nat-r1": "dev-active" },
              pdu1: { show: false },
              rows: [{ cls: "row-active", cells: ["---", "209.165.200.230", "192.168.1.100", "Static 1:1 (Kívülről is elérhető!)"] }]
            },
            {
              badge: "2. KÜLSŐ KÉRÉS BEFELÉ",
              tone: "ok",
              text: "Kívülről a <code>209.165.200.230:80</code> címet szólítják meg → R1 automatikusan átfordítja a belső <code>192.168.1.100:80</code> szerverre!",
              highlights: { "nat-r1": "dev-ok", "nat-pc2": "dev-ok" },
              pdu1: { show: true, x: 210, y: 162, label: "Cél: 192.168.1.100:80 ✓", tone: "ok" },
              rows: [{ cls: "row-ok", cells: ["tcp", "209.165.200.230:80", "192.168.1.100:80", "Sikeres bejövő elérés"] }]
            }
          ]
        }
      ]
    };
  }

  function buildChapSpec() {
    const svg = `
      <polyline points="238,112 390,112 404,95 418,129 432,112 582,112" class="wire-serial" />
      <text x="410" y="78" text-anchor="middle" class="lbl-port">Serial 0/0/0 — Encapsulation PPP (10.1.1.0/30)</text>
      <text x="275" y="102" class="lbl-port">DCE (clock rate)</text>
      <text x="530" y="102" class="lbl-port">DTE</text>

      ${ptRouter(205, 112, "ch-r1", "hostname R1", "10.1.1.1/30", "username R2 password ...")}
      ${ptRouter(615, 112, "ch-r2", "hostname R2", "10.1.1.2/30", "username R1 password ...")}
    `;

    return {
      scenarios: [
        {
          title: "1. Sikeres 3-utas CHAP hitelesítés",
          svgMarkup: svg,
          deviceIds: ["ch-r1", "ch-r2"],
          tableHeaders: ["Lépés", "Irány", "CHAP Üzenet", "Adat a kábelen"],
          steps: [
            {
              badge: "1. CHALLENGE",
              text: "<strong>1. Challenge:</strong> Az LCP fázisban R1 küld egy véletlen számot (Nonce) és a saját <code>R1</code> nevét R2-nek.",
              highlights: { "ch-r1": "dev-active", "ch-r2": "dev-active" },
              pdu1: { show: true, x: 410, y: 88, label: "1. Challenge (ID + Véletlen)", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["1.", "R1 → R2", "Challenge", "Hostname=R1, Nonce=7f3a91"] }]
            },
            {
              badge: "2. RESPONSE (MD5)",
              tone: "warn",
              text: "<strong>2. Response:</strong> R2 kikeresi a <code>username R1 password ...</code> jelszót, kiszámolja az <strong>MD5 hash</strong>-t, és csak a hash-t küldi vissza (a jelszót soha!).",
              highlights: { "ch-r2": "dev-active", "ch-r1": "dev-active" },
              pdu1: { show: true, x: 410, y: 88, label: "2. Response (MD5 Hash)", tone: "tag" },
              rows: [
                { cells: ["1.", "R1 → R2", "Challenge", "Hostname=R1, Nonce=7f3a91"] },
                { cls: "row-active", cells: ["2.", "R2 → R1", "Response", "MD5(ID + TitkosChap123 + Nonce) = 9c81e4..."] }
              ]
            },
            {
              badge: "3. SUCCESS (UP/UP)",
              tone: "ok",
              text: "<strong>3. Success:</strong> R1 elvégzi ugyanezt az MD5 számítást a <code>username R2</code> jelszavával → egyezik! A PPP vonal <code>LCP Open, IPCP Open (up/up)</code> állapotba lép.",
              highlights: { "ch-r1": "dev-ok", "ch-r2": "dev-ok" },
              pdu1: { show: true, x: 410, y: 88, label: "3. CHAP SUCCESS ✓", tone: "ok" },
              rows: [
                { cls: "row-ok", cells: ["3.", "R1 → R2", "Success", "Hash egyezik → Serial0/0/0 up / line protocol up"] }
              ]
            }
          ]
        },
        {
          title: "2. Hibás jelszó / elírt hostname",
          svgMarkup: svg,
          deviceIds: ["ch-r1", "ch-r2"],
          tableHeaders: ["Lépés", "Hiba oka", "Interfész állapot"],
          steps: [
            {
              badge: "1–2. ELTÉRŐ HASH",
              text: "Ha R2-n elírták a jelszót vagy a <code>username R1</code> nevet, a visszaküldött MD5 hash eltér a várttól.",
              highlights: { "ch-r1": "dev-active", "ch-r2": "dev-active" },
              pdu1: { show: true, x: 410, y: 88, label: "2. Hibás MD5 Hash", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["Response", "Eltérő jelszó vagy rossz hostname", "MD5 nem egyezik"] }]
            },
            {
              badge: "3. CHAP FAILURE",
              tone: "err",
              text: "R1 <strong>CHAP Failure</strong> üzenettel bontja az LCP kapcsolatot! A port állapota: <code>Serial0/0/0 is up, line protocol is down</code>.",
              highlights: { "ch-r1": "dev-err", "ch-r2": "dev-err" },
              pdu1: { show: true, x: 410, y: 88, label: "3. CHAP FAILURE ✕", tone: "err" },
              rows: [{ cls: "row-err", cells: ["Failure", "Hitelesítés sikertelen", "Serial0/0/0 is up, line protocol is DOWN (LCP Closed)"] }]
            }
          ]
        }
      ]
    };
  }

  function buildGreSpec() {
    const svg = `
      <path d="M 225 74 Q 410 34 595 74" fill="none" stroke="var(--accent)" stroke-width="2" stroke-dasharray="6 4" />
      <text x="410" y="42" text-anchor="middle" class="lbl-port">Virtuális Tunnel 0 (10.0.0.1/30 ↔ 10.0.0.2/30) — GRE</text>

      <line x1="108" y1="136" x2="195" y2="136" class="wire-eth" />
      <polyline points="251,136 310,136 318,125 326,147 334,136 382,136" class="wire-serial" />
      <polyline points="438,136 496,136 504,125 512,147 520,136 569,136" class="wire-serial" />
      <line x1="625" y1="136" x2="712" y2="136" class="wire-eth" />

      ${ptPC(78, 136, "gre-pc1", "HQ PC1", "192.168.1.10")}
      ${ptRouter(223, 136, "gre-r1", "R1", "WAN: 209.165.200.225", "Tun0: 10.0.0.1")}
      ${ptRouter(410, 136, "gre-isp", "ISP Router", "Csak publikus IP-t irányít")}
      ${ptRouter(597, 136, "gre-r2", "R2", "WAN: 209.165.201.1", "Tun0: 10.0.0.2")}
      ${ptPC(742, 136, "gre-pc2", "Branch PC2", "192.168.2.10")}
    `;

    return {
      scenarios: [
        {
          title: "GRE Kapszulázás folyamata (4 lépés)",
          svgMarkup: svg,
          deviceIds: ["gre-pc1", "gre-r1", "gre-isp", "gre-r2", "gre-pc2"],
          tableHeaders: ["Szakasz", "Külső Szállító IP (20B)", "GRE Fejléc (4B)", "Belső Eredeti Csomag"],
          steps: [
            {
              badge: "1. BELSŐ LAN CSOMAG",
              text: "HQ PC1 privát IP-csomagot indít Branch PC2 (<code>192.168.2.10</code>) címére.",
              highlights: { "gre-pc1": "dev-active" },
              pdu1: { show: true, x: 145, y: 112, label: "192.168.1.10 → .2.10", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["1. HQ LAN", "—", "—", "Src: 192.168.1.10 → Dst: 192.168.2.10"] }]
            },
            {
              badge: "2. GRE KAPSZULÁZÁS",
              tone: "warn",
              text: "R1 az <code>ip route 192.168.2.0 ... 10.0.0.2</code> alapján a <code>Tunnel0</code>-ba küldi a csomagot, ráteszi a <strong>GRE fejlécet</strong> és a <strong>publikus külső IP fejlécet</strong>!",
              highlights: { "gre-r1": "dev-active" },
              pdu1: { show: true, x: 255, y: 72, label: "[209.165..][GRE][192.168..]", tone: "tag" },
              rows: [{ cls: "row-active", cells: ["2. R1 Tunnel0", "209.165.200.225 → 209.165.201.1", "IP Proto 47 (GRE)", "192.168.1.10 → 192.168.2.10 (nyílt szöveg)"] }]
            },
            {
              badge: "3. ÁTHALADÁS AZ ISP-N",
              text: "Az ISP Router nem ismeri a 192.168.x.x hálózatokat, de a külső <code>209.165.201.1</code> publikus célcím alapján simán továbbítja R2-nek!",
              highlights: { "gre-isp": "dev-active" },
              pdu1: { show: true, x: 410, y: 62, label: "Külső Cél: 209.165.201.1", tone: "tag" },
              rows: [{ cls: "row-active", cells: ["3. ISP WAN", "209.165.200.225 → 209.165.201.1", "IP Proto 47 (GRE)", "Belső csomag sértetlenül utazik"] }]
            },
            {
              badge: "4. DEKAPSZULÁZÁS",
              tone: "ok",
              text: "R2 leveszi a külső publikus IP-t és a GRE fejlécet, majd az eredeti <code>192.168.1.10 → 192.168.2.10</code> csomagot kézbesíti PC2-nek!",
              highlights: { "gre-r2": "dev-ok", "gre-pc2": "dev-ok" },
              pdu1: { show: true, x: 675, y: 112, label: "192.168.1.10 → .2.10 ✓", tone: "ok" },
              rows: [{ cls: "row-ok", cells: ["4. Branch LAN", "(levéve)", "(levéve)", "Kézbesítve: 192.168.1.10 → 192.168.2.10"] }]
            }
          ]
        }
      ]
    };
  }

  function buildIpsecSpec() {
    const svg = `
      <rect x="225" y="96" width="370" height="58" rx="4" fill="none" stroke="var(--ok)" stroke-width="1.6" stroke-dasharray="6 4" />
      <text x="410" y="87" text-anchor="middle" class="lbl-port">IPsec ESP Titkosított Alagút (209.165.200.225 ⇔ 209.165.201.1)</text>

      <line x1="108" y1="126" x2="195" y2="126" class="wire-eth" />
      <polyline points="251,126 310,126 318,115 326,137 334,126 382,126" class="wire-serial" />
      <polyline points="438,126 496,126 504,115 512,137 520,126 569,126" class="wire-serial" />
      <line x1="625" y1="126" x2="712" y2="126" class="wire-eth" />

      ${ptPC(78, 126, "vpn-pc1", "HQ PC1", "192.168.1.10")}
      ${ptRouter(223, 126, "vpn-r1", "R1 (HQ)", "crypto map VPN-MAP", "ACL 110: .1.0 → .2.0")}
      ${ptRouter(410, 126, "vpn-isp", "Internet / ISP", "Csak ESP-t lát")}
      ${ptRouter(597, 126, "vpn-r2", "R2 (Branch)", "crypto map VPN-MAP", "ACL 110: .2.0 → .1.0")}
      ${ptPC(742, 126, "vpn-pc2", "Branch PC2", "192.168.2.10")}
    `;

    return {
      scenarios: [
        {
          title: "Site-to-Site IPsec felépülése és ESP titkosítás (4 lépés)",
          svgMarkup: svg,
          deviceIds: ["vpn-pc1", "vpn-r1", "vpn-isp", "vpn-r2", "vpn-pc2"],
          tableHeaders: ["Fázis", "Router SA állapot", "Művelet"],
          steps: [
            {
              badge: "1. ACL 110 TRIGGER",
              text: "HQ PC1 pingeli Branch PC2-t (<code>192.168.1.10 → 192.168.2.10</code>). R1-en a WAN interfész <code>crypto map</code> szabálya észleli az <strong>ACL 110</strong> egyezést!",
              highlights: { "vpn-pc1": "dev-active", "vpn-r1": "dev-active" },
              pdu1: { show: true, x: 160, y: 102, label: "Érdekes forgalom (ACL 110)", tone: "normal" },
              rows: [{ cls: "row-active", cells: ["1. Trigger", "SA még nincs", "ACL 110 illeszkedik → IPsec egyezkedés indítása"] }]
            },
            {
              badge: "2. IKE PHASE 1 (ISAKMP)",
              tone: "warn",
              text: "<strong>IKE Phase 1 (UDP 500):</strong> R1 és R2 ellenőrzi a közös kulcsot (<code>VpnTitok123</code>) és az ISAKMP Policy-t (AES-256, SHA, DH Group 5) → <code>QM_IDLE</code>!",
              highlights: { "vpn-r1": "dev-active", "vpn-r2": "dev-active" },
              pdu1: { show: true, x: 410, y: 102, label: "IKE Phase 1 (UDP 500)", tone: "tag" },
              rows: [{ cls: "row-active", cells: ["2. IKE Phase 1", "QM_IDLE (ACTIVE)", "ISAKMP menedzsment csatorna felépült"] }]
            },
            {
              badge: "3. IKE PHASE 2 + ESP",
              tone: "warn",
              text: "<strong>IKE Phase 2 & ESP:</strong> Felépül az IPsec SA (<code>esp-aes 256 esp-sha-hmac</code>). Az ISP-n már kizárólag AES-256 titkosított ESP csomag halad át!",
              highlights: { "vpn-r1": "dev-ok", "vpn-isp": "dev-active", "vpn-r2": "dev-ok" },
              pdu1: { show: true, x: 410, y: 102, label: "ESP [Titkosított Payload]", tone: "ok" },
              rows: [{ cls: "row-active", cells: ["3. IKE Phase 2", "#pkts encaps: +1", "IP Proto 50 (ESP): a belső IP fejléc és adat is titkosított!"] }]
            },
            {
              badge: "4. DEKÓDOLÁS (R2)",
              tone: "ok",
              text: "R2 ellenőrzi a SHA-HMAC sértetlenséget, visszafejti a csomagot (<code>#pkts decaps +1</code>), és továbbítja Branch PC2-nek!",
              highlights: { "vpn-r1": "dev-ok", "vpn-r2": "dev-ok", "vpn-pc2": "dev-ok" },
              pdu1: { show: true, x: 675, y: 102, label: "Dekódolva → .2.10 ✓", tone: "ok" },
              rows: [{ cls: "row-ok", cells: ["4. Kézbesítés", "#pkts encaps: 1 / decaps: 1", "Sikeres kétirányú titkosított kapcsolat"] }]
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
    clearSimTimers: stopAuto,
    mount(type, container) {
      stopAuto();
      if (!container || !SPEC_BUILDERS[type]) return;
      mountStepEngine(container, SPEC_BUILDERS[type]());
    },
    mountWildcardCalc: renderWildcardCalculator
  };
})();
