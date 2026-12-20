/**
 * High-precision offline-first LaTeX math + Cloze markup renderer.
 * Works 100% offline on file:// protocol with zero external dependencies,
 * while automatically using KaTeX if loaded in window.katex.
 */
(function () {
  "use strict";

  const GREEK_AND_SYMBOLS = {
    // Lowercase Greek
    alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ϵ", varepsilon: "ε",
    zeta: "ζ", eta: "η", theta: "θ", vartheta: "ϑ", iota: "ι", kappa: "κ",
    lambda: "λ", mu: "μ", nu: "ν", xi: "ξ", pi: "π", varpi: "ϖ",
    rho: "ρ", varrho: "ϱ", sigma: "σ", varsigma: "ς", tau: "τ", upsilon: "υ",
    phi: "ϕ", varphi: "φ", chi: "χ", psi: "ψ", omega: "ω",
    // Uppercase Greek
    Gamma: "Γ", Delta: "Δ", Theta: "Θ", Lambda: "Λ", Xi: "Ξ", Pi: "Π",
    Sigma: "Σ", Upsilon: "Υ", Phi: "Φ", Psi: "Ψ", Omega: "Ω",
    // Operators & Relations
    pm: "±", mp: "∓", times: "×", div: "÷", cdot: "·", ast: "∗", star: "⋆",
    circ: "∘", bullet: "•", oplus: "⊕", otimes: "⊗",
    le: "≤", leq: "≤", ge: "≥", geq: "≥", ne: "≠", neq: "≠",
    approx: "≈", equiv: "≡", sim: "∼", simeq: "≃", cong: "≅", propto: "∝",
    ll: "≪", gg: "≫", subset: "⊂", subseteq: "⊆", supset: "⊃", in: "∈", notin: "∉",
    forall: "∀", exists: "∃", neg: "¬", land: "∧", lor: "∨",
    // Arrows
    to: "→", rightarrow: "→", leftarrow: "←", leftrightarrow: "↔",
    longrightarrow: "⟶", longleftarrow: "⟵",
    Rightarrow: "⇒", Leftarrow: "⇐", Leftrightarrow: "⇔", mapsto: "↦",
    implies: "⇒", Longrightarrow: "⇒", Longleftarrow: "⇐", Longleftrightarrow: "⇔",
    uparrow: "↑", downarrow: "↓",
    // Calculus & Misc
    infty: "∞", partial: "∂", nabla: "∇", prime: "′",
    degree: "°", angle: "∠", perp: "⊥", parallel: "∥",
    dots: "…", ldots: "…", cdots: "⋯", vdots: "⋮", ddots: "⋱",
    ell: "ℓ", hbar: "ℏ", Re: "Re", Im: "Im",
    therefore: "∴", because: "∵",
    // Delimiters
    langle: "⟨", rangle: "⟩", lfloor: "⌊", rfloor: "⌋", lceil: "⌈", rceil: "⌉",
    vert: "|", Vert: "‖", mid: "|", backslash: "\\",
    // Big operators
    sum: "∑", prod: "∏", int: "∫", iint: "∬", oint: "∮",
    // Spacing
    ",": "\u2009", ";": "\u2005", ":": "\u2005", "!": "",
    quad: "\u2001", qquad: "\u2001\u2001", " ": "\u00A0",
    // Escaped chars
    "%": "%", "&": "&", "#": "#", "_": "_", "{": "{", "}": "}", "$": "$"
  };

  const FUNCTIONS = new Set([
    "sin", "cos", "tan", "cot", "sec", "csc",
    "arcsin", "arccos", "arctan", "sinh", "cosh", "tanh",
    "ln", "lg", "log", "exp", "lim", "max", "min", "sup", "inf",
    "det", "dim", "arg", "deg", "gcd", "mod", "sgn", "rank", "tr"
  ]);

  const BIG_OPS = new Set(["sum", "prod", "int", "iint", "oint", "lim"]);

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Recursive descent parser for TeX math -> crisp semantic HTML
  class TexParser {
    constructor(src, displayMode) {
      this.src = src.trim();
      this.pos = 0;
      this.len = this.src.length;
      this.display = !!displayMode;
    }

    peek() {
      return this.pos < this.len ? this.src[this.pos] : "";
    }

    skipSpaces() {
      while (this.pos < this.len && /\s/.test(this.src[this.pos])) this.pos++;
    }

    readCommand() {
      // Assumes current char is '\'
      this.pos++;
      if (this.pos >= this.len) return "";
      const ch = this.src[this.pos];
      if (!/[a-zA-Z]/.test(ch)) {
        this.pos++;
        return ch;
      }
      let start = this.pos;
      while (this.pos < this.len && /[a-zA-Z]/.test(this.src[this.pos])) this.pos++;
      return this.src.slice(start, this.pos);
    }

    readRawGroup() {
      this.skipSpaces();
      if (this.peek() !== "{") {
        if (this.peek() === "\\") return "\\" + this.readCommand();
        return this.src[this.pos++] || "";
      }
      this.pos++; // skip '{'
      let depth = 1;
      let start = this.pos;
      while (this.pos < this.len && depth > 0) {
        if (this.src[this.pos] === "\\" && this.pos + 1 < this.len) {
          this.pos += 2;
          continue;
        }
        if (this.src[this.pos] === "{") depth++;
        else if (this.src[this.pos] === "}") depth--;
        if (depth > 0) this.pos++;
      }
      const content = this.src.slice(start, this.pos);
      if (this.peek() === "}") this.pos++;
      return content;
    }

    readBracketArg() {
      this.skipSpaces();
      if (this.peek() !== "[") return null;
      this.pos++;
      let start = this.pos;
      let depth = 1;
      while (this.pos < this.len && depth > 0) {
        if (this.src[this.pos] === "[") depth++;
        else if (this.src[this.pos] === "]") depth--;
        if (depth > 0) this.pos++;
      }
      const content = this.src.slice(start, this.pos);
      if (this.peek() === "]") this.pos++;
      return content;
    }

    parseGroup() {
      this.skipSpaces();
      if (this.peek() === "{") {
        this.pos++;
        const html = this.parseSequence("}");
        if (this.peek() === "}") this.pos++;
        return html;
      }
      return this.parseAtom(false);
    }

    parseSequence(stopChar, stopEnv) {
      let out = "";
      while (this.pos < this.len) {
        if (stopChar && this.src[this.pos] === stopChar) break;
        if (stopEnv && this.src.startsWith(stopEnv, this.pos)) break;
        const ch = this.src[this.pos];
        if (/\s/.test(ch)) {
          this.pos++;
          continue;
        }
        if (ch === "&" || (ch === "\\" && this.src[this.pos + 1] === "\\")) {
          if (stopEnv) break;
        }
        out += this.parseAtom(true);
      }
      return out;
    }

    parseAtom(allowScripts) {
      this.skipSpaces();
      if (this.pos >= this.len) return "";
      const ch = this.src[this.pos];
      let base = "";
      let isBigOp = false;

      if (ch === "{") {
        this.pos++;
        base = this.parseSequence("}");
        if (this.peek() === "}") this.pos++;
      } else if (ch === "\\") {
        const cmd = this.readCommand();
        if (cmd === "\\") {
          return "<br/>";
        } else if (cmd === "frac" || cmd === "dfrac" || cmd === "tfrac") {
          const num = this.parseGroup();
          const den = this.parseGroup();
          base = `<span class="m-frac"><span class="m-num">${num}</span><span class="m-den">${den}</span></span>`;
        } else if (cmd === "sqrt") {
          const root = this.readBracketArg();
          const body = this.parseGroup();
          const rootHtml = root ? `<sup class="m-root-idx">${renderTex(root, false)}</sup>` : "";
          base = `<span class="m-sqrt">${rootHtml}<span class="m-rad">√</span><span class="m-rad-body">${body}</span></span>`;
        } else if (cmd === "text" || cmd === "mbox") {
          const raw = this.readRawGroup();
          base = `<span class="m-rm">${escapeHtml(raw)}</span>`;
        } else if (cmd === "mathrm" || cmd === "operatorname") {
          const body = this.parseGroup();
          base = `<span class="m-rm">${body}</span>`;
        } else if (cmd === "mathbf" || cmd === "boldsymbol" || cmd === "bm" || cmd === "textbf") {
          const body = this.parseGroup();
          base = `<span class="m-bf">${body}</span>`;
        } else if (cmd === "mathit" || cmd === "textit") {
          const body = this.parseGroup();
          base = `<span class="m-var">${body}</span>`;
        } else if (cmd === "bar" || cmd === "overline") {
          const body = this.parseGroup();
          base = `<span class="m-overbar">${body}</span>`;
        } else if (cmd === "underline") {
          const body = this.parseGroup();
          base = `<span class="m-underbar">${body}</span>`;
        } else if (cmd === "hat" || cmd === "widehat") {
          const body = this.parseGroup();
          base = `<span class="m-accent" data-acc="^">${body}</span>`;
        } else if (cmd === "tilde" || cmd === "widetilde") {
          const body = this.parseGroup();
          base = `<span class="m-accent" data-acc="~">${body}</span>`;
        } else if (cmd === "vec") {
          const body = this.parseGroup();
          base = `<span class="m-accent" data-acc="→">${body}</span>`;
        } else if (cmd === "dot") {
          const body = this.parseGroup();
          base = `<span class="m-accent" data-acc="·">${body}</span>`;
        } else if (cmd === "ddot") {
          const body = this.parseGroup();
          base = `<span class="m-accent" data-acc="··">${body}</span>`;
        } else if (cmd === "left") {
          const delim = this.readDelimiter();
          base = `<span class="m-delim">${escapeHtml(delim)}</span>`;
        } else if (cmd === "right") {
          const delim = this.readDelimiter();
          base = `<span class="m-delim">${escapeHtml(delim)}</span>`;
        } else if (cmd === "xrightarrow") {
          const opt = this.readBracketArg();
          const top = this.parseGroup();
          base = `<span class="m-xarrow"><span class="m-xarrow-top">${top}</span><span class="m-xarrow-bar">──→</span>${opt ? `<span class="m-xarrow-bot">${renderTex(opt, false)}</span>` : ""}</span>`;
        } else if (cmd === "underbrace") {
          const body = this.parseGroup();
          let subLbl = "";
          this.skipSpaces();
          if (this.peek() === "_") {
            this.pos++;
            subLbl = this.parseGroup();
          }
          base = `<span class="m-underbrace"><span class="m-ub-body">${body}</span><span class="m-ub-line"></span>${subLbl ? `<span class="m-ub-lbl">${subLbl}</span>` : ""}</span>`;
        } else if (cmd === "big" || cmd === "Big" || cmd === "bigg" || cmd === "Bigg" || cmd === "bigl" || cmd === "bigr" || cmd === "Bigl" || cmd === "Bigr" || cmd === "biggl" || cmd === "biggr" || cmd === "limits" || cmd === "nolimits" || cmd === "displaystyle" || cmd === "textstyle") {
          return "";
        } else if (cmd === "begin") {
          const env = this.readRawGroup().trim();
          base = this.parseEnvironment(env);
        } else if (cmd === "end") {
          this.readRawGroup();
          return "";
        } else if (cmd === "color" || cmd === "textcolor") {
          const col = this.readRawGroup();
          const body = this.parseGroup();
          base = `<span style="color:${escapeHtml(col)}">${body}</span>`;
        } else if (BIG_OPS.has(cmd)) {
          isBigOp = true;
          const sym = cmd === "lim" ? "lim" : GREEK_AND_SYMBOLS[cmd];
          base = `<span class="m-bigop ${cmd === "lim" ? "m-fn" : ""}">${sym}</span>`;
        } else if (FUNCTIONS.has(cmd)) {
          base = `<span class="m-fn">${cmd}</span>`;
        } else if (Object.prototype.hasOwnProperty.call(GREEK_AND_SYMBOLS, cmd)) {
          const sym = GREEK_AND_SYMBOLS[cmd];
          const isOp = "+-=<≤≥≠≈≡∼≃≅∝±∓×÷·→←↔⇒⇐⇔".includes(sym);
          base = isOp ? `<span class="m-op">${escapeHtml(sym)}</span>` : `<span class="m-sym">${escapeHtml(sym)}</span>`;
        } else {
          base = `<span class="m-rm">${escapeHtml(cmd)}</span>`;
        }
      } else if (/[a-zA-Z]/.test(ch)) {
        this.pos++;
        base = `<span class="m-var">${ch}</span>`;
      } else if (/[0-9]/.test(ch)) {
        let start = this.pos;
        while (this.pos < this.len && /[0-9.]/.test(this.src[this.pos])) this.pos++;
        base = `<span class="m-num-lit">${this.src.slice(start, this.pos)}</span>`;
      } else if (ch === "+" || ch === "-" || ch === "=" || ch === "<" || ch === ">") {
        this.pos++;
        const disp = ch === "-" ? "−" : ch;
        base = `<span class="m-op">${escapeHtml(disp)}</span>`;
      } else if (ch === "'") {
        this.pos++;
        base = `<span class="m-prime">′</span>`;
      } else if (ch === "^" || ch === "_") {
        // Standalone script without base
        base = `<span class="m-empty"></span>`;
      } else {
        this.pos++;
        base = `<span class="m-punct">${escapeHtml(ch)}</span>`;
      }

      if (!allowScripts) return base;

      // Parse optional _ and ^ in any order
      let sub = null;
      let sup = null;
      for (let k = 0; k < 2; k++) {
        this.skipSpaces();
        if (this.peek() === "_" && sub === null) {
          this.pos++;
          sub = this.parseGroup();
        } else if (this.peek() === "^" && sup === null) {
          this.pos++;
          sup = this.parseGroup();
        } else {
          break;
        }
      }

      if (sub === null && sup === null) return base;

      if (isBigOp && this.display) {
        return `<span class="m-op-limits">${sup !== null ? `<span class="m-lim-top">${sup}</span>` : ""}${base}${sub !== null ? `<span class="m-lim-bot">${sub}</span>` : ""}</span>`;
      }
      if (sub !== null && sup !== null) {
        return `<span class="m-msubsup">${base}<span class="m-scripts"><span class="m-sup">${sup}</span><span class="m-sub">${sub}</span></span></span>`;
      }
      if (sup !== null) {
        return `<span class="m-msup">${base}<sup class="m-sup">${sup}</sup></span>`;
      }
      return `<span class="m-msub">${base}<sub class="m-sub">${sub}</sub></span>`;
    }

    readDelimiter() {
      this.skipSpaces();
      const ch = this.peek();
      if (ch === ".") {
        this.pos++;
        return "";
      }
      if (ch === "\\") {
        const cmd = this.readCommand();
        return GREEK_AND_SYMBOLS[cmd] || cmd;
      }
      this.pos++;
      return ch;
    }

    parseEnvironment(env) {
      const endTag = `\\end{${env}}`;
      const rows = [];
      let curRow = [];
      while (this.pos < this.len && !this.src.startsWith(endTag, this.pos)) {
        const cell = this.parseSequence(null, endTag);
        curRow.push(cell);
        if (this.src[this.pos] === "&") {
          this.pos++;
        } else if (this.src[this.pos] === "\\" && this.src[this.pos + 1] === "\\") {
          this.pos += 2;
          rows.push(curRow);
          curRow = [];
        } else {
          break;
        }
      }
      if (curRow.length) rows.push(curRow);
      if (this.src.startsWith(endTag, this.pos)) this.pos += endTag.length;

      const rowsHtml = rows
        .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`)
        .join("");

      if (env === "cases") {
        return `<span class="m-cases"><span class="m-brace">{</span><table class="m-matrix m-cases-tbl">${rowsHtml}</table></span>`;
      }
      if (env === "pmatrix") {
        return `<span class="m-mat-wrap"><span class="m-mat-delim">(</span><table class="m-matrix">${rowsHtml}</table><span class="m-mat-delim">)</span></span>`;
      }
      if (env === "bmatrix") {
        return `<span class="m-mat-wrap"><span class="m-mat-delim">[</span><table class="m-matrix">${rowsHtml}</table><span class="m-mat-delim">]</span></span>`;
      }
      if (env === "vmatrix") {
        return `<span class="m-mat-wrap"><span class="m-mat-delim">|</span><table class="m-matrix">${rowsHtml}</table><span class="m-mat-delim">|</span></span>`;
      }
      return `<table class="m-matrix m-align">${rowsHtml}</table>`;
    }
  }

  function renderTex(tex, displayMode) {
    if (!tex) return "";
    // Prefer KaTeX if available online
    if (window.katex && typeof window.katex.renderToString === "function") {
      try {
        return window.katex.renderToString(tex, {
          displayMode: !!displayMode,
          throwOnError: false,
          strict: false
        });
      } catch (e) {
        // Fallback to built-in renderer
      }
    }
    const parser = new TexParser(tex, displayMode);
    const inner = parser.parseSequence(null, null);
    return displayMode
      ? `<span class="m-math m-display">${inner}</span>`
      : `<span class="m-math m-inline">${inner}</span>`;
  }

  /**
   * Render display formula with optional Cloze RHS masking:
   * Splits on first top-level '=' so students can test themselves on the RHS!
   */
  function renderFormulaWithCloze(tex) {
    if (!tex) return "";
    // Find first top-level '=' not inside braces or \begin...\end
    let depth = 0;
    let eqIdx = -1;
    for (let i = 0; i < tex.length; i++) {
      const ch = tex[i];
      if (ch === "\\" && i + 1 < tex.length) {
        i++;
        continue;
      }
      if (ch === "{") depth++;
      else if (ch === "}") depth = Math.max(0, depth - 1);
      else if (ch === "=" && depth === 0) {
        eqIdx = i;
        break;
      }
    }
    if (eqIdx > 0 && eqIdx < tex.length - 1 && !tex.includes("\\begin{")) {
      const lhs = tex.slice(0, eqIdx + 1).trim();
      const rhs = tex.slice(eqIdx + 1).trim();
      return (
        `<span class="formula-split">` +
        `<span class="formula-lhs">${renderTex(lhs, true)}</span>` +
        `<span class="cloze formula-rhs-cloze" tabindex="0" title="点击显示/隐藏公式右侧">${renderTex(rhs, true)}</span>` +
        `</span>`
      );
    }
    return `<span class="cloze formula-rhs-cloze" tabindex="0" title="点击显示/隐藏公式">${renderTex(tex, true)}</span>`;
  }

  /**
   * Render prose containing:
   * - `[[...]]` cloze blanks (may contain inline `$...$`)
   * - `$$...$$` display math
   * - `$...$` inline math
   * - `\n` line breaks
   * - `**bold**`
   */
  function renderInlineMath(text) {
    // Handle $$...$$ first, then $...$
    let out = "";
    let i = 0;
    const n = text.length;
    while (i < n) {
      if (text[i] === "$" && text[i + 1] === "$") {
        const end = text.indexOf("$$", i + 2);
        if (end !== -1) {
          out += `<div class="inline-display-math">${renderTex(text.slice(i + 2, end), true)}</div>`;
          i = end + 2;
          continue;
        }
      }
      if (text[i] === "$") {
        let end = i + 1;
        while (end < n) {
          if (text[end] === "\\" && end + 1 < n) {
            end += 2;
            continue;
          }
          if (text[end] === "$") break;
          end++;
        }
        if (end < n && end > i + 1) {
          out += renderTex(text.slice(i + 1, end), false);
          i = end + 1;
          continue;
        }
      }
      // Collect plain chunk until next $
      let next = text.indexOf("$", i + 1);
      if (next === -1) next = n;
      let chunk = escapeHtml(text.slice(i, next));
      chunk = chunk.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
      chunk = chunk.replace(/\n/g, "<br/>");
      out += chunk;
      i = next;
    }
    return out;
  }

  function renderRichText(raw) {
    if (raw === null || raw === undefined) return "";
    const str = String(raw);
    // Split out [[...]] cloze tokens safely
    let out = "";
    let idx = 0;
    const re = /\[\[([\s\S]+?)\]\]/g;
    let m;
    while ((m = re.exec(str)) !== null) {
      if (m.index > idx) {
        out += renderInlineMath(str.slice(idx, m.index));
      }
      const innerHtml = renderInlineMath(m[1]);
      out += `<span class="cloze" tabindex="0" role="button" aria-label="点击揭晓背诵重点">${innerHtml}</span>`;
      idx = re.lastIndex;
    }
    if (idx < str.length) {
      out += renderInlineMath(str.slice(idx));
    }
    return out;
  }

  window.MathRender = {
    renderTex,
    renderFormulaWithCloze,
    renderRichText,
    escapeHtml
  };
})();
