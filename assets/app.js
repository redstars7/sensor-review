/**
 * Main Application Controller for 《智能检测技术与传感器（第二版）》移动端全覆盖复习系统
 * Supports Desktop + Mobile-First App UX (Bottom Dock, Bottom Sheets, Search Modal,
 * Micro-Review Sprint, Touch-Swipe Flashcards, Single-Question Immersive Quiz & Offline PWA).
 */
(function () {
  "use strict";

  const STORAGE_KEY = "sensor_review_state_v2";

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  const defaultState = () => ({
    theme: "light",
    fontSize: "md",
    clozeMode: false,
    sprintMode: false,
    quizSingleMode: window.innerWidth <= 768,
    masteredSections: {},
    flashcardRatings: {},
    wrongBook: {},
    quizAnswers: {},
    notes: {},
    dailyLog: { date: todayStr(), count: 0 },
    lastView: "home",
    lastChapterId: "ch01"
  });

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const merged = Object.assign(defaultState(), JSON.parse(raw));
      if (!merged.dailyLog || merged.dailyLog.date !== todayStr()) {
        merged.dailyLog = { date: todayStr(), count: 0 };
      }
      return merged;
    } catch (e) {
      return defaultState();
    }
  }

  let state = loadState();
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota errors
    }
  }
  function bumpDaily(n) {
    const t = todayStr();
    if (!state.dailyLog || state.dailyLog.date !== t) state.dailyLog = { date: t, count: 0 };
    state.dailyLog.count += (n || 1);
    saveState();
  }

  // Sort chapters 0..13
  const CHAPTERS = (window.BOOK_CHAPTERS || []).slice().sort((a, b) => a.num - b.num);
  const META = window.BOOK_META || { title: "智能检测技术与传感器", edition: "第二版", parts: [] };
  const COMPARISONS = window.BOOK_COMPARISONS || [];
  const MR = window.MathRender;

  // Derived totals
  function getAllSections() {
    const out = [];
    CHAPTERS.forEach((ch) => (ch.sections || []).forEach((s) => out.push({ ch, sec: s })));
    return out;
  }
  function getAllFormulas() {
    const out = [];
    CHAPTERS.forEach((ch) => (ch.formulas || []).forEach((f) => out.push({ ch, f })));
    return out;
  }
  function getAllFlashcards() {
    const out = [];
    CHAPTERS.forEach((ch) => (ch.flashcards || []).forEach((fc) => out.push({ ch, fc })));
    return out;
  }
  function getAllExercises() {
    const out = [];
    CHAPTERS.forEach((ch) => (ch.exercises || []).forEach((ex) => out.push({ ch, ex })));
    return out;
  }
  function getAllQuiz() {
    const out = [];
    CHAPTERS.forEach((ch) => (ch.quiz || []).forEach((q) => out.push({ ch, q })));
    return out;
  }

  function chDisplayNum(ch) {
    return ch.num === 0 ? "绪论" : `第${ch.num}章`;
  }
  function chShortNum(ch) {
    return ch.num === 0 ? "绪" : String(ch.num).padStart(2, "0");
  }
  function chMasteryStats(ch) {
    const secs = ch.sections || [];
    const done = secs.filter((s) => state.masteredSections[ch.id + ":" + s.id]).length;
    return { done, total: secs.length, pct: secs.length ? Math.round((done / secs.length) * 100) : 0 };
  }

  // Navigation & session state
  let currentView = state.lastView || "home";
  let currentChapterId = state.lastChapterId || (CHAPTERS[1] ? CHAPTERS[1].id : "ch00");
  let currentChapterTab = "knowledge";
  let expandedChapterIds = new Set(currentView === "chapter" ? [currentChapterId] : []);

  let fcSession = { chapterFilter: "all", onlyUnmastered: false, deck: [], index: 0, flipped: false };
  let practiceTab = "exercises";
  let practiceChapterFilter = "all";
  let mockExamQuestions = [];
  let mockExamAnswers = {};
  let wrongBookAnswers = {};
  let quizSingleIdx = { chapter: 0, mock: 0 };
  let allRevealed = false;

  // Micro-Review Sprint session state
  let sprintState = {
    mode: "mix", // "mix" | "weak" | "formula" | "calc"
    queue: [],
    index: 0,
    revealed: false,
    doneCount: 0,
    easyCount: 0,
    requeuedCount: 0
  };

  // ===== Theme, Font Size & Modes =====
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    document.documentElement.setAttribute("data-font", state.fontSize || "md");
    const themeColors = { light: "#2563eb", sepia: "#f3ede0", dark: "#0b1120" };
    const metaTheme = document.getElementById("meta-theme-color");
    if (metaTheme) metaTheme.setAttribute("content", themeColors[state.theme] || "#2563eb");

    const btn = document.getElementById("btn-theme");
    if (btn) {
      const labels = { light: "☀ 明亮", sepia: "📖 护眼", dark: "🌙 深色" };
      btn.textContent = labels[state.theme] || "☀ 明亮";
    }
    document.querySelectorAll("#seg-theme button").forEach((b) => {
      b.classList.toggle("active", b.dataset.setTheme === state.theme);
    });
    document.querySelectorAll("#seg-font button").forEach((b) => {
      b.classList.toggle("active", b.dataset.setFont === (state.fontSize || "md"));
    });
  }

  function updateClozeFabStat() {
    const stat = document.getElementById("cloze-fab-stat");
    const fabAll = document.getElementById("fab-reveal-all");
    const topAll = document.getElementById("btn-cloze-reveal");
    const total = document.querySelectorAll(".cloze").length;
    const rev = document.querySelectorAll(".cloze.revealed").length;
    if (stat) stat.textContent = total ? `🙈 ${rev}/${total}` : "🙈 挖空已开";
    const label = allRevealed ? "全部遮住" : "全部揭晓";
    if (fabAll) fabAll.textContent = label;
    if (topAll) topAll.textContent = label;
  }

  function applyModes() {
    document.body.classList.toggle("cloze-mode", !!state.clozeMode);
    document.body.classList.toggle("sprint-mode", !!state.sprintMode);
    const cBtn = document.getElementById("btn-cloze");
    const rBtn = document.getElementById("btn-cloze-reveal");
    const sBtn = document.getElementById("btn-sprint");
    const fmBtn = document.getElementById("fm-cloze-btn");
    const shSprint = document.getElementById("sheet-toggle-sprint");
    if (cBtn) {
      cBtn.classList.toggle("active", !!state.clozeMode);
      cBtn.innerHTML = state.clozeMode
        ? `<span class="btn-ico">🙈</span><span class="btn-txt">背诵挖空：开</span>`
        : `<span class="btn-ico">👁</span><span class="btn-txt">背诵挖空</span>`;
    }
    if (rBtn) {
      rBtn.style.display = state.clozeMode ? "inline-flex" : "none";
      if (!state.clozeMode) {
        allRevealed = false;
        rBtn.textContent = "全部揭晓";
      }
    }
    if (fmBtn) fmBtn.textContent = state.clozeMode ? "已开启右侧默写遮罩" : "🙈 遮住右侧自测公式";
    if (sBtn) {
      sBtn.classList.toggle("active-amber", !!state.sprintMode);
      sBtn.textContent = state.sprintMode ? "⚡ 冲刺高亮：开" : "⚡ 冲刺模式";
    }
    if (shSprint) shSprint.classList.toggle("active", !!state.sprintMode);
    updateClozeFabStat();
  }

  function updateMobileTopTitle() {
    const el = document.getElementById("topbar-mobile-title");
    if (!el) return;
    if (currentView === "chapter") {
      const ch = CHAPTERS.find((c) => c.id === currentChapterId);
      el.textContent = ch ? `${chDisplayNum(ch)} ${ch.title}` : "章节精读";
    } else {
      const map = {
        home: "传感技术全景复习",
        sprint: "⚡ 碎片速刷闯关",
        formulas: "📐 全书公式速查",
        comparisons: "⚖ 横向对比总表",
        simulators: "🧪 交互式原理实验",
        flashcards: "🃏 闪卡主动回忆",
        practice: "✍ 习题全解与刷题"
      };
      el.textContent = map[currentView] || "传感技术复习";
    }
    // Sync bottom nav active pill
    document.querySelectorAll("[data-bnav]").forEach((btn) => {
      const key = btn.dataset.bnav;
      const isAct =
        (key === "home" && currentView === "home") ||
        (key === "chapters" && currentView === "chapter") ||
        (key === "sprint" && currentView === "sprint") ||
        (key === "flashcards" && currentView === "flashcards") ||
        (key === "practice" && currentView === "practice");
      btn.classList.toggle("active", isAct);
    });
  }

  // ===== Touch Swipe Helper (Mobile Swipe Left/Right) =====
  function attachSwipe(el, onLeft, onRight) {
    if (!el) return;
    let sx = 0, sy = 0, dx = 0, tracking = false;
    el.addEventListener("touchstart", (e) => {
      if (e.touches.length !== 1) return;
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
      dx = 0;
      tracking = true;
    }, { passive: true });

    el.addEventListener("touchmove", (e) => {
      if (!tracking || e.touches.length !== 1) return;
      const curX = e.touches[0].clientX - sx;
      const curY = e.touches[0].clientY - sy;
      if (Math.abs(curY) > Math.abs(curX) && Math.abs(curX) < 16) return;
      dx = curX;
      const clamped = Math.max(-130, Math.min(130, dx));
      el.style.transform = `translateX(${clamped * 0.45}px) rotate(${clamped * 0.03}deg)`;
      el.classList.toggle("swipe-left", dx < -45);
      el.classList.toggle("swipe-right", dx > 45);
    }, { passive: true });

    el.addEventListener("touchend", () => {
      if (!tracking) return;
      tracking = false;
      el.style.transform = "";
      el.classList.remove("swipe-left", "swipe-right");
      if (dx < -72 && typeof onLeft === "function") onLeft();
      else if (dx > 72 && typeof onRight === "function") onRight();
    });
  }

  // ===== Sidebar & Mobile Chapter Sheet Rendering =====
  function renderSidebar() {
    const allSecs = getAllSections();
    const masteredCnt = allSecs.filter(({ ch, sec }) => state.masteredSections[ch.id + ":" + sec.id]).length;
    const pct = allSecs.length ? Math.round((masteredCnt / allSecs.length) * 100) : 0;

    const progText = document.getElementById("global-prog-text");
    const progFill = document.getElementById("global-prog-fill");
    if (progText) progText.textContent = `${masteredCnt} / ${allSecs.length} 节 (${pct}%)`;
    if (progFill) progFill.style.width = pct + "%";

    const wrongCount = Object.keys(state.wrongBook).filter((k) => state.wrongBook[k]).length;

    const navEl = document.getElementById("sidebar-nav");
    if (!navEl) return;

    const primaryLinks = [
      { id: "home", icon: "🧭", label: "复习总览仪表盘", badge: `${CHAPTERS.length}章` },
      { id: "sprint", icon: "⚡", label: "碎片速刷闯关", badge: "推荐" },
      { id: "formulas", icon: "∑", label: "全书公式速查", badge: String(getAllFormulas().length) },
      { id: "comparisons", icon: "⚖", label: "高频横向对比表", badge: String(COMPARISONS.length) },
      { id: "simulators", icon: "🧪", label: "交互式原理实验", badge: "6" },
      { id: "flashcards", icon: "🃏", label: "闪卡主动回忆", badge: String(getAllFlashcards().length) },
      { id: "practice", icon: "✍", label: "习题全解与模拟考", badge: wrongCount ? `错${wrongCount}` : String(getAllExercises().length) }
    ];

    let html = `<div class="nav-group-label">核心复习工具</div>`;
    primaryLinks.forEach((lk) => {
      const active = currentView === lk.id ? "active" : "";
      html += `
        <button class="nav-item ${active}" data-nav-view="${lk.id}">
          <span class="nav-icon">${lk.icon}</span>
          <span>${lk.label}</span>
          <span class="nav-badge">${lk.badge}</span>
        </button>`;
    });

    (META.parts || []).forEach((part) => {
      html += `<div class="nav-group-label">${part.name.replace(/^第.+?篇 · /, "")}</div>`;
      CHAPTERS.filter((c) => part.chapters.includes(c.num)).forEach((ch) => {
        const isActive = currentView === "chapter" && currentChapterId === ch.id;
        const isExpanded = isActive || expandedChapterIds.has(ch.id);
        const st = chMasteryStats(ch);
        const dotCls = st.total > 0 && st.done === st.total ? "done" : st.done > 0 ? "review" : "";
        html += `<div class="ch-nav-wrap">
          <button class="ch-nav-btn ${isActive ? "active" : ""}" data-open-ch="${ch.id}" title="${chDisplayNum(ch)} ${ch.title} (${ch.pages})">
            <span class="ch-num-pill">${chShortNum(ch)}</span>
            <span class="ch-title-trunc">${ch.title}</span>
            <span class="ch-dot ${dotCls}" title="已掌握 ${st.done}/${st.total} 节"></span>
          </button>`;
        if (isExpanded && ch.sections && ch.sections.length) {
          html += `<div class="ch-sub-list">`;
          ch.sections.forEach((sec) => {
            const done = !!state.masteredSections[ch.id + ":" + sec.id];
            html += `<a class="ch-sub-link ${done ? "sec-done" : ""}" href="#sec-${ch.id}-${sec.id}" data-jump-ch="${ch.id}" data-jump-sec="sec-${ch.id}-${sec.id}">
              <span>${done ? "✓" : "•"}</span>
              <span class="ch-title-trunc">${MR.escapeHtml(sec.title)}</span>
            </a>`;
          });
          html += `</div>`;
        }
        html += `</div>`;
      });
    });

    navEl.innerHTML = html;

    navEl.querySelectorAll("[data-nav-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigate(btn.dataset.navView);
        closeMobileSidebar();
      });
    });
    navEl.querySelectorAll("[data-open-ch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cid = btn.dataset.openCh;
        expandedChapterIds.add(cid);
        openChapter(cid, "knowledge");
        closeMobileSidebar();
      });
    });
    navEl.querySelectorAll("[data-jump-sec]").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        openChapter(a.dataset.jumpCh, "knowledge", a.dataset.jumpSec);
        closeMobileSidebar();
      });
    });
  }

  function renderChapterSheet() {
    const body = document.getElementById("chapter-sheet-body");
    if (!body) return;
    let html = "";
    (META.parts || []).forEach((part) => {
      html += `<div class="sheet-lbl" style="margin-top:8px;">${part.name}</div>`;
      CHAPTERS.filter((c) => part.chapters.includes(c.num)).forEach((ch) => {
        const st = chMasteryStats(ch);
        const isAct = currentView === "chapter" && currentChapterId === ch.id;
        html += `
          <button class="sheet-ch-item ${isAct ? "active" : ""}" data-sheet-ch="${ch.id}">
            <span class="ch-num-pill">${chShortNum(ch)}</span>
            <div class="sheet-ch-meta">
              <div class="sheet-ch-t">${MR.escapeHtml(ch.title)}</div>
              <div class="sheet-ch-sub">${ch.pages || ""} · 进度 ${st.done}/${st.total} 节 · 公式${(ch.formulas || []).length} · 习题${(ch.exercises || []).length}</div>
            </div>
            <span class="badge ${st.pct === 100 ? "badge-acc" : "badge-neu"}">${st.pct}%</span>
          </button>`;
      });
    });
    body.innerHTML = html;
    body.querySelectorAll("[data-sheet-ch]").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeAllSheets();
        openChapter(btn.dataset.sheetCh, "knowledge");
      });
    });
  }

  // ===== Block Renderer =====
  function renderBlock(blk) {
    if (!blk || !blk.type) return "";
    if (blk.type === "concept") {
      const tagMap = {
        "定义": "badge-pri", "原理": "badge-acc", "核心": "badge-danger",
        "结构": "badge-neu", "特性": "badge-amb", "应用": "badge-acc", "易错": "badge-danger"
      };
      const cls = tagMap[blk.tag] || "badge-pri";
      return `
        <div class="blk blk-concept">
          <div class="blk-concept-head">
            ${blk.tag ? `<span class="badge ${cls}">${MR.escapeHtml(blk.tag)}</span>` : ""}
            <span class="blk-concept-title">${MR.renderRichText(blk.title || "")}</span>
          </div>
          <div>${MR.renderRichText(blk.content || "")}</div>
        </div>`;
    }
    if (blk.type === "list") {
      const tag = blk.ordered ? "ol" : "ul";
      const items = (blk.items || []).map((it) => `<li>${MR.renderRichText(it)}</li>`).join("");
      return `
        <div class="blk blk-list">
          ${blk.title ? `<div class="blk-list-title">${MR.renderRichText(blk.title)}</div>` : ""}
          <${tag}>${items}</${tag}>
        </div>`;
    }
    if (blk.type === "formula") {
      const syms = (blk.symbols || []).map((s) => `<span>${MR.renderRichText(s)}</span>`).join("");
      return `
        <div class="blk blk-formula">
          <div class="blk-formula-top">
            <span class="blk-formula-name">📐 ${MR.escapeHtml(blk.name || "核心公式")}</span>
            ${blk.bookRef ? `<span class="blk-formula-ref">教材式 ${MR.escapeHtml(blk.bookRef)}</span>` : ""}
          </div>
          <div class="blk-formula-eq">${MR.renderFormulaWithCloze(blk.latex || "")}</div>
          ${syms ? `<div class="blk-formula-syms">${syms}</div>` : ""}
          ${blk.note ? `<div class="blk-formula-note">💡 ${MR.renderRichText(blk.note)}</div>` : ""}
        </div>`;
    }
    if (blk.type === "table") {
      const ths = (blk.headers || []).map((h) => `<th>${MR.renderRichText(h)}</th>`).join("");
      const trs = (blk.rows || [])
        .map((row) => `<tr>${row.map((c) => `<td>${MR.renderRichText(c)}</td>`).join("")}</tr>`)
        .join("");
      return `
        <div class="blk blk-table-wrap">
          ${blk.title ? `<div class="blk-table-title">📊 ${MR.escapeHtml(blk.title)}</div>` : ""}
          <table class="data-table"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table>
          <div class="table-scroll-hint">← 左右滑动查看完整表格 →</div>
        </div>`;
    }
    if (blk.type === "callout") {
      const iconMap = { exam: "🎯", warning: "⚠️", tip: "💡", example: "📝" };
      const kind = blk.kind || "tip";
      return `
        <div class="blk blk-callout kind-${kind}">
          <div class="blk-callout-title"><span>${iconMap[kind] || "📌"}</span><span>${MR.renderRichText(blk.title || "")}</span></div>
          <div class="blk-callout-body">${MR.renderRichText(blk.content || "")}</div>
        </div>`;
    }
    if (blk.type === "diagram") {
      const svgHtml = blk.diagramId && window.TechDiagrams && window.TechDiagrams.has(blk.diagramId)
        ? `<div class="blk-diagram-svg">${window.TechDiagrams.render(blk.diagramId)}</div>`
        : "";
      return `
        <div class="blk blk-diagram">
          ${svgHtml}
          <div class="blk-diagram-cap">🖼 ${MR.escapeHtml(blk.caption || "原理示意图")}</div>
          ${blk.description ? `<div class="blk-diagram-desc">${MR.renderRichText(blk.description)}</div>` : ""}
        </div>`;
    }
    return "";
  }

  // ===== View 1: Home Dashboard =====
  function renderHome(root) {
    const allSecs = getAllSections();
    const masteredCnt = allSecs.filter(({ ch, sec }) => state.masteredSections[ch.id + ":" + sec.id]).length;
    const totalFormulas = getAllFormulas().length;
    const totalFc = getAllFlashcards().length;
    const easyFc = Object.values(state.flashcardRatings).filter((v) => v === "easy").length;
    const totalEx = getAllExercises().length;
    const totalQuiz = getAllQuiz().length;
    const wrongCnt = Object.keys(state.wrongBook).filter((k) => state.wrongBook[k]).length;

    const resumeCh = CHAPTERS.find((c) => c.id === currentChapterId) || CHAPTERS[1] || CHAPTERS[0];
    const resumeSt = chMasteryStats(resumeCh);
    const todayCnt = (state.dailyLog && state.dailyLog.count) || 0;

    let partsHtml = "";
    (META.parts || []).forEach((part) => {
      const chs = CHAPTERS.filter((c) => part.chapters.includes(c.num));
      const cards = chs.map((ch) => {
        const st = chMasteryStats(ch);
        const stars = "★".repeat(ch.importance || 3) + "☆".repeat(5 - (ch.importance || 3));
        return `
          <div class="ch-card" data-open-ch="${ch.id}">
            <div class="ch-card-top">
              <span class="badge badge-${part.color}">${chDisplayNum(ch)} · ${ch.pages || ""}</span>
              <span class="stars" title="考试重要程度">${stars}</span>
            </div>
            <div class="ch-card-title">${MR.escapeHtml(ch.title)}</div>
            <div class="ch-card-sub">${MR.escapeHtml(ch.subtitle || ch.overview || "")}</div>
            <div class="prog-bar" style="height:4px;"><div class="prog-fill" style="width:${st.pct}%"></div></div>
            <div class="ch-card-foot">
              <span>进度 ${st.done}/${st.total} 节</span>
              <span>公式 ${(ch.formulas || []).length} · 习题 ${(ch.exercises || []).length} · 闪卡 ${(ch.flashcards || []).length}</span>
            </div>
          </div>`;
      }).join("");
      partsHtml += `
        <section class="part-section">
          <div class="part-head">
            <h2>${part.name}</h2>
            <p>${part.desc}</p>
          </div>
          <div class="chapter-grid">${cards}</div>
        </section>`;
    });

    const examCards = (META.examFocusMap || []).map((grp) => `
      <div class="card exam-map-card">
        <span class="badge badge-${grp.color}">${grp.type}</span>
        <ul>${grp.items.map((it) => `<li>${MR.renderRichText(it)}</li>`).join("")}</ul>
      </div>`).join("");

    root.innerHTML = `
      <div class="hero-banner">
        <div class="hero-top">
          <div>
            <span class="badge badge-pri">全书 100% 覆盖 · 手机/桌面双端优化 · 支持离线安装</span>
            <h1>《${META.title}（${META.edition}）》全景复习平台</h1>
            <div class="hero-meta">${META.authors} ｜ ${META.publisher}（${META.year}）</div>
          </div>
          <div class="daily-pill">🔥 今日已复习 ${todayCnt} 项</div>
        </div>
        <div class="hero-stats">
          <div class="stat-card"><div class="stat-num">${masteredCnt}/${allSecs.length}</div><div class="stat-lbl">已掌握小节</div></div>
          <div class="stat-card"><div class="stat-num">${totalFormulas}</div><div class="stat-lbl">核心公式</div></div>
          <div class="stat-card"><div class="stat-num">${totalEx}</div><div class="stat-lbl">课后习题全解</div></div>
          <div class="stat-card"><div class="stat-num">${easyFc}/${totalFc}</div><div class="stat-lbl">已背闪卡</div></div>
          <div class="stat-card"><div class="stat-num">${totalQuiz}</div><div class="stat-lbl">自测题库</div></div>
          <div class="stat-card"><div class="stat-num" style="color:${wrongCnt ? "var(--danger)" : "var(--accent)"}">${wrongCnt}</div><div class="stat-lbl">错题/重点本</div></div>
        </div>
      </div>

      <div class="resume-banner">
        <div class="resume-left">
          <div class="resume-ico">📖</div>
          <div>
            <div class="resume-t">继续复习：${chDisplayNum(resumeCh)} ${MR.escapeHtml(resumeCh.title)}</div>
            <div class="resume-sub">教材 ${resumeCh.pages || ""} · 当前已掌握 ${resumeSt.done}/${resumeSt.total} 节 (${resumeSt.pct}%)</div>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn-primary-sm" id="btn-resume-ch">继续精读 →</button>
          <button class="btn-chip" id="btn-quick-sprint">⚡ 5分钟速刷</button>
        </div>
      </div>

      <div class="quick-actions">
        <button class="quick-card" data-go="sprint">
          <div class="quick-card-ico">⚡</div>
          <div class="quick-card-t">碎片速刷闯关</div>
          <div class="quick-card-d">手机单手刷！混排高频卡、公式默写与计算大题，左滑重学右滑过</div>
        </button>
        <button class="quick-card" data-go="cloze-start">
          <div class="quick-card-ico">🙈</div>
          <div class="quick-card-t">一键背诵挖空</div>
          <div class="quick-card-d">遮罩全书核心术语与公式右端，底部悬浮条拇指逐个揭晓</div>
        </button>
        <button class="quick-card" data-go="formulas">
          <div class="quick-card-ico">📐</div>
          <div class="quick-card-t">全书公式速查</div>
          <div class="quick-card-d">118 条公式汇总与考法提示，考前 10 分钟快速默写</div>
        </button>
        <button class="quick-card" data-go="comparisons">
          <div class="quick-card-ico">⚖</div>
          <div class="quick-card-t">高频横向对比</div>
          <div class="quick-card-d">8 张必考对比矩阵，一张表分清电桥/电容/放大器/热电/光电</div>
        </button>
        <button class="quick-card" data-go="simulators">
          <div class="quick-card-ico">🧪</div>
          <div class="quick-card-t">交互式原理实验</div>
          <div class="quick-card-d">二阶阻尼、惠斯通电桥、电荷放大器、冷端补偿拖动参数实操</div>
        </button>
        <button class="quick-card" data-go="practice-mock">
          <div class="quick-card-ico">🎯</div>
          <div class="quick-card-t">全书模拟自测</div>
          <div class="quick-card-d">随机 20 题支持单题沉浸刷题，错题自动沉淀到错题本</div>
        </button>
      </div>

      ${partsHtml}

      <section class="part-section">
        <div class="part-head">
          <h2>🎯 期末高频考法速览（计算大题 & 原理简答）</h2>
          <p>考前冲刺优先攻克以下高频得分模块，并结合「横向对比表」与「课后习题全解」反复演练。</p>
        </div>
        <div class="exam-map-grid">${examCards}</div>
      </section>
    `;

    root.querySelector("#btn-resume-ch").addEventListener("click", () => openChapter(resumeCh.id, "knowledge"));
    root.querySelector("#btn-quick-sprint").addEventListener("click", () => navigate("sprint"));
    root.querySelectorAll("[data-open-ch]").forEach((el) => {
      el.addEventListener("click", () => openChapter(el.dataset.openCh, "knowledge"));
    });
    root.querySelectorAll("[data-go]").forEach((el) => {
      el.addEventListener("click", () => {
        const dest = el.dataset.go;
        if (dest === "cloze-start") {
          state.clozeMode = true;
          allRevealed = false;
          saveState();
          applyModes();
          openChapter(currentChapterId || "ch03", "knowledge");
        } else if (dest === "practice-mock") {
          practiceTab = "mock";
          navigate("practice");
        } else {
          navigate(dest);
        }
      });
    });
  }

  // ===== NEW View: Micro-Review Sprint Mode (碎片速刷 / 每日闯关) =====
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function buildSprintQueue(mode) {
    const items = [];
    if (mode === "mix") {
      // 8 flashcards (prioritize unmastered high-importance) + 4 formula recall + 4 quiz questions
      const fcs = shuffle(getAllFlashcards().filter(({ ch, fc }) => state.flashcardRatings[ch.id + ":" + fc.id] !== "easy"));
      const fcPool = fcs.length >= 8 ? fcs.slice(0, 8) : shuffle(getAllFlashcards()).slice(0, 8);
      fcPool.forEach(({ ch, fc }) => items.push({ kind: "fc", ch, data: fc, key: ch.id + ":" + fc.id }));
      shuffle(getAllFormulas()).slice(0, 4).forEach(({ ch, f }) => items.push({ kind: "formula", ch, data: f, key: ch.id + ":" + f.id }));
      shuffle(getAllQuiz()).slice(0, 4).forEach(({ ch, q }) => items.push({ kind: "quiz", ch, data: q, key: ch.id + ":" + q.id }));
      return shuffle(items);
    }
    if (mode === "weak") {
      // Wrong book items first + flashcards rated hard/mid
      Object.keys(state.wrongBook).filter((k) => state.wrongBook[k]).forEach((k) => {
        const parts = k.split(":");
        const kind = parts[0], chId = parts[1], id = parts.slice(2).join(":");
        const ch = CHAPTERS.find((c) => c.id === chId);
        if (!ch) return;
        if (kind === "q") {
          const q = (ch.quiz || []).find((x) => x.id === id);
          if (q) items.push({ kind: "quiz", ch, data: q, key: ch.id + ":" + q.id });
        } else {
          const ex = (ch.exercises || []).find((x) => x.id === id);
          if (ex) items.push({ kind: "ex", ch, data: ex, key: ch.id + ":" + ex.id });
        }
      });
      getAllFlashcards().forEach(({ ch, fc }) => {
        const r = state.flashcardRatings[ch.id + ":" + fc.id];
        if (r === "hard" || r === "mid") items.push({ kind: "fc", ch, data: fc, key: ch.id + ":" + fc.id });
      });
      if (!items.length) {
        // Fallback: pick high-importance (5-star) unmastered flashcards
        shuffle(getAllFlashcards().filter(({ ch }) => (ch.importance || 3) >= 5))
          .slice(0, 12)
          .forEach(({ ch, fc }) => items.push({ kind: "fc", ch, data: fc, key: ch.id + ":" + fc.id }));
      }
      return shuffle(items).slice(0, 20);
    }
    if (mode === "formula") {
      return shuffle(getAllFormulas()).slice(0, 15).map(({ ch, f }) => ({ kind: "formula", ch, data: f, key: ch.id + ":" + f.id }));
    }
    if (mode === "calc") {
      // Filter calculation exercises (contain numeric units / 试求 / 计算 / 拟合 / 格拉布斯)
      const calcRe = /(试求|求[：:该其最允]|计算|拟合|格拉布斯|灵敏度.*为|Ω|mV|pF|kHz|mm|℃)/;
      const calcExs = getAllExercises().filter(({ ex }) => calcRe.test(ex.question || ""));
      return calcExs.map(({ ch, ex }) => ({ kind: "ex", ch, data: ex, key: ch.id + ":" + ex.id }));
    }
    return items;
  }

  function startSprint(mode) {
    sprintState = {
      mode,
      queue: buildSprintQueue(mode),
      index: 0,
      revealed: false,
      doneCount: 0,
      easyCount: 0,
      requeuedCount: 0,
      quizPicked: null
    };
  }

  function renderSprintView(root) {
    if (!sprintState.queue.length && sprintState.doneCount === 0) {
      startSprint(sprintState.mode || "mix");
    }

    const modes = [
      { id: "mix", ico: "⚡", title: "5分钟高频混刷", desc: "16张混合卡：闪卡+公式+秒杀题，碎片时间效率最高" },
      { id: "weak", ico: "🎯", title: "薄弱项 / 错题专攻", desc: "专刷错题本与「不熟/模糊」卡片，精准消灭失分点" },
      { id: "formula", ico: "📐", title: "公式默写突击", desc: "随机15条必背公式，遮住右端手写默背再核对" },
      { id: "calc", ico: "🧮", title: "教材计算大题库", desc: "精选全书全部计算型课后原题与Python精准分步解" }
    ];

    const modeGrid = `
      <div class="sprint-modes-grid">
        ${modes.map((m) => `
          <button class="sprint-mode-card ${sprintState.mode === m.id ? "active" : ""}" data-sprint-mode="${m.id}">
            <div class="sprint-mode-t"><span>${m.ico}</span><span>${m.title}</span></div>
            <div class="sprint-mode-d">${m.desc}</div>
          </button>`).join("")}
      </div>`;

    const finished = sprintState.index >= sprintState.queue.length;
    let stageHtml = "";

    if (finished) {
      stageHtml = `
        <div class="card" style="max-width:680px;margin:0 auto;text-align:center;padding:34px 22px;">
          <div style="font-size:44px;margin-bottom:8px;">🎉</div>
          <h3 style="margin:0 0 8px;">本轮速刷闯关完成！</h3>
          <p style="color:var(--muted);margin:0 0 18px;">
            本轮共完成 <strong>${sprintState.doneCount}</strong> 张复习卡 · 一次稳过 <strong>${sprintState.easyCount}</strong> 张 · 错漏重练 <strong>${sprintState.requeuedCount}</strong> 次 · 今日累计已刷 <strong>${state.dailyLog.count}</strong> 项！
          </p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="btn-primary-sm" id="btn-sprint-again">⚡ 再来一轮</button>
            <button class="btn-chip" id="btn-sprint-go-home">返回复习总览</button>
          </div>
        </div>`;
    } else {
      const cur = sprintState.queue[sprintState.index];
      const total = sprintState.queue.length;
      const pct = Math.round((sprintState.index / Math.max(1, total)) * 100);
      const kindLabels = { fc: "闪卡抽背", formula: "公式默写", quiz: "秒杀自测", ex: "计算大题" };

      let cardInner = "";
      if (cur.kind === "fc") {
        cardInner = `
          <div class="sprint-card-q">${MR.renderRichText(cur.data.q)}</div>
          ${sprintState.revealed
            ? `<div class="sprint-reveal-box"><strong>✅ 参考答案：</strong><br/>${MR.renderRichText(cur.data.a)}</div>`
            : `<button class="sprint-tap-reveal" id="btn-sprint-reveal">👆 点击揭晓参考答案</button>`}
        `;
      } else if (cur.kind === "formula") {
        const syms = (cur.data.symbols || []).map((s) => `<span>${MR.renderRichText(s)}</span>`).join("");
        cardInner = `
          <div class="sprint-card-q">请写出【${MR.escapeHtml(cur.data.name)}】的数学表达式 ${cur.data.bookRef ? MR.escapeHtml(cur.data.bookRef) : ""}</div>
          ${cur.data.condition ? `<div style="font-size:13px;color:var(--muted);margin-bottom:8px;">📌 场景：${MR.renderRichText(cur.data.condition)}</div>` : ""}
          ${sprintState.revealed
            ? `<div class="sprint-reveal-box">
                 <div class="blk-formula-eq">${MR.renderTex(cur.data.latex || "", true)}</div>
                 ${syms ? `<div class="blk-formula-syms">${syms}</div>` : ""}
                 ${cur.data.examTip ? `<div style="font-size:12.5px;margin-top:6px;">🎯 ${MR.renderRichText(cur.data.examTip)}</div>` : ""}
               </div>`
            : `<button class="sprint-tap-reveal" id="btn-sprint-reveal">👆 想好后点击核对公式</button>`}
        `;
      } else if (cur.kind === "ex") {
        let tblHtml = "";
        if (cur.data.table && cur.data.table.headers) {
          tblHtml = `<div class="blk-table-wrap" style="margin:8px 0;"><table class="data-table"><thead><tr>${cur.data.table.headers.map((h) => `<th>${MR.renderRichText(h)}</th>`).join("")}</tr></thead><tbody>${(cur.data.table.rows || []).map((r) => `<tr>${r.map((c) => `<td>${MR.renderRichText(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
        }
        cardInner = `
          <div class="sprint-card-q">${MR.escapeHtml(cur.data.num)}：${MR.renderRichText(cur.data.question)}</div>
          ${tblHtml}
          ${sprintState.revealed
            ? `<div class="sprint-reveal-box"><strong>✅ 分步详尽解答：</strong><br/>${MR.renderRichText(cur.data.answer)}</div>`
            : `<button class="sprint-tap-reveal" id="btn-sprint-reveal">👆 思考解题思路，点击查看分步解答</button>`}
        `;
      } else if (cur.kind === "quiz") {
        const picked = sprintState.quizPicked;
        const answered = picked !== null && picked !== undefined;
        cardInner = `
          <div class="sprint-card-q">${MR.renderRichText(cur.data.question)}</div>
          <div class="quiz-opts">
            ${(cur.data.options || []).map((opt, oi) => {
              let cls = "";
              if (answered) {
                if (oi === cur.data.answer) cls = "correct";
                else if (oi === picked) cls = "wrong";
              }
              return `<button class="quiz-opt ${cls}" ${answered ? "disabled" : ""} data-sprint-qopt="${oi}">${MR.renderRichText(opt)}</button>`;
            }).join("")}
          </div>
          ${answered ? `<div class="quiz-exp"><strong>${picked === cur.data.answer ? "✅ 答对了！" : "❌ 答错了，已自动收录到错题本。"}</strong> ${MR.renderRichText(cur.data.explanation || "")}</div>` : ""}
        `;
      }

      stageHtml = `
        <div class="sprint-progress-bar">
          <span>进度 ${sprintState.index + 1} / ${total}</span>
          <div class="prog-bar"><div class="prog-fill" style="width:${pct}%"></div></div>
          <span>稳过 ${sprintState.easyCount}</span>
        </div>
        <div class="sprint-stage">
          <div class="sprint-card" id="sprint-active-card">
            <div class="sprint-card-top">
              <span class="badge badge-pri">${kindLabels[cur.kind]} · ${chDisplayNum(cur.ch)} ${MR.escapeHtml(cur.ch.title)}</span>
              ${cur.requeued ? `<span class="badge badge-danger">🔁 错漏重现</span>` : `<span class="badge badge-neu">${cur.ch.pages || ""}</span>`}
            </div>
            ${cardInner}
          </div>
        </div>
        <div class="sprint-thumb-dock">
          <button class="thumb-rate hard" data-sprint-rate="hard">😵 不熟 · 重来</button>
          <button class="thumb-rate mid" data-sprint-rate="mid">🤔 模糊</button>
          <button class="thumb-rate easy" data-sprint-rate="easy">✅ 稳了</button>
        </div>
        <div class="swipe-tip">📱 手机支持手势：左滑「不熟（3张后自动重现）」 · 右滑「稳了」</div>
      `;
    }

    root.innerHTML = `
      <div class="view-hero">
        <h2>⚡ 碎片速刷闯关模式（手机单手优化）</h2>
        <p>把全书 14 章压缩成 3～5 分钟一轮的高效微复习流。标为「不熟」的卡片会在 3 张后自动重现，直到真正记住！</p>
      </div>
      ${modeGrid}
      ${stageHtml}
    `;

    root.querySelectorAll("[data-sprint-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        startSprint(btn.dataset.sprintMode);
        renderSprintView(root);
      });
    });

    const revBtn = root.querySelector("#btn-sprint-reveal");
    if (revBtn) {
      revBtn.addEventListener("click", () => {
        sprintState.revealed = true;
        renderSprintView(root);
      });
    }

    root.querySelectorAll("[data-sprint-qopt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const oi = parseInt(btn.dataset.sprintQopt, 10);
        const cur = sprintState.queue[sprintState.index];
        sprintState.quizPicked = oi;
        sprintState.revealed = true;
        if (oi !== cur.data.answer) {
          state.wrongBook["q:" + cur.key] = true;
          saveState();
          renderSidebar();
        }
        renderSprintView(root);
      });
    });

    function rateSprint(rating) {
      const cur = sprintState.queue[sprintState.index];
      if (!cur) return;
      if (cur.kind === "fc") state.flashcardRatings[cur.key] = rating;
      if (rating === "hard") {
        if (cur.kind === "ex") state.wrongBook["ex:" + cur.key] = true;
        if (cur.kind === "quiz") state.wrongBook["q:" + cur.key] = true;
        // Re-insert 3 cards later in this session for active spaced retention!
        const insertAt = Math.min(sprintState.queue.length, sprintState.index + 4);
        sprintState.queue.splice(insertAt, 0, Object.assign({}, cur, { requeued: true }));
        sprintState.requeuedCount++;
      } else if (rating === "easy") {
        sprintState.easyCount++;
      }
      sprintState.doneCount++;
      sprintState.index++;
      sprintState.revealed = false;
      sprintState.quizPicked = null;
      bumpDaily(1);
      renderSidebar();
      renderSprintView(root);
    }

    root.querySelectorAll("[data-sprint-rate]").forEach((btn) => {
      btn.addEventListener("click", () => rateSprint(btn.dataset.sprintRate));
    });

    const activeCard = root.querySelector("#sprint-active-card");
    if (activeCard) {
      attachSwipe(activeCard, () => rateSprint("hard"), () => rateSprint("easy"));
    }

    root.querySelector("#btn-sprint-again")?.addEventListener("click", () => {
      startSprint(sprintState.mode);
      renderSprintView(root);
    });
    root.querySelector("#btn-sprint-go-home")?.addEventListener("click", () => navigate("home"));
  }

  // ===== View 2: Chapter Reader =====
  function renderChapter(root, scrollAnchor) {
    const ch = CHAPTERS.find((c) => c.id === currentChapterId) || CHAPTERS[0];
    if (!ch) {
      root.innerHTML = `<div class="card">章节数据尚未加载。</div>`;
      return;
    }
    const chIdx = CHAPTERS.indexOf(ch);
    const prevCh = chIdx > 0 ? CHAPTERS[chIdx - 1] : null;
    const nextCh = chIdx < CHAPTERS.length - 1 ? CHAPTERS[chIdx + 1] : null;
    const st = chMasteryStats(ch);
    const stars = "★".repeat(ch.importance || 3) + "☆".repeat(5 - (ch.importance || 3));

    const takeawaysHtml = (ch.keyTakeaways && ch.keyTakeaways.length)
      ? `<div class="ch-takeaways">
           <div class="ch-takeaways-title">⚡ 本章高频核心速记（开启「背诵挖空」可直接抽背）</div>
           <ul>${ch.keyTakeaways.map((t) => `<li>${MR.renderRichText(t)}</li>`).join("")}</ul>
         </div>`
      : "";

    const tabs = [
      { id: "knowledge", label: "📚 精讲", cnt: (ch.sections || []).length },
      { id: "mindmap", label: "🌳 导图", cnt: (ch.mindmap && ch.mindmap.branches ? ch.mindmap.branches.length : 0) },
      { id: "formulas", label: "📐 公式", cnt: (ch.formulas || []).length },
      { id: "exercises", label: "✍ 习题", cnt: (ch.exercises || []).length },
      { id: "quiz", label: "✅ 自测", cnt: (ch.quiz || []).length },
      { id: "flashcards", label: "🃏 闪卡", cnt: (ch.flashcards || []).length }
    ];

    let tabBody = "";
    if (currentChapterTab === "knowledge") {
      tabBody = (ch.sections || []).map((sec) => {
        const key = ch.id + ":" + sec.id;
        const done = !!state.masteredSections[key];
        const impCls = sec.importance === "核心必考" ? "badge-danger" : sec.importance === "重点掌握" ? "badge-pri" : "badge-neu";
        const lowCls = sec.importance === "理解熟悉" ? "imp-low" : "";
        const blocksHtml = (sec.blocks || []).map(renderBlock).join("");
        const subHtml = (sec.subsections || []).map((sub) => `
          <div class="subsec-block" id="sec-${ch.id}-${sub.id}">
            <div class="subsec-head">
              <h3 class="subsec-title">${MR.escapeHtml(sub.title)}</h3>
              ${sub.pages ? `<span class="badge badge-neu">${MR.escapeHtml(sub.pages)}</span>` : ""}
            </div>
            ${(sub.blocks || []).map(renderBlock).join("")}
          </div>`).join("");

        return `
          <article class="sec-card ${lowCls}" id="sec-${ch.id}-${sec.id}">
            <div class="sec-head">
              <div>
                <div class="sec-title-row">
                  <h2 class="sec-title">${MR.escapeHtml(sec.title)}</h2>
                  ${sec.importance ? `<span class="badge ${impCls}">${MR.escapeHtml(sec.importance)}</span>` : ""}
                  ${sec.pages ? `<span class="badge badge-neu">${MR.escapeHtml(sec.pages)}</span>` : ""}
                </div>
                ${sec.summary ? `<p class="sec-summary">${MR.renderRichText(sec.summary)}</p>` : ""}
              </div>
              <button class="mastery-btn ${done ? "done" : ""}" data-toggle-sec="${key}">
                ${done ? "✓ 已掌握" : "○ 标记掌握"}
              </button>
            </div>
            ${blocksHtml}
            ${subHtml}
          </article>`;
      }).join("");

      tabBody += `
        <div class="note-box">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong>📝 我的本章复习笔记（自动保存）</strong>
            <span style="font-size:12px;color:var(--muted);">已同步</span>
          </div>
          <textarea id="ch-note-input" placeholder="记录老师划的重点、容易搞混的公式符号、自己的口诀...">${MR.escapeHtml(state.notes[ch.id] || "")}</textarea>
        </div>`;
    } else if (currentChapterTab === "mindmap") {
      const mm = ch.mindmap || { root: `${chDisplayNum(ch)} ${ch.title}`, branches: [] };
      tabBody = `
        <div class="mindmap-box">
          <div class="mm-root">${MR.escapeHtml(mm.root)}</div>
          <div class="mm-grid">
            ${(mm.branches || []).map((b) => `
              <div class="mm-branch">
                <div class="mm-branch-t">${MR.escapeHtml(b.title)}</div>
                <ul>${(b.items || []).map((it) => `<li>${MR.renderRichText(it)}</li>`).join("")}</ul>
              </div>`).join("")}
          </div>
        </div>`;
    } else if (currentChapterTab === "formulas") {
      const fms = ch.formulas || [];
      tabBody = fms.length
        ? `<div class="formula-grid">${fms.map((f) => renderFormulaCard(ch, f)).join("")}</div>`
        : `<div class="card">本章以系统架构、原理流程与应用场景为主，无复杂必背计算公式。</div>`;
    } else if (currentChapterTab === "exercises") {
      const exs = ch.exercises || [];
      tabBody = exs.length
        ? exs.map((ex) => renderExerciseCard(ch, ex)).join("")
        : `<div class="card">教材本章未设置课后习题，请切换到「✅ 自测」和「🃏 闪卡」进行巩固训练！</div>`;
    } else if (currentChapterTab === "quiz") {
      const qs = ch.quiz || [];
      tabBody = qs.length
        ? renderQuizListOrSingle(qs.map((q) => ({ ch, q })), null, "chapter", ch)
        : `<div class="card">暂无自测题。</div>`;
    } else if (currentChapterTab === "flashcards") {
      tabBody = `<div id="ch-fc-slot"></div>`;
    }

    root.innerHTML = `
      <header class="ch-header">
        <div class="ch-header-meta">
          <span class="badge badge-pri">${chDisplayNum(ch)}</span>
          <span class="badge badge-neu">教材 ${MR.escapeHtml(ch.pages || "")}</span>
          <span class="badge badge-amb">${stars}</span>
          <span class="badge badge-acc">掌握 ${st.done}/${st.total} 节</span>
          <button class="btn-chip" style="margin-left:auto;" id="btn-master-all-ch">
            ${st.done === st.total && st.total > 0 ? "↺ 取消全章掌握" : "✓ 标记全章已掌握"}
          </button>
        </div>
        <h1>${MR.escapeHtml(ch.title)}</h1>
        <p class="ch-overview">${MR.renderRichText(ch.overview || ch.subtitle || "")}</p>
        ${takeawaysHtml}
      </header>

      <div class="ch-tabs">
        ${tabs.map((t) => `
          <button class="ch-tab ${currentChapterTab === t.id ? "active" : ""}" data-ch-tab="${t.id}">
            <span>${t.label}</span><span class="cnt">(${t.cnt})</span>
          </button>`).join("")}
      </div>

      <div id="ch-tab-body">${tabBody}</div>

      <nav class="ch-pager">
        ${prevCh ? `<button class="pager-btn" data-pager-ch="${prevCh.id}"><div class="pager-dir">← 上一章</div><div class="pager-t">${chDisplayNum(prevCh)} ${MR.escapeHtml(prevCh.title)}</div></button>` : `<div></div>`}
        ${nextCh ? `<button class="pager-btn next" data-pager-ch="${nextCh.id}"><div class="pager-dir">下一章 →</div><div class="pager-t">${chDisplayNum(nextCh)} ${MR.escapeHtml(nextCh.title)}</div></button>` : `<div></div>`}
      </nav>
    `;

    root.querySelectorAll("[data-ch-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentChapterTab = btn.dataset.chTab;
        quizSingleIdx.chapter = 0;
        renderChapter(root);
      });
    });
    root.querySelectorAll("[data-toggle-sec]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const k = btn.dataset.toggleSec;
        state.masteredSections[k] = !state.masteredSections[k];
        if (state.masteredSections[k]) bumpDaily(1);
        else saveState();
        renderSidebar();
        renderChapter(root);
      });
    });
    root.querySelector("#btn-master-all-ch").addEventListener("click", () => {
      const target = !(st.done === st.total && st.total > 0);
      (ch.sections || []).forEach((s) => { state.masteredSections[ch.id + ":" + s.id] = target; });
      saveState();
      renderSidebar();
      renderChapter(root);
    });
    root.querySelectorAll("[data-pager-ch]").forEach((btn) => {
      btn.addEventListener("click", () => openChapter(btn.dataset.pagerCh, "knowledge"));
    });

    const noteInput = root.querySelector("#ch-note-input");
    if (noteInput) {
      noteInput.addEventListener("input", () => {
        state.notes[ch.id] = noteInput.value;
        saveState();
      });
    }

    bindExerciseAndQuizEvents(root, ch);

    if (currentChapterTab === "flashcards") {
      mountFlashcardDeck(root.querySelector("#ch-fc-slot"), ch.id);
    }

    updateClozeFabStat();

    if (scrollAnchor) {
      setTimeout(() => {
        const el = document.getElementById(scrollAnchor);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 30);
    }
  }

  function renderQuizListOrSingle(items, answerMap, modeTag, chapterObj) {
    const isSingle = !!state.quizSingleMode;
    const total = items.length;
    const curIdx = Math.min(Math.max(0, quizSingleIdx[modeTag] || 0), Math.max(0, total - 1));
    quizSingleIdx[modeTag] = curIdx;

    const topBar = `
      <div class="quiz-mode-bar">
        <span style="font-size:13px;color:var(--muted);">共 ${total} 题 · 答错自动收录错题本</span>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button class="btn-chip ${isSingle ? "active" : ""}" data-toggle-qsingle="1">${isSingle ? "📱 单题沉浸：开" : "📋 切为单题刷题"}</button>
          ${modeTag === "chapter" ? `<button class="btn-chip" id="btn-reset-ch-quiz">↺ 重做本章</button>` : ""}
        </div>
      </div>`;

    if (isSingle && total > 0) {
      const item = items[curIdx];
      return topBar + renderQuizCard(item.ch, item.q, curIdx, answerMap, modeTag) + `
        <div class="quiz-single-nav">
          <button class="btn-chip" data-qsingle-step="-1" data-qsingle-tag="${modeTag}" ${curIdx === 0 ? "disabled" : ""}>← 上一题</button>
          <span class="badge badge-neu">${curIdx + 1} / ${total}</span>
          <button class="btn-primary-sm" data-qsingle-step="1" data-qsingle-tag="${modeTag}" ${curIdx >= total - 1 ? "disabled" : ""}>下一题 →</button>
        </div>`;
    }
    return topBar + items.map(({ ch, q }, idx) => renderQuizCard(ch, q, idx, answerMap, modeTag)).join("");
  }

  function renderFormulaCard(ch, f) {
    const syms = (f.symbols || []).map((s) => `<span>${MR.renderRichText(s)}</span>`).join("");
    return `
      <div class="blk-formula">
        <div class="blk-formula-top">
          <span class="blk-formula-name">${MR.escapeHtml(f.name)}</span>
          <span class="badge badge-neu">${chDisplayNum(ch)} ${f.bookRef ? "· " + MR.escapeHtml(f.bookRef) : ""}</span>
        </div>
        <div class="blk-formula-eq">${MR.renderFormulaWithCloze(f.latex || "")}</div>
        ${syms ? `<div class="blk-formula-syms">${syms}</div>` : ""}
        ${f.condition ? `<div class="blk-formula-note">📌 适用条件：${MR.renderRichText(f.condition)}</div>` : ""}
        ${f.examTip ? `<div class="blk-formula-note">🎯 考法提示：${MR.renderRichText(f.examTip)}</div>` : ""}
      </div>`;
  }

  function renderExerciseCard(ch, ex) {
    const wbKey = "ex:" + ch.id + ":" + ex.id;
    const isStarred = !!state.wrongBook[wbKey];
    let tblHtml = "";
    if (ex.table && ex.table.headers) {
      tblHtml = `
        <div class="blk-table-wrap" style="margin:10px 0;">
          <table class="data-table">
            <thead><tr>${ex.table.headers.map((h) => `<th>${MR.renderRichText(h)}</th>`).join("")}</tr></thead>
            <tbody>${(ex.table.rows || []).map((r) => `<tr>${r.map((c) => `<td>${MR.renderRichText(c)}</td>`).join("")}</tr>`).join("")}</tbody>
          </table>
          <div class="table-scroll-hint">← 左右滑动查看完整表格 →</div>
        </div>`;
    }
    const kp = (ex.keyPoints || []).map((k) => `<span class="badge badge-neu">${MR.escapeHtml(k)}</span>`).join(" ");
    return `
      <div class="ex-card">
        <div class="ex-head">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="badge badge-pri">${MR.escapeHtml(ex.num || ex.id)}</span>
            <span class="badge badge-neu">${chDisplayNum(ch)}</span>
            ${kp}
          </div>
          <div class="ex-actions">
            <button class="btn-chip ${isStarred ? "active" : ""}" data-toggle-wb="${wbKey}">${isStarred ? "★ 已收藏" : "☆ 标重点"}</button>
            <button class="btn-primary-sm" data-toggle-ans="ans-${wbKey}">查看解答</button>
          </div>
        </div>
        <div class="ex-q">${MR.renderRichText(ex.question || "")}</div>
        ${tblHtml}
        <div class="ex-ans-wrap" id="ans-${wbKey}" style="display:none;">
          <div style="font-weight:700;color:var(--accent);margin-bottom:6px;">✅ 参考解答与分步解析：</div>
          <div>${MR.renderRichText(ex.answer || "")}</div>
        </div>
      </div>`;
  }

  function renderQuizCard(ch, q, idx, answerMap, modeTag) {
    const qKey = ch.id + ":" + q.id;
    const chosen = answerMap ? answerMap[qKey] : state.quizAnswers[qKey];
    const answered = chosen !== undefined && chosen !== null;
    const wbKey = "q:" + qKey;
    const isWrongStar = !!state.wrongBook[wbKey];
    const quizMode = modeTag === true ? "mock" : (modeTag || "chapter");
    return `
      <div class="quiz-card">
        <div class="ex-head">
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="badge badge-pri">第 ${idx + 1} 题</span>
            <span class="badge badge-neu">${q.type === "tf" ? "判断题" : "单选题"} · ${chDisplayNum(ch)}</span>
          </div>
          <button class="btn-chip ${isWrongStar ? "active" : ""}" data-toggle-wb="${wbKey}">${isWrongStar ? "★ 错题本" : "☆ 收藏"}</button>
        </div>
        <div class="ex-q">${MR.renderRichText(q.question || "")}</div>
        <div class="quiz-opts">
          ${(q.options || []).map((opt, oi) => {
            let cls = "";
            if (answered) {
              if (oi === q.answer) cls = "correct";
              else if (oi === chosen) cls = "wrong";
            }
            return `<button class="quiz-opt ${cls}" ${answered ? "disabled" : ""} data-quiz-pick="${qKey}" data-opt-idx="${oi}" data-correct-idx="${q.answer}" data-quiz-mode="${quizMode}">${MR.renderRichText(opt)}</button>`;
          }).join("")}
        </div>
        ${answered ? `<div class="quiz-exp"><strong>${chosen === q.answer ? "✅ 回答正确！" : "❌ 回答错误，已自动收录到错题本。"}</strong> ${MR.renderRichText(q.explanation || "")}</div>` : ""}
      </div>`;
  }

  function bindExerciseAndQuizEvents(container, chapterObj) {
    container.querySelectorAll("[data-toggle-ans]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = document.getElementById(btn.dataset.toggleAns);
        if (!target) return;
        const open = target.style.display === "none";
        target.style.display = open ? "block" : "none";
        btn.textContent = open ? "收起解答" : "查看解答";
      });
    });

    container.querySelectorAll("[data-toggle-wb]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const k = btn.dataset.toggleWb;
        state.wrongBook[k] = !state.wrongBook[k];
        if (!state.wrongBook[k]) delete state.wrongBook[k];
        saveState();
        renderSidebar();
        render();
      });
    });

    container.querySelectorAll("[data-quiz-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qKey = btn.dataset.quizPick;
        const oi = parseInt(btn.dataset.optIdx, 10);
        const corr = parseInt(btn.dataset.correctIdx, 10);
        const quizMode = btn.dataset.quizMode || "chapter";
        if (quizMode === "mock") mockExamAnswers[qKey] = oi;
        else if (quizMode === "wrong") wrongBookAnswers[qKey] = oi;
        else state.quizAnswers[qKey] = oi;
        if (oi !== corr) state.wrongBook["q:" + qKey] = true;
        bumpDaily(1);
        renderSidebar();
        render();
      });
    });

    container.querySelectorAll("[data-toggle-qsingle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.quizSingleMode = !state.quizSingleMode;
        saveState();
        render();
      });
    });

    container.querySelectorAll("[data-qsingle-step]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const step = parseInt(btn.dataset.qsingleStep, 10);
        const tag = btn.dataset.qsingleTag;
        quizSingleIdx[tag] = Math.max(0, (quizSingleIdx[tag] || 0) + step);
        render();
      });
    });

    const resetBtn = container.querySelector("#btn-reset-ch-quiz");
    if (resetBtn && chapterObj) {
      resetBtn.addEventListener("click", () => {
        (chapterObj.quiz || []).forEach((q) => delete state.quizAnswers[chapterObj.id + ":" + q.id]);
        quizSingleIdx.chapter = 0;
        saveState();
        render();
      });
    }
  }

  // ===== View 3: Global Formula Cheat Sheet =====
  function renderFormulasView(root) {
    const all = getAllFormulas();
    root.innerHTML = `
      <div class="view-hero">
        <h2>📐 全书核心公式速查手册（共 ${all.length} 条）</h2>
        <p>覆盖教材全部必考公式、符号物理意义、适用条件与考场变形。开启「背诵挖空」即可遮住所有公式右侧进行默写自测！</p>
      </div>
      <div class="filter-bar">
        <select id="fm-ch-filter">
          <option value="all">全部章节 (${all.length}条)</option>
          ${CHAPTERS.filter((c) => (c.formulas || []).length > 0).map((c) => `<option value="${c.id}">${chDisplayNum(c)} ${c.title} (${c.formulas.length})</option>`).join("")}
        </select>
        <input type="text" id="fm-kw-filter" placeholder="搜索公式名称、符号或考点..." style="flex:1;min-width:180px;"/>
        <button class="btn-primary-sm" id="fm-cloze-btn">${state.clozeMode ? "已开启右侧默写遮罩" : "🙈 遮住右侧自测公式"}</button>
      </div>
      <div class="formula-grid" id="fm-list"></div>
    `;

    const sel = root.querySelector("#fm-ch-filter");
    const kw = root.querySelector("#fm-kw-filter");
    const list = root.querySelector("#fm-list");

    function paint() {
      const cid = sel.value;
      const q = kw.value.trim().toLowerCase();
      const filtered = all.filter(({ ch, f }) => {
        if (cid !== "all" && ch.id !== cid) return false;
        if (q) {
          const hay = `${f.name} ${f.latex} ${(f.symbols || []).join(" ")} ${f.condition || ""} ${f.examTip || ""} ${ch.title}`.toLowerCase();
          return hay.includes(q);
        }
        return true;
      });
      list.innerHTML = filtered.length
        ? filtered.map(({ ch, f }) => renderFormulaCard(ch, f)).join("")
        : `<div class="card">没有匹配到相关公式，试试更换关键词。</div>`;
      updateClozeFabStat();
    }

    sel.addEventListener("change", paint);
    kw.addEventListener("input", paint);
    root.querySelector("#fm-cloze-btn").addEventListener("click", () => {
      state.clozeMode = !state.clozeMode;
      allRevealed = false;
      saveState();
      applyModes();
    });
    paint();
  }

  // ===== View 4: Cross-Chapter Comparisons =====
  function renderComparisonsView(root) {
    root.innerHTML = `
      <div class="view-hero">
        <h2>⚖ 全书高频横向对比总表（${COMPARISONS.length} 大专题）</h2>
        <p>将全书易混淆知识点整理为结构化对比矩阵，手机端支持左右滑动查阅，并支持「背诵挖空」自测！</p>
      </div>
      ${COMPARISONS.map((cmp) => `
        <div class="card" style="margin-bottom:16px;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
            <span class="badge badge-pri">${MR.escapeHtml(cmp.tag)}</span>
            <h3 style="margin:0;font-size:16.5px;">${MR.escapeHtml(cmp.title)}</h3>
          </div>
          <p style="margin:0 0 12px;font-size:13.5px;color:var(--muted);">${MR.renderRichText(cmp.desc)}</p>
          <div class="blk-table-wrap">
            <table class="data-table">
              <thead><tr>${cmp.headers.map((h) => `<th>${MR.renderRichText(h)}</th>`).join("")}</tr></thead>
              <tbody>${cmp.rows.map((r) => `<tr>${r.map((c) => `<td>${MR.renderRichText(c)}</td>`).join("")}</tr>`).join("")}</tbody>
            </table>
            <div class="table-scroll-hint">← 左右滑动查看完整对比 →</div>
          </div>
        </div>`).join("")}
    `;
    updateClozeFabStat();
  }

  // ===== View 5: Interactive Simulators =====
  function renderSimulatorsView(root) {
    if (window.Simulators && typeof window.Simulators.mountAll === "function") {
      window.Simulators.mountAll(root);
    } else {
      root.innerHTML = `<div class="card">交互实验模块加载失败。</div>`;
    }
  }

  // ===== View 6: Touch-Swipe Flashcards =====
  function mountFlashcardDeck(container, fixedChapterId) {
    const chFilter = fixedChapterId || fcSession.chapterFilter;
    const all = getAllFlashcards().filter(({ ch, fc }) => {
      if (chFilter !== "all" && ch.id !== chFilter) return false;
      if (fcSession.onlyUnmastered && state.flashcardRatings[ch.id + ":" + fc.id] === "easy") return false;
      return true;
    });
    fcSession.deck = all;
    if (fcSession.index >= all.length) fcSession.index = 0;

    const filterHtml = fixedChapterId ? "" : `
      <select id="fc-ch-sel">
        <option value="all">全书闪卡 (${getAllFlashcards().length}张)</option>
        ${CHAPTERS.map((c) => `<option value="${c.id}" ${chFilter === c.id ? "selected" : ""}>${chDisplayNum(c)} ${c.title} (${(c.flashcards || []).length})</option>`).join("")}
      </select>`;

    if (!all.length) {
      container.innerHTML = `
        <div class="fc-toolbar">
          ${filterHtml}
          <button class="btn-chip" id="fc-toggle-unm">${fcSession.onlyUnmastered ? "显示全部闪卡" : "仅看未掌握"}</button>
        </div>
        <div class="card" style="text-align:center;padding:36px;">
          <h3>🎉 当前筛选范围的闪卡已全部掌握！</h3>
          <p style="color:var(--muted);">点击「显示全部闪卡」进行第二轮巩固，或切换其他章节。</p>
        </div>`;
      bindFcToolbar(container, fixedChapterId);
      return;
    }

    const item = all[fcSession.index];
    const fcKey = item.ch.id + ":" + item.fc.id;
    const rating = state.flashcardRatings[fcKey];
    const rateLabels = { hard: "🔴 不熟", mid: "🟡 模糊", easy: "🟢 已掌握" };

    container.innerHTML = `
      <div class="fc-toolbar">
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          ${filterHtml}
          <button class="btn-chip ${fcSession.onlyUnmastered ? "active" : ""}" id="fc-toggle-unm">仅看未掌握</button>
          <button class="btn-chip" id="fc-shuffle">🔀 随机</button>
        </div>
        <span class="badge badge-neu">第 ${fcSession.index + 1} / ${all.length} 张</span>
      </div>
      <div class="fc-stage">
        <div class="fc-card ${fcSession.flipped ? "flipped" : ""}" id="fc-active-card">
          <div class="fc-face fc-front">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <span class="badge badge-pri">${chDisplayNum(item.ch)} · ${MR.escapeHtml(item.fc.tag || "核心考点")}</span>
              ${rating ? `<span class="badge badge-neu">${rateLabels[rating]}</span>` : `<span class="badge badge-neu">未标记</span>`}
            </div>
            <div class="fc-q">${MR.renderRichText(item.fc.q)}</div>
            <div class="fc-hint">轻触翻面查看答案 · 手机支持左滑「不熟」/ 右滑「已掌握」</div>
          </div>
          <div class="fc-face fc-back">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <span class="badge badge-acc">参考答案 · ${chDisplayNum(item.ch)}</span>
              <span class="badge badge-neu">${MR.escapeHtml(item.fc.tag || "")}</span>
            </div>
            <div class="fc-a">${MR.renderRichText(item.fc.a)}</div>
            <div class="fc-hint">点击下方评分或左右滑动自动切下一张</div>
          </div>
        </div>
      </div>
      <div class="fc-controls">
        <button class="btn-chip" id="fc-prev">← 上一张</button>
        <div class="fc-rate-group">
          <button class="rate-btn hard" data-fc-rate="hard">1 · 不熟</button>
          <button class="rate-btn mid" data-fc-rate="mid">2 · 模糊</button>
          <button class="rate-btn easy" data-fc-rate="easy">3 · 已掌握</button>
        </div>
        <button class="btn-chip" id="fc-next">下一张 →</button>
      </div>
    `;

    bindFcToolbar(container, fixedChapterId);

    function rateCard(r) {
      state.flashcardRatings[fcKey] = r;
      bumpDaily(1);
      fcSession.flipped = false;
      fcSession.index = (fcSession.index + 1) % Math.max(1, all.length);
      mountFlashcardDeck(container, fixedChapterId);
    }

    const card = container.querySelector("#fc-active-card");
    card.addEventListener("click", () => {
      fcSession.flipped = !fcSession.flipped;
      card.classList.toggle("flipped", fcSession.flipped);
    });
    attachSwipe(card, () => rateCard("hard"), () => rateCard("easy"));

    container.querySelector("#fc-prev").addEventListener("click", () => {
      fcSession.index = (fcSession.index - 1 + all.length) % all.length;
      fcSession.flipped = false;
      mountFlashcardDeck(container, fixedChapterId);
    });
    container.querySelector("#fc-next").addEventListener("click", () => {
      fcSession.index = (fcSession.index + 1) % all.length;
      fcSession.flipped = false;
      mountFlashcardDeck(container, fixedChapterId);
    });
    container.querySelectorAll("[data-fc-rate]").forEach((btn) => {
      btn.addEventListener("click", () => rateCard(btn.dataset.fcRate));
    });
  }

  function bindFcToolbar(container, fixedChapterId) {
    const sel = container.querySelector("#fc-ch-sel");
    if (sel) {
      sel.addEventListener("change", () => {
        fcSession.chapterFilter = sel.value;
        fcSession.index = 0;
        fcSession.flipped = false;
        mountFlashcardDeck(container, fixedChapterId);
      });
    }
    const unm = container.querySelector("#fc-toggle-unm");
    if (unm) {
      unm.addEventListener("click", () => {
        fcSession.onlyUnmastered = !fcSession.onlyUnmastered;
        fcSession.index = 0;
        fcSession.flipped = false;
        mountFlashcardDeck(container, fixedChapterId);
      });
    }
    const shuf = container.querySelector("#fc-shuffle");
    if (shuf) {
      shuf.addEventListener("click", () => {
        fcSession.index = Math.floor(Math.random() * Math.max(1, fcSession.deck.length));
        fcSession.flipped = false;
        mountFlashcardDeck(container, fixedChapterId);
      });
    }
  }

  function renderFlashcardsView(root) {
    root.innerHTML = `
      <div class="view-hero">
        <h2>🃏 主动回忆闪卡系统（全书共 ${getAllFlashcards().length} 张）</h2>
        <p>手机支持轻触翻面、左滑「不熟」/ 右滑「已掌握」；桌面端支持 <code>Space</code> 翻面、<code>1/2/3</code> 评分、<code>←/→</code> 切换。</p>
      </div>
      <div id="global-fc-slot"></div>
    `;
    mountFlashcardDeck(root.querySelector("#global-fc-slot"), null);
  }

  // ===== View 7: Exercises + Mock Exam + Wrong Book =====
  function renderPracticeView(root) {
    const allEx = getAllExercises();
    const allQ = getAllQuiz();
    const wbKeys = Object.keys(state.wrongBook).filter((k) => state.wrongBook[k]);

    let body = "";
    if (practiceTab === "exercises") {
      const filtered = allEx.filter(({ ch }) => practiceChapterFilter === "all" || ch.id === practiceChapterFilter);
      body = `
        <div class="filter-bar">
          <select id="pr-ch-sel">
            <option value="all">全部章节课后习题 (${allEx.length}题)</option>
            ${CHAPTERS.filter((c) => (c.exercises || []).length > 0).map((c) => `<option value="${c.id}" ${practiceChapterFilter === c.id ? "selected" : ""}>${chDisplayNum(c)} ${c.title} (${c.exercises.length}题)</option>`).join("")}
          </select>
          <button class="btn-chip" id="btn-expand-all-ex">展开全部解答</button>
        </div>
        ${filtered.map(({ ch, ex }) => renderExerciseCard(ch, ex)).join("")}
      `;
    } else if (practiceTab === "mock") {
      if (!mockExamQuestions.length) generateMockExam();
      const answeredCount = mockExamQuestions.filter(({ ch, q }) => mockExamAnswers[ch.id + ":" + q.id] !== undefined).length;
      const correctCount = mockExamQuestions.filter(({ ch, q }) => mockExamAnswers[ch.id + ":" + q.id] === q.answer).length;
      body = `
        <div class="card" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div>
            <strong>🎯 全书随机综合模拟卷（${mockExamQuestions.length} 题）</strong>
            <div style="font-size:12.5px;color:var(--muted);margin-top:3px;">已完成 ${answeredCount}/${mockExamQuestions.length} 题 ｜ 正确 ${correctCount} 题（${answeredCount ? Math.round((correctCount / answeredCount) * 100) : 0}%）</div>
          </div>
          <button class="btn-primary-sm" id="btn-new-mock">🔀 重新抽卷</button>
        </div>
        ${renderQuizListOrSingle(mockExamQuestions, mockExamAnswers, "mock", null)}
      `;
    } else if (practiceTab === "wrong") {
      if (!wbKeys.length) {
        body = `<div class="card" style="text-align:center;padding:36px;"><h3>✨ 错题本与重点收藏目前为空</h3><p style="color:var(--muted);">做自测题答错时会自动加入这里，你也可以在任意课后习题上点击「☆ 标重点」收藏！</p></div>`;
      } else {
        let qIdx = 0;
        const itemsHtml = wbKeys.map((k) => {
          const parts = k.split(":");
          const kind = parts[0], chId = parts[1], itemId = parts.slice(2).join(":");
          const ch = CHAPTERS.find((c) => c.id === chId);
          if (!ch) return "";
          if (kind === "ex") {
            const ex = (ch.exercises || []).find((e) => e.id === itemId);
            return ex ? renderExerciseCard(ch, ex) : "";
          } else {
            const q = (ch.quiz || []).find((x) => x.id === itemId);
            return q ? renderQuizCard(ch, q, qIdx++, wrongBookAnswers, "wrong") : "";
          }
        }).join("");
        body = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;gap:8px;flex-wrap:wrap;">
            <span style="font-size:13.5px;color:var(--muted);">共收录 ${wbKeys.length} 道错题/重点习题（支持直接重做检验）</span>
            <div style="display:flex;gap:8px;">
              <button class="btn-chip" id="btn-retry-wb">↺ 重做错题</button>
              <button class="btn-chip" id="btn-clear-wb">清空错题本</button>
            </div>
          </div>
          ${itemsHtml}
        `;
      }
    }

    root.innerHTML = `
      <div class="view-hero">
        <h2>✍ 课后习题全解、模拟考与错题本</h2>
        <p>完整收录原版 69 道课后习题分步解答与 ${allQ.length} 题自测题库，手机端默认开启单题沉浸刷题！</p>
      </div>
      <div class="ch-tabs">
        <button class="ch-tab ${practiceTab === "exercises" ? "active" : ""}" data-pr-tab="exercises">📖 习题全解 <span class="cnt">(${allEx.length})</span></button>
        <button class="ch-tab ${practiceTab === "mock" ? "active" : ""}" data-pr-tab="mock">🎯 随机模拟考 <span class="cnt">(20题)</span></button>
        <button class="ch-tab ${practiceTab === "wrong" ? "active" : ""}" data-pr-tab="wrong">📌 错题本 <span class="cnt">(${wbKeys.length})</span></button>
      </div>
      <div id="pr-body">${body}</div>
    `;

    root.querySelectorAll("[data-pr-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        practiceTab = btn.dataset.prTab;
        renderPracticeView(root);
      });
    });

    const chSel = root.querySelector("#pr-ch-sel");
    if (chSel) {
      chSel.addEventListener("change", () => {
        practiceChapterFilter = chSel.value;
        renderPracticeView(root);
      });
    }
    const expAll = root.querySelector("#btn-expand-all-ex");
    if (expAll) {
      expAll.addEventListener("click", () => {
        root.querySelectorAll(".ex-ans-wrap").forEach((el) => { el.style.display = "block"; });
        root.querySelectorAll("[data-toggle-ans]").forEach((b) => { b.textContent = "收起解答"; });
      });
    }
    const newMock = root.querySelector("#btn-new-mock");
    if (newMock) {
      newMock.addEventListener("click", () => {
        generateMockExam();
        quizSingleIdx.mock = 0;
        renderPracticeView(root);
      });
    }
    const retryWb = root.querySelector("#btn-retry-wb");
    if (retryWb) {
      retryWb.addEventListener("click", () => {
        wrongBookAnswers = {};
        renderPracticeView(root);
      });
    }
    const clearWb = root.querySelector("#btn-clear-wb");
    if (clearWb) {
      clearWb.addEventListener("click", () => {
        if (confirm("确定清空所有错题与重点收藏记录吗？")) {
          state.wrongBook = {};
          wrongBookAnswers = {};
          saveState();
          renderSidebar();
          renderPracticeView(root);
        }
      });
    }
    bindExerciseAndQuizEvents(root, null);
  }

  function generateMockExam() {
    mockExamQuestions = shuffle(getAllQuiz()).slice(0, Math.min(20, getAllQuiz().length));
    mockExamAnswers = {};
  }

  // ===== Global Instant Search (Desktop Bar + Mobile Full-Screen Modal) =====
  function buildSearchIndex() {
    const idx = [];
    CHAPTERS.forEach((ch) => {
      idx.push({
        type: "章节", chId: ch.id, tab: "knowledge", anchor: null,
        title: `${chDisplayNum(ch)} ${ch.title} (${ch.pages || ""})`,
        text: `${ch.subtitle || ""} ${ch.overview || ""}`
      });
      (ch.sections || []).forEach((sec) => {
        const blockText = (sec.blocks || []).map((b) => `${b.title || ""} ${b.content || ""} ${(b.items || []).join(" ")} ${b.name || ""}`).join(" ");
        idx.push({
          type: "小节", chId: ch.id, tab: "knowledge", anchor: `sec-${ch.id}-${sec.id}`,
          title: `${sec.title} (${sec.pages || ""})`,
          text: `${sec.summary || ""} ${blockText}`
        });
        (sec.subsections || []).forEach((sub) => {
          const sbText = (sub.blocks || []).map((b) => `${b.title || ""} ${b.content || ""} ${(b.items || []).join(" ")} ${b.name || ""}`).join(" ");
          idx.push({
            type: "知识点", chId: ch.id, tab: "knowledge", anchor: `sec-${ch.id}-${sub.id}`,
            title: `${sub.title} (${sub.pages || ""})`,
            text: sbText
          });
        });
      });
      (ch.formulas || []).forEach((f) => {
        idx.push({
          type: "公式", chId: ch.id, tab: "formulas", anchor: null,
          title: `${f.name} ${f.bookRef || ""} (${chDisplayNum(ch)})`,
          text: `${f.latex || ""} ${(f.symbols || []).join(" ")} ${f.condition || ""}`
        });
      });
      (ch.exercises || []).forEach((ex) => {
        idx.push({
          type: "习题", chId: ch.id, tab: "exercises", anchor: null,
          title: `${ex.num} (${chDisplayNum(ch)} ${ch.title})`,
          text: `${ex.question || ""} ${ex.answer || ""}`
        });
      });
    });
    return idx;
  }

  let SEARCH_INDEX = [];

  function queryHits(rawQ) {
    const q = (rawQ || "").trim().toLowerCase();
    if (!q) return [];
    return SEARCH_INDEX.filter((item) =>
      item.title.toLowerCase().includes(q) || item.text.toLowerCase().includes(q)
    ).slice(0, 20);
  }

  function renderHitsInto(container, hits, onPick) {
    if (!hits.length) {
      container.innerHTML = `<div class="search-empty">未找到匹配教材内容，试试搜索“电桥”“霍尔”“冷端”或页码“P45”。</div>`;
      return;
    }
    container.innerHTML = hits.map((h, i) => {
      const clean = h.text.replace(/\[\[|\]\]|\$/g, "").slice(0, 96);
      return `
        <div class="search-hit" data-hit-idx="${i}">
          <div class="search-hit-top">
            <span class="badge badge-pri">${h.type}</span>
            <span>${MR.escapeHtml(h.title)}</span>
          </div>
          <div class="search-hit-snip">${MR.escapeHtml(clean)}…</div>
        </div>`;
    }).join("");
    container.querySelectorAll(".search-hit").forEach((el) => {
      el.addEventListener("click", () => onPick(hits[parseInt(el.dataset.hitIdx, 10)]));
    });
  }

  function openSearchModal() {
    const modal = document.getElementById("search-modal");
    const inp = document.getElementById("modal-search-input");
    if (!modal || !inp) return;
    modal.classList.add("open");
    setTimeout(() => inp.focus(), 40);
  }

  function closeSearchModal() {
    document.getElementById("search-modal")?.classList.remove("open");
  }

  function initSearch() {
    SEARCH_INDEX = buildSearchIndex();
    // Desktop inline search
    const input = document.getElementById("global-search");
    const drop = document.getElementById("search-dropdown");
    if (input && drop) {
      const runDesk = () => {
        const q = input.value.trim();
        if (!q) { drop.classList.remove("open"); return; }
        renderHitsInto(drop, queryHits(q), (hit) => {
          drop.classList.remove("open");
          input.value = "";
          openChapter(hit.chId, hit.tab, hit.anchor);
        });
        drop.classList.add("open");
      };
      input.addEventListener("input", runDesk);
      input.addEventListener("focus", runDesk);
      document.addEventListener("click", (e) => {
        if (!e.target.closest(".search-box")) drop.classList.remove("open");
      });
    }

    // Mobile / Quick Search Modal
    const mInp = document.getElementById("modal-search-input");
    const mRes = document.getElementById("modal-search-results");
    if (mInp && mRes) {
      const runMod = () => {
        const q = mInp.value.trim();
        if (!q) {
          mRes.innerHTML = `<div class="search-empty">输入任意知识点、传感器、公式名称或教材页码即可直达。</div>`;
          return;
        }
        renderHitsInto(mRes, queryHits(q), (hit) => {
          closeSearchModal();
          mInp.value = "";
          openChapter(hit.chId, hit.tab, hit.anchor);
        });
      };
      mInp.addEventListener("input", runMod);
      document.querySelectorAll("[data-hot]").forEach((btn) => {
        btn.addEventListener("click", () => {
          mInp.value = btn.dataset.hot;
          runMod();
        });
      });
      runMod();
    }

    document.getElementById("btn-mobile-search")?.addEventListener("click", openSearchModal);
    document.getElementById("search-modal-close")?.addEventListener("click", closeSearchModal);
    document.getElementById("search-modal")?.addEventListener("click", (e) => {
      if (e.target.id === "search-modal") closeSearchModal();
    });
  }

  // ===== Sheets & Export/Import =====
  function openSheet(id) {
    closeAllSheets();
    if (id === "chapter-sheet") renderChapterSheet();
    document.getElementById(id)?.classList.add("open");
  }
  function closeAllSheets() {
    document.querySelectorAll(".sheet-backdrop.open").forEach((el) => el.classList.remove("open"));
  }
  function exportProgress() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "传感技术复习进度备份.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  // ===== Navigation & Main Render =====
  function navigate(view) {
    currentView = view;
    state.lastView = view;
    saveState();
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function openChapter(chId, tab, anchor) {
    currentView = "chapter";
    currentChapterId = chId;
    currentChapterTab = tab || "knowledge";
    expandedChapterIds.add(chId);
    state.lastView = "chapter";
    state.lastChapterId = chId;
    saveState();
    render(anchor);
    if (!anchor) window.scrollTo({ top: 0, behavior: "instant" });
  }

  function render(scrollAnchor) {
    renderSidebar();
    updateMobileTopTitle();
    const root = document.getElementById("main-content");
    if (!root) return;
    if (currentView === "home") renderHome(root);
    else if (currentView === "sprint") renderSprintView(root);
    else if (currentView === "chapter") renderChapter(root, scrollAnchor);
    else if (currentView === "formulas") renderFormulasView(root);
    else if (currentView === "comparisons") renderComparisonsView(root);
    else if (currentView === "simulators") renderSimulatorsView(root);
    else if (currentView === "flashcards") renderFlashcardsView(root);
    else if (currentView === "practice") renderPracticeView(root);
    else renderHome(root);
    updateClozeFabStat();
  }

  function closeMobileSidebar() {
    document.getElementById("sidebar")?.classList.remove("open");
    document.getElementById("sidebar-backdrop")?.classList.remove("open");
  }

  // ===== Global Event Delegation & Shortcuts =====
  function initGlobalEvents() {
    document.addEventListener("click", (e) => {
      if (!state.clozeMode) return;
      const cl = e.target.closest(".cloze");
      if (cl) {
        cl.classList.toggle("revealed");
        updateClozeFabStat();
      }
    });

    function toggleCloze() {
      state.clozeMode = !state.clozeMode;
      allRevealed = false;
      saveState();
      applyModes();
      document.querySelectorAll(".cloze.revealed").forEach((el) => el.classList.remove("revealed"));
      updateClozeFabStat();
    }

    function toggleRevealAll() {
      allRevealed = !allRevealed;
      document.querySelectorAll(".cloze").forEach((el) => el.classList.toggle("revealed", allRevealed));
      updateClozeFabStat();
    }

    document.getElementById("btn-cloze")?.addEventListener("click", toggleCloze);
    document.getElementById("btn-cloze-reveal")?.addEventListener("click", toggleRevealAll);
    document.getElementById("fab-reveal-all")?.addEventListener("click", toggleRevealAll);
    document.getElementById("fab-cloze-off")?.addEventListener("click", toggleCloze);
    document.getElementById("fab-reveal-next")?.addEventListener("click", () => {
      const next = document.querySelector(".cloze:not(.revealed)");
      if (next) {
        next.classList.add("revealed");
        next.scrollIntoView({ behavior: "smooth", block: "center" });
        updateClozeFabStat();
      }
    });

    function toggleSprintHighlight() {
      state.sprintMode = !state.sprintMode;
      saveState();
      applyModes();
    }
    document.getElementById("btn-sprint")?.addEventListener("click", toggleSprintHighlight);
    document.getElementById("sheet-toggle-sprint")?.addEventListener("click", toggleSprintHighlight);

    document.getElementById("btn-theme")?.addEventListener("click", () => {
      const order = ["light", "sepia", "dark"];
      state.theme = order[(order.indexOf(state.theme) + 1) % order.length];
      saveState();
      applyTheme();
      if (currentView === "simulators") render();
    });

    // Settings sheet & bottom nav
    document.getElementById("btn-settings")?.addEventListener("click", () => openSheet("settings-sheet"));
    document.querySelectorAll("[data-close-sheet]").forEach((btn) => {
      btn.addEventListener("click", closeAllSheets);
    });
    document.querySelectorAll(".sheet-backdrop").forEach((bd) => {
      bd.addEventListener("click", (e) => { if (e.target === bd) closeAllSheets(); });
    });
    document.querySelectorAll("[data-sheet-go]").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeAllSheets();
        navigate(btn.dataset.sheetGo);
      });
    });
    document.querySelectorAll("[data-set-theme]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.theme = btn.dataset.setTheme;
        saveState();
        applyTheme();
        if (currentView === "simulators") render();
      });
    });
    document.querySelectorAll("[data-set-font]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.fontSize = btn.dataset.setFont;
        saveState();
        applyTheme();
      });
    });

    document.getElementById("sheet-export")?.addEventListener("click", exportProgress);
    const impFile = document.getElementById("global-import-file");
    document.getElementById("sheet-import")?.addEventListener("click", () => impFile?.click());
    impFile?.addEventListener("change", () => {
      const f = impFile.files && impFile.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          state = Object.assign(defaultState(), JSON.parse(reader.result));
          saveState();
          applyTheme();
          applyModes();
          closeAllSheets();
          render();
          alert("复习进度导入成功！");
        } catch (e) {
          alert("导入失败：JSON 文件格式不正确。");
        }
      };
      reader.readAsText(f);
    });

    // Mobile bottom dock
    document.querySelectorAll("[data-bnav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.bnav;
        if (target === "chapters") openSheet("chapter-sheet");
        else navigate(target);
      });
    });

    document.getElementById("menu-toggle")?.addEventListener("click", () => {
      document.getElementById("sidebar")?.classList.toggle("open");
      document.getElementById("sidebar-backdrop")?.classList.toggle("open");
    });
    document.getElementById("sidebar-backdrop")?.addEventListener("click", closeMobileSidebar);

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeSearchModal();
        closeAllSheets();
        closeMobileSidebar();
        return;
      }
      const tag = (e.target.tagName || "").toLowerCase();
      const inInput = tag === "input" || tag === "textarea" || tag === "select";

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (window.innerWidth <= 960) openSearchModal();
        else document.getElementById("global-search")?.focus();
        return;
      }
      if (inInput) return;

      if (e.key === "/") {
        e.preventDefault();
        if (window.innerWidth <= 960) openSearchModal();
        else document.getElementById("global-search")?.focus();
      } else if (e.key.toLowerCase() === "c") {
        toggleCloze();
      } else if (currentView === "flashcards" || (currentView === "chapter" && currentChapterTab === "flashcards")) {
        if (e.code === "Space") { e.preventDefault(); document.getElementById("fc-active-card")?.click(); }
        else if (e.key === "1") document.querySelector('[data-fc-rate="hard"]')?.click();
        else if (e.key === "2") document.querySelector('[data-fc-rate="mid"]')?.click();
        else if (e.key === "3") document.querySelector('[data-fc-rate="easy"]')?.click();
        else if (e.key === "ArrowLeft") document.getElementById("fc-prev")?.click();
        else if (e.key === "ArrowRight") document.getElementById("fc-next")?.click();
      }
    });
  }

  function applyHashRoute() {
    const h = (window.location.hash || "").replace(/^#/, "");
    if (!h) return;
    if (h.startsWith("ch=") || h.startsWith("view=")) {
      const params = new URLSearchParams(h);
      if (params.has("cloze")) state.clozeMode = params.get("cloze") === "1";
      if (params.has("theme")) state.theme = params.get("theme");
      if (params.has("font")) state.fontSize = params.get("font");
      if (params.has("ch")) {
        currentView = "chapter";
        currentChapterId = params.get("ch");
        currentChapterTab = params.get("tab") || "knowledge";
        expandedChapterIds.add(currentChapterId);
      } else if (params.has("view")) {
        currentView = params.get("view");
        if (params.has("tab")) practiceTab = params.get("tab");
        if (params.has("smode")) sprintState.mode = params.get("smode");
      }
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyHashRoute();
    applyTheme();
    applyModes();
    initSearch();
    initGlobalEvents();
    render();
  });
})();
