/* OPEN LEARN C++ — custom Luogu problem fetch + AI explanation */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const params = new URLSearchParams(location.search);
  const LIST_COOKIE = 'olc_custom_list';
  const CACHE_PREFIX = 'olc-custom:';
  const EXPLAIN_PREFIX = 'olc-custom-explained:';
  const DIFF = ['暂无', '入门', '普及-', '普及/提高-', '普及+/提高', '提高+/省选-', '省选/NOI-', 'NOI/NOI+'];
  const PAGE_V = '20261206i';

  function storeGet(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function storeSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- custom list (cookie) ---------- */
  function readList() {
    let raw = '';
    try {
      const m = document.cookie.match(new RegExp('(?:^|; )' + LIST_COOKIE + '=([^;]*)'));
      if (m) raw = decodeURIComponent(m[1]);
    } catch (e) {}
    if (!raw) { try { raw = localStorage.getItem(LIST_COOKIE) || ''; } catch (e) {} }
    if (!raw) return [];
    try { const a = JSON.parse(raw); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function writeList(list) {
    // keep a compact cookie; full payload stays in localStorage / cloud
    const slim = list.slice(0, 10).map(x => ({ id: x.id, title: String(x.title || '').slice(0, 34), url: x.url, ts: x.ts }));
    let raw = JSON.stringify(slim);
    while (raw.length > 3600 && slim.length > 1) { slim.pop(); raw = JSON.stringify(slim); }
    try { document.cookie = LIST_COOKIE + '=' + encodeURIComponent(raw) + ';path=/;max-age=' + 365 * 86400 + ';SameSite=Lax' + (location.protocol === 'https:' ? ';Secure' : ''); } catch (e) {}
    try { localStorage.setItem(LIST_COOKIE, raw); } catch (e) {}
  }
  function addToList(item) {
    const list = readList().filter(x => x.id !== item.id);
    list.unshift({ id: item.id, title: item.title || item.id, url: item.url, ts: item.ts || Date.now() });
    writeList(list);
  }
  function mergeList(items) {
    const map = {};
    readList().concat(items || []).forEach(x => { if (x && x.id && (!map[x.id] || (x.ts || 0) > (map[x.id].ts || 0))) map[x.id] = x; });
    const list = Object.keys(map).map(k => map[k]).sort((a, b) => (b.ts || 0) - (a.ts || 0));
    writeList(list);
    return list;
  }

  function localProblem(id) { return storeGet(CACHE_PREFIX + id, null); }
  function saveProblem(payload) {
    storeSet(CACHE_PREFIX + payload.id, payload);
    addToList(payload);
  }
  function saveExplanation(id, text) { try { localStorage.setItem(EXPLAIN_PREFIX + id, text); } catch (e) {} }
  function loadExplanation(id) { try { return localStorage.getItem(EXPLAIN_PREFIX + id) || ''; } catch (e) { return ''; } }

  /* ---------- input normalisation ---------- */
  function isProblemId(s) { return /^[A-Za-z]{1,6}[A-Za-z0-9_]*\d[A-Za-z0-9_]*$/.test(String(s || '').trim()); }
  function normalizeInput(value) {
    let s = String(value || '').trim();
    if (!s) throw new Error('请输入洛谷题号或题目链接');
    if (!/^https?:\/\//i.test(s) && !isProblemId(s)) s = 'https://' + s.replace(/^\/+/, '');
    let id = '';
    const m = s.match(/luogu\.com\.cn\/problem\/([A-Za-z0-9_]+)/i) || s.match(/\/problem\/([A-Za-z0-9_]+)/i);
    if (m) id = m[1];
    else {
      const t = s.replace(/^https?:\/\//i, '').trim();
      if (isProblemId(t)) id = t;
    }
    if (!id) throw new Error('无法识别题号，请使用 B4496 或 https://www.luogu.com.cn/problem/B4496 这类格式');
    id = id.replace(/[^A-Za-z0-9_]/g, '').replace(/^[A-Za-z]+/, s0 => s0.toUpperCase());
    return { id, url: 'https://www.luogu.com.cn/problem/' + id };
  }

  function diffName(n) { return DIFF[Number(n)] || ('难度 ' + n); }

  /* ---------- fetch + parse ---------- */
  function withTimeout(promise, ms, msg) {
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => reject(new Error(msg || '请求超时')), ms);
      promise.then(v => { clearTimeout(t); resolve(v); }, e => { clearTimeout(t); reject(e); });
    });
  }
  async function fetchText(url, ms) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms || 25000);
    try {
      const res = await fetch(url, { signal: ctrl.signal, cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.text();
    } finally { clearTimeout(timer); }
  }

  function fromLentille(p) {
    const c = p.contenu || p.content || {};
    let md = '# ' + (p.pid || '') + ' ' + (p.name || c.name || '') + '\n\n';
    md += '- 难度：' + diffName(p.difficulty) + '\n';
    if (p.limits) {
      if (p.limits.time && p.limits.time[0]) md += '- 时间限制：' + p.limits.time[0] + ' ms\n';
      if (p.limits.memory && p.limits.memory[0]) md += '- 内存限制：' + p.limits.memory[0] + ' KB\n';
    }
    if (c.background) md += '\n## 题目背景\n\n' + String(c.background).trim() + '\n';
    if (c.description) md += '\n## 题目描述\n\n' + String(c.description).trim() + '\n';
    if (c.formatI) md += '\n## 输入格式\n\n' + String(c.formatI).trim() + '\n';
    if (c.formatO) md += '\n## 输出格式\n\n' + String(c.formatO).trim() + '\n';
    if (p.samples && p.samples.length) {
      md += '\n## 输入输出样例\n';
      p.samples.forEach((s, i) => {
        md += '\n### 样例 ' + (i + 1) + '\n\n输入：\n```text\n' + (s[0] || '') + '\n```\n\n输出：\n```text\n' + (s[1] || '') + '\n```\n';
      });
    }
    if (c.hint) md += '\n## 说明/提示\n\n' + String(c.hint).trim() + '\n';
    return {
      id: p.pid, title: (p.name || c.name || p.pid || '').trim(), difficulty: p.difficulty,
      markdown: md, samples: p.samples || [], tags: p.tags || [], fetchedAt: Date.now()
    };
  }

  function parseHtml(html, id) {
    // 1) embedded lentille-context JSON (modern Luogu pages)
    const m = html.match(/<script id="lentille-context"[^>]*>([\s\S]*?)<\/script>/i);
    if (m) {
      try {
        const j = JSON.parse(m[1]);
        const p = j && j.data && j.data.problem;
        if (p) { const out = fromLentille(p); out.id = out.id || id; return out; }
      } catch (e) {}
    }
    // 2) allorigins JSON wrapper
    try {
      const j = JSON.parse(html);
      const p = j && ((j.data && j.data.problem) || j.problem);
      if (p) { const out = fromLentille(p); out.id = out.id || id; return out; }
    } catch (e) {}
    // 3) fallback: server-rendered article
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const art = doc.querySelector('article');
    if (art) {
      const h1 = art.querySelector('h1');
      const title = h1 ? h1.textContent.trim() : (doc.title || id).replace(/ - 洛谷.*$/, '');
      let md = '# ' + title + '\n';
      art.querySelectorAll('section').forEach(sec => {
        const h = sec.querySelector('h2');
        const body = sec.querySelector('div');
        if (h && body) md += '\n## ' + h.textContent.trim() + '\n\n' + body.innerText.trim() + '\n';
      });
      return { id, title: title.replace(/^\S+\s+/, ''), difficulty: 0, markdown: md, samples: [], fetchedAt: Date.now() };
    }
    throw new Error('题面解析失败');
  }

  async function fetchProblem(id) {
    const target = 'https://www.luogu.com.cn/problem/' + id;
    const attempts = [];
    let custom = '';
    try { custom = (localStorage.getItem('olc-luogu-proxy') || '').trim(); } catch (e) {}
    if (custom) attempts.push(custom.includes('{url}') ? custom.replace('{url}', encodeURIComponent(target)) : custom + encodeURIComponent(target));
    attempts.push('https://proxy.cors.dev/' + target);
    attempts.push('https://api.allorigins.win/raw?url=' + encodeURIComponent(target));
    attempts.push('https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(target));
    let lastErr = null;
    for (const url of attempts) {
      try {
        const text = await fetchText(url, 25000);
        if (!text || text.length < 400) throw new Error('返回内容为空');
        const payload = parseHtml(text, id);
        payload.id = payload.id || id;
        payload.url = target;
        return payload;
      } catch (e) { lastErr = e; }
    }
    throw new Error((lastErr && lastErr.message || '网络异常') + '；可在 AI 面板设置洛谷代理');
  }

  /* ---------- rendering ---------- */
  function renderStatement(markdown) {
    const box = $('#customStatement');
    if (!box) return;
    if (window.OLC_AI && window.OLC_AI.markdown) box.innerHTML = window.OLC_AI.markdown(markdown);
    else box.textContent = markdown;
    if (window.renderMathInElement) {
      try { window.renderMathInElement(box, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false }); } catch (e) {}
    }
  }

  const EXPLAIN_SYSTEM = [
    '你是「OPEN LEARN C++」的资深竞赛教练，正在给洛谷入门/普及- 难度的初学者讲一道新题。',
    '请只输出 Markdown 讲解，严格使用下面的结构（标题必须保留）：',
    '## 题意概括',
    '## 思路分析',
    '## 实现步骤',
    '## 参考代码',
    '## 易错点',
    '要求：',
    '1. 题意概括用 2~4 句话，说清输入、输出与目标。',
    '2. 思路分析从暴力想法讲到正解，解释为什么这样想、复杂度是多少。',
    '3. 实现步骤分点写关键代码结构，不要贴整段重复代码。',
    '4. 参考代码必须完整可编译，语言 C++17，使用 #include <bits/stdc++.h> 与 using namespace std;，加适量注释。',
    '5. 易错点列出 2~4 条，针对本题边界、数据类型、循环范围等。',
    '6. 不要复述整道题面，不要输出与本页无关的内容。'
  ].join('\n');

  function setSource(label) {
    const el = $('#explainSource');
    if (!el) return;
    if (!label) { el.hidden = true; el.textContent = ''; return; }
    el.hidden = false;
    el.innerHTML = '数据来源 · <b>' + esc(label) + '</b>';
  }

  function canSyncPublic(text) {
    if (!text || text.length < 80) return false;
    const route = (window.OLC_AI && window.OLC_AI.route) ? window.OLC_AI.route() : 'ds';
    if (route !== 'ds') return false;
    return !!(window.OLC_CLOUD && window.OLC_CLOUD.getSession && window.OLC_CLOUD.getSession() && window.OLC_CLOUD.publishExplanation);
  }
  function syncPublic(payload, text, status, doneText) {
    if (!canSyncPublic(text)) return false;
    if (status) status.textContent = '正在同步到公开库…';
    window.OLC_CLOUD.publishExplanation(payload.id, text, { title: payload.title })
      .then(r => { if (status) status.textContent = (r && r.ok) ? (doneText || '已同步到公开库') : (doneText || ''); })
      .catch(() => { if (status) status.textContent = doneText || ''; });
    return true;
  }

  async function explain(payload, force) {
    const box = $('#customExplain');
    const status = $('#explainStatus');
    if (!box) return;
    setSource('');
    if (!force && window.OLC_CLOUD && window.OLC_CLOUD.loadPublicExplanation) {
      if (status) status.textContent = '正在查询公开讲解库…';
      let pub = null;
      try { pub = await window.OLC_CLOUD.loadPublicExplanation(payload.id); } catch (e) {}
      if (pub && pub.text) {
        box.innerHTML = window.OLC_AI ? window.OLC_AI.markdown(pub.text) : esc(pub.text);
        if (window.renderMathInElement) {
          try { window.renderMathInElement(box, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false }); } catch (e) {}
        }
        saveExplanation(payload.id, pub.text);
        setSource('公开库提取');
        if (status) status.textContent = '已从公开库载入讲解 · 无需登录 AI';
        return;
      }
    }
    if (!force) {
      const cached = loadExplanation(payload.id);
      if (cached && cached.length > 80) {
        box.innerHTML = window.OLC_AI ? window.OLC_AI.markdown(cached) : esc(cached);
        setSource('本地缓存提取');
        if (status) status.textContent = '已读取本地缓存的讲解';
        return;
      }
    }
    if (!force && window.OLC_CLOUD && window.OLC_CLOUD.getSession && window.OLC_CLOUD.getSession() && window.OLC_CLOUD.loadExplanation) {
      if (status) status.textContent = '正在从云盘读取讲解…';
      const cloudText = await window.OLC_CLOUD.loadExplanation(payload.id).catch(() => '');
      if (cloudText && cloudText.length > 80) {
        box.innerHTML = window.OLC_AI ? window.OLC_AI.markdown(cloudText) : esc(cloudText);
        saveExplanation(payload.id, cloudText);
        setSource('云盘缓存提取');
        if (status) status.textContent = '已从云盘读取讲解';
        return;
      }
    }
    if (!window.OLC_AI || !window.OLC_AI.hasKey()) {
      box.innerHTML = '<div class="explain-empty">该题暂未收录到公开库，需要先解锁 AI 老师生成讲解。<br><button class="btn primary" id="explainUnlock" type="button">解锁 AI 老师</button></div>';
      const b = $('#explainUnlock');
      if (b) b.addEventListener('click', () => window.OLC_AI && window.OLC_AI.open());
      if (status) status.textContent = '公开库暂无该题 · 需要解锁 AI';
      setSource('');
      return;
    }
    if (status) status.textContent = 'AI 正在生成讲解…';
    box.innerHTML = '<div class="explain-loading"><i></i><i></i><i></i></div>';
    let latest = '', scheduled = false;
    const paint = () => {
      scheduled = false;
      box.innerHTML = window.OLC_AI.markdown(latest) + '<span class="caret"></span>';
      const sc = document.scrollingElement || document.documentElement;
      if (sc && (window.innerHeight + window.scrollY > document.body.scrollHeight - 400)) sc.scrollTop = document.body.scrollHeight;
    };
    try {
      const user = '题目信息如下（Markdown）：\n\n' + payload.markdown + '\n\n请生成讲解。';
      const text = await window.OLC_AI.complete(EXPLAIN_SYSTEM, user, (full) => {
        latest = full;
        if (!scheduled) { scheduled = true; requestAnimationFrame(paint); }
      }, { max_tokens: 2600, temperature: 0.5 });
      latest = text || latest;
      box.innerHTML = window.OLC_AI.markdown(latest);
      if (window.renderMathInElement) {
        try { window.renderMathInElement(box, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false }); } catch (e) {}
      }
      if (latest) {
        setSource('AI 现生成');
        saveExplanation(payload.id, latest);
        const p = localProblem(payload.id);
        if (p) { p.explained = true; p.explainAt = Date.now(); storeSet(CACHE_PREFIX + payload.id, p); }
        if (syncPublic(payload, latest, status, '讲解完成 · 已同步到公开库')) return;
      }
      if (status) status.textContent = '讲解完成 · AI 老师可继续追问';
    } catch (err) {
      box.innerHTML = '<div class="explain-empty">生成讲解失败：' + esc(err && err.message || err) + '<br><button class="btn" id="explainRetry" type="button">重试</button></div>';
      const b = $('#explainRetry'); if (b) b.addEventListener('click', () => explain(payload, true));
      if (status) status.textContent = '生成失败';
      setSource('');
    }
  }

  /* ---------- homepage ---------- */
  function renderRecent() {
    const wrap = $('#customRecent');
    if (!wrap) return;
    const list = readList();
    if (!list.length) { wrap.innerHTML = '<span class="faint">还没有自定义讲解记录</span>'; return; }
    wrap.innerHTML = list.slice(0, 6).map(x => '<a href="custom.html?id=' + encodeURIComponent(x.id) + '&v=' + PAGE_V + '">' + esc(x.id) + ' · ' + esc(x.title || '') + '</a>').join('');
  }

  function openCustom(payload, status, label) {
    if (!payload || !payload.id) return false;
    try { sessionStorage.setItem('olc-custom-payload', JSON.stringify(payload)); } catch (e) {}
    if (status) status.textContent = label || '已在 JSON 中找到题面，正在打开…';
    setTimeout(() => {
      if (window.OLC && window.OLC.leaveTo) window.OLC.leaveTo('custom.html?id=' + encodeURIComponent(payload.id) + '&v=' + PAGE_V);
      else location.href = 'custom.html?id=' + encodeURIComponent(payload.id) + '&v=' + PAGE_V;
    }, 260);
    return true;
  }

  function initHome() {
    const form = $('#customForm');
    if (!form) return;
    const input = $('#customInput'), status = $('#customStatus'), btn = $('#customGo');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      let info;
      try { info = normalizeInput(input.value); } catch (err) { status.textContent = err.message; input.focus(); return; }

      // 1) 先查本地 JSON（含刚抓取的 session 缓存），找到就直接打开，不需要登录
      let cached = null;
      try {
        const s = JSON.parse(sessionStorage.getItem('olc-custom-payload') || 'null');
        if (s && s.id === info.id) cached = s;
      } catch (err) {}
      if (!cached) cached = localProblem(info.id);
      if (cached) { openCustom(cached, status); return; }

      // 2) 未登录也要查公开 JSON（各账户已保存的题面）
      if (window.OLC_CLOUD && window.OLC_CLOUD.loadPublicProblem) {
        status.textContent = '正在公开 JSON 中查找题面…';
        try {
          const p = await withTimeout(window.OLC_CLOUD.loadPublicProblem(info.id), 6000).catch(() => null);
          if (p) { saveProblem(p); openCustom(p, status, '已在公开 JSON 中找到题面，正在打开…'); return; }
        } catch (err) {}
      }

      // 3) 已登录云盘则查云盘 JSON，同样不需要 AI
      if (window.OLC_CLOUD && window.OLC_CLOUD.getSession && window.OLC_CLOUD.getSession()) {
        status.textContent = '正在云盘 JSON 中查找题面…';
        try {
          const p = await window.OLC_CLOUD.loadProblem(info.id);
          if (p) { openCustom(p, status); return; }
        } catch (err) {}
      }

      // 4) JSON 中都没有，才需要解锁 AI 抓取题面
      if (!window.OLC_AI || !window.OLC_AI.hasKey()) {
        status.textContent = 'JSON 中没有这道题，需要解锁 AI 老师抓取题面。';
        if (window.OLC_AI) window.OLC_AI.open();
        return;
      }
      btn.disabled = true; input.disabled = true;
      status.textContent = '正在后台静默抓取 ' + info.id + ' 的题目 Markdown…';
      try {
        const payload = await fetchProblem(info.id);
        payload.url = info.url;
        saveProblem(payload);
        if (window.OLC_CLOUD) window.OLC_CLOUD.saveProblem(payload);
        openCustom(payload, status, '已获取题面，正在跳转…');
      } catch (err) {
        status.textContent = '抓取失败：' + (err && err.message || err);
        btn.disabled = false; input.disabled = false;
      }
    });
    renderRecent();
  }

  /* ---------- custom page ---------- */
  async function initPage() {
    const id = (params.get('id') || '').trim();
    if (!id) { location.replace('index.html'); return; }
    let payload = null;
    try {
      const s = JSON.parse(sessionStorage.getItem('olc-custom-payload') || 'null');
      if (s && s.id === id) payload = s;
    } catch (e) {}
    if (!payload) payload = localProblem(id);
    if (!payload && window.OLC_CLOUD && window.OLC_CLOUD.loadPublicProblem) {
      const st = $('#customPageStatus');
      if (st) st.textContent = '正在公开 JSON 中查找题面…';
      payload = await withTimeout(window.OLC_CLOUD.loadPublicProblem(id), 6000).catch(() => null);
      if (payload) saveProblem(payload);
    }
    if (!payload && !window.OLC_CLOUD) await new Promise(r => setTimeout(r, 0));
    if (!payload && window.OLC_CLOUD) {
      const st = $('#customPageStatus');
      if (st) st.textContent = '正在从云盘读取题面…';
      payload = await window.OLC_CLOUD.loadProblem(id).catch(() => null);
    }
    if (!payload) {
      const st = $('#customPageStatus');
      if (st) st.textContent = '本地没有缓存，正在重新抓取题面…';
      try { payload = await fetchProblem(id); saveProblem(payload); } catch (e) {}
    }
    if (!payload) {
      const st = $('#customPageStatus');
      if (st) st.textContent = '无法加载这道题，请返回首页重试。';
      return;
    }
    document.title = (payload.id + ' ' + (payload.title || '') + ' · 自定义讲解 · OPEN LEARN C++').trim();
    const titleEl = $('#customTitle'); if (titleEl) titleEl.textContent = payload.title || payload.id;
    const meta = $('#customMeta');
    if (meta) meta.innerHTML = '<span class="chip lime">' + esc(payload.id) + '</span><span class="chip">' + esc(diffName(payload.difficulty)) + '</span><span class="chip">自定义题 · AI 讲解</span>';
    const link = $('#customLuogu'); if (link) link.href = payload.url || ('https://www.luogu.com.cn/problem/' + payload.id);
    const ideLink = $('#customIDE'); if (ideLink) ideLink.href = 'ide.html?id=' + encodeURIComponent(payload.id);
    renderStatement(payload.markdown);
    const crumb = $('#customCrumb'); if (crumb) crumb.textContent = payload.id;
    const status = $('#explainStatus');
    if (status) status.textContent = loadExplanation(payload.id) ? '已读取本地缓存' : '准备生成讲解';
    const regen = $('#explainRegen');
    if (regen) regen.addEventListener('click', () => explain(payload, true));
    const ask = $('#explainAsk');
    if (ask) ask.addEventListener('click', () => window.OLC_AI && window.OLC_AI.open());
    explain(payload, false);
  }

  function boot() {
    initHome();
    if (document.body.dataset.page === 'custom') initPage();
  }
  window.OLC_CUSTOM = {
    normalizeInput, fetchProblem, readList, mergeList, saveProblem, localProblem,
    saveExplanation, loadExplanation, diffName, explain, renderRecent
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
