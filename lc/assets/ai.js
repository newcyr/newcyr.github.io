/* OPEN LEARN C++ — AI teacher (encrypted key, cookie unlock, page MCP) */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  /* ============================================================
     encrypted credentials (AES-256-GCM · PBKDF2-SHA256 120k)
     ============================================================ */
  const SECRET = {
    v: 2, iter: 120000,
    salt: 'SOxdnih18/4cHgOdlbUnHg==',
    iv: 'BflqlMw9PClV1TghWq/wWw==',
    ct: 'rHbykYSaf0A/zT2D0LNrv6+QLh64JFXlie3GoQVTQ974c73tLW+eMpReCYn+aX7ku/gfYxNY/Y9ROyAYpo+PgQ=='
  };
  const ENDPOINT = 'https://open.bigmodel.cn/api/paas/v4/chat/completions';
  const MODEL = 'glm-4.5-flash';
  const COOKIE = 'olc_ai_key';

  async function decryptKey(password) {
    const C = window.CryptoJS;
    if (!C) throw new Error('加密组件未加载，请刷新页面');
    const salt = C.enc.Base64.parse(SECRET.salt);
    const key = C.PBKDF2(password, salt, {
      keySize: 256 / 32, iterations: SECRET.iter, hasher: C.algo.SHA256
    });
    const dec = C.AES.decrypt(
      { ciphertext: C.enc.Base64.parse(SECRET.ct) }, key,
      { iv: C.enc.Base64.parse(SECRET.iv), mode: C.mode.CBC, padding: C.pad.Pkcs7 }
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
  function getKey() {
    const fromCookie = cookieGet(COOKIE);
    if (fromCookie) return fromCookie;
    try { return localStorage.getItem(COOKIE) || ''; } catch (e) { return ''; }
  }

  /* ============================================================
     proxied fetch (CORS fallbacks)
     ============================================================ */
  const BUILTIN_PROXIES = [
    (u) => u,
    (u) => 'https://corsproxy.io/?url=' + encodeURIComponent(u),
    (u) => 'https://test.cors.workers.dev/?' + encodeURIComponent(u),
    (u) => 'https://api.cors.lol/?url=' + encodeURIComponent(u),
    (u) => 'https://cors.eu.org/' + u,
    (u) => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(u),
    (u) => 'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(u)
  ];
  function proxyList() {
    let custom = '';
    try { custom = localStorage.getItem('olc-ai-proxy') || ''; } catch (e) {}
    const list = [];
    if (custom) list.push((u) => custom.includes('{url}') ? custom.replace('{url}', encodeURIComponent(u)) : custom + encodeURIComponent(u));
    return list.concat(BUILTIN_PROXIES);
  }
  async function apiFetch(key, body, signal) {
    const proxies = proxyList();
    let lastErr = null;
    const started = Date.now();
    for (let i = 0; i < proxies.length; i++) {
      const remain = 38000 - (Date.now() - started);
      if (remain < 1500) { lastErr = lastErr || new Error('连接 AI 服务超时'); break; }
      const url = proxies[i](ENDPOINT);
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), Math.min(12000, remain));
      try {
        const res = await fetch(url, {
          method: 'POST', signal: ctrl.signal,
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + key,
            'X-Api-Key': key
          },
          body: JSON.stringify(body)
        });
        clearTimeout(timer);
        const text = await res.text();
        let data = null;
        try { data = JSON.parse(text); } catch (e) {}
        if (!res.ok) {
          lastErr = new Error((data && data.error && data.error.message) || ('请求失败 HTTP ' + res.status));
          // auth error is definitive
          if (res.status === 401 || res.status === 403) break;
          continue;
        }
        if (!data) throw new Error('返回内容不是 JSON');
        if (data.error) { lastErr = new Error(data.error.message || '上游返回错误'); continue; }
        if (!data.choices) { lastErr = new Error('上游返回格式异常'); continue; }
        return data;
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
      '如果问题与 C++ 或本题无关，可以简短回答，但要引导学生回到学习内容。',
      '',
      '当前页面：' + c.title,
      '当前 URL：' + c.url,
      c.chapter ? ('所属章节：' + c.chapter) : '',
      c.problem ? ('当前题目：' + c.problem) : '',
      '页面正文如下（供你理解用户在看什么）：',
      '"""',
      c.text,
      '"""'
    ].filter(Boolean).join('\n');
  }

  const TOOLS = [
    { type: 'function', function: {
      name: 'mcp_click', description: '点击当前页面上的元素。target 可以是 CSS 选择器，也可以是按钮/链接的可见文字。',
      parameters: { type: 'object', properties: { target: { type: 'string', description: 'CSS 选择器或可见文字' } }, required: ['target'] } } },
    { type: 'function', function: {
      name: 'mcp_type', description: '向输入框模拟键盘输入文字。target 省略时使用当前聚焦的输入框。mode 为 append（追加，默认）或 replace（替换）。',
      parameters: { type: 'object', properties: {
        text: { type: 'string' }, target: { type: 'string' }, mode: { type: 'string', enum: ['append', 'replace'] }
      }, required: ['text'] } } },
    { type: 'function', function: {
      name: 'mcp_clear', description: '清空输入框内容（模拟全选删除）。target 省略时使用当前聚焦的输入框。',
      parameters: { type: 'object', properties: { target: { type: 'string' } } } } },
    { type: 'function', function: {
      name: 'mcp_key', description: '模拟按下键盘按键，如 Backspace、Enter、Escape、Tab、ArrowDown。',
      parameters: { type: 'object', properties: { key: { type: 'string' } }, required: ['key'] } } },
    { type: 'function', function: {
      name: 'mcp_scroll', description: '把某个元素滚动到视野内，或滚动页面。target 省略时滚动到底部。',
      parameters: { type: 'object', properties: { target: { type: 'string' } } } } },
    { type: 'function', function: {
      name: 'mcp_highlight', description: '高亮页面上的某个元素，帮助用户定位。',
      parameters: { type: 'object', properties: { target: { type: 'string' } }, required: ['target'] } } },
    { type: 'function', function: {
      name: 'mcp_inspect', description: '读取页面上某个元素的文字内容。',
      parameters: { type: 'object', properties: { target: { type: 'string' } }, required: ['target'] } } },
    { type: 'function', function: {
      name: 'mcp_navigate', description: '在当前站点 /lc 内跳转，例如 chapter.html?c=101 或 problem.html?c=100&p=P1001。不允许外部链接。',
      parameters: { type: 'object', properties: { url: { type: 'string' } }, required: ['url'] } } }
  ];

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
    const inline = (t) => t
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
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
          <div class="t"><b>AI 老师</b><span>GLM · PAGE MCP</span></div>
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
    const key = getKey();
    state.locked = !key;
    const tab = $('#aiTab');
    if (tab) tab.classList.toggle('locked', state.locked);
    const body = $('#aiBody');
    if (!body) return;
    if (!key) { renderUnlock(); return; }
    renderChat();
  }

  function renderUnlock() {
    const body = $('#aiBody');
    body.innerHTML = `
      <div class="ai-unlock">
        <span class="lock-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5" y="10" width="14" height="10" rx="1.5"/><path d="M8 10V7a4 4 0 018 0v3"/></svg></span>
        <h3>解锁 AI 老师</h3>
        <p>API 凭据以 AES-256-GCM 密文保存在本站代码中。输入一次课程密码完成解锁，密钥会写入浏览器 Cookie，无需再次输入。</p>
        <div>
          <label for="aiPass">课程密码</label>
          <input id="aiPass" type="password" autocomplete="current-password" placeholder="请输入密码">
        </div>
        <div class="err" id="aiErr"></div>
        <button class="btn primary" id="aiUnlockBtn" type="button" style="width:100%">解锁并载入</button>
        <p class="fine">解锁后 API Key 仅存于你的浏览器 Cookie（站点路径 /），不会上传到除大模型服务外的任何地方。可随时在面板底部「锁定」清除。若浏览器直连被跨域策略拦截，会依次尝试公共跨域代理；如不希望使用公共代理，请在「代理」中填写自建代理前缀。</p>
      </div>`;
    const pass = $('#aiPass'), err = $('#aiErr'), btn = $('#aiUnlockBtn');
    const submit = async () => {
      err.textContent = '';
      btn.disabled = true; btn.textContent = '正在解密…';
      try {
        const key = await decryptKey(pass.value);
        if (!key || key.length < 20) throw new Error('密钥格式异常');
        cookieSet(COOKIE, key, 30);
        try { localStorage.setItem(COOKIE, key); } catch (e) {}
        state.locked = false;
        const tab = $('#aiTab'); if (tab) tab.classList.remove('locked');
        renderChat();
      } catch (e) {
        console.error('[AI unlock]', e);
        err.textContent = '解锁失败：' + (e && e.message ? e.message : e);
        btn.disabled = false; btn.textContent = '解锁并载入';
      }
    };
    btn.addEventListener('click', submit);
    pass.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
  }

  function renderChat() {
    const body = $('#aiBody');
    body.innerHTML = `
      <div class="ai-chat" id="aiChat"></div>
      <div class="ai-suggest" id="aiSuggest"></div>
      <div class="ai-input">
        <textarea id="aiPrompt" rows="1" placeholder="问老师：这道题为什么这样写？"></textarea>
        <button class="ai-send" id="aiSend" aria-label="发送" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 12l16-7-6 16-2.5-6.5L4 12z"/></svg></button>
      </div>
      <div class="ai-foot"><span>密文解锁 · PAGE MCP 已启用</span><span><button id="aiProxy">代理</button> · <button id="aiLock">锁定</button></span></div>`;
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
    $('#aiLock').addEventListener('click', () => {
      cookieDel(COOKIE); try { localStorage.removeItem(COOKIE); } catch (e) {}
      state.locked = true; const tab = $('#aiTab'); if (tab) tab.classList.add('locked');
      renderUnlock();
    });
    $('#aiProxy').addEventListener('click', () => {
      const cur = (() => { try { return localStorage.getItem('olc-ai-proxy') || ''; } catch (e) { return ''; } })();
      const v = window.prompt('自定义跨域代理前缀（用 {url} 代表目标地址，留空恢复直连）：', cur);
      if (v === null) return;
      try { v.trim() ? localStorage.setItem('olc-ai-proxy', v.trim()) : localStorage.removeItem('olc-ai-proxy'); } catch (e) {}
      toast('代理设置已保存');
    });

    renderSuggest();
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

  async function ask(text) {
    text = (text || '').trim();
    if (!text || state.busy) return;
    const key = getKey();
    if (!key) { renderUnlock(); return; }
    const ta = $('#aiPrompt'); if (ta) ta.value = '';
    addMsg('user', text);
    state.busy = true;
    const send = $('#aiSend'); if (send) send.disabled = true;
    typing(true);
    try {
      const c = pageContext();
      const messages = [
        { role: 'system', content: systemPrompt() },
        ...state.history.filter(m => m.role === 'user' || m.role === 'assistant').slice(-10)
      ];
      let finalText = '';
      for (let round = 0; round < 4; round++) {
        const data = await apiFetch(key, {
          model: MODEL,
          messages,
          tools: TOOLS,
          tool_choice: 'auto',
          temperature: 0.6,
          max_tokens: 1800
        });
        const msg = data && data.choices && data.choices[0] && data.choices[0].message;
        if (!msg) throw new Error('AI 返回为空');
        const calls = msg.tool_calls || [];
        if (calls.length) {
          typing(false);
          messages.push({ role: 'assistant', content: msg.content || '', tool_calls: msg.tool_calls });
          for (const call of calls) {
            let args = {};
            try { args = JSON.parse(call.function.arguments || '{}'); } catch (e) {}
            const result = await runTool(call.function.name, args);
            addToolChip(call.function.name, args, result);
            messages.push({ role: 'tool', tool_call_id: call.id, content: result });
          }
          typing(true);
          continue;
        }
        finalText = msg.content || msg.reasoning_content || '';
        break;
      }
      typing(false);
      if (!finalText) finalText = '我收到了，但这次没有生成有效回复，请再问一次。';
      addMsg('bot', finalText);
    } catch (err) {
      typing(false);
      const m = err && err.message ? err.message : String(err);
      let hint = m;
      if (/Failed to fetch|NetworkError|load failed/i.test(m)) {
        hint = '网络请求被浏览器拦截（CORS）。可以点面板底部「代理」设置一个支持 POST 的跨域代理前缀后重试。';
      } else if (/aborted|abort/i.test(m)) {
        hint = '请求超时或被中断。请检查网络，或在面板底部「代理」中填写可用的跨域代理后重试。';
      }
      addMsg('bot', '抱歉，AI 服务暂时不可用：' + hint);
    } finally {
      state.busy = false;
      if (send) send.disabled = false;
    }
  }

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
