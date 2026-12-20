/**
 * Publication-grade theme-aware engineering SVG diagrams for
 * 《智能检测技术与传感器（第二版）》 (All 14 chapters).
 */
(function () {
  "use strict";

  const SVG_DEFS = `
    <defs>
      <marker id="arr" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="var(--svg-ink)"/>
      </marker>
      <marker id="arr-pri" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="var(--primary)"/>
      </marker>
      <marker id="arr-acc" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="var(--accent)"/>
      </marker>
      <marker id="arr-warn" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="var(--amber)"/>
      </marker>
    </defs>
  `;

  function wrap(w, h, inner) {
    return `<svg class="tech-svg" viewBox="0 0 ${w} ${h}" width="100%" role="img" xmlns="http://www.w3.org/2000/svg">${SVG_DEFS}${inner}</svg>`;
  }

  const DIAGRAMS = {
    // ===== 绪论 =====
    "test-system-block": () => wrap(680, 140, `
      <line x1="15" y1="68" x2="88" y2="68" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <text x="50" y="56" text-anchor="middle" class="st-sm">被测信号</text>
      <rect x="92" y="40" width="120" height="56" rx="8" class="sb-pri"/>
      <text x="152" y="65" text-anchor="middle" class="st-b">传感器</text>
      <text x="152" y="83" text-anchor="middle" class="st-xs">非电量→电量</text>
      <line x1="212" y1="68" x2="262" y2="68" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <rect x="266" y="34" width="186" height="68" rx="8" class="sb-acc"/>
      <text x="359" y="62" text-anchor="middle" class="st-b">信号调理电路</text>
      <text x="359" y="82" text-anchor="middle" class="st-xs">(放大 / 滤波 / 调制解调 / 信息处理)</text>
      <line x1="452" y1="68" x2="500" y2="68" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <rect x="504" y="40" width="112" height="56" rx="8" class="sb-neu"/>
      <text x="560" y="65" text-anchor="middle" class="st-b">显示记录仪器</text>
      <text x="560" y="83" text-anchor="middle" class="st-xs">输出 / 控制执行</text>
      <line x1="616" y1="54" x2="665" y2="38" stroke="var(--svg-ink)" stroke-width="1.6" marker-end="url(#arr)"/>
      <text x="645" y="28" text-anchor="middle" class="st-xs">观察者</text>
      <line x1="616" y1="82" x2="665" y2="98" stroke="var(--svg-ink)" stroke-width="1.6" marker-end="url(#arr)"/>
      <text x="644" y="116" text-anchor="middle" class="st-xs">应用对象</text>
    `),

    "info-pillars": () => wrap(640, 175, `
      <rect x="30" y="25" width="160" height="82" rx="10" class="sb-pri"/>
      <text x="110" y="54" text-anchor="middle" class="st-b">传感器技术</text>
      <text x="110" y="75" text-anchor="middle" class="st-sm">信息的获取 / 采集</text>
      <text x="110" y="95" text-anchor="middle" class="st-xs">（感觉器官 / 神经触角）</text>
      <line x1="190" y1="66" x2="236" y2="66" stroke="var(--primary)" stroke-width="2.2" marker-end="url(#arr-pri)"/>
      <rect x="240" y="25" width="160" height="82" rx="10" class="sb-acc"/>
      <text x="320" y="54" text-anchor="middle" class="st-b">通信技术</text>
      <text x="320" y="75" text-anchor="middle" class="st-sm">信息的互联 / 传输</text>
      <text x="320" y="95" text-anchor="middle" class="st-xs">（神经网络通道）</text>
      <line x1="400" y1="66" x2="446" y2="66" stroke="var(--accent)" stroke-width="2.2" marker-end="url(#arr-acc)"/>
      <rect x="450" y="25" width="160" height="82" rx="10" class="sb-amb"/>
      <text x="530" y="54" text-anchor="middle" class="st-b">计算机技术</text>
      <text x="530" y="75" text-anchor="middle" class="st-sm">信息的处理 / 利用</text>
      <text x="530" y="95" text-anchor="middle" class="st-xs">（大脑分析决策）</text>
      <rect x="110" y="128" width="420" height="32" rx="6" class="sb-neu"/>
      <text x="320" y="149" text-anchor="middle" class="st-sm">信息产业三大支柱：采集 → 传输 → 处理</text>
    `),

    // ===== 第1章 测量概论 =====
    "normal-distribution-3sigma": () => wrap(620, 225, `
      <!-- Axes -->
      <line x1="40" y1="180" x2="585" y2="180" stroke="var(--svg-ink)" stroke-width="1.8" marker-end="url(#arr)"/>
      <line x1="310" y1="195" x2="310" y2="20" stroke="var(--svg-ink)" stroke-width="1.6" marker-end="url(#arr)"/>
      <text x="580" y="198" class="st-sm">δ</text>
      <text x="320" y="28" class="st-sm">f(δ)</text>
      <!-- Shaded ±1σ -->
      <path d="M 240,180 L 240,94 C 265,64 286,44 310,44 C 334,44 355,64 380,94 L 380,180 Z" fill="var(--primary)" opacity="0.22"/>
      <!-- Shaded ±2σ -->
      <path d="M 170,180 L 170,162 C 195,152 218,125 240,94 L 240,180 Z" fill="var(--accent)" opacity="0.18"/>
      <path d="M 380,180 L 380,94 C 402,125 425,152 450,162 L 450,180 Z" fill="var(--accent)" opacity="0.18"/>
      <!-- Bell curve -->
      <path d="M 65,179 C 110,178 140,174 170,162 C 202,148 220,122 240,94 C 264,62 286,44 310,44 C 334,44 356,62 380,94 C 400,122 418,148 450,162 C 480,174 510,178 555,179" fill="none" stroke="var(--primary)" stroke-width="2.6"/>
      <!-- Vertical guides -->
      <line x1="240" y1="94" x2="240" y2="180" stroke="var(--primary)" stroke-dasharray="4 3"/>
      <line x1="380" y1="94" x2="380" y2="180" stroke="var(--primary)" stroke-dasharray="4 3"/>
      <line x1="170" y1="162" x2="170" y2="180" stroke="var(--accent)" stroke-dasharray="4 3"/>
      <line x1="450" y1="162" x2="450" y2="180" stroke="var(--accent)" stroke-dasharray="4 3"/>
      <line x1="100" y1="177" x2="100" y2="184" stroke="var(--danger)" stroke-width="2"/>
      <line x1="520" y1="177" x2="520" y2="184" stroke="var(--danger)" stroke-width="2"/>
      <!-- Labels -->
      <text x="100" y="198" text-anchor="middle" class="st-xs" fill="var(--danger)">-3σ</text>
      <text x="170" y="198" text-anchor="middle" class="st-xs">-2σ</text>
      <text x="240" y="198" text-anchor="middle" class="st-xs">-σ</text>
      <text x="310" y="198" text-anchor="middle" class="st-xs">0</text>
      <text x="380" y="198" text-anchor="middle" class="st-xs">+σ</text>
      <text x="450" y="198" text-anchor="middle" class="st-xs">+2σ</text>
      <text x="520" y="198" text-anchor="middle" class="st-xs" fill="var(--danger)">+3σ</text>
      <!-- Probability annotations -->
      <text x="310" y="128" text-anchor="middle" class="st-b" fill="var(--primary)">68.27%</text>
      <text x="310" y="146" text-anchor="middle" class="st-xs">±1σ</text>
      <line x1="172" y1="166" x2="448" y2="166" stroke="var(--accent)" stroke-width="1.3" marker-start="url(#arr-acc)" marker-end="url(#arr-acc)"/>
      <text x="498" y="138" text-anchor="middle" class="st-xs" fill="var(--accent)">±2σ: 95.45%</text>
      <text x="505" y="156" text-anchor="middle" class="st-xs" fill="var(--danger)">±3σ: 99.73% (3σ准则)</text>
      <text x="112" y="54" class="st-xs">四大特征：</text>
      <text x="112" y="72" class="st-xs">单峰性 · 对称性</text>
      <text x="112" y="88" class="st-xs">有界性 · 抵偿性</text>
    `),

    "least-squares-fit": () => wrap(560, 210, `
      <line x1="55" y1="175" x2="510" y2="175" stroke="var(--svg-ink)" stroke-width="1.8" marker-end="url(#arr)"/>
      <line x1="55" y1="175" x2="55" y2="20" stroke="var(--svg-ink)" stroke-width="1.8" marker-end="url(#arr)"/>
      <text x="512" y="190" class="st-sm">x</text>
      <text x="36" y="28" class="st-sm">y</text>
      <!-- Regression line -->
      <line x1="75" y1="158" x2="475" y2="38" stroke="var(--primary)" stroke-width="2.5"/>
      <text x="442" y="34" class="st-b" fill="var(--primary)">y = a + bx</text>
      <!-- Sample points & residuals -->
      <line x1="130" y1="141" x2="130" y2="122" stroke="var(--danger)" stroke-width="1.6" stroke-dasharray="3 2"/>
      <circle cx="130" cy="122" r="4.5" fill="var(--accent)"/>
      <line x1="205" y1="119" x2="205" y2="140" stroke="var(--danger)" stroke-width="1.6" stroke-dasharray="3 2"/>
      <circle cx="205" cy="140" r="4.5" fill="var(--accent)"/>
      <line x1="285" y1="95" x2="285" y2="72" stroke="var(--danger)" stroke-width="1.6" stroke-dasharray="3 2"/>
      <circle cx="285" cy="72" r="4.5" fill="var(--accent)"/>
      <text x="296" y="84" class="st-xs" fill="var(--danger)">残差 vᵢ</text>
      <line x1="360" y1="72" x2="360" y2="92" stroke="var(--danger)" stroke-width="1.6" stroke-dasharray="3 2"/>
      <circle cx="360" cy="92" r="4.5" fill="var(--accent)"/>
      <line x1="435" y1="50" x2="435" y2="38" stroke="var(--danger)" stroke-width="1.6" stroke-dasharray="3 2"/>
      <circle cx="435" cy="38" r="4.5" fill="var(--accent)"/>
      <rect x="295" y="128" width="195" height="36" rx="6" class="sb-amb"/>
      <text x="392" y="150" text-anchor="middle" class="st-xs">目标：使 ∑vᵢ² = ∑(yᵢ - a - bxᵢ)² 最小</text>
    `),

    // ===== 第2章 传感器理论基础 =====
    "sensor-composition": () => wrap(680, 145, `
      <rect x="85" y="20" width="490" height="106" rx="12" fill="none" stroke="var(--primary)" stroke-width="1.8" stroke-dasharray="6 4"/>
      <text x="330" y="38" text-anchor="middle" class="st-sm" fill="var(--primary)">传感器（Transducer / Sensor）</text>
      <line x1="12" y1="78" x2="100" y2="78" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <text x="50" y="66" text-anchor="middle" class="st-xs">被测量</text>
      <rect x="104" y="52" width="120" height="52" rx="8" class="sb-pri"/>
      <text x="164" y="75" text-anchor="middle" class="st-b">敏感元件</text>
      <text x="164" y="93" text-anchor="middle" class="st-xs">直接感受被测量</text>
      <line x1="224" y1="78" x2="262" y2="78" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <rect x="266" y="52" width="124" height="52" rx="8" class="sb-acc"/>
      <text x="328" y="75" text-anchor="middle" class="st-b">转换元件</text>
      <text x="328" y="93" text-anchor="middle" class="st-xs">转换为电参量/电量</text>
      <line x1="390" y1="78" x2="428" y2="78" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <rect x="432" y="52" width="128" height="52" rx="8" class="sb-amb"/>
      <text x="496" y="75" text-anchor="middle" class="st-b">转换/测量电路</text>
      <text x="496" y="93" text-anchor="middle" class="st-xs">输出标准电信号</text>
      <line x1="560" y1="78" x2="650" y2="78" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <text x="625" y="66" text-anchor="middle" class="st-xs">电量输出</text>
      <text x="496" y="138" text-anchor="middle" class="st-xs">↑ 辅助电源（有源型可省）</text>
    `),

    "static-linearity-hysteresis": () => wrap(660, 220, `
      <!-- Left: Linearity -->
      <line x1="45" y1="185" x2="295" y2="185" stroke="var(--svg-ink)" stroke-width="1.6" marker-end="url(#arr)"/>
      <line x1="45" y1="185" x2="45" y2="22" stroke="var(--svg-ink)" stroke-width="1.6" marker-end="url(#arr)"/>
      <text x="292" y="200" class="st-xs">输入 x</text>
      <text x="28" y="28" class="st-xs">y</text>
      <line x1="55" y1="175" x2="270" y2="40" stroke="var(--primary)" stroke-width="1.8" stroke-dasharray="5 4"/>
      <path d="M 55,175 Q 155,75 270,40" fill="none" stroke="var(--accent)" stroke-width="2.5"/>
      <line x1="160" y1="109" x2="160" y2="91" stroke="var(--danger)" stroke-width="2"/>
      <text x="182" y="114" class="st-xs" fill="var(--danger)">ΔYₘₐₓ</text>
      <text x="165" y="208" text-anchor="middle" class="st-b">线性度 e_L = ±(ΔYₘₐₓ / Y_FS)×100%</text>
      <!-- Right: Hysteresis -->
      <line x1="365" y1="185" x2="620" y2="185" stroke="var(--svg-ink)" stroke-width="1.6" marker-end="url(#arr)"/>
      <line x1="365" y1="185" x2="365" y2="22" stroke="var(--svg-ink)" stroke-width="1.6" marker-end="url(#arr)"/>
      <text x="615" y="200" class="st-xs">输入 x</text>
      <text x="348" y="28" class="st-xs">y</text>
      <path d="M 380,172 C 445,155 515,108 590,40" fill="none" stroke="var(--primary)" stroke-width="2.2"/>
      <path d="M 380,172 C 445,112 515,65 590,40" fill="none" stroke="var(--amber)" stroke-width="2.2"/>
      <line x1="485" y1="90" x2="485" y2="128" stroke="var(--danger)" stroke-width="2"/>
      <text x="502" y="113" class="st-xs" fill="var(--danger)">ΔHₘₐₓ</text>
      <text x="425" y="160" class="st-xs" fill="var(--primary)">正行程 ↑</text>
      <text x="445" y="82" class="st-xs" fill="var(--amber)">反行程 ↓</text>
      <text x="495" y="208" text-anchor="middle" class="st-b">迟滞 e_H = ±(ΔHₘₐₓ / Y_FS)×100%</text>
    `),

    "second-order-step": () => wrap(620, 225, `
      <line x1="55" y1="185" x2="585" y2="185" stroke="var(--svg-ink)" stroke-width="1.6" marker-end="url(#arr)"/>
      <line x1="55" y1="185" x2="55" y2="20" stroke="var(--svg-ink)" stroke-width="1.6" marker-end="url(#arr)"/>
      <text x="580" y="202" class="st-xs">ωₙt</text>
      <text x="25" y="26" class="st-xs">y(t)</text>
      <line x1="55" y1="90" x2="565" y2="90" stroke="var(--svg-muted)" stroke-dasharray="5 4"/>
      <text x="34" y="94" class="st-xs">1.0</text>
      <!-- xi=0.2 underdamped -->
      <path d="M 55,185 C 95,185 118,32 148,38 C 178,44 195,122 225,118 C 255,114 275,72 310,76 C 345,80 375,98 425,92 C 475,88 525,90 560,90" fill="none" stroke="var(--danger)" stroke-width="2"/>
      <!-- xi=0.7 optimal -->
      <path d="M 55,185 C 110,185 145,84 190,85 C 235,86 270,90 560,90" fill="none" stroke="var(--accent)" stroke-width="2.8"/>
      <!-- xi=1.0 critical -->
      <path d="M 55,185 C 125,185 170,108 265,93 C 340,90 450,90 560,90" fill="none" stroke="var(--primary)" stroke-width="2"/>
      <!-- xi=1.5 overdamped -->
      <path d="M 55,185 C 145,185 210,136 335,105 C 430,94 500,91 560,90" fill="none" stroke="var(--amber)" stroke-width="2" stroke-dasharray="6 3"/>
      <!-- Legend -->
      <text x="158" y="34" class="st-xs" fill="var(--danger)">ξ=0.2 (超调大、振荡久)</text>
      <text x="208" y="72" class="st-b" fill="var(--accent)">ξ=0.6~0.7 (工程最佳阻尼比!)</text>
      <text x="308" y="114" class="st-xs" fill="var(--primary)">ξ=1.0 (临界阻尼)</text>
      <text x="380" y="138" class="st-xs" fill="var(--amber)">ξ=1.5 (过阻尼，响应慢)</text>
    `),

    "second-order-freq": () => wrap(620, 215, `
      <line x1="55" y1="175" x2="570" y2="175" stroke="var(--svg-ink)" stroke-width="1.6" marker-end="url(#arr)"/>
      <line x1="55" y1="175" x2="55" y2="20" stroke="var(--svg-ink)" stroke-width="1.6" marker-end="url(#arr)"/>
      <text x="550" y="194" class="st-xs">ω / ωₙ</text>
      <text x="22" y="28" class="st-xs">A(ω)</text>
      <line x1="250" y1="175" x2="250" y2="30" stroke="var(--svg-muted)" stroke-dasharray="4 3"/>
      <text x="250" y="194" text-anchor="middle" class="st-xs">1.0 (ω=ωₙ)</text>
      <line x1="55" y1="115" x2="550" y2="115" stroke="var(--svg-muted)" stroke-dasharray="4 3"/>
      <text x="35" y="119" class="st-xs">1.0</text>
      <!-- xi=0.2 resonant peak -->
      <path d="M 55,115 C 145,112 208,95 245,32 C 272,88 320,148 545,168" fill="none" stroke="var(--danger)" stroke-width="2"/>
      <!-- xi=0.7 flat -->
      <path d="M 55,115 C 145,115 205,116 250,132 C 310,154 410,166 545,171" fill="none" stroke="var(--accent)" stroke-width="2.8"/>
      <!-- xi=1.0 -->
      <path d="M 55,115 C 125,118 195,132 250,145 C 330,162 430,170 545,173" fill="none" stroke="var(--primary)" stroke-width="2"/>
      <rect x="56" y="106" width="110" height="18" fill="var(--accent)" opacity="0.18"/>
      <text x="112" y="100" text-anchor="middle" class="st-xs" fill="var(--accent)">平坦工作频带</text>
      <text x="265" y="42" class="st-xs" fill="var(--danger)">ξ=0.2 (共振峰高)</text>
      <text x="335" y="128" class="st-b" fill="var(--accent)">ξ=0.7 (最宽平坦幅频段)</text>
      <text x="345" y="152" class="st-xs" fill="var(--primary)">ξ=1.0 (幅值衰减较早)</text>
    `),

    // ===== 第3章 应变式传感器 =====
    "strain-gauge-structure": () => wrap(620, 185, `
      <!-- Base substrate -->
      <rect x="55" y="25" width="320" height="130" rx="10" class="sb-neu"/>
      <!-- Sensitive grid -->
      <path d="M 95,52 L 310,52 A 9,9 0 0 1 310,70 L 125,70 A 9,9 0 0 0 125,88 L 310,88 A 9,9 0 0 1 310,106 L 125,106 A 9,9 0 0 0 125,124 L 310,124" fill="none" stroke="var(--primary)" stroke-width="3"/>
      <!-- Leads -->
      <line x1="95" y1="52" x2="25" y2="52" stroke="var(--amber)" stroke-width="3"/>
      <line x1="310" y1="124" x2="400" y2="124" stroke="var(--amber)" stroke-width="3"/>
      <!-- Transverse end highlight -->
      <rect x="304" y="44" width="22" height="86" rx="4" fill="var(--danger)" opacity="0.22" stroke="var(--danger)" stroke-dasharray="3 2"/>
      <line x1="330" y1="68" x2="420" y2="52" stroke="var(--danger)" stroke-width="1.5" marker-end="url(#arr)"/>
      <text x="428" y="48" class="st-b" fill="var(--danger)">圆弧端横向效应</text>
      <text x="428" y="66" class="st-xs">纵向受拉(+ε)时，横向受压(-με)</text>
      <text x="428" y="84" class="st-xs">导致灵敏度 K &lt; K₀</text>
      <text x="428" y="106" class="st-xs" fill="var(--accent)">减小措施：采用箔式应变片</text>
      <text x="428" y="122" class="st-xs" fill="var(--accent)">(端部加宽变粗，减小横向电阻)</text>
      <!-- Labels -->
      <text x="215" y="172" text-anchor="middle" class="st-xs">← 标距 l（纵栅） →  |  基底 + 敏感栅 + 覆盖层 + 粘结剂 + 引出线</text>
    `),

    "wheatstone-dc-bridge": () => wrap(640, 210, `
      <!-- Diamond bridge -->
      <line x1="175" y1="30" x2="90" y2="105" stroke="var(--svg-ink)" stroke-width="2"/>
      <line x1="175" y1="30" x2="260" y2="105" stroke="var(--svg-ink)" stroke-width="2"/>
      <line x1="90" y1="105" x2="175" y2="180" stroke="var(--svg-ink)" stroke-width="2"/>
      <line x1="260" y1="105" x2="175" y2="180" stroke="var(--svg-ink)" stroke-width="2"/>
      <!-- Resistors -->
      <rect x="115" y="54" width="34" height="16" rx="3" transform="rotate(-41 132 62)" class="sb-pri"/>
      <text x="104" y="56" class="st-b" fill="var(--primary)">R₁</text>
      <rect x="200" y="54" width="34" height="16" rx="3" transform="rotate(41 217 62)" class="sb-acc"/>
      <text x="242" y="56" class="st-b" fill="var(--accent)">R₂</text>
      <rect x="200" y="138" width="34" height="16" rx="3" transform="rotate(-41 217 146)" class="sb-pri"/>
      <text x="242" y="160" class="st-b" fill="var(--primary)">R₃</text>
      <rect x="115" y="138" width="34" height="16" rx="3" transform="rotate(41 132 146)" class="sb-acc"/>
      <text x="104" y="160" class="st-b" fill="var(--accent)">R₄</text>
      <!-- Supply & output -->
      <circle cx="175" cy="30" r="4" fill="var(--svg-ink)"/><text x="175" y="19" text-anchor="middle" class="st-sm">+U (电源)</text>
      <circle cx="175" cy="180" r="4" fill="var(--svg-ink)"/><text x="175" y="198" text-anchor="middle" class="st-sm">GND</text>
      <circle cx="90" cy="105" r="4" fill="var(--danger)"/>
      <circle cx="260" cy="105" r="4" fill="var(--danger)"/>
      <line x1="90" y1="105" x2="260" y2="105" stroke="var(--danger)" stroke-width="1.6" stroke-dasharray="4 3"/>
      <rect x="148" y="92" width="54" height="26" rx="5" class="sb-amb"/>
      <text x="175" y="109" text-anchor="middle" class="st-b" fill="var(--danger)">Uₒ</text>
      <!-- Summary box right -->
      <rect x="315" y="24" width="305" height="162" rx="10" class="sb-neu"/>
      <text x="332" y="48" class="st-b">直流电桥平衡条件：R₁R₃ = R₂R₄</text>
      <text x="332" y="76" class="st-sm" fill="var(--primary)">● 单臂电桥：Uₒ ≈ (1/4)U·(ΔR/R)  [有非线性]</text>
      <text x="332" y="106" class="st-sm" fill="var(--accent)">● 半桥差动：Uₒ = (1/2)U·(ΔR/R)  [灵敏度×2，线性]</text>
      <text x="332" y="136" class="st-sm" fill="var(--amber)">● 全桥差动：Uₒ = U·(ΔR/R)       [灵敏度×4，线性]</text>
      <text x="332" y="166" class="st-xs">规律：相邻桥臂变化同号相减、异号相加（自动温补！）</text>
    `),

    // ===== 第4章 电感式传感器 =====
    "inductive-diff-gap": () => wrap(620, 185, `
      <!-- Upper core -->
      <path d="M 95,28 L 235,28 L 235,66 L 205,66 L 205,46 L 125,46 L 125,66 L 95,66 Z" class="sb-neu"/>
      <rect x="142" y="20" width="46" height="32" rx="4" class="sb-pri"/>
      <text x="165" y="40" text-anchor="middle" class="st-xs">线圈 L₁</text>
      <!-- Armature -->
      <rect x="85" y="84" width="160" height="18" rx="3" class="sb-amb"/>
      <text x="165" y="97" text-anchor="middle" class="st-xs">衔铁（位移 ±Δδ）</text>
      <line x1="255" y1="74" x2="255" y2="112" stroke="var(--danger)" stroke-width="2" marker-start="url(#arr)" marker-end="url(#arr)"/>
      <text x="275" y="97" class="st-xs" fill="var(--danger)">Δδ</text>
      <!-- Lower core -->
      <path d="M 95,120 L 125,120 L 125,140 L 205,140 L 205,120 L 235,120 L 235,158 L 95,158 Z" class="sb-neu"/>
      <rect x="142" y="134" width="46" height="32" rx="4" class="sb-acc"/>
      <text x="165" y="154" text-anchor="middle" class="st-xs">线圈 L₂</text>
      <text x="58" y="79" class="st-xs">δ₀-Δδ</text>
      <text x="58" y="116" class="st-xs">δ₀+Δδ</text>
      <!-- Right properties -->
      <rect x="330" y="28" width="265" height="130" rx="10" class="sb-neu"/>
      <text x="348" y="54" class="st-b">差动变隙式自感传感器优势</text>
      <text x="348" y="82" class="st-sm" fill="var(--primary)">① 灵敏度提高 1 倍：ΔL/L₀ ≈ 2(Δδ/δ₀)</text>
      <text x="348" y="108" class="st-sm" fill="var(--accent)">② 消除偶次非线性项，线性度大幅提升</text>
      <text x="348" y="134" class="st-sm" fill="var(--amber)">③ 抵消温度、电源波动与电磁吸力影响</text>
    `),

    "lvdt-structure": () => wrap(650, 195, `
      <!-- Left: LVDT structure -->
      <rect x="40" y="38" width="66" height="36" rx="4" class="sb-acc"/>
      <text x="73" y="60" text-anchor="middle" class="st-xs">次级 W₂ₐ</text>
      <rect x="112" y="38" width="66" height="36" rx="4" class="sb-pri"/>
      <text x="145" y="60" text-anchor="middle" class="st-xs">初级 W₁</text>
      <rect x="184" y="38" width="66" height="36" rx="4" class="sb-acc"/>
      <text x="217" y="60" text-anchor="middle" class="st-xs">次级 W₂b</text>
      <!-- Iron core -->
      <rect x="98" y="88" width="94" height="20" rx="4" class="sb-amb"/>
      <text x="145" y="102" text-anchor="middle" class="st-xs">活动铁芯 x</text>
      <line x1="115" y1="124" x2="175" y2="124" stroke="var(--danger)" stroke-width="1.8" marker-start="url(#arr)" marker-end="url(#arr)"/>
      <text x="145" y="144" text-anchor="middle" class="st-xs">次级反向串联：Uₒ = e₂ₐ - e₂b</text>
      <text x="145" y="164" text-anchor="middle" class="st-xs" fill="var(--primary)">需配合相敏检波电路判别位移方向</text>
      <!-- Right: V-shaped curve -->
      <line x1="350" y1="158" x2="615" y2="158" stroke="var(--svg-ink)" stroke-width="1.6" marker-end="url(#arr)"/>
      <line x1="480" y1="175" x2="480" y2="24" stroke="var(--svg-ink)" stroke-width="1.6" marker-end="url(#arr)"/>
      <text x="608" y="174" class="st-xs">位移 x</text>
      <text x="492" y="32" class="st-xs">|Uₒ|</text>
      <path d="M 370,45 L 468,142 Q 480,152 492,142 L 590,45" fill="none" stroke="var(--primary)" stroke-width="2.4"/>
      <line x1="370" y1="170" x2="590" y2="45" stroke="var(--accent)" stroke-width="1.8" stroke-dasharray="5 3"/>
      <circle cx="480" cy="146" r="3.5" fill="var(--danger)"/>
      <text x="530" y="145" class="st-xs" fill="var(--danger)">零点残余电压 U₀≠0</text>
      <text x="540" y="92" class="st-xs" fill="var(--accent)">相敏检波后线性输出</text>
    `),

    "eddy-current-principle": () => wrap(620, 175, `
      <!-- Coil -->
      <rect x="75" y="34" width="110" height="44" rx="6" class="sb-pri"/>
      <text x="130" y="54" text-anchor="middle" class="st-b">高频激励线圈</text>
      <text x="130" y="70" text-anchor="middle" class="st-xs">i₁ (高频交变电流)</text>
      <!-- Magnetic field lines -->
      <path d="M 95,78 C 85,98 85,108 100,115" fill="none" stroke="var(--primary)" stroke-dasharray="3 2"/>
      <path d="M 165,78 C 175,98 175,108 160,115" fill="none" stroke="var(--primary)" stroke-dasharray="3 2"/>
      <text x="208" y="98" class="st-xs">距离 x</text>
      <line x1="196" y1="78" x2="196" y2="112" stroke="var(--danger)" stroke-width="1.6" marker-start="url(#arr)" marker-end="url(#arr)"/>
      <!-- Metal plate -->
      <rect x="45" y="114" width="170" height="36" rx="4" class="sb-amb"/>
      <text x="130" y="137" text-anchor="middle" class="st-b">被测金属导体 (涡流 i₂)</text>
      <!-- Arrow to equivalent -->
      <line x1="242" y1="92" x2="292" y2="92" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <!-- Box explanation -->
      <rect x="298" y="28" width="298" height="126" rx="10" class="sb-neu"/>
      <text x="315" y="52" class="st-b">互感等效阻抗变化规律</text>
      <text x="315" y="78" class="st-sm">距离 x 减小 → 互感 M 增大 → 涡流 i₂ 增强</text>
      <text x="315" y="102" class="st-sm" fill="var(--primary)">⇒ 等效电阻 R 增大，等效电感 L 减小，Q 值下降</text>
      <text x="315" y="128" class="st-xs" fill="var(--accent)">特点：非接触测量、抗油污、需考虑趋肤深度 δ 与径向范围</text>
    `),

    // ===== 第5章 电容式传感器 =====
    "capacitive-three-types": () => wrap(660, 175, `
      <!-- Type 1 -->
      <rect x="16" y="16" width="198" height="145" rx="10" class="sb-neu"/>
      <text x="115" y="38" text-anchor="middle" class="st-b" fill="var(--primary)">① 变极距型 (改 d)</text>
      <rect x="65" y="58" width="100" height="8" rx="2" fill="var(--primary)"/>
      <rect x="65" y="96" width="100" height="8" rx="2" fill="var(--svg-ink)"/>
      <line x1="176" y1="62" x2="176" y2="100" stroke="var(--danger)" stroke-width="1.6" marker-start="url(#arr)" marker-end="url(#arr)"/>
      <text x="188" y="85" class="st-xs" fill="var(--danger)">d</text>
      <text x="115" y="128" text-anchor="middle" class="st-xs">非线性 C ∝ 1/d，灵敏度高</text>
      <text x="115" y="146" text-anchor="middle" class="st-xs">适用微位移（宜用差动式）</text>
      <!-- Type 2 -->
      <rect x="230" y="16" width="198" height="145" rx="10" class="sb-neu"/>
      <text x="329" y="38" text-anchor="middle" class="st-b" fill="var(--accent)">② 变面积型 (改 A)</text>
      <rect x="265" y="60" width="95" height="8" rx="2" fill="var(--accent)"/>
      <rect x="298" y="92" width="95" height="8" rx="2" fill="var(--svg-ink)"/>
      <line x1="365" y1="64" x2="395" y2="64" stroke="var(--danger)" stroke-width="1.6" marker-end="url(#arr)"/>
      <text x="329" y="128" text-anchor="middle" class="st-xs">线性关系 C ∝ A，灵敏度低</text>
      <text x="329" y="146" text-anchor="middle" class="st-xs">适用较大线位移、角位移</text>
      <!-- Type 3 -->
      <rect x="444" y="16" width="198" height="145" rx="10" class="sb-neu"/>
      <text x="543" y="38" text-anchor="middle" class="st-b" fill="var(--amber)">③ 变介质型 (改 ε)</text>
      <rect x="493" y="56" width="100" height="8" rx="2" fill="var(--amber)"/>
      <rect x="493" y="98" width="100" height="8" rx="2" fill="var(--svg-ink)"/>
      <rect x="493" y="66" width="58" height="30" fill="var(--amber)" opacity="0.35"/>
      <text x="522" y="85" text-anchor="middle" class="st-xs">ε₂</text>
      <text x="572" y="85" text-anchor="middle" class="st-xs">ε₁</text>
      <text x="543" y="128" text-anchor="middle" class="st-xs">线性关系 C ∝ x</text>
      <text x="543" y="146" text-anchor="middle" class="st-xs">测液位、湿度、厚度、料位</text>
    `),

    "capacitive-diff-gap": () => wrap(600, 175, `
      <rect x="70" y="30" width="140" height="10" rx="2" fill="var(--primary)"/>
      <text x="225" y="39" class="st-xs">固定极板 1</text>
      <rect x="70" y="78" width="140" height="10" rx="2" fill="var(--danger)"/>
      <text x="225" y="87" class="st-xs" fill="var(--danger)">动极板 (位移 Δd)</text>
      <rect x="70" y="126" width="140" height="10" rx="2" fill="var(--accent)"/>
      <text x="225" y="135" class="st-xs">固定极板 2</text>
      <text x="40" y="62" class="st-xs">C₁</text>
      <text x="40" y="112" class="st-xs">C₂</text>
      <rect x="330" y="28" width="248" height="118" rx="10" class="sb-neu"/>
      <text x="348" y="54" class="st-b">差动变极距特性</text>
      <text x="348" y="80" class="st-sm" fill="var(--primary)">ΔC = C₁ - C₂ ≈ 2C₀(Δd/d₀)</text>
      <text x="348" y="106" class="st-xs">灵敏度提高 1 倍；偶次项抵消，</text>
      <text x="348" y="126" class="st-xs" fill="var(--accent)">非线性误差由 Δd/d₀ 降至 (Δd/d₀)²！</text>
    `),

    "capacitive-opamp-circuit": () => wrap(620, 180, `
      <circle cx="52" cy="96" r="18" class="sb-pri"/>
      <text x="52" y="101" text-anchor="middle" class="st-xs">Uᵢ</text>
      <line x1="70" y1="96" x2="112" y2="96" stroke="var(--svg-ink)" stroke-width="2"/>
      <!-- C0 -->
      <line x1="112" y1="80" x2="112" y2="112" stroke="var(--primary)" stroke-width="3"/>
      <line x1="124" y1="80" x2="124" y2="112" stroke="var(--primary)" stroke-width="3"/>
      <text x="118" y="72" text-anchor="middle" class="st-xs" fill="var(--primary)">C₀(标准)</text>
      <line x1="124" y1="96" x2="210" y2="96" stroke="var(--svg-ink)" stroke-width="2"/>
      <!-- OpAmp triangle -->
      <polygon points="210,64 210,148 292,106" class="sb-neu"/>
      <text x="224" y="99" class="st-b">−</text>
      <text x="224" y="128" class="st-b">+</text>
      <line x1="210" y1="124" x2="178" y2="124" stroke="var(--svg-ink)" stroke-width="1.8"/>
      <line x1="178" y1="124" x2="178" y2="152" stroke="var(--svg-ink)" stroke-width="1.8"/>
      <line x1="168" y1="152" x2="188" y2="152" stroke="var(--svg-ink)" stroke-width="2"/>
      <!-- Feedback Cx -->
      <line x1="170" y1="96" x2="170" y2="42" stroke="var(--svg-ink)" stroke-width="1.8"/>
      <line x1="170" y1="42" x2="232" y2="42" stroke="var(--svg-ink)" stroke-width="1.8"/>
      <line x1="232" y1="28" x2="232" y2="56" stroke="var(--danger)" stroke-width="3"/>
      <line x1="244" y1="28" x2="244" y2="56" stroke="var(--danger)" stroke-width="3"/>
      <text x="238" y="21" text-anchor="middle" class="st-xs" fill="var(--danger)">Cₓ(变极距)</text>
      <line x1="244" y1="42" x2="316" y2="42" stroke="var(--svg-ink)" stroke-width="1.8"/>
      <line x1="316" y1="42" x2="316" y2="106" stroke="var(--svg-ink)" stroke-width="1.8"/>
      <line x1="292" y1="106" x2="348" y2="106" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <text x="354" y="110" class="st-b" fill="var(--primary)">Uₒ</text>
      <!-- Explanation -->
      <rect x="385" y="34" width="218" height="114" rx="10" class="sb-acc"/>
      <text x="402" y="60" class="st-b">巧妙消除变极距非线性!</text>
      <text x="402" y="88" class="st-sm">Uₒ = −Uᵢ · (C₀ / Cₓ)</text>
      <text x="402" y="112" class="st-sm" fill="var(--primary)">= −(Uᵢ C₀ / εA) · d  ∝ d</text>
      <text x="402" y="134" class="st-xs">输出电压与极距 d 呈严格线性!</text>
    `),

    // ===== 第6章 压电式传感器 =====
    "piezo-quartz-axes": () => wrap(620, 190, `
      <!-- Hexagonal quartz cross-section -->
      <polygon points="150,34 218,70 218,136 150,172 82,136 82,70" class="sb-pri"/>
      <line x1="48" y1="103" x2="256" y2="103" stroke="var(--danger)" stroke-width="2" marker-end="url(#arr)"/>
      <text x="260" y="107" class="st-b" fill="var(--danger)">X (电轴)</text>
      <line x1="150" y1="184" x2="150" y2="18" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr)"/>
      <text x="158" y="24" class="st-b" fill="var(--accent)">Y (机械轴)</text>
      <circle cx="150" cy="103" r="6" fill="var(--svg-bg)" stroke="var(--svg-ink)" stroke-width="2"/>
      <circle cx="150" cy="103" r="2" fill="var(--svg-ink)"/>
      <text x="162" y="96" class="st-xs">Z (光轴,垂直纸面)</text>
      <!-- Right notes -->
      <rect x="315" y="24" width="286" height="145" rx="10" class="sb-neu"/>
      <text x="332" y="48" class="st-b">石英晶体压电规律（高频必考）</text>
      <text x="332" y="76" class="st-sm" fill="var(--danger)">● 沿 X 轴施力 Fₓ：纵向压电效应</text>
      <text x="346" y="96" class="st-xs">qₓ = d₁₁ Fₓ（与晶片几何尺寸无关!）</text>
      <text x="332" y="122" class="st-sm" fill="var(--accent)">● 沿 Y 轴施力 Fᵧ：横向压电效应</text>
      <text x="346" y="142" class="st-xs">qₓ = −d₁₁(a/b)Fᵧ（与长厚比 a/b 有关）</text>
      <text x="332" y="162" class="st-xs">● 沿 Z 轴（光轴）施力：不产生压电效应！</text>
    `),

    "piezo-equiv-circuit": () => wrap(640, 175, `
      <!-- Parallel -->
      <rect x="20" y="18" width="290" height="140" rx="10" class="sb-neu"/>
      <text x="165" y="40" text-anchor="middle" class="st-b" fill="var(--primary)">并联接法（测电荷 / 低频响应好）</text>
      <rect x="75" y="56" width="110" height="22" class="sb-pri"/>
      <text x="130" y="71" text-anchor="middle" class="st-xs">+  晶片1  −</text>
      <rect x="75" y="84" width="110" height="22" class="sb-pri"/>
      <text x="130" y="99" text-anchor="middle" class="st-xs">−  晶片2  +</text>
      <text x="205" y="74" class="st-xs">Q' = 2Q</text>
      <text x="205" y="92" class="st-xs">C' = 2Cₐ</text>
      <text x="205" y="110" class="st-xs">U' = U</text>
      <text x="165" y="140" text-anchor="middle" class="st-xs">电容量翻倍，时间常数增大，输出电荷翻倍</text>
      <!-- Series -->
      <rect x="330" y="18" width="290" height="140" rx="10" class="sb-neu"/>
      <text x="475" y="40" text-anchor="middle" class="st-b" fill="var(--accent)">串联接法（测电压 / 电容小）</text>
      <rect x="385" y="56" width="110" height="22" class="sb-acc"/>
      <text x="440" y="71" text-anchor="middle" class="st-xs">+  晶片1  −</text>
      <rect x="385" y="84" width="110" height="22" class="sb-acc"/>
      <text x="440" y="99" text-anchor="middle" class="st-xs">+  晶片2  −</text>
      <text x="515" y="74" class="st-xs">Q' = Q</text>
      <text x="515" y="92" class="st-xs">C' = Cₐ/2</text>
      <text x="515" y="110" class="st-xs">U' = 2U</text>
      <text x="475" y="140" text-anchor="middle" class="st-xs">输出电压翻倍，自身电容减半</text>
    `),

    "piezo-charge-vs-voltage-amp": () => wrap(660, 195, `
      <!-- Voltage Amp -->
      <rect x="16" y="16" width="305" height="162" rx="10" class="sb-neu"/>
      <text x="168" y="38" text-anchor="middle" class="st-b" fill="var(--amber)">电压放大器</text>
      <text x="168" y="64" text-anchor="middle" class="st-sm">Uᵢₘ = Q / (Cₐ + C_c + Cᵢ)</text>
      <text x="34" y="94" class="st-xs" fill="var(--danger)">✗ 严重受电缆电容 C_c 影响！</text>
      <text x="34" y="116" class="st-xs">更换长电缆 → C_c 增大 → 灵敏度大幅下降</text>
      <text x="34" y="138" class="st-xs">需要重新标定；要求极高输入阻抗</text>
      <text x="34" y="160" class="st-xs">压电元件不能测绝对静态量（电荷会泄漏）</text>
      <!-- Charge Amp -->
      <rect x="339" y="16" width="305" height="162" rx="10" class="sb-acc"/>
      <text x="491" y="38" text-anchor="middle" class="st-b" fill="var(--accent)">电荷放大器（深负反馈 C_f）</text>
      <text x="491" y="64" text-anchor="middle" class="st-b" fill="var(--primary)">Uₒ ≈ − Q / C_f</text>
      <text x="357" y="94" class="st-xs" fill="var(--accent)">✓ 输出几乎与电缆电容 C_c 无关！</text>
      <text x="357" y="116" class="st-xs">条件：(1+A)C_f ≫ Cₐ + C_c + Cᵢ</text>
      <text x="357" y="138" class="st-xs">灵敏度仅取决于反馈电容 C_f，可长电缆传输</text>
      <text x="357" y="160" class="st-xs">工程中压电测量首选前置放大电路</text>
    `),

    // ===== 第7章 磁电式传感器 =====
    "hall-effect-3d": () => wrap(620, 195, `
      <!-- Semiconductor slab -->
      <polygon points="90,85 270,85 320,55 140,55" class="sb-pri"/>
      <polygon points="90,85 270,85 270,125 90,125" class="sb-acc"/>
      <polygon points="270,85 320,55 320,95 270,125" class="sb-neu"/>
      <!-- Current I -->
      <line x1="36" y1="105" x2="88" y2="105" stroke="var(--danger)" stroke-width="2.4" marker-end="url(#arr)"/>
      <text x="58" y="96" text-anchor="middle" class="st-b" fill="var(--danger)">激励电流 I</text>
      <!-- Magnetic field B -->
      <line x1="200" y1="14" x2="200" y2="66" stroke="var(--primary)" stroke-width="2.4" marker-end="url(#arr-pri)"/>
      <text x="234" y="32" class="st-b" fill="var(--primary)">磁场 B (垂直)</text>
      <!-- Hall voltage -->
      <text x="192" y="75" class="st-b" fill="var(--danger)">+ + +</text>
      <text x="165" y="148" class="st-b" fill="var(--primary)">− − −  U_H = K_H · I · B · cosθ</text>
      <!-- Right summary -->
      <rect x="355" y="26" width="248" height="142" rx="10" class="sb-neu"/>
      <text x="372" y="52" class="st-b">霍尔效应核心要点</text>
      <text x="372" y="78" class="st-xs">• 洛伦兹力 f_L = e v B 与电场力 f_E = e E_H 平衡</text>
      <text x="372" y="102" class="st-xs" fill="var(--primary)">• K_H = R_H / d = 1 / (n e d)</text>
      <text x="372" y="126" class="st-xs">• 选 N 型半导体（载流子迁移率高、n 适中）</text>
      <text x="372" y="150" class="st-xs" fill="var(--accent)">• 芯片厚度 d 越薄，霍尔灵敏度 K_H 越大</text>
    `),

    "hall-zero-compensation": () => wrap(600, 175, `
      <rect x="40" y="32" width="180" height="110" rx="8" class="sb-neu"/>
      <text x="130" y="92" text-anchor="middle" class="st-b">霍尔元件</text>
      <text x="130" y="112" text-anchor="middle" class="st-xs">(等效四臂电阻桥)</text>
      <circle cx="40" cy="87" r="4" fill="var(--danger)"/><text x="22" y="91" class="st-xs">I+</text>
      <circle cx="220" cy="87" r="4" fill="var(--danger)"/><text x="232" y="91" class="st-xs">I−</text>
      <circle cx="130" cy="32" r="4" fill="var(--primary)"/><text x="130" y="22" text-anchor="middle" class="st-xs">U_H+</text>
      <circle cx="130" cy="142" r="4" fill="var(--primary)"/><text x="130" y="160" text-anchor="middle" class="st-xs">U_H−</text>
      <rect x="268" y="24" width="310" height="128" rx="10" class="sb-amb"/>
      <text x="285" y="48" class="st-b">不等位电势 U₀ 及补偿原理</text>
      <text x="285" y="74" class="st-xs">• 成因：霍尔电极未严格焊在同一等位面上或材料不均</text>
      <text x="285" y="96" class="st-xs">• 表现：B = 0、I ≠ 0 时仍有输出电压 U₀</text>
      <text x="285" y="118" class="st-xs" fill="var(--primary)">• 补偿方法：在等效电桥阻值较大的桥臂并联可调电阻</text>
      <text x="285" y="138" class="st-xs">• 温度误差补偿：恒流源供电 + 热敏电阻/电桥补偿</text>
    `),

    "magnetoelectric-sensor": () => wrap(640, 170, `
      <rect x="18" y="20" width="292" height="132" rx="10" class="sb-pri"/>
      <text x="164" y="46" text-anchor="middle" class="st-b">① 恒磁通式（动圈式 / 动铁式）</text>
      <text x="36" y="74" class="st-xs">• 磁路气隙磁通 Φ 恒定，线圈切割磁力线运动</text>
      <text x="36" y="98" class="st-sm" fill="var(--primary)">e = B · l · N · v  (输出正比于线速度 v)</text>
      <text x="36" y="124" class="st-xs">• 典型应用：振动速度传感器（绝对式/相对式）</text>
      <rect x="330" y="20" width="292" height="132" rx="10" class="sb-acc"/>
      <text x="476" y="46" text-anchor="middle" class="st-b">② 变磁通式（变磁阻式）</text>
      <text x="348" y="74" class="st-xs">• 线圈与永磁体静止，导磁齿轮转动改变磁阻 R_m</text>
      <text x="348" y="98" class="st-sm" fill="var(--accent)">e = −N(dΦ/dt)  (输出脉冲频率 f = Z·n/60)</text>
      <text x="348" y="124" class="st-xs">• 典型应用：磁电式转速表、ABS 轮速传感器</text>
    `),

    // ===== 第8章 热电式传感器 =====
    "thermocouple-circuit": () => wrap(620, 175, `
      <path d="M 85,90 C 125,38 235,38 275,90" fill="none" stroke="var(--danger)" stroke-width="3"/>
      <path d="M 85,90 C 125,142 235,142 275,90" fill="none" stroke="var(--primary)" stroke-width="3"/>
      <circle cx="85" cy="90" r="7" fill="var(--danger)"/>
      <circle cx="275" cy="90" r="7" fill="var(--primary)"/>
      <text x="180" y="38" text-anchor="middle" class="st-b" fill="var(--danger)">热电极 A</text>
      <text x="180" y="152" text-anchor="middle" class="st-b" fill="var(--primary)">热电极 B</text>
      <text x="46" y="94" text-anchor="middle" class="st-b" fill="var(--danger)">工作端 T</text>
      <text x="316" y="94" text-anchor="middle" class="st-b" fill="var(--primary)">冷端 T₀</text>
      <rect x="360" y="22" width="244" height="132" rx="10" class="sb-neu"/>
      <text x="376" y="46" class="st-b">热电势 E_AB(T, T₀) 构成</text>
      <text x="376" y="72" class="st-xs">① 接触电势（主要）：不同材料自由</text>
      <text x="388" y="89" class="st-xs">电子浓度不同产生扩散电势</text>
      <text x="376" y="112" class="st-xs">② 温差电势（次要）：单一导体</text>
      <text x="388" y="129" class="st-xs">两端温差引起电子热扩散</text>
      <text x="376" y="148" class="st-xs" fill="var(--danger)">必要条件：材料不同(A≠B) 且 T≠T₀</text>
    `),

    "thermocouple-cold-comp": () => wrap(640, 175, `
      <rect x="20" y="28" width="140" height="110" rx="8" class="sb-pri"/>
      <text x="90" y="66" text-anchor="middle" class="st-b">热电偶</text>
      <text x="90" y="88" text-anchor="middle" class="st-xs">工作端 T → 冷端 T₀</text>
      <text x="90" y="112" text-anchor="middle" class="st-xs">输出 E_AB(T, T₀)</text>
      <line x1="160" y1="83" x2="215" y2="83" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <text x="188" y="72" text-anchor="middle" class="st-xs">补偿导线</text>
      <rect x="220" y="28" width="195" height="110" rx="8" class="sb-amb"/>
      <text x="317" y="56" text-anchor="middle" class="st-b">冷端补偿不平衡电桥</text>
      <text x="317" y="80" text-anchor="middle" class="st-xs">3臂锰铜电阻 + 1臂铜热电阻 R_Cu</text>
      <text x="317" y="102" text-anchor="middle" class="st-xs">在 0℃(或20℃) 平衡；T₀ 变化时</text>
      <text x="317" y="122" text-anchor="middle" class="st-xs" fill="var(--danger)">产生 U_bd = E_AB(T₀, 0)</text>
      <line x1="415" y1="83" x2="462" y2="83" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <rect x="466" y="28" width="154" height="110" rx="8" class="sb-acc"/>
      <text x="543" y="64" text-anchor="middle" class="st-b">显示仪表</text>
      <text x="543" y="90" text-anchor="middle" class="st-xs">总电势 = E(T,T₀)+U_bd</text>
      <text x="543" y="114" text-anchor="middle" class="st-b" fill="var(--accent)">= E_AB(T, 0)</text>
    `),

    "rtd-three-wire": () => wrap(620, 175, `
      <rect x="35" y="45" width="95" height="82" rx="8" class="sb-pri"/>
      <text x="82" y="82" text-anchor="middle" class="st-b">热电阻 Rₜ</text>
      <text x="82" y="104" text-anchor="middle" class="st-xs">(Pt100 / Cu50)</text>
      <line x1="130" y1="62" x2="255" y2="62" stroke="var(--danger)" stroke-width="2"/>
      <text x="192" y="54" text-anchor="middle" class="st-xs" fill="var(--danger)">引线1 (r) → 接桥臂1</text>
      <line x1="130" y1="108" x2="255" y2="108" stroke="var(--accent)" stroke-width="2"/>
      <text x="192" y="100" text-anchor="middle" class="st-xs" fill="var(--accent)">引线2 (r) → 接相邻桥臂</text>
      <line x1="130" y1="114" x2="255" y2="140" stroke="var(--primary)" stroke-width="2"/>
      <text x="192" y="148" text-anchor="middle" class="st-xs" fill="var(--primary)">引线3 (r) → 接电源端</text>
      <rect x="260" y="26" width="335" height="126" rx="10" class="sb-neu"/>
      <text x="278" y="52" class="st-b">三线制消除引线电阻原理</text>
      <text x="278" y="78" class="st-xs">• 三根引线电阻相等 (r₁ = r₂ = r₃ = r)</text>
      <text x="278" y="102" class="st-xs" fill="var(--primary)">• 引线1 与 Rₜ 串联，引线2 串入相邻桥臂，</text>
      <text x="290" y="120" class="st-xs" fill="var(--primary)">温度引起 Δr 变化在电桥两相邻臂中相互抵消！</text>
      <text x="278" y="142" class="st-xs">• 引线3 在电源回路，几乎不影响电桥平衡</text>
    `),

    // ===== 第9章 光电与超声波 =====
    "photoelectric-compare": () => wrap(660, 175, `
      <rect x="14" y="18" width="150" height="140" rx="10" class="sb-pri"/>
      <text x="89" y="42" text-anchor="middle" class="st-b">光敏电阻</text>
      <text x="89" y="66" text-anchor="middle" class="st-xs">光电导效应</text>
      <text x="89" y="90" text-anchor="middle" class="st-xs">无极性，暗阻大亮阻小</text>
      <text x="89" y="114" text-anchor="middle" class="st-xs">灵敏度高、响应较慢</text>
      <text x="89" y="138" text-anchor="middle" class="st-xs">（有前历/光电惰性）</text>
      <rect x="174" y="18" width="150" height="140" rx="10" class="sb-acc"/>
      <text x="249" y="42" text-anchor="middle" class="st-b">光敏二极管</text>
      <text x="249" y="66" text-anchor="middle" class="st-xs">PN结反向偏置</text>
      <text x="249" y="90" text-anchor="middle" class="st-xs">光电流线性好</text>
      <text x="249" y="114" text-anchor="middle" class="st-xs">响应速度极快(ns级)</text>
      <text x="249" y="138" text-anchor="middle" class="st-xs">高速光通信/检测</text>
      <rect x="334" y="18" width="150" height="140" rx="10" class="sb-amb"/>
      <text x="409" y="42" text-anchor="middle" class="st-b">光敏三极管</text>
      <text x="409" y="66" text-anchor="middle" class="st-xs">内置电流放大 β</text>
      <text x="409" y="90" text-anchor="middle" class="st-xs">灵敏度比二极管高</text>
      <text x="409" y="114" text-anchor="middle" class="st-xs">几十~几百倍</text>
      <text x="409" y="138" text-anchor="middle" class="st-xs">线性度与频率特性略差</text>
      <rect x="494" y="18" width="150" height="140" rx="10" class="sb-neu"/>
      <text x="569" y="42" text-anchor="middle" class="st-b">光电池</text>
      <text x="569" y="66" text-anchor="middle" class="st-xs">光生伏特效应</text>
      <text x="569" y="90" text-anchor="middle" class="st-xs">有源器件（无需偏压）</text>
      <text x="569" y="114" text-anchor="middle" class="st-xs">短路电流 ∝ 光照度</text>
      <text x="569" y="138" text-anchor="middle" class="st-xs">开路电压呈非线性</text>
    `),

    "optical-fiber-tir": () => wrap(640, 180, `
      <!-- Cladding -->
      <rect x="130" y="34" width="380" height="112" rx="4" fill="var(--svg-muted)" opacity="0.18" stroke="var(--svg-ink)"/>
      <!-- Core -->
      <rect x="130" y="62" width="380" height="56" fill="var(--primary)" opacity="0.14" stroke="var(--primary)" stroke-width="1.5"/>
      <text x="320" y="52" text-anchor="middle" class="st-xs">包层（折射率 n₂，较小）</text>
      <text x="460" y="95" text-anchor="middle" class="st-xs" fill="var(--primary)">纤芯（n₁ &gt; n₂）</text>
      <!-- Axis -->
      <line x1="30" y1="90" x2="530" y2="90" stroke="var(--svg-muted)" stroke-dasharray="5 3"/>
      <!-- Ray -->
      <polyline points="42,126 130,90 218,62 340,118 462,62 520,88" fill="none" stroke="var(--danger)" stroke-width="2.4" marker-end="url(#arr)"/>
      <text x="86" y="128" class="st-xs" fill="var(--danger)">θ₀ ≤ θₘ</text>
      <text x="232" y="79" class="st-xs">全反射 φ ≥ φ_c</text>
      <!-- Formula box -->
      <rect x="526" y="34" width="102" height="112" rx="8" class="sb-neu"/>
      <text x="577" y="58" text-anchor="middle" class="st-b">数值孔径</text>
      <text x="577" y="82" text-anchor="middle" class="st-sm" fill="var(--primary)">NA = n₀sinθₘ</text>
      <text x="577" y="106" text-anchor="middle" class="st-sm" fill="var(--accent)">= √(n₁²−n₂²)</text>
      <text x="577" y="132" text-anchor="middle" class="st-xs">表征集光能力</text>
    `),

    "ultrasonic-pulse-echo": () => wrap(620, 165, `
      <rect x="35" y="42" width="116" height="80" rx="8" class="sb-pri"/>
      <text x="93" y="76" text-anchor="middle" class="st-b">超声波探头</text>
      <text x="93" y="98" text-anchor="middle" class="st-xs">发射(逆压电)/接收(正压电)</text>
      <line x1="154" y1="66" x2="472" y2="66" stroke="var(--primary)" stroke-width="2.2" marker-end="url(#arr-pri)"/>
      <text x="315" y="56" text-anchor="middle" class="st-xs" fill="var(--primary)">发射波（声速 c，频率 f &gt; 20 kHz）</text>
      <line x1="472" y1="100" x2="154" y2="100" stroke="var(--accent)" stroke-width="2.2" stroke-dasharray="6 3" marker-end="url(#arr-acc)"/>
      <text x="315" y="120" text-anchor="middle" class="st-xs" fill="var(--accent)">反射回波（往返时间 Δt）</text>
      <rect x="478" y="32" width="22" height="100" rx="3" class="sb-amb"/>
      <text x="546" y="78" text-anchor="middle" class="st-b">被测障碍物</text>
      <text x="546" y="102" text-anchor="middle" class="st-sm" fill="var(--danger)">L = ½ c·Δt</text>
      <text x="315" y="148" text-anchor="middle" class="st-xs">温度补偿：空气声速 c ≈ 331.4 + 0.607 T (m/s)</text>
    `),

    // ===== 第10章 智能检测技术 =====
    "smart-detection-arch": () => wrap(660, 170, `
      <rect x="20" y="48" width="112" height="72" rx="8" class="sb-pri"/>
      <text x="76" y="80" text-anchor="middle" class="st-b">传感器阵列</text>
      <text x="76" y="100" text-anchor="middle" class="st-xs">多源信息获取</text>
      <line x1="132" y1="84" x2="162" y2="84" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <rect x="166" y="48" width="118" height="72" rx="8" class="sb-acc"/>
      <text x="225" y="80" text-anchor="middle" class="st-b">调理 + ADC</text>
      <text x="225" y="100" text-anchor="middle" class="st-xs">放大/滤波/采样</text>
      <line x1="284" y1="84" x2="314" y2="84" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <rect x="318" y="24" width="176" height="120" rx="10" class="sb-amb"/>
      <text x="406" y="50" text-anchor="middle" class="st-b">微处理器 / 智能算法层</text>
      <text x="406" y="74" text-anchor="middle" class="st-xs">MCU / DSP / FPGA / 嵌入式</text>
      <text x="406" y="96" text-anchor="middle" class="st-xs">非线性校正 · 自校准 · 滤波</text>
      <text x="406" y="118" text-anchor="middle" class="st-xs">SVM / 神经网络 / 深度学习 / 融合</text>
      <line x1="494" y1="84" x2="524" y2="84" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <rect x="528" y="48" width="112" height="72" rx="8" class="sb-neu"/>
      <text x="584" y="80" text-anchor="middle" class="st-b">通信与交互</text>
      <text x="584" y="100" text-anchor="middle" class="st-xs">显示 / 控制 / 联网</text>
    `),

    "svm-hyperplane": () => wrap(580, 195, `
      <line x1="45" y1="168" x2="330" y2="168" stroke="var(--svg-ink)" stroke-width="1.6" marker-end="url(#arr)"/>
      <line x1="45" y1="168" x2="45" y2="20" stroke="var(--svg-ink)" stroke-width="1.6" marker-end="url(#arr)"/>
      <!-- Optimal hyperplane & margins -->
      <line x1="95" y1="158" x2="295" y2="28" stroke="var(--primary)" stroke-width="2.6"/>
      <line x1="65" y1="138" x2="265" y2="18" stroke="var(--svg-muted)" stroke-dasharray="5 3"/>
      <line x1="125" y1="168" x2="320" y2="45" stroke="var(--svg-muted)" stroke-dasharray="5 3"/>
      <!-- Class +1 -->
      <circle cx="96" cy="70" r="5" fill="var(--primary)"/>
      <circle cx="135" cy="54" r="5" fill="var(--primary)"/>
      <circle cx="122" cy="103" r="6" fill="var(--primary)" stroke="var(--danger)" stroke-width="2"/>
      <circle cx="195" cy="60" r="6" fill="var(--primary)" stroke="var(--danger)" stroke-width="2"/>
      <!-- Class -1 -->
      <rect x="208" y="114" width="11" height="11" fill="var(--accent)" stroke="var(--danger)" stroke-width="2"/>
      <rect x="255" y="132" width="10" height="10" fill="var(--accent)"/>
      <rect x="280" y="96" width="10" height="10" fill="var(--accent)"/>
      <!-- Notes -->
      <rect x="348" y="24" width="218" height="142" rx="10" class="sb-neu"/>
      <text x="364" y="48" class="st-b">SVM 核心思想</text>
      <text x="364" y="74" class="st-xs" fill="var(--primary)">• 结构风险最小化（小样本泛化强）</text>
      <text x="364" y="98" class="st-xs">• 最大化分类间隔：2 / ||w||</text>
      <text x="364" y="122" class="st-xs" fill="var(--danger)">• 红框样本为支持向量（决定超平面）</text>
      <text x="364" y="146" class="st-xs" fill="var(--accent)">• 非线性问题：核函数映射高维空间</text>
    `),

    "multisensor-fusion-levels": () => wrap(650, 175, `
      <rect x="16" y="22" width="194" height="132" rx="10" class="sb-pri"/>
      <text x="113" y="48" text-anchor="middle" class="st-b">① 数据级融合（底层）</text>
      <text x="30" y="74" class="st-xs">• 直接对原始观测数据融合</text>
      <text x="30" y="96" class="st-xs">• 精度最高、信息损失最小</text>
      <text x="30" y="118" class="st-xs">• 通信量大，需同类传感器</text>
      <text x="30" y="138" class="st-xs">• 如加权平均、卡尔曼滤波</text>
      <line x1="210" y1="88" x2="226" y2="88" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <rect x="228" y="22" width="194" height="132" rx="10" class="sb-acc"/>
      <text x="325" y="48" text-anchor="middle" class="st-b">② 特征级融合（中层）</text>
      <text x="242" y="74" class="st-xs">• 先提取特征向量再融合</text>
      <text x="242" y="96" class="st-xs">• 压缩数据量，利于实时处理</text>
      <text x="242" y="118" class="st-xs">• 兼顾精度与抗干扰性</text>
      <text x="242" y="138" class="st-xs">• 如聚类、神经网络、PCA</text>
      <line x1="422" y1="88" x2="438" y2="88" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <rect x="440" y="22" width="194" height="132" rx="10" class="sb-amb"/>
      <text x="537" y="48" text-anchor="middle" class="st-b">③ 决策级融合（高层）</text>
      <text x="454" y="74" class="st-xs">• 各传感器独立做出初步决策</text>
      <text x="454" y="96" class="st-xs">• 通信量小、容错性强、可异类</text>
      <text x="454" y="118" class="st-xs">• 信息损失相对较大</text>
      <text x="454" y="138" class="st-xs">• 如贝叶斯、D-S 证据、投票</text>
    `),

    // ===== 第11章 智能集成传感器 =====
    "smart-sensor-arch": () => wrap(650, 160, `
      <rect x="18" y="34" width="110" height="86" rx="8" class="sb-pri"/>
      <text x="73" y="72" text-anchor="middle" class="st-b">敏感元件</text>
      <text x="73" y="94" text-anchor="middle" class="st-xs">主+辅助(温/压)</text>
      <line x1="128" y1="77" x2="154" y2="77" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <rect x="158" y="34" width="120" height="86" rx="8" class="sb-acc"/>
      <text x="218" y="72" text-anchor="middle" class="st-b">信号调理+ADC</text>
      <text x="218" y="94" text-anchor="middle" class="st-xs">多路切换/放大</text>
      <line x1="278" y1="77" x2="304" y2="77" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <rect x="308" y="22" width="174" height="110" rx="10" class="sb-amb"/>
      <text x="395" y="48" text-anchor="middle" class="st-b">微处理器 + 存储器</text>
      <text x="395" y="74" text-anchor="middle" class="st-xs">自校准 · 自补偿 · 自诊断</text>
      <text x="395" y="96" text-anchor="middle" class="st-xs">数据存储 · 逻辑判断</text>
      <text x="395" y="118" text-anchor="middle" class="st-xs">非线性修正 · 温度补偿</text>
      <line x1="482" y1="77" x2="508" y2="77" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <rect x="512" y="34" width="120" height="86" rx="8" class="sb-neu"/>
      <text x="572" y="72" text-anchor="middle" class="st-b">数字通信接口</text>
      <text x="572" y="94" text-anchor="middle" class="st-xs">I²C/SPI/CAN/无线</text>
    `),

    "piezoresistive-silicon": () => wrap(600, 175, `
      <!-- Silicon cup -->
      <path d="M 60,55 L 250,55 L 250,140 L 210,140 L 210,85 L 100,85 L 100,140 L 60,140 Z" class="sb-neu"/>
      <!-- Diffused resistors on diaphragm -->
      <rect x="108" y="51" width="26" height="8" fill="var(--danger)"/>
      <rect x="176" y="51" width="26" height="8" fill="var(--danger)"/>
      <rect x="142" y="51" width="26" height="8" fill="var(--primary)"/>
      <line x1="155" y1="18" x2="155" y2="46" stroke="var(--primary)" stroke-width="2.4" marker-end="url(#arr-pri)"/>
      <text x="195" y="34" class="st-b" fill="var(--primary)">被测压力 P</text>
      <text x="155" y="118" text-anchor="middle" class="st-xs">背压腔 / 真空参考腔</text>
      <rect x="290" y="26" width="290" height="124" rx="10" class="sb-pri"/>
      <text x="308" y="50" class="st-b">扩散硅压阻式压力传感器特点</text>
      <text x="308" y="76" class="st-xs">• 在 N 型单晶硅膜片上扩散 4 个 P 型压敏电阻</text>
      <text x="308" y="98" class="st-xs">• 构成全等臂惠斯通电桥（2受拉+2受压）</text>
      <text x="308" y="120" class="st-xs">• 灵敏度高、体积小、无滞后、频响宽</text>
      <text x="308" y="140" class="st-xs" fill="var(--danger)">• 缺点：温度漂移大，必须进行温度补偿</text>
    `),

    "ds18b20-1wire": () => wrap(620, 165, `
      <rect x="28" y="42" width="110" height="76" rx="8" class="sb-pri"/>
      <text x="83" y="76" text-anchor="middle" class="st-b">主机 MCU</text>
      <text x="83" y="98" text-anchor="middle" class="st-xs">1个 I/O 口</text>
      <!-- 1-Wire bus -->
      <line x1="138" y1="80" x2="575" y2="80" stroke="var(--accent)" stroke-width="2.6"/>
      <text x="260" y="70" class="st-xs" fill="var(--accent)">DQ 单总线（4.7kΩ 上拉电阻至 VDD）</text>
      <!-- Pullup -->
      <line x1="185" y1="80" x2="185" y2="30" stroke="var(--svg-ink)" stroke-width="1.6"/>
      <rect x="177" y="42" width="16" height="24" class="sb-amb"/>
      <text x="185" y="23" text-anchor="middle" class="st-xs">+VDD</text>
      <!-- Nodes -->
      <line x1="290" y1="80" x2="290" y2="108" stroke="var(--svg-ink)" stroke-width="1.8"/>
      <rect x="242" y="108" width="96" height="42" rx="6" class="sb-neu"/>
      <text x="290" y="128" text-anchor="middle" class="st-xs">DS18B20 #1</text>
      <text x="290" y="143" text-anchor="middle" class="st-xs">64位唯一ROM</text>
      <line x1="415" y1="80" x2="415" y2="108" stroke="var(--svg-ink)" stroke-width="1.8"/>
      <rect x="367" y="108" width="96" height="42" rx="6" class="sb-neu"/>
      <text x="415" y="128" text-anchor="middle" class="st-xs">DS18B20 #2</text>
      <text x="415" y="143" text-anchor="middle" class="st-xs">64位唯一ROM</text>
      <line x1="540" y1="80" x2="540" y2="108" stroke="var(--svg-ink)" stroke-width="1.8"/>
      <rect x="492" y="108" width="96" height="42" rx="6" class="sb-neu"/>
      <text x="540" y="128" text-anchor="middle" class="st-xs">DS18B20 #N</text>
      <text x="540" y="143" text-anchor="middle" class="st-xs">−55~+125℃</text>
    `),

    // ===== 第12章 生物特征识别 =====
    "pyroelectric-pir": () => wrap(650, 170, `
      <rect x="18" y="42" width="112" height="80" rx="8" class="sb-amb"/>
      <text x="74" y="74" text-anchor="middle" class="st-b">移动人体</text>
      <text x="74" y="96" text-anchor="middle" class="st-xs">9~10 μm 红外</text>
      <text x="74" y="112" text-anchor="middle" class="st-xs">(大气窗口 8~14μm)</text>
      <line x1="130" y1="82" x2="170" y2="82" stroke="var(--danger)" stroke-width="2" stroke-dasharray="4 2" marker-end="url(#arr)"/>
      <rect x="174" y="34" width="112" height="96" rx="8" class="sb-pri"/>
      <text x="230" y="68" text-anchor="middle" class="st-b">菲涅尔透镜</text>
      <text x="230" y="90" text-anchor="middle" class="st-xs">① 聚焦红外线</text>
      <text x="230" y="110" text-anchor="middle" class="st-xs">② 划分明暗盲区</text>
      <line x1="286" y1="82" x2="322" y2="82" stroke="var(--danger)" stroke-width="2" marker-end="url(#arr)"/>
      <rect x="326" y="34" width="154" height="96" rx="8" class="sb-acc"/>
      <text x="403" y="62" text-anchor="middle" class="st-b">双敏感元热释电探头</text>
      <text x="403" y="84" text-anchor="middle" class="st-xs">反向串联抑制环境温漂</text>
      <text x="403" y="106" text-anchor="middle" class="st-xs">仅响应变化的红外辐射!</text>
      <line x1="480" y1="82" x2="512" y2="82" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <rect x="516" y="42" width="116" height="80" rx="8" class="sb-neu"/>
      <text x="574" y="76" text-anchor="middle" class="st-b">放大/比较电路</text>
      <text x="574" y="98" text-anchor="middle" class="st-xs">驱动自动感应门</text>
    `),

    "fingerprint-pipeline": () => wrap(660, 130, `
      <rect x="14" y="32" width="112" height="62" rx="8" class="sb-pri"/>
      <text x="70" y="58" text-anchor="middle" class="st-b">指纹采集</text>
      <text x="70" y="78" text-anchor="middle" class="st-xs">光学/电容/超声</text>
      <line x1="126" y1="63" x2="148" y2="63" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <rect x="152" y="32" width="144" height="62" rx="8" class="sb-acc"/>
      <text x="224" y="58" text-anchor="middle" class="st-b">图像预处理</text>
      <text x="224" y="78" text-anchor="middle" class="st-xs">分割/增强/二值化/细化</text>
      <line x1="296" y1="63" x2="318" y2="63" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <rect x="322" y="32" width="148" height="62" rx="8" class="sb-amb"/>
      <text x="396" y="58" text-anchor="middle" class="st-b">特征提取</text>
      <text x="396" y="78" text-anchor="middle" class="st-xs">中心点/三角点/端点/分叉点</text>
      <line x1="470" y1="63" x2="492" y2="63" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <rect x="496" y="32" width="148" height="62" rx="8" class="sb-neu"/>
      <text x="570" y="58" text-anchor="middle" class="st-b">特征匹配识别</text>
      <text x="570" y="78" text-anchor="middle" class="st-xs">与指纹库模板比对输出</text>
    `),

    "iris-pipeline": () => wrap(660, 130, `
      <rect x="14" y="32" width="114" height="62" rx="8" class="sb-pri"/>
      <text x="71" y="58" text-anchor="middle" class="st-b">虹膜采集</text>
      <text x="71" y="78" text-anchor="middle" class="st-xs">近红外光源+CCD</text>
      <line x1="128" y1="63" x2="150" y2="63" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <rect x="154" y="32" width="150" height="62" rx="8" class="sb-acc"/>
      <text x="229" y="58" text-anchor="middle" class="st-b">虹膜预处理</text>
      <text x="229" y="78" text-anchor="middle" class="st-xs">内外圆定位/归一化/增强</text>
      <line x1="304" y1="63" x2="326" y2="63" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <rect x="330" y="32" width="146" height="62" rx="8" class="sb-amb"/>
      <text x="403" y="58" text-anchor="middle" class="st-b">特征编码</text>
      <text x="403" y="78" text-anchor="middle" class="st-xs">Gabor小波 / 相位编码</text>
      <line x1="476" y1="63" x2="498" y2="63" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <rect x="502" y="32" width="142" height="62" rx="8" class="sb-neu"/>
      <text x="573" y="58" text-anchor="middle" class="st-b">模式匹配</text>
      <text x="573" y="78" text-anchor="middle" class="st-xs">汉明距离比对（极高精度）</text>
    `),

    // ===== 第13章 传感器与智能系统 =====
    "iot-sensor-layers": () => wrap(640, 175, `
      <rect x="40" y="14" width="560" height="44" rx="8" class="sb-amb"/>
      <text x="320" y="41" text-anchor="middle" class="st-b">应用层：智能家居 · 智能仓储物流 · 智能交通 · 智能安防 · 智慧医疗/社区</text>
      <line x1="320" y1="72" x2="320" y2="58" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <rect x="40" y="72" width="560" height="40" rx="8" class="sb-acc"/>
      <text x="320" y="97" text-anchor="middle" class="st-b">网络层：5G / Wi-Fi / ZigBee / NB-IoT / 蓝牙 / 云计算与大数据平台</text>
      <line x1="320" y1="126" x2="320" y2="112" stroke="var(--svg-ink)" stroke-width="2" marker-end="url(#arr)"/>
      <rect x="40" y="126" width="560" height="40" rx="8" class="sb-pri"/>
      <text x="320" y="151" text-anchor="middle" class="st-b">感知层：各类物理/化学/生物传感器 · RFID · 二维码 · 摄像头 · 无线传感网</text>
    `),

    "autonomous-sensor-suite": () => wrap(640, 180, `
      <rect x="220" y="64" width="200" height="54" rx="14" class="sb-pri"/>
      <text x="320" y="88" text-anchor="middle" class="st-b">无人驾驶汽车 / 智能载体</text>
      <text x="320" y="106" text-anchor="middle" class="st-xs">多传感器融合决策控制中心</text>
      <!-- Surrounding sensors -->
      <rect x="24" y="18" width="152" height="44" rx="8" class="sb-acc"/>
      <text x="100" y="38" text-anchor="middle" class="st-b">激光雷达 LiDAR</text>
      <text x="100" y="54" text-anchor="middle" class="st-xs">高精度3D点云建模</text>
      <line x1="176" y1="44" x2="224" y2="74" stroke="var(--accent)" stroke-width="1.8" marker-end="url(#arr-acc)"/>

      <rect x="24" y="118" width="152" height="44" rx="8" class="sb-amb"/>
      <text x="100" y="138" text-anchor="middle" class="st-b">毫米波雷达</text>
      <text x="100" y="154" text-anchor="middle" class="st-xs">全天候测距测速</text>
      <line x1="176" y1="138" x2="224" y2="108" stroke="var(--amber)" stroke-width="1.8" marker-end="url(#arr-warn)"/>

      <rect x="464" y="18" width="152" height="44" rx="8" class="sb-acc"/>
      <text x="540" y="38" text-anchor="middle" class="st-b">视觉摄像头</text>
      <text x="540" y="54" text-anchor="middle" class="st-xs">车道线/交通灯/目标识别</text>
      <line x1="464" y1="44" x2="416" y2="74" stroke="var(--accent)" stroke-width="1.8" marker-end="url(#arr-acc)"/>

      <rect x="464" y="118" width="152" height="44" rx="8" class="sb-neu"/>
      <text x="540" y="138" text-anchor="middle" class="st-b">超声波 + IMU/GNSS</text>
      <text x="540" y="154" text-anchor="middle" class="st-xs">近距泊车 + 组合定位姿态</text>
      <line x1="464" y1="138" x2="416" y2="108" stroke="var(--svg-ink)" stroke-width="1.8" marker-end="url(#arr)"/>
    `)
  };

  window.TechDiagrams = {
    has(id) {
      return Boolean(id && Object.prototype.hasOwnProperty.call(DIAGRAMS, id));
    },
    render(id) {
      return this.has(id) ? DIAGRAMS[id]() : "";
    }
  };
})();
