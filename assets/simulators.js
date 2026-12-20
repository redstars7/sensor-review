/**
 * Interactive Engineering Simulators Lab for 《智能检测技术与传感器（第二版）》.
 * Pure vanilla JS + HTML5 Canvas, 100% offline.
 */
(function () {
  "use strict";

  function getCssVar(name, fallback) {
    const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return val || fallback;
  }

  function setupHiDpiCanvas(canvas, w, h) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = "100%";
    canvas.style.maxWidth = w + "px";
    canvas.style.height = "auto";
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  // =========================================================================
  // 1. Second-Order Sensor Dynamic Characteristics Simulator (Ch 2)
  // =========================================================================
  function mountSecondOrderSim(container) {
    container.innerHTML = `
      <div class="sim-card">
        <div class="sim-header">
          <div>
            <span class="badge badge-pri">第2章 核心必考</span>
            <h3>二阶传感器动态特性实验室（阶跃响应 & 幅频特性）</h3>
            <p class="sim-sub">拖动阻尼比 ξ 与固有频率 ωₙ，直观观察超调量、响应速度与不失真测试频带的变化。</p>
          </div>
          <div class="sim-presets">
            <button class="btn-chip" data-xi="0.2" data-wn="50">欠阻尼 ξ=0.2</button>
            <button class="btn-chip active" data-xi="0.7" data-wn="50">工程最佳 ξ=0.7</button>
            <button class="btn-chip" data-xi="1.0" data-wn="50">临界阻尼 ξ=1.0</button>
            <button class="btn-chip" data-xi="1.5" data-wn="50">过阻尼 ξ=1.5</button>
          </div>
        </div>
        <div class="sim-controls">
          <label class="sim-ctrl">
            <span>阻尼比 ξ：<strong id="s2-xi-val">0.70</strong></span>
            <input type="range" id="s2-xi" min="0.1" max="1.8" step="0.02" value="0.7">
          </label>
          <label class="sim-ctrl">
            <span>固有频率 ωₙ (rad/s)：<strong id="s2-wn-val">50</strong></span>
            <input type="range" id="s2-wn" min="10" max="150" step="5" value="50">
          </label>
        </div>
        <div class="sim-metrics" id="s2-metrics"></div>
        <div class="sim-canvas-grid">
          <div class="sim-canvas-box">
            <div class="sim-canvas-title">单位阶跃响应 y(t)（目标稳态 = 1.0）</div>
            <canvas id="s2-step-cv"></canvas>
          </div>
          <div class="sim-canvas-box">
            <div class="sim-canvas-title">归一化幅频特性 A(ω) vs ω/ωₙ（虚线为 ±5% 误差带）</div>
            <canvas id="s2-freq-cv"></canvas>
          </div>
        </div>
      </div>
    `;

    const xiEl = container.querySelector("#s2-xi");
    const wnEl = container.querySelector("#s2-wn");
    const xiVal = container.querySelector("#s2-xi-val");
    const wnVal = container.querySelector("#s2-wn-val");
    const metricsEl = container.querySelector("#s2-metrics");
    const stepCv = container.querySelector("#s2-step-cv");
    const freqCv = container.querySelector("#s2-freq-cv");

    function stepY(xi, wn, t) {
      if (t <= 0) return 0;
      if (xi < 0.999) {
        const sq = Math.sqrt(1 - xi * xi);
        const wd = wn * sq;
        const phi = Math.atan(sq / xi);
        return 1 - (Math.exp(-xi * wn * t) / sq) * Math.sin(wd * t + phi);
      } else if (Math.abs(xi - 1) <= 0.001) {
        return 1 - Math.exp(-wn * t) * (1 + wn * t);
      } else {
        const sq = Math.sqrt(xi * xi - 1);
        const s1 = wn * (xi - sq);
        const s2 = wn * (xi + sq);
        return 1 - (s2 * Math.exp(-s1 * t) - s1 * Math.exp(-s2 * t)) / (s2 - s1);
      }
    }

    function update() {
      const xi = parseFloat(xiEl.value);
      const wn = parseFloat(wnEl.value);
      xiVal.textContent = xi.toFixed(2);
      wnVal.textContent = wn.toFixed(0);

      let regime = "欠阻尼 (0 < ξ < 1)";
      if (Math.abs(xi - 1) < 0.015) regime = "临界阻尼 (ξ = 1)";
      else if (xi > 1) regime = "过阻尼 (ξ > 1)";

      const overshoot = xi < 1 ? Math.exp((-Math.PI * xi) / Math.sqrt(1 - xi * xi)) * 100 : 0;
      const tp = xi < 1 ? Math.PI / (wn * Math.sqrt(1 - xi * xi)) : null;
      const mr = xi < 1 / Math.SQRT2 ? 1 / (2 * xi * Math.sqrt(1 - xi * xi)) : 1.0;

      // Compute flat bandwidth within ±5% (0.95 <= A <= 1.05)
      let maxRatio = 0;
      for (let r = 0.01; r <= 2.5; r += 0.005) {
        const A = 1 / Math.sqrt(Math.pow(1 - r * r, 2) + Math.pow(2 * xi * r, 2));
        if (A >= 0.95 && A <= 1.05) maxRatio = r;
        else break;
      }

      metricsEl.innerHTML = `
        <div class="metric-pill"><span>阻尼类型</span><strong>${regime}</strong></div>
        <div class="metric-pill"><span>最大超调量 σ%</span><strong>${overshoot.toFixed(1)}%</strong></div>
        <div class="metric-pill"><span>峰值时间 tₚ</span><strong>${tp ? (tp * 1000).toFixed(1) + " ms" : "无超调"}</strong></div>
        <div class="metric-pill"><span>共振峰值 Mᵣ</span><strong>${mr.toFixed(2)}</strong></div>
        <div class="metric-pill ${xi >= 0.6 && xi <= 0.75 ? "metric-good" : ""}"><span>±5% 平坦带宽</span><strong>ω ≤ ${maxRatio.toFixed(2)} ωₙ (${(maxRatio * wn).toFixed(1)} rad/s)</strong></div>
      `;

      const ink = getCssVar("--text", "#0f172a");
      const muted = getCssVar("--muted", "#64748b");
      const grid = getCssVar("--border", "#e2e8f0");
      const pri = getCssVar("--primary", "#2563eb");
      const acc = getCssVar("--accent", "#0d9488");
      const danger = getCssVar("--danger", "#dc2626");

      // Draw Step Response
      const W = 440, H = 230, pad = { l: 44, r: 16, t: 18, b: 32 };
      const ctx = setupHiDpiCanvas(stepCv, W, H);
      ctx.clearRect(0, 0, W, H);
      const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
      const tMax = 14 / wn;
      const yMax = 1.8;

      // Grid & axes
      ctx.strokeStyle = grid;
      ctx.lineWidth = 1;
      [0.5, 1.0, 1.5].forEach((yv) => {
        const py = pad.t + ph * (1 - yv / yMax);
        ctx.beginPath(); ctx.moveTo(pad.l, py); ctx.lineTo(W - pad.r, py); ctx.stroke();
        ctx.fillStyle = muted; ctx.font = "11px sans-serif";
        ctx.fillText(yv.toFixed(1), 10, py + 4);
      });
      // ±5% settling band
      const yHi = pad.t + ph * (1 - 1.05 / yMax);
      const yLo = pad.t + ph * (1 - 0.95 / yMax);
      ctx.fillStyle = "rgba(13,148,136,0.12)";
      ctx.fillRect(pad.l, yHi, pw, yLo - yHi);

      // Axes lines
      ctx.strokeStyle = ink; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(pad.l, pad.t); ctx.lineTo(pad.l, H - pad.b); ctx.lineTo(W - pad.r, H - pad.b);
      ctx.stroke();

      // Optimal reference (xi=0.7) faint dashed
      ctx.strokeStyle = acc; ctx.lineWidth = 1.2; ctx.setLineDash([4, 4]);
      ctx.beginPath();
      for (let i = 0; i <= 200; i++) {
        const t = (i / 200) * tMax;
        const y = stepY(0.7, wn, t);
        const px = pad.l + (i / 200) * pw;
        const py = pad.t + ph * (1 - y / yMax);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Active curve
      ctx.strokeStyle = pri; ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i <= 240; i++) {
        const t = (i / 240) * tMax;
        const y = stepY(xi, wn, t);
        const px = pad.l + (i / 240) * pw;
        const py = pad.t + ph * (1 - Math.min(y, yMax) / yMax);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.fillStyle = muted; ctx.font = "11px sans-serif";
      ctx.fillText(`时间 t (0 ~ ${(tMax * 1000).toFixed(0)} ms)`, W / 2 - 48, H - 8);
      ctx.fillStyle = acc;
      ctx.fillText("虚线: 最佳 ξ=0.7 参考", W - 135, 30);

      // Draw Amplitude-Frequency Response
      const ctx2 = setupHiDpiCanvas(freqCv, W, H);
      ctx2.clearRect(0, 0, W, H);
      const rMax = 2.5, aMax = 2.6;

      // ±5% band around A=1
      const aHi = pad.t + ph * (1 - 1.05 / aMax);
      const aLo = pad.t + ph * (1 - 0.95 / aMax);
      ctx2.fillStyle = "rgba(13,148,136,0.14)";
      ctx2.fillRect(pad.l, aHi, pw, aLo - aHi);

      ctx2.strokeStyle = grid; ctx2.lineWidth = 1;
      [0.5, 1.0, 1.5, 2.0].forEach((av) => {
        const py = pad.t + ph * (1 - av / aMax);
        ctx2.beginPath(); ctx2.moveTo(pad.l, py); ctx2.lineTo(W - pad.r, py); ctx2.stroke();
        ctx2.fillStyle = muted; ctx2.font = "11px sans-serif";
        ctx2.fillText(av.toFixed(1), 10, py + 4);
      });
      // Vertical line at ω/ωn = 1
      const xRes = pad.l + (1 / rMax) * pw;
      ctx2.strokeStyle = danger; ctx2.setLineDash([4, 3]);
      ctx2.beginPath(); ctx2.moveTo(xRes, pad.t); ctx2.lineTo(xRes, H - pad.b); ctx2.stroke();
      ctx2.setLineDash([]);
      ctx2.fillStyle = danger; ctx2.font = "11px sans-serif";
      ctx2.fillText("ω=ωₙ", xRes + 4, pad.t + 14);

      ctx2.strokeStyle = ink; ctx2.lineWidth = 1.4;
      ctx2.beginPath();
      ctx2.moveTo(pad.l, pad.t); ctx2.lineTo(pad.l, H - pad.b); ctx2.lineTo(W - pad.r, H - pad.b);
      ctx2.stroke();

      ctx2.strokeStyle = pri; ctx2.lineWidth = 2.6;
      ctx2.beginPath();
      for (let i = 0; i <= 240; i++) {
        const r = (i / 240) * rMax;
        const A = 1 / Math.sqrt(Math.pow(1 - r * r, 2) + Math.pow(2 * xi * r, 2));
        const px = pad.l + (r / rMax) * pw;
        const py = pad.t + ph * (1 - Math.min(A, aMax) / aMax);
        if (i === 0) ctx2.moveTo(px, py); else ctx2.lineTo(px, py);
      }
      ctx2.stroke();

      ctx2.fillStyle = muted; ctx2.font = "11px sans-serif";
      ctx2.fillText("频率比 ω / ωₙ (0 ~ 2.5)", W / 2 - 48, H - 8);
    }

    xiEl.addEventListener("input", update);
    wnEl.addEventListener("input", update);
    container.querySelectorAll(".btn-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        container.querySelectorAll(".btn-chip").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        xiEl.value = btn.dataset.xi;
        wnEl.value = btn.dataset.wn;
        update();
      });
    });
    update();
  }

  // =========================================================================
  // 2. Strain Gauge Wheatstone DC Bridge Lab (Ch 3)
  // =========================================================================
  function mountWheatstoneSim(container) {
    container.innerHTML = `
      <div class="sim-card">
        <div class="sim-header">
          <div>
            <span class="badge badge-pri">第3章 核心必考</span>
            <h3>应变片直流惠斯通电桥实验室（单臂 / 半桥 / 全桥 & 温度补偿）</h3>
            <p class="sim-sub">切换电桥接法并调节应变 ε 与环境温升 ΔT，对比灵敏度、非线性误差与温度自补偿效果！</p>
          </div>
          <div class="sim-presets" id="s3-modes">
            <button class="btn-chip active" data-mode="quarter">单臂电桥 (1×)</button>
            <button class="btn-chip" data-mode="half">半桥差动 (2×)</button>
            <button class="btn-chip" data-mode="full">全桥差动 (4×)</button>
          </div>
        </div>
        <div class="sim-controls sim-controls-4">
          <label class="sim-ctrl">
            <span>供桥电压 U：<strong id="s3-u-v">10 V</strong></span>
            <input type="range" id="s3-u" min="2" max="12" step="1" value="10">
          </label>
          <label class="sim-ctrl">
            <span>轴向应变 ε：<strong id="s3-e-v">1000 με</strong></span>
            <input type="range" id="s3-e" min="-3000" max="3000" step="100" value="1000">
          </label>
          <label class="sim-ctrl">
            <span>灵敏度系数 K：<strong id="s3-k-v">2.0 (金属)</strong></span>
            <input type="range" id="s3-k" min="2" max="100" step="2" value="2">
          </label>
          <label class="sim-ctrl">
            <span>环境温升 ΔT：<strong id="s3-t-v">20 ℃</strong></span>
            <input type="range" id="s3-t" min="0" max="60" step="5" value="20">
          </label>
        </div>
        <div class="sim-metrics" id="s3-metrics"></div>
        <div class="sim-insight" id="s3-insight"></div>
      </div>
    `;

    let mode = "quarter";
    const uEl = container.querySelector("#s3-u");
    const eEl = container.querySelector("#s3-e");
    const kEl = container.querySelector("#s3-k");
    const tEl = container.querySelector("#s3-t");

    function update() {
      const U = parseFloat(uEl.value);
      const eps = parseFloat(eEl.value) * 1e-6;
      const K = parseFloat(kEl.value);
      const dT = parseFloat(tEl.value);

      container.querySelector("#s3-u-v").textContent = U + " V";
      container.querySelector("#s3-e-v").textContent = (eps * 1e6).toFixed(0) + " με";
      container.querySelector("#s3-k-v").textContent = K <= 4 ? `${K.toFixed(1)} (金属应变片)` : `${K.toFixed(0)} (半导体应变片)`;
      container.querySelector("#s3-t-v").textContent = dT + " ℃";

      const R0 = 120;
      const dR_strain = R0 * K * eps;
      // Typical thermal apparent strain: ~15 ppm/°C
      const dR_temp = R0 * 1.5e-5 * dT;

      let R1 = R0, R2 = R0, R3 = R0, R4 = R0;
      let mult = 0.25;
      if (mode === "quarter") {
        R1 = R0 + dR_strain + dR_temp;
        mult = 0.25;
      } else if (mode === "half") {
        R1 = R0 + dR_strain + dR_temp;
        R2 = R0 - dR_strain + dR_temp; // adjacent arm opposite strain, same temp!
        mult = 0.5;
      } else {
        R1 = R0 + dR_strain + dR_temp;
        R2 = R0 - dR_strain + dR_temp;
        R3 = R0 + dR_strain + dR_temp;
        R4 = R0 - dR_strain + dR_temp;
        mult = 1.0;
      }

      // Exact bridge output: Uo = U * (R1/(R1+R2) - R4/(R3+R4))
      const uoExact = U * (R1 / (R1 + R2) - R4 / (R3 + R4));
      // Without temp drift
      let R1n = R0, R2n = R0, R3n = R0, R4n = R0;
      if (mode === "quarter") R1n += dR_strain;
      else if (mode === "half") { R1n += dR_strain; R2n -= dR_strain; }
      else { R1n += dR_strain; R2n -= dR_strain; R3n += dR_strain; R4n -= dR_strain; }
      const uoNoTemp = U * (R1n / (R1n + R2n) - R4n / (R3n + R4n));
      const uoLinear = mult * U * K * eps;

      // Zero-strain thermal drift U_ot (ε = 0): exact metric for temperature zero-drift compensation
      let R1z = R0, R2z = R0, R3z = R0, R4z = R0;
      if (mode === "quarter") R1z += dR_temp;
      else if (mode === "half") { R1z += dR_temp; R2z += dR_temp; }
      else { R1z += dR_temp; R2z += dR_temp; R3z += dR_temp; R4z += dR_temp; }
      const zeroTempDriftMv = U * (R1z / (R1z + R2z) - R4z / (R3z + R4z)) * 1000;

      const tempErrMv = (uoExact - uoNoTemp) * 1000;
      const nonlinPct = Math.abs(uoLinear) > 1e-9 ? Math.abs((uoNoTemp - uoLinear) / uoLinear) * 100 : 0;

      container.querySelector("#s3-metrics").innerHTML = `
        <div class="metric-pill"><span>理想线性输出 Uₒ</span><strong>${(uoLinear * 1000).toFixed(3)} mV</strong></div>
        <div class="metric-pill"><span>实际精确输出 Uₒ</span><strong>${(uoExact * 1000).toFixed(3)} mV</strong></div>
        <div class="metric-pill ${nonlinPct < 0.001 ? "metric-good" : "metric-warn"}"><span>非线性误差</span><strong>${nonlinPct.toFixed(4)}%</strong></div>
        <div class="metric-pill ${Math.abs(zeroTempDriftMv) < 1e-5 ? "metric-good" : "metric-bad"}"><span>零点温漂 U_ot (ε=0)</span><strong>${zeroTempDriftMv.toFixed(4)} mV</strong></div>
        <div class="metric-pill"><span>相对灵敏度倍率</span><strong>${mode === "quarter" ? "1× (U/4)" : mode === "half" ? "2× (U/2)" : "4× (U)"}</strong></div>
      `;

      const insightMap = {
        quarter: `<strong>单臂电桥结论：</strong>① 存在本质非线性误差（约 $\\frac{1}{2}\\frac{\\Delta R}{R}$，试试把 K 调大到半导体应变片，非线性误差会立刻凸显！）；② 无法自动消除温度误差（当前温升 ${dT}℃ 产生了 ${zeroTempDriftMv.toFixed(3)} mV 零点温漂误差），需在相邻桥臂加装同型号温度补偿片。`,
        half: `<strong>半桥差动结论：</strong>相邻桥臂 $R_1 (+\\Delta R + \\Delta R_t)$ 与 $R_2 (-\\Delta R + \\Delta R_t)$ 变化反号，分子中温度项完全抵消！<strong>灵敏度翻倍、完全消除非线性误差、且零点温漂严格为 0.0000 mV</strong>（仅在分母保留极微小的二阶灵敏度温漂 ${tempErrMv.toFixed(4)} mV）。`,
        full: `<strong>全桥差动结论：</strong>四片工作片（两受拉、两受压），理想输出 $U_o = U \\cdot \\frac{\\Delta R}{R} = U K \\varepsilon$，<strong>灵敏度达单臂的 4 倍，严格线性无非线性误差，且零点温漂严格为 0.0000 mV</strong>（分母二阶项仅 ${tempErrMv.toFixed(4)} mV）。`
      };
      container.querySelector("#s3-insight").innerHTML = window.MathRender.renderRichText(insightMap[mode]);
    }

    [uEl, eEl, kEl, tEl].forEach((el) => el.addEventListener("input", update));
    container.querySelectorAll("#s3-modes .btn-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        container.querySelectorAll("#s3-modes .btn-chip").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        mode = btn.dataset.mode;
        update();
      });
    });
    update();
  }

  // =========================================================================
  // 3. Capacitive Sensor Gap Single vs Differential Linearization (Ch 5)
  // =========================================================================
  function mountCapacitiveSim(container) {
    container.innerHTML = `
      <div class="sim-card">
        <div class="sim-header">
          <div>
            <span class="badge badge-pri">第5章 核心必考</span>
            <h3>变极距电容传感器：单端型 vs 差动型线性度对比</h3>
            <p class="sim-sub">拖动相对位移 Δd/d₀，直观观察差动结构如何把非线性误差从 Δd/d₀ 降阶为 (Δd/d₀)²。</p>
          </div>
        </div>
        <div class="sim-controls">
          <label class="sim-ctrl">
            <span>当前相对位移 Δd / d₀：<strong id="s5-x-v">0.15</strong></span>
            <input type="range" id="s5-x" min="0.02" max="0.45" step="0.01" value="0.15">
          </label>
        </div>
        <div class="sim-metrics" id="s5-metrics"></div>
        <div class="sim-canvas-box">
          <div class="sim-canvas-title">归一化输出特性曲线（横轴 Δd/d₀，纵轴归一化相对变化量）</div>
          <canvas id="s5-cv"></canvas>
        </div>
      </div>
    `;

    const xEl = container.querySelector("#s5-x");
    const cv = container.querySelector("#s5-cv");

    function update() {
      const x = parseFloat(xEl.value);
      container.querySelector("#s5-x-v").textContent = x.toFixed(2) + ` (${(x * 100).toFixed(0)}%)`;

      const singleExact = x / (1 - x);
      const diffExact = x / (1 - x * x); // normalized by 2*C0 so ideal slope = 1
      const singleErr = Math.abs((singleExact - x) / x) * 100; // = x/(1-x) * 100%
      const diffErr = Math.abs((diffExact - x) / x) * 100;     // = x^2/(1-x^2) * 100%

      container.querySelector("#s5-metrics").innerHTML = `
        <div class="metric-pill"><span>理想线性值 Δd/d₀</span><strong>${x.toFixed(4)}</strong></div>
        <div class="metric-pill metric-warn"><span>单端非线性误差</span><strong>${singleErr.toFixed(2)}% (≈ Δd/d₀)</strong></div>
        <div class="metric-pill metric-good"><span>差动非线性误差</span><strong>${diffErr.toFixed(2)}% (≈ (Δd/d₀)²)</strong></div>
        <div class="metric-pill"><span>线性度改善倍数</span><strong>${(singleErr / Math.max(diffErr, 1e-6)).toFixed(1)} 倍</strong></div>
      `;

      const W = 640, H = 220, pad = { l: 48, r: 22, t: 18, b: 32 };
      const ctx = setupHiDpiCanvas(cv, W, H);
      ctx.clearRect(0, 0, W, H);
      const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
      const xMax = 0.5, yMax = 1.0;

      const ink = getCssVar("--text", "#0f172a");
      const muted = getCssVar("--muted", "#64748b");
      const grid = getCssVar("--border", "#e2e8f0");
      const pri = getCssVar("--primary", "#2563eb");
      const acc = getCssVar("--accent", "#0d9488");
      const danger = getCssVar("--danger", "#dc2626");

      ctx.strokeStyle = grid; ctx.lineWidth = 1;
      [0.2, 0.4, 0.6, 0.8].forEach((yv) => {
        const py = pad.t + ph * (1 - yv / yMax);
        ctx.beginPath(); ctx.moveTo(pad.l, py); ctx.lineTo(W - pad.r, py); ctx.stroke();
        ctx.fillStyle = muted; ctx.font = "11px sans-serif";
        ctx.fillText(yv.toFixed(1), 14, py + 4);
      });

      ctx.strokeStyle = ink; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(pad.l, pad.t); ctx.lineTo(pad.l, H - pad.b); ctx.lineTo(W - pad.r, H - pad.b);
      ctx.stroke();

      // Ideal y = x
      ctx.strokeStyle = muted; ctx.lineWidth = 1.6; ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(pad.l, H - pad.b);
      ctx.lineTo(pad.l + pw, pad.t + ph * (1 - xMax / yMax));
      ctx.stroke();
      ctx.setLineDash([]);

      // Single-ended y = x/(1-x)
      ctx.strokeStyle = danger; ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= 200; i++) {
        const xi = (i / 200) * xMax;
        const yi = xi / (1 - xi);
        const px = pad.l + (xi / xMax) * pw;
        const py = pad.t + ph * (1 - Math.min(yi, yMax) / yMax);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Differential normalized y = x/(1-x^2)
      ctx.strokeStyle = acc; ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i <= 200; i++) {
        const xi = (i / 200) * xMax;
        const yi = xi / (1 - xi * xi);
        const px = pad.l + (xi / xMax) * pw;
        const py = pad.t + ph * (1 - Math.min(yi, yMax) / yMax);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Current x marker
      const cx = pad.l + (x / xMax) * pw;
      ctx.strokeStyle = pri; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(cx, pad.t); ctx.lineTo(cx, H - pad.b); ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = danger; ctx.beginPath();
      ctx.arc(cx, pad.t + ph * (1 - Math.min(singleExact, yMax) / yMax), 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = acc; ctx.beginPath();
      ctx.arc(cx, pad.t + ph * (1 - Math.min(diffExact, yMax) / yMax), 5, 0, Math.PI * 2); ctx.fill();

      ctx.font = "12px sans-serif";
      ctx.fillStyle = danger; ctx.fillText("— 红线：单端变极距 ΔC/C₀ = x/(1−x)", pad.l + 14, 34);
      ctx.fillStyle = acc; ctx.fillText("— 绿线：差动变极距 ΔC/(2C₀) = x/(1−x²)", pad.l + 14, 52);
      ctx.fillStyle = muted; ctx.fillText("--- 虚线：理想线性关系 y = x", pad.l + 14, 70);
      ctx.fillText("相对位移 x = Δd / d₀ (0 ~ 0.50)", W / 2 - 70, H - 8);
    }

    xEl.addEventListener("input", update);
    update();
  }

  // =========================================================================
  // 4. Piezoelectric Voltage Amp vs Charge Amp Cable Capacitance Lab (Ch 6)
  // =========================================================================
  function mountPiezoAmpSim(container) {
    container.innerHTML = `
      <div class="sim-card">
        <div class="sim-header">
          <div>
            <span class="badge badge-pri">第6章 必考大题</span>
            <h3>压电传感器前置放大器对比：电缆分布电容 C_c 的影响</h3>
            <p class="sim-sub">拖动电缆长度（分布电容 C_c），体验为什么长距离压电测量必须使用电荷放大器！</p>
          </div>
        </div>
        <div class="sim-controls sim-controls-4">
          <label class="sim-ctrl">
            <span>压电电荷 q：<strong id="s6-q-v">1000 pC</strong></span>
            <input type="range" id="s6-q" min="200" max="2000" step="100" value="1000">
          </label>
          <label class="sim-ctrl">
            <span>压电片电容 Cₐ：<strong id="s6-ca-v">500 pF</strong></span>
            <input type="range" id="s6-ca" min="200" max="2000" step="100" value="500">
          </label>
          <label class="sim-ctrl">
            <span>电缆电容 C_c (长度)：<strong id="s6-cc-v">1000 pF (≈10 m)</strong></span>
            <input type="range" id="s6-cc" min="0" max="5000" step="100" value="1000">
          </label>
          <label class="sim-ctrl">
            <span>电荷放大器 C_f：<strong id="s6-cf-v">1000 pF</strong></span>
            <input type="range" id="s6-cf" min="200" max="2000" step="100" value="1000">
          </label>
        </div>
        <div class="sim-metrics" id="s6-metrics"></div>
        <div class="sim-bars" id="s6-bars"></div>
      </div>
    `;

    const qEl = container.querySelector("#s6-q");
    const caEl = container.querySelector("#s6-ca");
    const ccEl = container.querySelector("#s6-cc");
    const cfEl = container.querySelector("#s6-cf");

    function update() {
      const q = parseFloat(qEl.value);   // pC
      const Ca = parseFloat(caEl.value); // pF
      const Cc = parseFloat(ccEl.value); // pF
      const Cf = parseFloat(cfEl.value); // pF
      const Ci = 50;                     // pF input cap
      const A = 10000;                   // open-loop gain

      container.querySelector("#s6-q-v").textContent = q + " pC";
      container.querySelector("#s6-ca-v").textContent = Ca + " pF";
      container.querySelector("#s6-cc-v").textContent = `${Cc} pF (≈ ${(Cc / 100).toFixed(0)} m 电缆)`;
      container.querySelector("#s6-cf-v").textContent = Cf + " pF";

      // Voltage amp (assume unity buffer gain for comparison with open-circuit)
      const uVolt0 = q / (Ca + Ci);             // zero cable V
      const uVolt = q / (Ca + Cc + Ci);         // with cable V
      const voltDropPct = ((uVolt0 - uVolt) / uVolt0) * 100;

      // Charge amp: |Uo| = A*q / (Ca + Cc + Ci + (1+A)*Cf)
      const uCharge0 = (A * q) / (Ca + Ci + (1 + A) * Cf);
      const uCharge = (A * q) / (Ca + Cc + Ci + (1 + A) * Cf);
      const chargeDropPct = ((uCharge0 - uCharge) / uCharge0) * 100;

      container.querySelector("#s6-metrics").innerHTML = `
        <div class="metric-pill metric-bad"><span>电压放大器输出 |Uᵢₘ|</span><strong>${uVolt.toFixed(3)} V (衰减 ${voltDropPct.toFixed(1)}%)</strong></div>
        <div class="metric-pill metric-good"><span>电荷放大器输出 |Uₒ|</span><strong>${uCharge.toFixed(4)} V (衰减 ${chargeDropPct.toFixed(3)}%)</strong></div>
        <div class="metric-pill"><span>电荷放大器理想值 q/C_f</span><strong>${(q / Cf).toFixed(4)} V</strong></div>
      `;

      const vPct = Math.min(100, (uVolt / Math.max(uVolt0, 0.01)) * 100);
      const cPct = Math.min(100, (uCharge / Math.max(uCharge0, 0.01)) * 100);
      container.querySelector("#s6-bars").innerHTML = `
        <div class="bar-row">
          <div class="bar-label"><span>电压放大器信号保持率（相对 0m 电缆）</span><strong>${vPct.toFixed(1)}%</strong></div>
          <div class="bar-track"><div class="bar-fill bar-danger" style="width:${vPct}%"></div></div>
        </div>
        <div class="bar-row">
          <div class="bar-label"><span>电荷放大器信号保持率（相对 0m 电缆，A=10⁴）</span><strong>${cPct.toFixed(3)}%</strong></div>
          <div class="bar-track"><div class="bar-fill bar-good" style="width:${cPct}%"></div></div>
        </div>
      `;
    }

    [qEl, caEl, ccEl, cfEl].forEach((el) => el.addEventListener("input", update));
    update();
  }

  // =========================================================================
  // 5. Thermocouple Cold-Junction Compensation Calculator (Ch 8)
  // =========================================================================
  function mountThermocoupleSim(container) {
    // Standard approximate Seebeck polynomials / lookup (mV vs °C, ref 0°C)
    const TYPES = {
      K: { name: "K型（镍铬-镍硅）", s: 0.041, range: "0~1300℃", fn: (t) => 0.03945 * t + 2.3e-6 * t * t - 1.5e-9 * t * t * t },
      E: { name: "E型（镍铬-铜镍）", s: 0.068, range: "0~800℃",  fn: (t) => 0.05867 * t + 4.5e-5 * t * t - 3.6e-8 * t * t * t },
      S: { name: "S型（铂铑10-铂）", s: 0.010, range: "0~1600℃", fn: (t) => 0.00540 * t + 1.25e-5 * t * t - 7.8e-9 * t * t * t },
      J: { name: "J型（铁-铜镍）",   s: 0.055, range: "0~750℃",  fn: (t) => 0.05038 * t + 1.2e-5 * t * t - 8.5e-9 * t * t * t }
    };

    container.innerHTML = `
      <div class="sim-card">
        <div class="sim-header">
          <div>
            <span class="badge badge-pri">第8章 计算必考</span>
            <h3>热电偶冷端补偿与中间温度定律演练器</h3>
            <p class="sim-sub">演练考场最经典计算题：$E_{AB}(T, 0) = E_{AB}(T, T_0) + E_{AB}(T_0, 0)$，彻底避开「直接加冷端温度」的易错陷阱！</p>
          </div>
          <div class="sim-presets" id="s8-types">
            <button class="btn-chip active" data-type="K">K型</button>
            <button class="btn-chip" data-type="E">E型</button>
            <button class="btn-chip" data-type="S">S型</button>
            <button class="btn-chip" data-type="J">J型</button>
          </div>
        </div>
        <div class="sim-controls">
          <label class="sim-ctrl">
            <span>被测真实工作端温度 T：<strong id="s8-t-v">500 ℃</strong></span>
            <input type="range" id="s8-t" min="50" max="1000" step="10" value="500">
          </label>
          <label class="sim-ctrl">
            <span>实际冷端（室温）T₀：<strong id="s8-t0-v">25 ℃</strong></span>
            <input type="range" id="s8-t0" min="0" max="60" step="1" value="25">
          </label>
        </div>
        <div class="sim-metrics" id="s8-metrics"></div>
        <div class="sim-insight" id="s8-insight"></div>
      </div>
    `;

    let typeKey = "K";
    const tEl = container.querySelector("#s8-t");
    const t0El = container.querySelector("#s8-t0");

    function invertE(fn, targetE) {
      let lo = 0, hi = 1400;
      for (let i = 0; i < 40; i++) {
        const mid = (lo + hi) / 2;
        if (fn(mid) < targetE) lo = mid; else hi = mid;
      }
      return (lo + hi) / 2;
    }

    function update() {
      const cfg = TYPES[typeKey];
      const T = parseFloat(tEl.value);
      const T0 = parseFloat(t0El.value);
      container.querySelector("#s8-t-v").textContent = T + " ℃";
      container.querySelector("#s8-t0-v").textContent = T0 + " ℃";

      const eT0 = cfg.fn(T0);
      const eT_true = cfg.fn(T);
      const eMeasured = eT_true - eT0; // What instrument sees when cold junction is T0
      const tUncomp = invertE(cfg.fn, eMeasured);
      const tWrongNaive = tUncomp + T0; // Common exam mistake!

      container.querySelector("#s8-metrics").innerHTML = `
        <div class="metric-pill"><span>仪表实测 E(T, T₀)</span><strong>${eMeasured.toFixed(3)} mV</strong></div>
        <div class="metric-pill"><span>冷端电势 E(T₀, 0)</span><strong>${eT0.toFixed(3)} mV</strong></div>
        <div class="metric-pill metric-good"><span>补偿后 E(T, 0)</span><strong>${eT_true.toFixed(3)} mV → ${T.toFixed(1)} ℃</strong></div>
        <div class="metric-pill metric-bad"><span>未补偿直接查表</span><strong>${tUncomp.toFixed(1)} ℃ (偏低 ${(T - tUncomp).toFixed(1)}℃)</strong></div>
        <div class="metric-pill metric-warn"><span>错误做法 (查表+T₀)</span><strong>${tWrongNaive.toFixed(1)} ℃ (误差 ${(tWrongNaive - T).toFixed(1)}℃)</strong></div>
      `;

      container.querySelector("#s8-insight").innerHTML = window.MathRender.renderRichText(
        `<strong>${cfg.name}（测温范围 ${cfg.range}）标准解题步骤：</strong><br/>` +
        `1. 查分度表得冷端电势 $E(${T0}^\\circ\\text{C}, 0^\\circ\\text{C}) = ${eT0.toFixed(3)}\\text{ mV}$；<br/>` +
        `2. 由<strong>中间温度定律</strong>：$E(T, 0) = E(T, T_0) + E(T_0, 0) = ${eMeasured.toFixed(3)} + ${eT0.toFixed(3)} = ${eT_true.toFixed(3)}\\text{ mV}$；<br/>` +
        `3. 用 ${eT_true.toFixed(3)} mV 反查分度表得精确温度 $T = ${T.toFixed(1)}^\\circ\\text{C}$。（注意：因热电特性非线性，绝不能用「${tUncomp.toFixed(1)} + ${T0} = ${tWrongNaive.toFixed(1)}℃」替代！）`
      );
    }

    tEl.addEventListener("input", update);
    t0El.addEventListener("input", update);
    container.querySelectorAll("#s8-types .btn-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        container.querySelectorAll("#s8-types .btn-chip").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        typeKey = btn.dataset.type;
        update();
      });
    });
    update();
  }

  // =========================================================================
  // 6. Measurement Error Analysis (3σ/Grubbs) & Least Squares Lab (Ch 1)
  // =========================================================================
  function mountMeasurementLab(container) {
    // Grubbs critical values G(n, alpha=0.05)
    const GRUBBS_005 = {
      3: 1.15, 4: 1.46, 5: 1.67, 6: 1.82, 7: 1.94, 8: 2.03, 9: 2.11, 10: 2.18,
      11: 2.23, 12: 2.29, 13: 2.33, 14: 2.37, 15: 2.41, 16: 2.44, 17: 2.47, 18: 2.50, 19: 2.53, 20: 2.56
    };

    container.innerHTML = `
      <div class="sim-card">
        <div class="sim-header">
          <div>
            <span class="badge badge-pri">第1章 计算必考</span>
            <h3>测量数据处理实验室（粗大误差剔除 & 最小二乘回归）</h3>
            <p class="sim-sub">内置教材原题数据！一键演练贝塞尔标准差、莱依达 3σ / 格拉布斯粗大误差剔除，以及一元线性回归拟合。</p>
          </div>
          <div class="sim-presets" id="s1-tabs">
            <button class="btn-chip active" data-tab="error">等精度测量与粗大误差</button>
            <button class="btn-chip" data-tab="lsq">最小二乘直线拟合</button>
          </div>
        </div>
        <div id="s1-error-pane">
          <div class="sim-input-row">
            <label>测量数据（空格或逗号分隔，默认载入教材习题1-6轴径15次数据）：</label>
            <textarea id="s1-data" rows="2">26.20, 26.20, 26.21, 26.23, 26.19, 26.22, 26.21, 26.19, 26.09, 26.22, 26.20, 26.21, 26.23, 26.21, 26.18</textarea>
            <div class="sim-btn-row">
              <button class="btn-primary-sm" id="s1-run-err">计算与判别</button>
              <button class="btn-chip" id="s1-load-ex6">载入习题1-6数据</button>
            </div>
          </div>
          <div class="sim-metrics" id="s1-err-metrics"></div>
          <div class="sim-insight" id="s1-err-detail"></div>
        </div>
        <div id="s1-lsq-pane" style="display:none;">
          <div class="sim-input-row">
            <label>输入 (x, y) 数据对（每行一对，默认载入教材习题1-9 $y=e^x$ 离散点）：</label>
            <textarea id="s1-xy" rows="3">0, 1
0.2, 1.221
0.4, 1.492
0.6, 1.822
0.8, 2.226
1.0, 2.718</textarea>
            <div class="sim-btn-row">
              <button class="btn-primary-sm" id="s1-run-lsq">执行最小二乘拟合</button>
              <button class="btn-chip" id="s1-load-ex9">载入习题1-9数据</button>
            </div>
          </div>
          <div class="sim-metrics" id="s1-lsq-metrics"></div>
          <div class="sim-canvas-box">
            <div class="sim-canvas-title">散点与最小二乘回归直线 y = a + bx</div>
            <canvas id="s1-lsq-cv"></canvas>
          </div>
        </div>
      </div>
    `;

    const errPane = container.querySelector("#s1-error-pane");
    const lsqPane = container.querySelector("#s1-lsq-pane");
    container.querySelectorAll("#s1-tabs .btn-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        container.querySelectorAll("#s1-tabs .btn-chip").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const isErr = btn.dataset.tab === "error";
        errPane.style.display = isErr ? "" : "none";
        lsqPane.style.display = isErr ? "none" : "";
        if (!isErr) runLsq();
      });
    });

    function stats(arr) {
      const n = arr.length;
      const mean = arr.reduce((a, b) => a + b, 0) / n;
      const res = arr.map((x) => x - mean);
      const ss = res.reduce((a, v) => a + v * v, 0);
      const sigma = Math.sqrt(ss / Math.max(1, n - 1));
      const sigmaMean = sigma / Math.sqrt(n);
      let maxIdx = 0;
      for (let i = 1; i < n; i++) if (Math.abs(res[i]) > Math.abs(res[maxIdx])) maxIdx = i;
      return { n, mean, res, sigma, sigmaMean, maxIdx, maxAbsV: Math.abs(res[maxIdx]) };
    }

    function runErr() {
      const nums = container.querySelector("#s1-data").value
        .split(/[\s,，;；]+/)
        .map(Number)
        .filter((v) => !Number.isNaN(v));
      if (nums.length < 3) {
        container.querySelector("#s1-err-detail").textContent = "请输入至少 3 个有效数字。";
        return;
      }
      const s1 = stats(nums);
      const gVal = s1.sigma > 0 ? s1.maxAbsV / s1.sigma : 0;
      const gCrit = GRUBBS_005[Math.min(20, Math.max(3, s1.n))] || 2.56;
      const isGrubbsOut = gVal > gCrit;
      const is3SigmaOut = s1.maxAbsV > 3 * s1.sigma;

      let cleaned = nums.slice();
      let removed = [];
      while (cleaned.length >= 4) {
        const sc = stats(cleaned);
        const gc = GRUBBS_005[Math.min(20, Math.max(3, sc.n))] || 2.56;
        if (sc.sigma > 0 && sc.maxAbsV / sc.sigma > gc) {
          removed.push({ val: cleaned[sc.maxIdx], g: sc.maxAbsV / sc.sigma, crit: gc });
          cleaned.splice(sc.maxIdx, 1);
        } else break;
      }
      const sf = stats(cleaned);

      container.querySelector("#s1-err-metrics").innerHTML = `
        <div class="metric-pill"><span>原始样本数 n</span><strong>${s1.n}</strong></div>
        <div class="metric-pill"><span>原始均值 / σ</span><strong>${s1.mean.toFixed(4)} / ${s1.sigma.toFixed(4)}</strong></div>
        <div class="metric-pill ${isGrubbsOut ? "metric-bad" : "metric-good"}"><span>格拉布斯 Gₘₐₓ (α=0.05)</span><strong>${gVal.toFixed(3)} ${isGrubbsOut ? ">" : "≤"} ${gCrit} (${isGrubbsOut ? "含粗大误差!" : "无坏值"})</strong></div>
        <div class="metric-pill ${is3SigmaOut ? "metric-bad" : "metric-good"}"><span>3σ 莱依达判别</span><strong>|vₘₐₓ|=${s1.maxAbsV.toFixed(4)} ${is3SigmaOut ? ">" : "≤"} 3σ=${(3 * s1.sigma).toFixed(4)}</strong></div>
        <div class="metric-pill metric-good"><span>剔除后最终结果</span><strong>${sf.mean.toFixed(4)} ± ${sf.sigmaMean.toFixed(4)} (n=${sf.n})</strong></div>
      `;

      const remText = removed.length
        ? `检测到可疑粗大误差值：<strong>${removed.map((r) => `${r.val} (G=${r.g.toFixed(3)} > ${r.crit})`).join("、")}</strong>，剔除后剩余 ${sf.n} 个有效数据，重新计算得 $\\bar{x} = ${sf.mean.toFixed(4)}$，单次标准差 $\\sigma = ${sf.sigma.toFixed(4)}$，算术平均值标准差 $\\sigma_{\\bar{x}} = ${sf.sigmaMean.toFixed(4)}$。`
        : `所有数据均通过格拉布斯准则（α=0.05）检验，无粗大误差。最终结果：$${sf.mean.toFixed(4)} \\pm ${sf.sigmaMean.toFixed(4)}$。`;
      container.querySelector("#s1-err-detail").innerHTML = window.MathRender.renderRichText(remText);
    }

    function runLsq() {
      const lines = container.querySelector("#s1-xy").value.trim().split(/\n+/);
      const pts = [];
      lines.forEach((ln) => {
        const parts = ln.trim().split(/[\s,，;]+/).map(Number);
        if (parts.length >= 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
          pts.push({ x: parts[0], y: parts[1] });
        }
      });
      if (pts.length < 2) return;
      const n = pts.length;
      const sx = pts.reduce((a, p) => a + p.x, 0);
      const sy = pts.reduce((a, p) => a + p.y, 0);
      const sxx = pts.reduce((a, p) => a + p.x * p.x, 0);
      const syy = pts.reduce((a, p) => a + p.y * p.y, 0);
      const sxy = pts.reduce((a, p) => a + p.x * p.y, 0);
      const b = (n * sxy - sx * sy) / (n * sxx - sx * sx);
      const a = (sy - b * sx) / n;
      const r = (n * sxy - sx * sy) / Math.sqrt((n * sxx - sx * sx) * (n * syy - sy * sy));
      const sse = pts.reduce((acc, p) => acc + Math.pow(p.y - (a + b * p.x), 2), 0);

      container.querySelector("#s1-lsq-metrics").innerHTML = `
        <div class="metric-pill metric-good"><span>回归方程 y = a + bx</span><strong>y = ${a.toFixed(4)} + ${b.toFixed(4)}x</strong></div>
        <div class="metric-pill"><span>相关系数 r</span><strong>${r.toFixed(5)}</strong></div>
        <div class="metric-pill"><span>残差平方和 ∑vᵢ²</span><strong>${sse.toFixed(5)}</strong></div>
      `;

      const cv = container.querySelector("#s1-lsq-cv");
      const W = 620, H = 220, pad = { l: 48, r: 22, t: 18, b: 32 };
      const ctx = setupHiDpiCanvas(cv, W, H);
      ctx.clearRect(0, 0, W, H);
      const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
      const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
      const minX = Math.min(...xs), maxX = Math.max(...xs);
      const minY = Math.min(...ys, a + b * minX, a + b * maxX);
      const maxY = Math.max(...ys, a + b * minX, a + b * maxX);
      const rx = Math.max(maxX - minX, 1e-6), ry = Math.max(maxY - minY, 1e-6);
      const mapX = (x) => pad.l + ((x - minX) / rx) * pw * 0.92 + pw * 0.04;
      const mapY = (y) => pad.t + ph * (1 - ((y - minY) / ry) * 0.88 - 0.06);

      const ink = getCssVar("--text", "#0f172a");
      const pri = getCssVar("--primary", "#2563eb");
      const acc = getCssVar("--accent", "#0d9488");
      const danger = getCssVar("--danger", "#dc2626");

      ctx.strokeStyle = ink; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(pad.l, pad.t); ctx.lineTo(pad.l, H - pad.b); ctx.lineTo(W - pad.r, H - pad.b); ctx.stroke();

      // Fitted line
      ctx.strokeStyle = pri; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(mapX(minX), mapY(a + b * minX));
      ctx.lineTo(mapX(maxX), mapY(a + b * maxX));
      ctx.stroke();

      // Residuals & points
      pts.forEach((p) => {
        const px = mapX(p.x), py = mapY(p.y), pyHat = mapY(a + b * p.x);
        ctx.strokeStyle = danger; ctx.lineWidth = 1.2; ctx.setLineDash([3, 2]);
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, pyHat); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill();
      });
    }

    container.querySelector("#s1-run-err").addEventListener("click", runErr);
    container.querySelector("#s1-load-ex6").addEventListener("click", () => {
      container.querySelector("#s1-data").value = "26.20, 26.20, 26.21, 26.23, 26.19, 26.22, 26.21, 26.19, 26.09, 26.22, 26.20, 26.21, 26.23, 26.21, 26.18";
      runErr();
    });
    container.querySelector("#s1-run-lsq").addEventListener("click", runLsq);
    container.querySelector("#s1-load-ex9").addEventListener("click", () => {
      container.querySelector("#s1-xy").value = "0, 1\n0.2, 1.221\n0.4, 1.492\n0.6, 1.822\n0.8, 2.226\n1.0, 2.718";
      runLsq();
    });
    runErr();
  }

  window.Simulators = {
    mountAll(root) {
      root.innerHTML = `
        <div class="view-hero">
          <h2>交互式原理实验室</h2>
          <p>拖动滑块实时改变关键物理与电路参数，把传感器考试中最难懂、最爱考计算与画图的 6 大核心模型直观吃透！</p>
        </div>
        <div class="sim-stack">
          <div id="sim-slot-2"></div>
          <div id="sim-slot-3"></div>
          <div id="sim-slot-5"></div>
          <div id="sim-slot-6"></div>
          <div id="sim-slot-8"></div>
          <div id="sim-slot-1"></div>
        </div>
      `;
      mountSecondOrderSim(root.querySelector("#sim-slot-2"));
      mountWheatstoneSim(root.querySelector("#sim-slot-3"));
      mountCapacitiveSim(root.querySelector("#sim-slot-5"));
      mountPiezoAmpSim(root.querySelector("#sim-slot-6"));
      mountThermocoupleSim(root.querySelector("#sim-slot-8"));
      mountMeasurementLab(root.querySelector("#sim-slot-1"));
    }
  };
})();
