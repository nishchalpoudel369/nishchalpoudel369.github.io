(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // --- Toast Helper ---
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2800);
  }

  async function copyText(text, successLabel) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const helper = document.createElement("textarea");
        helper.value = text;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        helper.remove();
      }
      showToast(successLabel);
      return true;
    } catch {
      showToast("Copy unavailable — please select and copy manually.");
      return false;
    }
  }

  // --- Theme Toggle ---
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeBtn) {
      const isLight = theme === "light";
      themeBtn.setAttribute("aria-pressed", String(isLight));
      themeBtn.setAttribute(
        "aria-label",
        isLight ? "Switch to dark lab theme" : "Switch to light schematic theme"
      );
    }
  }

  const savedTheme = localStorage.getItem("np-portfolio-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    applyTheme(savedTheme);
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      applyTheme(next);
      localStorage.setItem("np-portfolio-theme", next);
    });
  }

  // --- Mobile Navigation ---
  const menuBtn = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");

  function closeMobileNav() {
    if (!menuBtn || !mobileNav) return;
    mobileNav.hidden = true;
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Open navigation menu");
  }

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", () => {
      const isOpen = !mobileNav.hidden;
      mobileNav.hidden = isOpen;
      menuBtn.setAttribute("aria-expanded", String(!isOpen));
      menuBtn.setAttribute(
        "aria-label",
        isOpen ? "Open navigation menu" : "Close navigation menu"
      );
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileNav);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !mobileNav.hidden) {
        closeMobileNav();
        menuBtn.focus();
      }
    });
  }

  // --- Hero Motto Stepper (Think. Design. Develop. Innovate.) ---
  const mottoSteps = [
    {
      heading: "01. Think — Analytical Foundation",
      desc: "Break down real-world engineering challenges through signal analysis, mathematical modeling, and systems thinking across electronics, communication, and computation.",
      tags: ["Problem Framing", "Signal Theory", "AI Exploration"],
    },
    {
      heading: "02. Design — Schematics & Architecture",
      desc: "Translate ideas into structured circuit schematics, PCB layouts, embedded hardware interfaces, and modular software architectures built for reliability.",
      tags: ["Circuit Design", "PCB Layout", "System Architecture"],
    },
    {
      heading: "03. Develop — Firmware, Code & Intelligence",
      desc: "Implement microprocessor firmware, software applications, and machine learning pipelines—bridging hardware performance with intelligent control.",
      tags: ["Embedded C/C++", "Python & AI", "Full-Stack Tools"],
    },
    {
      heading: "04. Innovate — Meaningful Real-World Impact",
      desc: "Combine engineering knowledge and creativity to build practical, forward-looking technology solutions that solve tangible challenges.",
      tags: ["Prototyping", "Applied R&D", "Practical Solutions"],
    },
  ];

  const stepTabs = document.querySelectorAll(".step-tab");
  const mottoHeading = document.getElementById("motto-heading");
  const mottoDesc = document.getElementById("motto-desc");
  const mottoTags = document.getElementById("motto-tags");

  stepTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const idx = Number(tab.dataset.step);
      const data = mottoSteps[idx];
      if (!data) return;

      stepTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });

      if (mottoHeading) mottoHeading.textContent = data.heading;
      if (mottoDesc) mottoDesc.textContent = data.desc;
      if (mottoTags) {
        mottoTags.replaceChildren(
          ...data.tags.map((label) => {
            const span = document.createElement("span");
            span.textContent = label;
            return span;
          })
        );
      }
    });
  });

  // --- Technical Interests Filter ---
  const filterBtns = document.querySelectorAll(".filter-btn");
  const interestCards = document.querySelectorAll(".interest-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.dataset.filter;

      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      interestCards.forEach((card) => {
        const match = selected === "all" || card.dataset.category === selected;
        card.classList.toggle("is-hidden", !match);
      });
    });
  });

  // --- Hero PCB Trace Background Canvas ---
  const pcbCanvas = document.getElementById("pcb-canvas");
  if (pcbCanvas) {
    const ctx = pcbCanvas.getContext("2d");
    const traces = [
      { x1: 0.08, y1: 0.18, x2: 0.34, y2: 0.18, x3: 0.42, y3: 0.35 },
      { x1: 0.14, y1: 0.78, x2: 0.38, y2: 0.78, x3: 0.48, y3: 0.56 },
      { x1: 0.92, y1: 0.24, x2: 0.68, y2: 0.24, x3: 0.58, y3: 0.42 },
      { x1: 0.88, y1: 0.82, x2: 0.62, y2: 0.82, x3: 0.52, y3: 0.64 },
    ];
    let phase = 0;

    function resizePcbCanvas() {
      pcbCanvas.width = pcbCanvas.clientWidth;
      pcbCanvas.height = pcbCanvas.clientHeight;
    }

    function drawPcbFrame() {
      if (!ctx) return;
      const w = pcbCanvas.width;
      const h = pcbCanvas.height;
      ctx.clearRect(0, 0, w, h);

      const isLight = root.getAttribute("data-theme") === "light";
      const traceColor = isLight ? "rgba(2, 132, 199, 0.22)" : "rgba(34, 211, 238, 0.2)";
      const pulseColor = isLight ? "#d97706" : "#f59e0b";

      traces.forEach((tr, i) => {
        const p1 = { x: tr.x1 * w, y: tr.y1 * h };
        const p2 = { x: tr.x2 * w, y: tr.y2 * h };
        const p3 = { x: tr.x3 * w, y: tr.y3 * h };

        ctx.strokeStyle = traceColor;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.lineTo(p3.x, p3.y);
        ctx.stroke();

        [p1, p3].forEach((pt) => {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = traceColor;
          ctx.fill();
        });

        const t = (phase + i * 0.23) % 1;
        const px = t < 0.5
          ? p1.x + (p2.x - p1.x) * (t * 2)
          : p2.x + (p3.x - p2.x) * ((t - 0.5) * 2);
        const py = t < 0.5
          ? p1.y + (p2.y - p1.y) * (t * 2)
          : p2.y + (p3.y - p2.y) * ((t - 0.5) * 2);

        ctx.beginPath();
        ctx.arc(px, py, 3.4, 0, Math.PI * 2);
        ctx.fillStyle = pulseColor;
        ctx.fill();
      });

      if (!reducedMotion) {
        phase = (phase + 0.0022) % 1;
        requestAnimationFrame(drawPcbFrame);
      }
    }

    resizePcbCanvas();
    window.addEventListener("resize", () => {
      resizePcbCanvas();
      if (reducedMotion) drawPcbFrame();
    });
    drawPcbFrame();
  }

  // --- Lab Mode Switcher ---
  const labTabs = document.querySelectorAll(".lab-tab");
  const signalPanel = document.getElementById("panel-signal");
  const aiPanel = document.getElementById("panel-ai");
  let activeLab = "signal";

  labTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeLab = tab.dataset.lab;
      labTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      if (signalPanel) signalPanel.hidden = activeLab !== "signal";
      if (aiPanel) aiPanel.hidden = activeLab !== "ai";
    });
  });

  // --- Oscilloscope & Modulation Sandbox ---
  const scopeCanvas = document.getElementById("scope-canvas");
  const waveTypeEl = document.getElementById("wave-type");
  const waveFreqEl = document.getElementById("wave-freq");
  const waveParamEl = document.getElementById("wave-param");
  const waveFreqVal = document.getElementById("wave-freq-val");
  const waveParamVal = document.getElementById("wave-param-val");
  const waveParamLabel = document.getElementById("wave-param-label");
  const scopeReadout = document.getElementById("scope-readout");

  let scopePhase = 0;

  function syncScopeLabels() {
    if (!waveTypeEl || !waveFreqEl || !waveParamEl) return;
    const mode = waveTypeEl.value;
    const freq = Number(waveFreqEl.value).toFixed(1);
    const param = Number(waveParamEl.value);

    if (waveFreqVal) waveFreqVal.textContent = `${freq} Hz`;

    if (mode === "pwm") {
      if (waveParamLabel) waveParamLabel.textContent = "Duty Cycle";
      if (waveParamVal) waveParamVal.textContent = `${param}%`;
      if (scopeReadout) scopeReadout.textContent = `MODE: PWM · f = ${freq} Hz · Duty = ${param}%`;
    } else if (mode === "am") {
      if (waveParamLabel) waveParamLabel.textContent = "Modulation Depth";
      if (waveParamVal) waveParamVal.textContent = `${param}%`;
      if (scopeReadout) scopeReadout.textContent = `MODE: AM · f = ${freq} Hz · Depth = ${param}%`;
    } else if (mode === "fm") {
      if (waveParamLabel) waveParamLabel.textContent = "Deviation Index";
      if (waveParamVal) waveParamVal.textContent = `${(param / 20).toFixed(1)}x`;
      if (scopeReadout) scopeReadout.textContent = `MODE: FM · f = ${freq} Hz · Dev = ${(param / 20).toFixed(1)}x`;
    } else {
      if (waveParamLabel) waveParamLabel.textContent = "Amplitude";
      if (waveParamVal) waveParamVal.textContent = `${param}%`;
      if (scopeReadout) scopeReadout.textContent = `MODE: SINE · f = ${freq} Hz · Amp = ${param}%`;
    }
  }

  function renderScope() {
    if (!scopeCanvas || !waveTypeEl || !waveFreqEl || !waveParamEl) return;
    const ctx = scopeCanvas.getContext("2d");
    if (!ctx) return;

    const w = scopeCanvas.width;
    const h = scopeCanvas.height;
    const midY = h / 2;
    const maxAmp = h * 0.34;

    ctx.fillStyle = "#050911";
    ctx.fillRect(0, 0, w, h);

    // Oscilloscope grid
    ctx.strokeStyle = "rgba(34, 211, 238, 0.12)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += w / 10) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += h / 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Center axis
    ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(w, midY);
    ctx.stroke();

    const mode = waveTypeEl.value;
    const freq = Number(waveFreqEl.value);
    const param = Number(waveParamEl.value) / 100;

    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = 2.4;
    ctx.beginPath();

    for (let px = 0; px <= w; px += 2) {
      const t = px / w;
      let sample = 0;

      if (mode === "pwm") {
        const cycle = (t * freq + scopePhase) % 1;
        sample = cycle < param ? 0.85 : -0.85;
      } else if (mode === "am") {
        const message = Math.sin(2 * Math.PI * (t * 1.2 + scopePhase * 0.4));
        const carrier = Math.sin(2 * Math.PI * (t * freq * 3.5 + scopePhase));
        sample = (0.45 + 0.55 * param * message) * carrier;
      } else if (mode === "fm") {
        const beta = param * 4.5;
        const message = Math.sin(2 * Math.PI * (t * 1.4 + scopePhase * 0.4));
        sample = Math.sin(2 * Math.PI * (t * freq * 2.5 + scopePhase) + beta * message);
      } else {
        sample = param * Math.sin(2 * Math.PI * (t * freq + scopePhase));
      }

      const py = midY - sample * maxAmp;
      if (px === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }

    ctx.stroke();

    if (!reducedMotion) {
      scopePhase = (scopePhase + 0.008) % 100;
      requestAnimationFrame(renderScope);
    }
  }

  if (waveTypeEl && waveFreqEl && waveParamEl) {
    [waveTypeEl, waveFreqEl, waveParamEl].forEach((el) => {
      el.addEventListener("input", () => {
        syncScopeLabels();
        if (reducedMotion) renderScope();
      });
    });
    syncScopeLabels();
    renderScope();
  }

  // --- AI Perceptron Gate Sandbox ---
  const x1Btn = document.getElementById("ai-x1");
  const x2Btn = document.getElementById("ai-x2");
  const presetEl = document.getElementById("ai-preset");
  const w1El = document.getElementById("ai-w1");
  const w2El = document.getElementById("ai-w2");
  const biasEl = document.getElementById("ai-bias");
  const w1Val = document.getElementById("ai-w1-val");
  const w2Val = document.getElementById("ai-w2-val");
  const biasVal = document.getElementById("ai-bias-val");
  const w1Badge = document.getElementById("w1-badge");
  const w2Badge = document.getElementById("w2-badge");
  const zValEl = document.getElementById("ai-z-val");
  const outputValEl = document.getElementById("ai-output-val");
  const outputNodeEl = document.getElementById("ai-output-node");
  const formulaReadout = document.getElementById("ai-formula-readout");

  let x1 = 1;
  let x2 = 0;

  const presets = {
    and: { w1: 1.0, w2: 1.0, b: -1.5 },
    or: { w1: 1.0, w2: 1.0, b: -0.5 },
    nand: { w1: -1.0, w2: -1.0, b: 1.5 },
  };

  function updatePerceptron() {
    if (!w1El || !w2El || !biasEl) return;
    const w1 = Number(w1El.value);
    const w2 = Number(w2El.value);
    const b = Number(biasEl.value);
    const z = w1 * x1 + w2 * x2 + b;
    const yHat = z >= 0 ? 1 : 0;

    if (w1Val) w1Val.textContent = w1.toFixed(1);
    if (w2Val) w2Val.textContent = w2.toFixed(1);
    if (biasVal) biasVal.textContent = b.toFixed(1);
    if (w1Badge) w1Badge.textContent = w1.toFixed(1);
    if (w2Badge) w2Badge.textContent = w2.toFixed(1);
    if (zValEl) zValEl.textContent = z.toFixed(2);
    if (outputValEl) outputValEl.textContent = String(yHat);
    if (outputNodeEl) outputNodeEl.classList.toggle("is-on", yHat === 1);

    if (formulaReadout) {
      const bSign = b >= 0 ? `+ ${b.toFixed(1)}` : `- ${Math.abs(b).toFixed(1)}`;
      formulaReadout.textContent = `z = ${w1.toFixed(1)}(${x1}) + ${w2.toFixed(1)}(${x2}) ${bSign} = ${z.toFixed(2)}`;
    }
  }

  function toggleInput(btn, current) {
    const next = current === 1 ? 0 : 1;
    btn.classList.toggle("is-on", next === 1);
    btn.setAttribute("aria-pressed", String(next === 1));
    const strong = btn.querySelector("strong");
    if (strong) strong.textContent = String(next);
    return next;
  }

  if (x1Btn && x2Btn) {
    x1Btn.addEventListener("click", () => {
      x1 = toggleInput(x1Btn, x1);
      updatePerceptron();
    });
    x2Btn.addEventListener("click", () => {
      x2 = toggleInput(x2Btn, x2);
      updatePerceptron();
    });
  }

  if (presetEl && w1El && w2El && biasEl) {
    presetEl.addEventListener("change", () => {
      const p = presets[presetEl.value];
      if (!p) return;
      w1El.value = String(p.w1);
      w2El.value = String(p.w2);
      biasEl.value = String(p.b);
      updatePerceptron();
    });

    [w1El, w2El, biasEl].forEach((slider) => {
      slider.addEventListener("input", () => {
        presetEl.value = "custom";
        updatePerceptron();
      });
    });

    updatePerceptron();
  }

  // --- Copy Buttons & Contact Composer ---
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.dataset.copy;
      if (value) copyText(value, `Copied: ${value}`);
    });
  });

  const connectForm = document.getElementById("connect-form");
  const senderName = document.getElementById("sender-name");
  const topicSelect = document.getElementById("topic-select");
  const senderMessage = document.getElementById("sender-message");
  const copyDraftBtn = document.getElementById("copy-draft-btn");
  const formFeedback = document.getElementById("form-feedback");

  function buildDraft() {
    const name = senderName ? senderName.value.trim() : "";
    const topic = topicSelect ? topicSelect.value : "Collaboration";
    const msg = senderMessage ? senderMessage.value.trim() : "";
    const subject = `[Portfolio - ${topic}] From ${name || "Visitor"}`;
    const body = `Hello Nishchal,\n\nTopic: ${topic}\nFrom: ${name || "Visitor"}\n\n${msg}`;
    return { name, topic, msg, subject, body };
  }

  if (connectForm) {
    connectForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const { name, msg, subject, body } = buildDraft();
      if (!name || !msg) {
        if (formFeedback) {
          formFeedback.textContent = "Please enter your name and message before sending.";
        }
        return;
      }
      const mailto = `mailto:nishchalpoudel369@gmail.com?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;
      if (formFeedback) {
        formFeedback.textContent = "Opening your email client with the pre-filled inquiry...";
      }
    });
  }

  if (copyDraftBtn) {
    copyDraftBtn.addEventListener("click", async () => {
      const { name, msg, subject, body } = buildDraft();
      if (!name || !msg) {
        if (formFeedback) {
          formFeedback.textContent = "Enter your name and message first to copy the draft.";
        }
        return;
      }
      const fullDraft = `To: nishchalpoudel369@gmail.com\nSubject: ${subject}\n\n${body}`;
      const ok = await copyText(fullDraft, "Message draft copied to clipboard.");
      if (ok && formFeedback) {
        formFeedback.textContent = "Message draft copied! Paste it into your preferred email app.";
      }
    });
  }
})();
