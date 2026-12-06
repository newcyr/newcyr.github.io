/* OPEN LEARN C++ — shared app logic */
(function () {
  'use strict';

  /* ---------- tiny utils ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const params = new URLSearchParams(location.search);
  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  const DIFF = ['暂无', '入门', '普及-', '普及/提高-', '普及+/提高', '提高+/省选-', '省选/NOI-', 'NOI/NOI+'];
  const diffName = (d) => DIFF[d] || '入门';

  function chapters() { return window.OLC_CHAPTERS || []; }
  function chapterById(id) { return chapters().find(c => String(c.id) === String(id)); }
  function problem(pid) { return (window.OLC_PROBLEMS || {})[pid]; }
  function solution(pid) { return (window.OLC_SOLUTIONS || {})[pid] || {}; }
  function orderOf(id) { return (window.OLC_ORDER || {})[id] || []; }

  function progress() { return store.get('olc-progress', {}); }
  function markDone(pid) {
    const p = progress(); if (!p[pid]) { p[pid] = Date.now(); store.set('olc-progress', p); window.dispatchEvent(new CustomEvent('olc-progress-change')); }
  }
  function doneCount(ids) { const p = progress(); return ids.filter(x => p[x]).length; }

  /* ---------- theme ---------- */
  function initTheme() {
    const saved = store.get('olc-theme', 'dark');
    document.documentElement.setAttribute('data-theme', saved === 'light' ? 'light' : 'dark');
    const btn = $('#themeBtn');
    if (btn) btn.addEventListener('click', () => {
      const now = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', now);
      store.set('olc-theme', now);
      btn.setAttribute('aria-label', now === 'light' ? '切换深色' : '切换浅色');
    });
  }

  /* ---------- page transitions ---------- */
  let navigating = false;
  function leaveTo(url) {
    if (navigating) return;
    navigating = true;
    document.documentElement.classList.add('leaving');
    const boot = $('#boot');
    if (boot) { boot.classList.remove('is-done'); }
    setTimeout(() => { location.href = url; }, 430);
  }
  function initTransitions() {
    document.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest('a[href]');
      if (!a) return;
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || a.target === '_blank' || a.hasAttribute('download')) return;
      if (a.dataset.noTransition !== undefined) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin) return;
      if (!u.pathname.startsWith('/lc/') && u.pathname !== '/lc' && u.pathname !== '/lc/') return;
      if (u.pathname === location.pathname && u.hash) return;
      e.preventDefault();
      leaveTo(u.href);
    });
    // restore from bfcache without stuck overlay
    window.addEventListener('pageshow', (e) => {
      if (e.persisted) {
        navigating = false;
        document.documentElement.classList.remove('leaving');
        const boot = $('#boot'); if (boot) boot.classList.add('is-done');
      }
    });
  }

  /* ---------- markdown-lite for Luogu statements ---------- */
  function mdLite(src) {
    if (!src) return '';
    let s = String(src).trim();
    const isArt = (s.match(/\n/g) || []).length > 5 && !/\$/.test(s);
    s = esc(s);
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (m, alt, url) => `<a href="${url}" target="_blank" rel="noopener">${alt || '图片'}</a>`);
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/`([^`]+)`/g, '<span class="math">$1</span>');
    if (isArt) return `<pre class="art">${s}</pre>`;
    s = s.split(/\n{2,}/).map(p => p.trim()).filter(Boolean).map(p => {
      if (p.startsWith('<pre')) return p;
      return '<p>' + p.replace(/\n/g, '<br>') + '</p>';
    }).join('');
    return s;
  }
  function mdSoft(src) {
    if (!src) return '';
    let s = esc(String(src).trim());
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    return s.split(/\n{2,}/).map(p => '<p>' + p.replace(/\n/g, '<br>') + '</p>').join('');
  }

  /* ---------- code highlight ---------- */
  const KEYWORDS = 'alignas|alignof|and|auto|bool|break|case|catch|char|class|const|constexpr|continue|default|delete|do|double|else|enum|explicit|export|extern|false|float|for|friend|goto|if|inline|int|long|mutable|namespace|new|noexcept|nullptr|operator|or|private|protected|public|register|return|short|signed|sizeof|static|struct|switch|template|this|throw|true|try|typedef|typename|union|unsigned|using|virtual|void|volatile|while|cin|cout|endl|string|vector|set|map|sort|swap|max|min|abs|sqrt|pow|printf|scanf|getline|ios|sync_with_stdio';
  const HIGHLIGHT_RE = new RegExp(
    '(\\/\\/[^\\n]*)' +
    '|("(?:[^"\\\\]|\\\\.)*")' +
    '|(\'(?:[^\'\\\\]|\\\\.)*\')' +
    '|\\b(' + KEYWORDS + ')\\b' +
    '|\\b(\\d+(?:\\.\\d+)?)\\b', 'g');
  function hl(code) {
    const s = esc(code);
    return s.replace(HIGHLIGHT_RE, (m, com, str, chr, kw, num) => {
      if (com) return '<span class="com">' + com + '</span>';
      if (str) return '<span class="str">' + str + '</span>';
      if (chr) return '<span class="str">' + chr + '</span>';
      if (kw) return '<span class="kw">' + kw + '</span>';
      if (num) return '<span class="num">' + num + '</span>';
      return m;
    });
  }
  function codeBlock(code, label) {
    const id = 'c' + Math.random().toString(36).slice(2, 8);
    return `<div class="code-block"><div class="code-head"><span>${esc(label || 'C++ 17')}</span><button class="copy-btn" data-copy="${id}">复制代码</button></div><pre class="code" id="${id}">${hl(code || '// 暂无代码')}</pre></div>`;
  }
  function enhanceStaticCode(scope) {
    if (!scope) return;
    $$('pre.code', scope).forEach(pre => {
      if (pre.dataset.enh) return;
      pre.dataset.enh = '1';
      pre.innerHTML = hl(pre.textContent);
      const head = pre.previousElementSibling;
      if (head && head.classList && head.classList.contains('code-head') && !head.querySelector('[data-copy]')) {
        const id = 'c' + Math.random().toString(36).slice(2, 8);
        pre.id = id;
        const btn = document.createElement('button');
        btn.className = 'copy-btn'; btn.dataset.copy = id; btn.textContent = '复制代码';
        head.appendChild(btn);
      }
    });
  }

  /* ---------- copy ---------- */
  function initCopy() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-copy]');
      if (!btn) return;
      const el = document.getElementById(btn.dataset.copy);
      if (!el) return;
      const text = el.textContent;
      const done = () => { btn.textContent = '已复制'; setTimeout(() => btn.textContent = '复制代码', 1400); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done).catch(() => fallback());
      else fallback();
      function fallback() {
        const ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (err) {}
        ta.remove();
      }
    });
  }

  /* ---------- reveal ---------- */
  function initReveal() {
    $$('.reveal').forEach((el, i) => { if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', (i % 6) * 0.05 + 's'); });
  }

  /* ---------- ring ---------- */
  function ring(done, total, cls) {
    const r = 26, c = 2 * Math.PI * r;
    const pct = total ? done / total : 0;
    return `<div class="ring ${cls || ''}" title="${done}/${total}">
      <svg viewBox="0 0 60 60" aria-hidden="true">
        <circle class="track" cx="30" cy="30" r="${r}"></circle>
        <circle class="bar" cx="30" cy="30" r="${r}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - pct)).toFixed(1)}"></circle>
      </svg><i>${done}/${total}</i></div>`;
  }

  /* ============================================================
     HOME
     ============================================================ */
  function renderHome() {
    const grid = $('#modGrid');
    if (!grid) return;
    grid.innerHTML = chapters().map((ch, i) => {
      const ids = orderOf(ch.id);
      const done = doneCount(ids);
      return `<article class="mod-card reveal" style="--d:${i * 0.06}s" data-href="chapter.html?c=${ch.id}" role="link" tabindex="0" aria-label="${esc(ch.title)}">
        <div class="mod-top">
          <span class="mod-tag">#${ch.id}</span>
          ${ring(done, ids.length)}
        </div>
        <div class="mod-body">
          <h3>${esc(ch.title)}</h3>
          <div class="sub">${esc(ch.sub || '')}</div>
        </div>
        <div class="mod-foot">
          <span class="mod-provider">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="8" r="3.4"/><path d="M4.5 20c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/></svg>
            洛谷 · ${ids.length} 题
          </span>
          <span class="mod-go">进入章节 <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 12h16M14 6l6 6-6 6"/></svg></span>
        </div>
      </article>`;
    }).join('');
    const stats = $('#heroStats');
    if (stats) {
      const total = chapters().reduce((n, c) => n + orderOf(c.id).length, 0);
      stats.innerHTML = `<div class="stat"><b>${chapters().length}</b><span>Modules 章节</span></div>
        <div class="stat"><b>${total}</b><span>Problems 原题</span></div>
        <div class="stat"><b>${countQuizzes()}</b><span>Checkpoints 互动题</span></div>`;
    }
    grid.querySelectorAll('.mod-card').forEach(card => {
      const go = () => leaveTo(card.dataset.href);
      card.addEventListener('click', go);
      card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
  }
  function countQuizzes() { return chapters().reduce((n, c) => n + (c.quizzes || []).length, 0); }

  /* ============================================================
     CHAPTER
     ============================================================ */
  function renderChapter() {
    const ch = chapterById(params.get('c'));
    if (!ch) { location.replace('index.html'); return; }
    const ids = orderOf(ch.id);
    document.title = ch.title + ' · OPEN LEARN C++';
    const crumb = $('#crumbTitle'); if (crumb) crumb.textContent = ch.title;
    const title = $('#chTitle'); if (title) title.innerHTML = `<em>#${ch.id}</em> ${esc(ch.title)}`;
    const desc = $('#chDesc'); if (desc) desc.textContent = ch.desc || '';
    const done = doneCount(ids);
    const right = $('#chRight');
    if (right) right.innerHTML = `${ring(done, ids.length, 'big-ring')}<div class="chapter-stats"><b>${ids.length}</b><span>Problems</span></div><div class="chapter-stats"><b>${(ch.quizzes || []).length}</b><span>Checkpoints</span></div>`;
    const intro = $('#chIntro'); if (intro) intro.innerHTML = ch.intro || '';
    const kpWrap = $('#kpList');
    if (kpWrap) kpWrap.innerHTML = (ch.knowledge || []).map((k, i) => `<article class="kp-card" id="kp-${k.id}">
      <h3><span class="idx">${String(i + 1).padStart(2, '0')}</span>${esc(k.title)}</h3>
      <div class="prose">${k.html || ''}</div>
    </article>`).join('');
    enhanceStaticCode(intro); enhanceStaticCode(kpWrap);
    const asideKp = $('#asideKp');
    if (asideKp) asideKp.innerHTML = (ch.knowledge || []).map(k => `<a href="#kp-${k.id}">${esc(k.title)}</a>`).join('');
    const asidePr = $('#asideProgress');
    if (asidePr) asidePr.innerHTML = `<b>${done}/${ids.length}</b><span>学习进度</span>`;

    const list = $('#probList');
    if (list) {
      let html = '';
      const quizzes = ch.quizzes || [];
      ids.forEach((pid, i) => {
        const p = problem(pid) || { name: pid, difficulty: 1 };
        const sol = solution(pid);
        const isDone = !!progress()[pid];
        html += `<a class="prob-row" href="problem.html?c=${ch.id}&p=${pid}" data-pid="${pid}">
          <span class="p-idx">${String(i + 1).padStart(2, '0')}</span>
          <span class="p-main">
            <span class="p-name"><span class="pid">${esc(pid)}</span>${esc(p.name)}</span>
            <span class="p-meta"><span>${esc(diffName(p.difficulty))}</span><span class="${isDone ? 'done' : ''}">${isDone ? '✓ 已学习' : '未学习'}</span></span>
          </span>
          <span class="p-diff">${(sol.points || []).length ? (sol.points || []).length + ' 个知识点' : ''}</span>
          <span class="p-go"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 6l6 6-6 6"/></svg></span>
        </a>`;
        if ((i + 1) % 3 === 0) {
          const q = quizzes[Math.floor(i / 3)];
          if (q) html += renderQuiz(ch, q, Math.floor(i / 3));
        }
      });
      if (ids.length % 3 !== 0) {
        const q = quizzes[Math.floor(ids.length / 3)];
        if (q) html += renderQuiz(ch, q, Math.floor(ids.length / 3));
      }
      list.innerHTML = html;
      bindQuiz(ch);
    }

    // aside active state
    const links = $$('#asideKp a');
    if (links.length && 'IntersectionObserver' in window) {
      const map = {};
      links.forEach(a => { const t = document.getElementById(a.getAttribute('href').slice(1)); if (t) map[t.id] = a; });
      const io = new IntersectionObserver((entries) => {
        entries.forEach(en => {
          if (en.isIntersecting) { links.forEach(a => a.classList.remove('active')); if (map[en.target.id]) map[en.target.id].classList.add('active'); }
        });
      }, { rootMargin: '-20% 0px -65% 0px' });
      Object.keys(map).forEach(id => io.observe(document.getElementById(id)));
    }

    // deep link flash
    if (location.hash.startsWith('#kp-')) {
      setTimeout(() => {
        const t = document.getElementById(location.hash.slice(1));
        if (t) { t.classList.add('flash'); setTimeout(() => t.classList.remove('flash'), 1800); }
      }, 600);
    }
  }

  function renderQuiz(ch, q, idx) {
    const key = 'q' + ch.id + '-' + idx;
    const saved = store.get('olc-quiz', {})[key];
    return `<section class="quiz" data-quiz="${key}">
      <div class="quiz-head"><span class="tag">互动题 · Checkpoint ${String(idx + 1).padStart(2, '0')}</span><span class="after">完成第 ${(idx + 1) * 3} 题后</span></div>
      <h4>${esc(q.q)}</h4>
      <div class="quiz-opts">${(q.options || []).map((o, i) => `<button class="quiz-opt" data-opt="${i}" data-answer="${q.answer}"><b>${'ABCD'[i]}</b><span>${esc(o)}</span></button>`).join('')}</div>
      <div class="quiz-explain"><b>解析：</b>${esc(q.explain || '')}</div>
    </section>`;
  }
  function bindQuiz(ch) {
    $$('.quiz').forEach(box => {
      const key = box.dataset.quiz;
      const saved = store.get('olc-quiz', {})[key];
      if (saved != null) applyQuiz(box, saved);
      box.querySelectorAll('.quiz-opt').forEach(btn => {
        btn.addEventListener('click', () => {
          if (box.dataset.answered) return;
          const sel = Number(btn.dataset.opt), ans = Number(btn.dataset.answer);
          const all = store.get('olc-quiz', {}); all[key] = sel; store.set('olc-quiz', all);
          window.dispatchEvent(new CustomEvent('olc-progress-change'));
          applyQuiz(box, sel);
          if (sel !== ans) {
            const exp = box.querySelector('.quiz-explain');
            if (exp) exp.classList.add('show');
          }
        });
      });
    });
  }
  function applyQuiz(box, sel) {
    box.dataset.answered = '1';
    const ans = Number(box.querySelector('.quiz-opt').dataset.answer);
    box.querySelectorAll('.quiz-opt').forEach(b => {
      const i = Number(b.dataset.opt);
      b.disabled = true;
      if (i === ans) b.classList.add('correct');
      if (i === sel && sel !== ans) b.classList.add('wrong');
    });
    const exp = box.querySelector('.quiz-explain');
    if (exp) exp.classList.add('show');
  }

  /* ============================================================
     PROBLEM
     ============================================================ */
  function renderProblem() {
    const ch = chapterById(params.get('c')) || chapterById('100');
    const pid = params.get('p');
    const p = problem(pid);
    if (!ch || !p) { location.replace('index.html'); return; }
    markDone(pid);
    const sol = solution(pid);
    document.title = pid + ' ' + p.name + ' · OPEN LEARN C++';
    $('#pcTitle').textContent = ch.title;
    $('#pTitle').textContent = p.name;
    $('#pMeta').innerHTML = `<span class="chip lime">${esc(pid)}</span>
      <span class="chip">${esc(diffName(p.difficulty))}</span>
      <span class="chip">${esc(ch.title)}</span>`;
    const luogu = 'https://www.luogu.com.cn/problem/' + encodeURIComponent(pid);
    $('#luoguBtn').href = luogu;
    const ideBtn = $('#ideBtn');
    if (ideBtn) ideBtn.href = 'ide.html?c=' + encodeURIComponent(ch.id) + '&p=' + encodeURIComponent(pid);
    const back = 'chapter.html?c=' + ch.id;
    const bc1 = $('#backChapter'), bc2 = $('#backChapter2');
    if (bc1) bc1.href = back;
    if (bc2) bc2.href = back;
    const navSide = $('#pNavSide');
    if (navSide) navSide.innerHTML = (ch.knowledge || []).slice(0, 5).map(k => `<a href="chapter.html?c=${ch.id}#kp-${k.id}">知识点<span>${esc(k.title)}</span></a>`).join('');

    // statement
    const st = $('#statement');
    let html = '';
    if (p.bg) html += `<div class="st-label">背景</div>${mdLite(p.bg)}`;
    html += `<div class="st-label">题目描述</div>${mdLite(p.desc)}`;
    if (p.input) html += `<div class="st-label">输入格式</div>${mdLite(p.input)}`;
    if (p.output) html += `<div class="st-label">输出格式</div>${mdLite(p.output)}`;
    if (p.hint) html += `<div class="st-label">提示</div>${mdLite(p.hint)}`;
    if (p.samples && p.samples.length) {
      html += `<div class="st-label">样例</div>` + p.samples.map(([a, b]) => `<div class="sample">
        <div class="s-col"><span>输入</span><pre>${esc(a)}</pre></div>
        <div class="s-col"><span>输出</span><pre>${esc(b)}</pre></div>
      </div>`).join('');
    }
    st.innerHTML = html;
    if (window.renderMathInElement) {
      try {
        window.renderMathInElement(st, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false }
          ],
          throwOnError: false
        });
      } catch (e) {}
    } else {
      st.innerHTML = st.innerHTML.replace(/\$([^$]+)\$/g, (m, tex) => {
        const plain = tex
          .replace(/\\(?:textrm|texttt|text|mathrm)\{([^{}]*)\}/g, '$1')
          .replace(/\\le\b/g, '≤').replace(/\\ge\b/g, '≥').replace(/\\neq\b/g, '≠')
          .replace(/\\times\b/g, '×').replace(/\\div\b/g, '÷').replace(/\\cdot\b/g, '·')
          .replace(/\\pi\b/g, 'π').replace(/\\sqrt\{([^{}]*)\}/g, '√($1)')
          .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)')
          .replace(/\^\{([^{}]*)\}/g, '^($1)').replace(/\\[a-zA-Z]+/g, '');
        return '<span class="math">' + plain + '</span>';
      });
    }

    $('#idea').innerHTML = mdSoft(sol.idea || '请先阅读题目描述，尝试自己写出代码。');
    $('#codeWrap').innerHTML = codeBlock(sol.code, 'C++ 参考代码');

    const kp = $('#kpChips');
    const kpIds = sol.points || [];
    kp.innerHTML = kpIds.map(id => {
      const k = (ch.knowledge || []).find(x => x.id === id);
      return k ? `<a class="kp-chip" href="chapter.html?c=${ch.id}#kp-${id}" title="跳转到知识点专题">${esc(k.title)}</a>` : '';
    }).join('') || `<span class="faint" style="font-size:12px">本章基础语法</span>`;

    // prev / next
    const ids = orderOf(ch.id);
    const i = ids.indexOf(pid);
    const prev = ids[i - 1], next = ids[i + 1];
    const nav = $('#pNav');
    nav.innerHTML = `${prev ? `<a href="problem.html?c=${ch.id}&p=${prev}"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M15 6l-6 6 6 6"/></svg> 上一题 <span>${esc((problem(prev) || {}).name || prev)}</span></a>` : '<span></span>'}
      ${next ? `<a href="problem.html?c=${ch.id}&p=${next}"><span>${esc((problem(next) || {}).name || next)}</span> 下一题 <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 6l6 6-6 6"/></svg></a>` : `<a href="chapter.html?c=${ch.id}">返回本章 <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 6l6 6-6 6"/></svg></a>`}`;

    // progress number
    const done = doneCount(ids);
    const pr = $('#pProgress');
    if (pr) pr.innerHTML = `<b>${done}/${ids.length}</b><span>本章已学习</span>`;
  }

  /* ---------- expose for AI ---------- */
  window.OLC = {
    chapters, chapterById, problem, solution, orderOf, progress, markDone,
    leaveTo, mdLite, mdSoft, store, $, $$,
    currentChapter() { return chapterById(params.get('c')); },
    currentProblem() { return params.get('p'); },
    async navigate(url) {
      const u = new URL(url, location.href);
      if (u.origin !== location.origin) throw new Error('仅允许站内跳转');
      if (!u.pathname.startsWith('/lc/')) throw new Error('仅允许 /lc 路径');
      leaveTo(u.href);
    }
  };

  /* ---------- boot ---------- */
  function boot() {
    initTheme(); initTransitions(); initCopy();
    const page = document.body.dataset.page;
    if (page === 'home') renderHome();
    if (page === 'chapter') renderChapter();
    if (page === 'problem') renderProblem();
    initReveal();
    window.requestAnimationFrame(() => {
      setTimeout(() => { const b = $('#boot'); if (b) b.classList.add('is-done'); }, 260);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
