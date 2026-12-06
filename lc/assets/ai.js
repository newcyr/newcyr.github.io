/* OPEN LEARN C++ — AI teacher (encrypted key, cookie unlock, page MCP) */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  /* ============================================================
     encrypted credentials (AES-256-GCM · PBKDF2-SHA256 120k)
     ============================================================ */
  const SECRET_DS = {
    v: 3, iter: 120000,
    salt: 'PKWtshlwBd9wMOmPHap4qw==',
    iv: 'K+951zTLns79akWSZWXN7w==',
    ct: '3ckgqxEIeq3iBVKgOAatlgV+gM5Q4VhGLH591WCqUMnD4k+eCVVE8uHiMlTc/ivx'
  };
  const SECRET_GLM = {
    v: 2, iter: 120000,
    salt: 'klQkEk2mKJJLSkezJzGLSw==',
    iv: 'UIKyfyL3BMclJEV2wSeo3Q==',
    ct: '5EhSq6c0KAdn2z9m6NVwSTJbEAHWV4P5i1r9FPF1gd6VLUcMSj+yfeL/p1YCV5vpdgmiijLH9sNa3tr8azfNqA=='
  };
  const ROUTES = {
    ds: {
      key: 'ds', label: '路线一 · DeepSeek', short: 'DEEPSEEK',
      base: 'https://api.deepseek.com/v1', model: 'deepseek-flash',
      cookie: 'olc_ai_key_ds', prefix: /^sk-/, secret: SECRET_DS
    },
    glm: {
      key: 'glm', label: '路线二 · GLM-4-Flash', short: 'GLM',
      base: 'https://open.bigmodel.cn/api/paas/v4/chat/completions', model: 'glm-4-flash',
      cookie: 'olc_ai_key_glm', prefix: /^[0-9a-f]{32}\./i, secret: SECRET_GLM
    }
  };
  const DEFAULT_BASE = ROUTES.ds.base;
  const DEFAULT_MODEL = ROUTES.ds.model;
  const ROUTE_STORE = 'olc-ai-route';
  const CONF = 'olc-ai-config';

  async function decryptKey(password, route) {
    const C = window.CryptoJS;
    if (!C) throw new Error('加密组件未加载，请刷新页面');
    const secret = (ROUTES[route] || ROUTES.ds).secret;
    const salt = C.enc.Base64.parse(secret.salt);
    const key = C.PBKDF2(password, salt, {
      keySize: 256 / 32, iterations: secret.iter, hasher: C.algo.SHA256
    });
    const dec = C.AES.decrypt(
      { ciphertext: C.enc.Base64.parse(secret.ct) }, key,
      { iv: C.enc.Base64.parse(secret.iv), mode: C.mode.CBC, padding: C.pad.Pkcs7 }
    );
    const plain = dec.toString(C.enc.Utf8);
    if (!plain) throw new Error('密码错误');
    return plain;
  }
  function cookieGet(name) {
    const m = document.cookie.match(new RegExp('(?:^|; )' + name.replace(/([.*+?^${}()|[\]\\])/g, '\\$1') + '=([^;]*)'));
    return m ? decodeURIComponent(m[1]) : '';
  }
  function cookieSet(name, val, days) {
    const max = days ? ';max-age=' + days * 86400 : '';
    document.cookie = name + '=' + encodeURIComponent(val) + ';path=/;SameSite=Lax' + max + (location.protocol === 'https:' ? ';Secure' : '');
  }
  function cookieDel(name) { document.cookie = name + '=;path=/;max-age=0;SameSite=Lax'; }
  function getKey(route) {
    const r = ROUTES[route] || ROUTES.ds;
    const fromCookie = cookieGet(r.cookie);
    if (r.prefix.test(fromCookie)) return fromCookie;
    try {
      const k = localStorage.getItem(r.cookie) || '';
      return r.prefix.test(k) ? k : '';
    } catch (e) { return ''; }
  }
  function getCustom() {
    try {
      const c = JSON.parse(localStorage.getItem(CONF) || 'null');
      return c && c.key ? c : null;
    } catch (e) { return null; }
  }
  function getRoute() {
    let v = '';
    try { v = localStorage.getItem(ROUTE_STORE) || ''; } catch (e) {}
    return (v === 'glm' || v === 'custom') ? v : 'ds';
  }
  function setRoute(route) {
    const v = (route === 'glm' || route === 'custom') ? route : 'ds';
    try { localStorage.setItem(ROUTE_STORE, v); } catch (e) {}
    return v;
  }
  function routeLabel(route) {
    if (route === 'custom') return '自定义 API';
    return (ROUTES[route] || ROUTES.ds).label;
  }
  function activeConfig() {
    const route = getRoute();
    if (route === 'custom') {
      const c = getCustom();
      if (c) return { base: c.base || DEFAULT_BASE, model: c.model || DEFAULT_MODEL, key: c.key, route: 'custom', custom: true };
    }
    const r = ROUTES[route === 'glm' ? 'glm' : 'ds'];
    return { base: r.base, model: r.model, key: getKey(route), route: r.key, custom: false };
  }
  function chatURL(base) {
    let u = String(base || DEFAULT_BASE).trim().replace(/\/+$/, '');
    if (/\/chat\/completions$/.test(u)) return u;
    if (/\/v1$/.test(u)) return u + '/chat/completions';
    return u + '/v1/chat/completions';
  }

  /* ============================================================
     proxied fetch (CORS fallbacks)
     ============================================================ */
  const BUILTIN_PROXIES = [
    (u) => u
  ];
  function proxyList(target) {
    let custom = '';
    try { custom = localStorage.getItem('olc-ai-proxy') || ''; } catch (e) {}
    const list = [];
    if (custom) list.push(custom.includes('{url}') ? custom.replace('{url}', encodeURIComponent(target)) : custom + encodeURIComponent(target));
    return list.concat(BUILTIN_PROXIES.map(fn => fn(target)));
  }
  async function apiStream(cfg, body, onDelta) {
    const target = chatURL(cfg.base);
    const proxies = proxyList(target);
    let lastErr = null;
    const started = Date.now();
    for (let i = 0; i < proxies.length; i++) {
      const remain = 100000 - (Date.now() - started);
      if (remain < 1500) { lastErr = lastErr || new Error('连接 AI 服务超时'); break; }
      const url = proxies[i];
      const direct = url === target;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), Math.min(direct ? 60000 : 20000, remain));
      try {
        const res = await fetch(url, {
          method: 'POST', signal: ctrl.signal,
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + cfg.key
          },
          body: JSON.stringify(Object.assign({}, body, { stream: true }))
        });
        if (!res.ok) {
          clearTimeout(timer);
          const text = await res.text();
          let data = null;
          try { data = JSON.parse(text); } catch (e) {}
          lastErr = new Error((data && data.error && data.error.message) || ('请求失败 HTTP ' + res.status));
          if (res.status === 401 || res.status === 403) break;
          continue;
        }
        const ct = res.headers.get('content-type') || '';
        if (!/event-stream/i.test(ct) || !res.body) {
          const text = await res.text();
          clearTimeout(timer);
          let data = null;
          try { data = JSON.parse(text); } catch (e) { throw new Error('返回内容不是 JSON'); }
          if (data.error) { lastErr = new Error(data.error.message || '上游返回错误'); continue; }
          const msg = data.choices && data.choices[0] && data.choices[0].message;
          if (!msg) throw new Error('上游返回格式异常');
          const full = msg.content || '';
          if (full) onDelta(full, full);
          return { text: full, reasoning: msg.reasoning_content || '' };
        }
        const reader = res.body.getReader();
        const dec = new TextDecoder('utf-8');
        let buf = '', full = '', reasoning = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          let idx;
          while ((idx = buf.indexOf('\n')) >= 0) {
            const line = buf.slice(0, idx).trim();
            buf = buf.slice(idx + 1);
            if (!line.startsWith('data:')) continue;
            const payload = line.slice(5).trim();
            if (!payload || payload === '[DONE]') continue;
            try {
              const j = JSON.parse(payload);
              const d = j.choices && j.choices[0] && j.choices[0].delta;
              if (!d) continue;
              if (d.reasoning_content) reasoning += d.reasoning_content;
              if (d.content) { full += d.content; onDelta(full, d.content); }
            } catch (e) {}
          }
        }
        clearTimeout(timer);
        return { text: full, reasoning };
      } catch (e) {
        clearTimeout(timer);
        lastErr = e;
      }
    }
    throw lastErr || new Error('无法连接 AI 服务');
  }

  /* ============================================================
     page context + MCP tools
     ============================================================ */
  function pageContext() {
    const main = document.querySelector('main') || document.body;
    const clone = main.cloneNode(true);
    clone.querySelectorAll('#aiRoot,.ai-panel,.ai-tab,.no-ai').forEach(n => n.remove());
    let text = (clone.innerText || '').replace(/\n{3,}/g, '\n\n').trim();
    if (text.length > 9000) text = text.slice(0, 9000) + '\n…（页面内容已截断）';
    return {
      title: document.title,
      url: location.href,
      chapter: (window.OLC && window.OLC.currentChapter && window.OLC.currentChapter()) ? window.OLC.currentChapter().title : '',
      problem: (window.OLC && window.OLC.currentProblem && window.OLC.currentProblem()) || '',
      text
    };
  }
  function systemPrompt() {
    const c = pageContext();
    return [
      '你是「OPEN LEARN C++」的 AI 编程老师，服务对象是正在学习洛谷入门 1~6 的初学者。',
      '风格：简洁、准确、鼓励式；用中文回答；先给结论或思路，再给必要细节；代码使用 C++17。',
      '你只能操作当前站点 newcyr.github.io/lc 下的页面元素，不能访问外部网站，不能伪造用户身份。',
      '你可以调用 mcp_* 工具在页面上点击、输入、删除、按键、滚动、高亮、跳转，帮助用户完成操作。',
      '当用户要求"帮我点/输入/删除/跳到"时，优先调用工具；操作前用一句话说明要做什么，操作后用一句话确认。',
      '页面工具使用文本协议（多数接口不支持原生 function calling）：需要操作时，在回答末尾单独一行输出：',
      '<<<TOOL {"name":"mcp_click","args":{"target":"开始学习"}} >>>',
      '可用工具：mcp_click(target)、mcp_type(text,target,mode)、mcp_clear(target)、mcp_key(key)、mcp_scroll(target)、mcp_highlight(target)、mcp_inspect(target)、mcp_navigate(url)。',
      '一次最多输出 2 条指令；系统会执行并把结果发给你，你再给出最终答复。用户只是问知识时不要输出工具指令。',
      '如果问题与 C++ 或本题无关，可以简短回答，但要引导学生回到学习内容。',
      '',
      '当前页面：' + c.title,
      '当前 URL：' + c.url,
      c.chapter ? ('所属章节：' + c.chapter) : '',
      c.problem ? ('当前题目：' + c.problem) : '',
      '页面正文如下（供你理解用户在看什么）：',      '"""',
      c.text,
      '"""'
    ].filter(Boolean).join('\n');
  }

  function findEl(target) {
    if (!target) return null;
    const t = String(target).trim();
    try { const el = document.querySelector(t); if (el) return el; } catch (e) {}
    const norm = (s) => (s || '').replace(/\s+/g, '').toLowerCase();
    const want = norm(t);
    const nodes = Array.from(document.querySelectorAll('a,button,[role="button"],input,textarea,.quiz-opt,.mod-card,summary,label,body *'));
    let partial = null;
    for (const el of nodes) {
      if (el.closest('#aiRoot')) continue;
      const txt = norm(el.innerText || el.value || el.getAttribute('aria-label') || '');
      if (!txt) continue;
      if (txt === want) return el;
      if (!partial && txt.includes(want) && want.length >= 2) partial = el;
    }
    return partial;
  }
  function fire(el, type, extra) {
    const ev = new Event(type, { bubbles: true, cancelable: true });
    if (extra) Object.assign(ev, extra);
    el.dispatchEvent(ev);
  }
  function focusEl(el) {
    try { el.focus({ preventScroll: false }); } catch (e) { el.focus(); }
  }
  function setNativeValue(el, val) {
    if (el.isContentEditable) { el.textContent = val; fire(el, 'input'); return; }
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const desc = Object.getOwnPropertyDescriptor(proto, 'value');
    if (desc && desc.set) desc.set.call(el, val); else el.value = val;
    fire(el, 'input');
    fire(el, 'change');
  }
  function typeText(el, text) {
    focusEl(el);
    const cur = el.isContentEditable ? (el.textContent || '') : (el.value || '');
    for (const ch of String(text)) el.dispatchEvent(new KeyboardEvent('keydown', { key: ch, bubbles: true }));
    setNativeValue(el, cur + text);
    for (const ch of String(text)) el.dispatchEvent(new KeyboardEvent('keyup', { key: ch, bubbles: true }));
  }
  function describe(el) {
    if (!el) return '元素';
    const label = (el.getAttribute('aria-label') || el.innerText || el.value || el.placeholder || el.tagName || '').trim().replace(/\s+/g, ' ');
    return '「' + label.slice(0, 28) + '」';
  }
  async function runTool(name, args) {
    args = args || {};
    try {
      if (name === 'mcp_click') {
        const el = findEl(args.target);
        if (!el) return '未找到：' + args.target;
        if (el.tagName === 'A' && el.href) {
          const u = new URL(el.href, location.href);
          if (u.origin !== location.origin || !u.pathname.startsWith('/lc/')) return '已阻止：只能点击 /lc 站内链接';
        }
        focusEl(el);
        el.click();
        return '已点击 ' + describe(el);
      }
      if (name === 'mcp_type') {
        const el = args.target ? findEl(args.target) : document.activeElement;
        if (!el || !(('value' in el) || el.isContentEditable)) return '未找到可输入的输入框';
        if (args.mode === 'replace' && el.isContentEditable === false) setNativeValue(el, '');
        else if (args.mode === 'replace') el.textContent = '';
        typeText(el, args.text || '');
        return '已向 ' + describe(el) + ' 输入 ' + String(args.text || '').length + ' 个字符';
      }
      if (name === 'mcp_clear') {
        const el = args.target ? findEl(args.target) : document.activeElement;
        if (!el) return '未找到输入框';
        if (el.isContentEditable) el.textContent = ''; else setNativeValue(el, '');
        fire(el, 'keydown', { key: 'Backspace' });
        fire(el, 'keyup', { key: 'Backspace' });
        return '已清空 ' + describe(el);
      }
      if (name === 'mcp_key') {
        const el = document.activeElement || document.body;
        const key = args.key || 'Enter';
        el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
        el.dispatchEvent(new KeyboardEvent('keyup', { key, bubbles: true }));
        return '已按下 ' + key;
      }
      if (name === 'mcp_scroll') {
        if (args.target) { const el = findEl(args.target); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); return '已滚动到 ' + describe(el); } return '未找到：' + args.target; }
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
        return '已滚动到页面底部';
      }
      if (name === 'mcp_highlight') {
        const el = findEl(args.target);
        if (!el) return '未找到：' + args.target;
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const old = el.style.outline;
        el.style.outline = '2px solid #d8ff3e';
        el.style.outlineOffset = '4px';
        setTimeout(() => { el.style.outline = old; }, 2600);
        return '已高亮 ' + describe(el);
      }
      if (name === 'mcp_inspect') {
        const el = findEl(args.target);
        if (!el) return '未找到：' + args.target;
        return (el.innerText || el.textContent || '').trim().slice(0, 1200);
      }
      if (name === 'mcp_navigate') {
        const u = new URL(args.url, location.href);
        if (u.origin !== location.origin || !u.pathname.startsWith('/lc/')) return '已阻止：只能跳转 /lc 站内页面';
        if (window.OLC && window.OLC.navigate) { await window.OLC.navigate(u.href); return '正在跳转到 ' + u.pathname + u.search; }
        location.href = u.href; return '正在跳转';
      }
      return '未知工具：' + name;
    } catch (e) {
      return '执行失败：' + (e && e.message || e);
    }
  }

  /* LaTeX → readable Unicode fallback (works even when KaTeX CDN is blocked) */
  function fmtMath(tex) {
    let s = String(tex == null ? '' : tex).trim();
    s = s.replace(/\\(?:mathrm|textrm|text|texttt|mathbf|mathit|operatorname)\s*\{([^{}]*)\}/g, '$1');
    s = s.replace(/\\pmod\s*\{([^{}]*)\}/g, ' (mod $1)');
    s = s.replace(/\\sqrt\s*\{([^{}]*)\}/g, '√($1)');
    s = s.replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '($1)/($2)');
    s = s.replace(/\\lfloor/g, '⌊').replace(/\\rfloor/g, '⌋')
         .replace(/\\lceil/g, '⌈').replace(/\\rceil/g, '⌉');
    s = s.replace(/\\le(?:q)?\b/g, '≤').replace(/\\ge(?:q)?\b/g, '≥').replace(/\\ne(?:q)?\b/g, '≠');
    s = s.replace(/\\times\b/g, '×').replace(/\\div\b/g, '÷').replace(/\\cdot\b/g, '·')
         .replace(/\\pm\b/g, '±').replace(/\\infty\b/g, '∞').replace(/\\pi\b/g, 'π')
         .replace(/\\bmod\b/g, ' mod ');
    s = s.replace(/\\to\b|\\rightarrow\b/g, '→').replace(/\\Rightarrow\b/g, '⇒')
         .replace(/\\leftarrow\b/g, '←').replace(/\\in\b/g, '∈').replace(/\\notin\b/g, '∉')
         .replace(/\\subseteq\b/g, '⊆').replace(/\\cup\b/g, '∪').replace(/\\cap\b/g, '∩');
    s = s.replace(/\\sum\b/g, 'Σ').replace(/\\prod\b/g, '∏').replace(/\\int\b/g, '∫')
         .replace(/\\cdots\b|\\ldots\b|\\dots\b/g, '…');
    s = s.replace(/\\[{}]/g, m => m === '\\{' ? '{' : '}').replace(/\\%/g, '%');
    s = s.replace(/\\[,;:! ]/g, ' ').replace(/\\quad\b|\\qquad\b/g, ' ');
    s = s.replace(/\\[a-zA-Z]+/g, '');
    s = s.replace(/\^\{([^{}]*)\}/g, '<sup>$1</sup>').replace(/\^([0-9A-Za-z])/g, '<sup>$1</sup>')
         .replace(/_\{([^{}]*)\}/g, '<sub>$1</sub>').replace(/_([0-9A-Za-z])/g, '<sub>$1</sub>')
         .replace(/\{([^{}]*)\}/g, '$1');
    return s.replace(/\s+/g, ' ').trim();
  }

  /* ============================================================
     tiny markdown renderer for AI output
     ============================================================ */
  function renderMD(src) {
    if (!src) return '';
    let s = String(src);
    const blocks = s.split(/```/);
    let out = '';
    blocks.forEach((b, i) => {
      if (i % 2 === 1) {
        const lines = b.replace(/^\n/, '').split('\n');
        if (/^[a-zA-Z0-9+#-]+$/.test((lines[0] || '').trim())) lines.shift();
        out += '<pre><code>' + esc(lines.join('\n').replace(/\n$/, '')) + '</code></pre>';
      } else {
        out += mdBlock(b);
      }
    });
    return out;
  }
  function mdBlock(s) {
    s = esc(s.trim());
    const lines = s.split('\n');
    let html = '', list = null;
    const inline = (t) => {
      let x = t
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
      x = x.replace(/\$\$([^$]+?)\$\$/g, (m, tex) => '<span class="math">' + fmtMath(tex) + '</span>')
           .replace(/\$([^$\n]+?)\$/g, (m, tex) => '<span class="math">' + fmtMath(tex) + '</span>');
      return x;
    };
    const flush = () => { if (list) { html += '<ul>' + list.join('') + '</ul>'; list = null; } };
    for (const raw of lines) {
      const line = raw.trimEnd();
      if (!line.trim()) { flush(); continue; }
      const h = line.match(/^(#{1,4})\s+(.*)$/);
      if (h) { flush(); html += '<h3>' + inline(h[2]) + '</h3>'; continue; }
      const li = line.match(/^\s*[-*]\s+(.*)$/) || line.match(/^\s*\d+\.\s+(.*)$/);
      if (li) { if (!list) list = []; list.push('<li>' + inline(li[1]) + '</li>'); continue; }
      flush();
      html += '<p>' + inline(line) + '</p>';
    }
    flush();
    return html;
  }

  /* ============================================================
     UI
     ============================================================ */
  const state = { open: false, side: 'right', locked: true, busy: false, history: [] };

  function inject() {
    const root = document.createElement('div');
    root.id = 'aiRoot';
    root.innerHTML = `
      <button class="ai-tab" id="aiTab" aria-label="打开 AI 老师" type="button">
        <span class="ai-orb"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3l1.7 4.3L18 9l-4.3 1.7L12 15l-1.7-4.3L6 9l4.3-1.7L12 3z"/><circle cx="18.5" cy="17" r="2.2"/></svg></span>
        <span class="ai-label">AI 老师</span>
      </button>
      <aside class="ai-panel" id="aiPanel" aria-label="AI 老师">
        <div class="ai-panel-head">
          <span class="orb"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3l1.7 4.3L18 9l-4.3 1.7L12 15l-1.7-4.3L6 9l4.3-1.7L12 3z"/></svg></span>
          <div class="t"><b>AI 老师</b><span>DEEPSEEK / GLM · PAGE MCP</span></div>
          <button class="close" id="aiClose" aria-label="关闭" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        </div>
        <div class="ai-context" id="aiCtx"></div>
        <div id="aiBody" style="display:flex;flex-direction:column;flex:1;min-height:0"></div>
      </aside>`;
    document.body.appendChild(root);

    const customSide = (() => { try { return localStorage.getItem('olc-ai-side') || 'right'; } catch (e) { return 'right'; } })();
    state.side = customSide === 'left' ? 'left' : 'right';
    applySide();

    $('#aiTab').addEventListener('click', (e) => { if (e.detail === 0 || !dragMoved) toggle(true); });
    $('#aiClose').addEventListener('click', () => toggle(false));
    initDrag();

    const ctx = $('#aiCtx');
    const c = pageContext();
    ctx.innerHTML = '<b>●</b> ' + esc(c.chapter || '课程首页') + (c.problem ? ' / ' + esc(c.problem) : '');
    initLockUI();
  }

  function applySide() {
    const tab = $('#aiTab'), panel = $('#aiPanel');
    if (!tab) return;
    if (state.side === 'left') {
      tab.style.left = '0'; tab.style.right = 'auto'; tab.style.borderRight = '1px solid var(--line)'; tab.style.borderLeft = '0';
      panel.classList.add('left');
      document.body.classList.add('ai-left'); document.body.classList.remove('ai-right');
    } else {
      tab.style.right = '0'; tab.style.left = 'auto'; tab.style.borderLeft = '1px solid var(--line)'; tab.style.borderRight = '0';
      panel.classList.remove('left');
      document.body.classList.add('ai-right'); document.body.classList.remove('ai-left');
    }
  }

  let dragMoved = false;
  function initDrag() {
    const tab = $('#aiTab');
    let startX = 0, startY = 0, startTop = 0, pointerId = null, dragging = false;
    tab.addEventListener('pointerdown', (e) => {
      pointerId = e.pointerId;
      dragging = true; dragMoved = false;
      startX = e.clientX; startY = e.clientY;
      const rect = tab.getBoundingClientRect();
      startTop = rect.top;
      tab.setPointerCapture(pointerId);
      tab.classList.add('dragging');
    });
    tab.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX, dy = e.clientY - startY;
      if (Math.abs(dx) + Math.abs(dy) > 5) dragMoved = true;
      if (!dragMoved) return;
      let top = Math.max(8, Math.min(window.innerHeight - tab.offsetHeight - 8, startTop + dy));
      tab.style.top = top + 'px';
      tab.style.transform = 'none';
      tab.style.left = Math.max(0, Math.min(window.innerWidth - tab.offsetWidth, e.clientX - tab.offsetWidth / 2)) + 'px';
      tab.style.right = 'auto';
    });
    const end = () => {
      if (!dragging) return;
      dragging = false;
      tab.classList.remove('dragging');
      const rect = tab.getBoundingClientRect();
      state.side = (rect.left + rect.width / 2) < window.innerWidth / 2 ? 'left' : 'right';
      applySide();
      const top = Math.max(8, Math.min(window.innerHeight - tab.offsetHeight - 8, rect.top));
      tab.style.top = top + 'px';
      tab.style.transform = 'none';
      try { localStorage.setItem('olc-ai-side', state.side); } catch (e) {}
      setTimeout(() => { dragMoved = false; }, 60);
    };
    tab.addEventListener('pointerup', end);
    tab.addEventListener('pointercancel', end);
  }

  function toggle(open) {
    if (open && state.open) return;
    state.open = open;
    const panel = $('#aiPanel');
    panel.classList.toggle('open', open);
    document.body.classList.toggle('ai-open', open);
    const tab = $('#aiTab');
    if (open) { tab.style.display = 'none'; }
    else { tab.style.display = ''; }
    if (open) {
      initLockUI();
      setTimeout(() => {
        const ta = $('#aiPrompt'); if (ta) ta.focus();
      }, 320);
    }
  }

  function initLockUI() {
    const key = activeConfig().key;
    state.locked = !key;
    const tab = $('#aiTab');
    if (tab) tab.classList.toggle('locked', state.locked);
    const body = $('#aiBody');
    if (!body) return;
    if (!key) { renderUnlock(); return; }
    renderChat();
  }

  function renderUnlock(route) {
    const body = $('#aiBody');
    const cur = getCustom() || {};
    let sel = (route === 'glm' || route === 'custom') ? route : 'ds';
    body.innerHTML = `
      <div class="ai-unlock">
        <span class="lock-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5" y="10" width="14" height="10" rx="1.5"/><path d="M8 10V7a4 4 0 018 0v3"/></svg></span>
        <h3>解锁 AI 老师</h3>
        <p>同一套课程密码可解锁 <b>路线一 DeepSeek</b> 与 <b>路线二 GLM</b>（均关闭思考、流式输出）；也可以填入任意 OpenAI 格式的自定义接口。</p>
        <div class="ai-seg ai-seg-3" role="tablist">
          <button id="aiRouteDs" class="on" type="button">路线一 · DeepSeek</button>
          <button id="aiRouteGlm" type="button">路线二 · GLM-4-Flash</button>
          <button id="aiRouteCustom" type="button">自定义</button>
        </div>
        <div class="ai-pane" id="aiDefaultPane">
          <div class="ai-route-note" id="aiRouteNote"></div>
          <div>
            <label for="aiPass">课程密码</label>
            <input id="aiPass" type="password" autocomplete="current-password" placeholder="请输入密码">
          </div>
          <div class="err" id="aiErr"></div>
          <button class="btn primary" id="aiUnlockBtn" type="button" style="width:100%">解锁并载入</button>
          <p class="fine">解锁后会同时保存两条路线的密钥（密文），之后可在面板底部随时切换。Key 仅存于你的浏览器 Cookie，不会上传到除大模型服务外的任何地方。</p>
        </div>
        <div class="ai-pane" id="aiCustomPane" hidden>
          <div>
            <label for="aiBase">接口地址 · OpenAI 兼容 Base URL</label>
            <input id="aiBase" type="url" placeholder="https://api.openai.com/v1" value="${esc(cur.base || '')}" autocomplete="off">
          </div>
          <div>
            <label for="aiModel">模型名称</label>
            <input id="aiModel" type="text" placeholder="gpt-4o-mini" value="${esc(cur.model || '')}" autocomplete="off">
          </div>
          <div>
            <label for="aiKey">API Key</label>
            <input id="aiKey" type="password" placeholder="sk-..." value="${esc(cur.key || '')}" autocomplete="off">
          </div>
          <div class="err" id="aiCErr"></div>
          <button class="btn primary" id="aiCSave" type="button" style="width:100%">保存并解锁</button>
          <p class="fine">自定义配置只保存在本机浏览器 localStorage，不会写入站点代码，也不经过本站服务器。接口需允许浏览器跨域访问。</p>
        </div>
      </div>`;
    const paneD = $('#aiDefaultPane'), paneC = $('#aiCustomPane');
    const modeDs = $('#aiRouteDs'), modeGlm = $('#aiRouteGlm'), modeC = $('#aiRouteCustom');
    const note = $('#aiRouteNote');
    const setMode = (m) => {
      sel = m;
      paneD.hidden = m === 'custom'; paneC.hidden = m !== 'custom';
      modeDs.classList.toggle('on', m === 'ds');
      modeGlm.classList.toggle('on', m === 'glm');
      modeC.classList.toggle('on', m === 'custom');
      if (note) note.innerHTML = m === 'custom' ? '' : ('当前路线：<b>' + ROUTES[m].label + '</b> · ' + ROUTES[m].model + (getKey(m) ? '（本机已解锁，可直接切换）' : ''));
      setTimeout(() => { const el = m === 'custom' ? $('#aiBase') : $('#aiPass'); if (el) el.focus(); }, 30);
    };
    modeDs.addEventListener('click', () => setMode('ds'));
    modeGlm.addEventListener('click', () => setMode('glm'));
    modeC.addEventListener('click', () => setMode('custom'));

    const pass = $('#aiPass'), err = $('#aiErr'), btn = $('#aiUnlockBtn');
    const submit = async () => {
      const target = sel;
      if (target === 'custom') { setMode('custom'); return; }
      err.textContent = '';
      btn.disabled = true; btn.textContent = '正在解密…';
      const plain = pass.value;
      let chosen = '', other = '';
      try {
        const ds = await decryptKey(plain, 'ds').catch(() => '');
        const glm = await decryptKey(plain, 'glm').catch(() => '');
        if (ds && ds.length >= 20) { cookieSet(ROUTES.ds.cookie, ds, 30); try { localStorage.setItem(ROUTES.ds.cookie, ds); } catch (e) {} }
        if (glm && glm.length >= 20) { cookieSet(ROUTES.glm.cookie, glm, 30); try { localStorage.setItem(ROUTES.glm.cookie, glm); } catch (e) {} }
        chosen = target === 'glm' ? glm : ds;
        other = target === 'glm' ? ds : glm;
        if (!chosen) throw new Error('密码错误，或该路线密钥不可用');
        setRoute(target);
        state.locked = false;
        const tab = $('#aiTab'); if (tab) tab.classList.remove('locked');
        toast('已解锁 ' + ROUTES[target].label);
        if (other) setTimeout(() => toast('两条路线均已解锁，可在底部切换'), 1200);
        if (window.OLC_CLOUD && window.OLC_CLOUD.onAIChange) window.OLC_CLOUD.onAIChange();
        renderChat();
      } catch (e) {
        console.error('[AI unlock]', e);
        err.textContent = '解锁失败：' + (e && e.message ? e.message : e);
        btn.disabled = false; btn.textContent = '解锁并载入';
      }
    };
    btn.addEventListener('click', submit);
    pass.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });

    const saveCustom = () => {
      const base = $('#aiBase').value.trim();
      const model = $('#aiModel').value.trim();
      const keyV = $('#aiKey').value.trim();
      const ce = $('#aiCErr');
      ce.textContent = '';
      if (!/^https?:\/\//i.test(base)) { ce.textContent = '请填写完整的 Base URL（以 http:// 或 https:// 开头）'; return; }
      if (!model) { ce.textContent = '请填写模型名称'; return; }
      if (keyV.length < 8) { ce.textContent = '请填写有效的 API Key'; return; }
      try {
        localStorage.setItem(CONF, JSON.stringify({ base, model, key: keyV }));
      } catch (e) { ce.textContent = '无法保存到浏览器：' + (e && e.message || e); return; }
      setRoute('custom');
      state.locked = false;
      const tab = $('#aiTab'); if (tab) tab.classList.remove('locked');
      toast('已使用自定义 API');
      if (window.OLC_CLOUD && window.OLC_CLOUD.onAIChange) window.OLC_CLOUD.onAIChange();
      renderChat();
    };
    $('#aiCSave').addEventListener('click', saveCustom);
    setMode(sel);
  }

  function renderChat() {
    const body = $('#aiBody');
    const cfg = activeConfig();
    body.innerHTML = `
      <div class="ai-chat" id="aiChat"></div>
      <div class="ai-suggest" id="aiSuggest"></div>
      <div class="ai-input">
        <textarea id="aiPrompt" rows="1" placeholder="问老师：这道题为什么这样写？"></textarea>
        <button class="ai-send" id="aiSend" aria-label="发送" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 12l16-7-6 16-2.5-6.5L4 12z"/></svg></button>
      </div>
      <div class="ai-foot"><span class="ai-route-wrap"><select id="aiRouteSel" aria-label="选择 AI 路线">
        <option value="ds"${cfg.route === 'ds' ? ' selected' : ''}>路线一 · DeepSeek</option>
        <option value="glm"${cfg.route === 'glm' ? ' selected' : ''}>路线二 · GLM</option>
        <option value="custom"${cfg.route === 'custom' ? ' selected' : ''}>自定义 API</option>
      </select><span class="ai-foot-note">PAGE MCP</span></span><span><button id="aiApi">API</button> · <button id="aiLock">锁定</button></span></div>`;
    const chat = $('#aiChat');
    state.history.forEach(m => addMsg(m.role, m.content, false));
    if (!state.history.length) {
      addMsg('bot', '你好，我是你的 C++ 老师。当前页面是 **' + (pageContext().chapter || '课程首页') + (pageContext().problem ? ' / ' + pageContext().problem : '') + '**。\n\n可以问我题目思路、语法细节，也可以让我帮你点击按钮、输入或删除内容。');
    }
    chat.scrollTop = chat.scrollHeight;

    const ta = $('#aiPrompt'), send = $('#aiSend');
    const auto = () => { ta.style.height = 'auto'; ta.style.height = Math.min(120, ta.scrollHeight) + 'px'; };
    ta.addEventListener('input', auto);
    ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(ta.value); } });
    send.addEventListener('click', () => ask(ta.value));
    const routeSel = $('#aiRouteSel');
    routeSel.addEventListener('change', () => {
      const next = routeSel.value;
      if (next === 'custom' && !getCustom()) { toast('请先填写自定义 API'); renderUnlock('custom'); return; }
      if (next !== 'custom' && !getKey(next)) { toast('该路线尚未解锁，请输入课程密码'); renderUnlock(next); return; }
      setRoute(next);
      const cfg2 = activeConfig();
      toast('已切换到 ' + routeLabel(cfg2.route));
      if (window.OLC_CLOUD && window.OLC_CLOUD.onAIChange) window.OLC_CLOUD.onAIChange();
      renderChat();
    });
    $('#aiLock').addEventListener('click', () => {
      Object.keys(ROUTES).forEach(k => cookieDel(ROUTES[k].cookie));
      try {
        Object.keys(ROUTES).forEach(k => localStorage.removeItem(ROUTES[k].cookie));
        localStorage.removeItem(CONF); localStorage.removeItem(ROUTE_STORE); localStorage.removeItem('olc-ai-history');
      } catch (e) {}
      state.history = [];
      state.locked = true; const tab = $('#aiTab'); if (tab) tab.classList.add('locked');
      renderUnlock();
    });
    $('#aiApi').addEventListener('click', renderApiSettings);

    renderSuggest();
  }

  function renderApiSettings() {
    const body = $('#aiBody');
    const cfg = activeConfig();
    body.innerHTML = `
      <div class="ai-unlock">
        <span class="lock-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 7h16M4 12h10M4 17h7"/><circle cx="18" cy="17" r="3"/></svg></span>
        <h3>API 设置</h3>
        <p>路线一使用 DeepSeek，路线二使用智谱 BigModel 的 GLM-4-Flash（均关闭思考、流式输出）。同一密码可解锁两条路线；也可以使用任意 OpenAI 兼容接口。</p>
        <div>
          <label for="aiSRoute">当前路线</label>
          <select id="aiSRoute">
            <option value="ds"${cfg.route === 'ds' ? ' selected' : ''}>路线一 · DeepSeek（${ROUTES.ds.model}）</option>
            <option value="glm"${cfg.route === 'glm' ? ' selected' : ''}>路线二 · GLM（${ROUTES.glm.model}）</option>
            <option value="custom"${cfg.route === 'custom' ? ' selected' : ''}>自定义 API</option>
          </select>
        </div>
        <div>
          <label for="aiSBase">Base URL</label>
          <input id="aiSBase" type="url" value="${esc(cfg.custom ? cfg.base : '')}" placeholder="${DEFAULT_BASE}" autocomplete="off">
        </div>
        <div>
          <label for="aiSModel">模型名称</label>
          <input id="aiSModel" type="text" value="${esc(cfg.custom ? cfg.model : '')}" placeholder="${DEFAULT_MODEL}" autocomplete="off">
        </div>
        <div>
          <label for="aiSKey">API Key</label>
          <input id="aiSKey" type="password" value="${esc(cfg.custom ? cfg.key : '')}" placeholder="留空则继续使用课程默认密钥" autocomplete="off">
        </div>
        <div class="err" id="aiSErr"></div>
        <button class="btn primary" id="aiSSave" type="button" style="width:100%">保存并重启对话</button>
        <div class="ai-row">
          <button class="btn" id="aiSReset" type="button">恢复默认</button>
          <button class="btn" id="aiSBack" type="button">返回对话</button>
          <button class="btn" id="aiSProxy" type="button">代理</button>
        </div>
        <p class="fine">当前：${esc(cfg.custom ? cfg.base + ' · ' + cfg.model : routeLabel(cfg.route) + ' · ' + cfg.model)}${cfg.key ? '' : '（未解锁）'}。接口必须允许浏览器跨域（CORS）；若直连失败，可在「代理」中填写自建跨域代理前缀。</p>
      </div>`;
    $('#aiSRoute').addEventListener('change', () => {
      const next = $('#aiSRoute').value;
      if (next === 'custom' && !getCustom()) { renderUnlock('custom'); return; }
      if (next !== 'custom' && !getKey(next)) { renderUnlock(next); return; }
      setRoute(next);
      state.history = [];
      const c2 = activeConfig();
      toast('已切换到 ' + routeLabel(c2.route));
      if (window.OLC_CLOUD && window.OLC_CLOUD.onAIChange) window.OLC_CLOUD.onAIChange();
      renderChat();
    });
    $('#aiSSave').addEventListener('click', () => {
      const base = $('#aiSBase').value.trim();
      const model = $('#aiSModel').value.trim();
      const key = $('#aiSKey').value.trim();
      const err = $('#aiSErr');
      err.textContent = '';
      if (!base && !model && !key) {
        try { localStorage.removeItem(CONF); } catch (e) {}
        state.history = [];
        renderChat(); toast('已恢复默认 API'); return;
      }
      if (!/^https?:\/\//i.test(base)) { err.textContent = '请填写完整的 Base URL'; return; }
      if (!model) { err.textContent = '请填写模型名称'; return; }
      if (key.length < 8) { err.textContent = '请填写有效的 API Key'; return; }
      try { localStorage.setItem(CONF, JSON.stringify({ base, model, key })); } catch (e) { err.textContent = '保存失败：' + (e && e.message || e); return; }
      setRoute('custom');
      state.history = [];
      if (window.OLC_CLOUD && window.OLC_CLOUD.onAIChange) window.OLC_CLOUD.onAIChange();
      renderChat(); toast('API 设置已保存');
    });
    $('#aiSReset').addEventListener('click', () => {
      try { localStorage.removeItem(CONF); } catch (e) {}
      setRoute('ds');
      state.history = [];
      if (getKey('ds')) { renderChat(); toast('已恢复路线一 · DeepSeek'); } else { renderUnlock(); toast('已清除自定义 API'); }
      if (window.OLC_CLOUD && window.OLC_CLOUD.onAIChange) window.OLC_CLOUD.onAIChange();
    });
    $('#aiSBack').addEventListener('click', () => { if (activeConfig().key) renderChat(); else renderUnlock(); });
    $('#aiSProxy').addEventListener('click', () => {
      const cur = (() => { try { return localStorage.getItem('olc-ai-proxy') || ''; } catch (e) { return ''; } })();
      const v = window.prompt('自定义跨域代理前缀（用 {url} 代表目标地址，留空恢复直连）：', cur);
      if (v === null) return;
      try { v.trim() ? localStorage.setItem('olc-ai-proxy', v.trim()) : localStorage.removeItem('olc-ai-proxy'); } catch (e) {}
      toast('代理设置已保存');
    });
  }

  function renderSuggest() {
    const wrap = $('#aiSuggest'); if (!wrap) return;
    const c = pageContext();
    let items;
    if (c.problem) items = ['这题的思路是什么？', '帮我检查代码边界', '本题涉及哪些知识点？'];
    else if (c.chapter) items = ['本章重点是什么？', '初学者最容易错在哪？', '帮我进入第一题'];
    else items = ['我该从哪章开始？', '六章分别学什么？', 'AI 老师能做什么？'];
    wrap.innerHTML = items.map(t => `<button type="button">${esc(t)}</button>`).join('');
    wrap.querySelectorAll('button').forEach(b => b.addEventListener('click', () => ask(b.textContent)));
  }

  function addMsg(role, content, push = true) {
    const chat = $('#aiChat'); if (!chat) return;
    const div = document.createElement('div');
    div.className = 'ai-msg ' + (role === 'user' ? 'user' : 'bot');
    if (role === 'user') div.textContent = content;
    else div.innerHTML = renderMD(content);
    chat.appendChild(div);
    chat.scrollTop = chat.scrollHeight;
    if (push && role !== 'tool') state.history.push({ role, content });
    // persist last 24
    try { sessionStorage.setItem('olc-ai-history', JSON.stringify(state.history.slice(-24))); } catch (e) {}
    return div;
  }
  function addToolChip(name, args, result) {
    const chat = $('#aiChat'); if (!chat) return;
    const div = document.createElement('div');
    div.className = 'ai-tool';
    const labelMap = { mcp_click: '点击', mcp_type: '输入', mcp_clear: '删除', mcp_key: '按键', mcp_scroll: '滚动', mcp_highlight: '高亮', mcp_inspect: '读取', mcp_navigate: '跳转' };
    const arg = args && (args.target || args.text || args.key || args.url || '');
    div.innerHTML = '<b>' + (labelMap[name] || name) + '</b> ' + esc(String(arg).slice(0, 30));
    div.title = result || '';
    chat.appendChild(div);
    chat.scrollTop = chat.scrollHeight;
  }
  function typing(on) {
    const chat = $('#aiChat'); if (!chat) return;
    let el = $('#aiTyping');
    if (on) {
      if (el) return;
      el = document.createElement('div');
      el.id = 'aiTyping'; el.className = 'ai-typing';
      el.innerHTML = '<i></i><i></i><i></i>';
      chat.appendChild(el); chat.scrollTop = chat.scrollHeight;
    } else if (el) el.remove();
  }

  function extractTools(text) {
    const calls = [];
    const re = /<<<TOOL\s*([\s\S]*?)\s*>>>/g;
    let m;
    while ((m = re.exec(text))) {
      try {
        const t = JSON.parse(m[1].trim());
        if (t && /^mcp_[a-z]+$/.test(t.name || '')) calls.push({ name: t.name, args: t.args || {} });
      } catch (e) {}
    }
    return { clean: text.replace(re, '').trim(), calls };
  }

  function beginBot() {
    const chat = $('#aiChat'); if (!chat) return null;
    const div = document.createElement('div');
    div.className = 'ai-msg bot';
    chat.appendChild(div);
    chat.scrollTop = chat.scrollHeight;
    return div;
  }
  function streamPainter(el) {
    let latest = '', scheduled = false;
    const paint = () => {
      scheduled = false;
      el.innerHTML = renderMD(latest);
      const chat = $('#aiChat'); if (chat) chat.scrollTop = chat.scrollHeight;
    };
    return {
      update(t) { latest = t; if (!scheduled) { scheduled = true; requestAnimationFrame(paint); } },
      final(t) { latest = t; paint(); }
    };
  }
  function remember(role, content) {
    state.history.push({ role, content });
    try { sessionStorage.setItem('olc-ai-history', JSON.stringify(state.history.slice(-24))); } catch (e) {}
  }

  async function ask(text) {
    text = (text || '').trim();
    if (!text || state.busy) return;
    const cfg = activeConfig();
    if (!cfg.key) { renderUnlock(); return; }
    const ta = $('#aiPrompt'); if (ta) ta.value = '';
    addMsg('user', text);
    state.busy = true;
    const send = $('#aiSend'); if (send) send.disabled = true;
    typing(true);
    try {
      const messages = [
        { role: 'system', content: systemPrompt() },
        ...state.history.filter(m => m.role === 'user' || m.role === 'assistant').slice(-10)
      ];
      let finalText = '';
      let lead = '';
      for (let round = 0; round < 4; round++) {
        const body = { model: cfg.model, messages, temperature: 0.6, max_tokens: 1800 };
        if (cfg.route !== 'glm' && /deepseek\.com/i.test(cfg.base)) body.thinking = { type: 'disabled' };
        let el = null, painter = null;
        const onDelta = (full) => {
          if (!el) { typing(false); el = beginBot(); painter = streamPainter(el); }
          painter.update(full);
        };
        const out = await apiStream(cfg, body, onDelta);
        const raw = out.text || '';
        const { clean, calls } = extractTools(raw);
        if (calls.length && round < 3) {
          typing(false);
          if (el) { if (clean) painter.final(clean); else el.remove(); }
          messages.push({ role: 'assistant', content: raw });
          const results = [];
          for (const call of calls.slice(0, 2)) {
            const result = await runTool(call.name, call.args);
            addToolChip(call.name, call.args, result);
            results.push(call.name + ' → ' + result);
          }
          if (clean) lead += clean + '\n\n';
          messages.push({ role: 'user', content: '工具执行结果：\n' + results.join('\n') + '\n请根据结果继续；如果操作已完成，直接给用户最终答复，不要重复输出相同工具指令。' });
          typing(true);
          continue;
        }
        finalText = (lead + clean).trim() || out.reasoning || '';
        if (el) {
          if (finalText) painter.final(finalText);
          else el.remove();
        } else if (finalText) {
          const b = beginBot();
          if (b) streamPainter(b).final(finalText);
        }
        if (finalText) remember('assistant', finalText);
        break;
      }
      typing(false);
      if (!finalText) addMsg('bot', '我收到了，但这次没有生成有效回复，请再问一次。');
    } catch (err) {
      typing(false);
      const m = err && err.message ? err.message : String(err);
      let hint = m;
      if (/Failed to fetch|NetworkError|load failed/i.test(m)) {
        hint = '网络请求被浏览器拦截（CORS）。可以在「API」设置中换用支持跨域的接口，或填写自建代理前缀后重试。';
      } else if (/aborted|abort/i.test(m)) {
        hint = '请求超时或被中断。请检查网络，或在「API」设置中填写可用的跨域代理后重试。';
      } else if (/401|403|Unauthorized|invalid.*key/i.test(m)) {
        hint = 'API Key 无效或没有权限。请在「API」设置中检查 Key 与模型名称。';
      }
      addMsg('bot', '抱歉，AI 服务暂时不可用：' + hint);
    } finally {
      state.busy = false;
      if (send) send.disabled = false;
    }
  }

  /* ============================================================
     public API (for custom problem page / cloud sync)
     ============================================================ */
  async function complete(system, user, onDelta, opts) {
    const cfg = activeConfig();
    if (!cfg.key) throw new Error('AI 未解锁');
    const body = {
      model: cfg.model,
      messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
      temperature: (opts && opts.temperature != null) ? opts.temperature : 0.5,
      max_tokens: (opts && opts.max_tokens) || 2400
    };
    if (cfg.route !== 'glm' && /deepseek\.com/i.test(cfg.base)) body.thinking = { type: 'disabled' };
    const out = await apiStream(cfg, body, (full) => { if (onDelta) onDelta(full); });
    return out.text || '';
  }
  function exportAIConfig() {
    return { route: getRoute(), custom: getCustom() };
  }
  function applyAIConfig(cfg) {
    if (!cfg) return false;
    if (cfg.custom && cfg.custom.key) {
      try { localStorage.setItem(CONF, JSON.stringify(cfg.custom)); } catch (e) {}
    }
    const route = (cfg.route === 'glm' || cfg.route === 'custom') ? cfg.route : 'ds';
    if (route === 'custom' ? getCustom() : getKey(route)) {
      setRoute(route);
      if (state.open) renderChat();
      return true;
    }
    return false;
  }
  window.OLC_AI = {
    hasKey() { return !!activeConfig().key; },
    config: activeConfig,
    route: getRoute,
    routeLabel,
    open() { toggle(true); if (!activeConfig().key) renderUnlock(); },
    complete,
    markdown: renderMD,
    exportConfig: exportAIConfig,
    applyConfig: applyAIConfig
  };

  function toast(msg) {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 1800);
  }

  /* init */
  try { state.history = JSON.parse(sessionStorage.getItem('olc-ai-history') || '[]'); } catch (e) { state.history = []; }
  function start() { inject(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
