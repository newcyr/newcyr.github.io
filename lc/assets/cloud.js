/* OPEN LEARN C++ — YUNPAN account bridge, cloud storage & learning sync */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const SESSION = 'olc_cloud_session';
  const CFG = {
    owner: 'hicodehc', repo: 'hicodehc.github.io', branch: 'main', dir: 'yunpan',
    usersFile: 'yh.json', pbkdf2Iter: 210000
  };
  const API = 'https://api.github.com/repos/' + CFG.owner + '/' + CFG.repo;
  const ADMIN_VAULT = [
    { it: 210000, s: 'o9Z7x6oIiyIaEF9qlUMkxw==', n: 'Ywd5uaj4Ikk64kJB', c: '4WoC35jVPOS/3bHkVnLX1lxyMQvKG666t1j1i1cYo9eKOOUAjDZkwyUaShD1Df2+S+UAmnYyssk=', tag: 'admin' }
  ];
  const enc = new TextEncoder(), dec = new TextDecoder();

  /* ---------- session ---------- */
  function cookieGet(n) { const m = document.cookie.match(new RegExp('(?:^|; )' + n + '=([^;]*)')); return m ? decodeURIComponent(m[1]) : ''; }
  function cookieSet(n, v, days) {
    const max = days ? ';max-age=' + days * 86400 : '';
    document.cookie = n + '=' + encodeURIComponent(v) + ';path=/;SameSite=Lax' + max + (location.protocol === 'https:' ? ';Secure' : '');
  }
  function cookieDel(n) { document.cookie = n + '=;path=/;max-age=0;SameSite=Lax'; }
  function getSession() {
    let s = null;
    try { s = JSON.parse(cookieGet(SESSION) || 'null'); } catch (e) {}
    if (!s || !s.u || !s.token) return null;
    return s;
  }
  function setSession(s) { cookieSet(SESSION, JSON.stringify(s), 30); }
  function clearSession() { cookieDel(SESSION); }
  function isRootName(n) { const x = String(n || '').toLowerCase(); return x === 'admin' || x === 'cyrcyrgo'; }

  /* ---------- bytes / crypto ---------- */
  function b64d(s) { return Uint8Array.from(atob(s), c => c.charCodeAt(0)); }
  function b64e(u8) {
    let out = '', CH = 0x8000;
    for (let i = 0; i < u8.length; i += CH) out += String.fromCharCode.apply(null, u8.subarray(i, i + CH));
    return btoa(out);
  }
  function pwdVariants(pwd) {
    const src = String(pwd == null ? '' : pwd);
    const norm = src.normalize ? src.normalize('NFKC') : src;
    const lower = norm.toLowerCase();
    const bare = lower.replace(/\s+/g, '');
    const out = [];
    [src, src.trim(), norm, norm.trim(), lower.trim(), bare].forEach(v => { if (v && out.indexOf(v) === -1) out.push(v); });
    return out;
  }
  async function deriveKey(pwd, saltB64, it) {
    const km = await crypto.subtle.importKey('raw', enc.encode(String(pwd)), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', hash: 'SHA-256', salt: b64d(saltB64), iterations: it || CFG.pbkdf2Iter },
      km, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
    );
  }
  async function decryptBox(box, pwd) {
    const key = await deriveKey(pwd, box.s, box.it);
    return dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(box.n) }, key, b64d(box.c))).trim();
  }
  async function tokenKey(token) {
    const km = await crypto.subtle.importKey('raw', enc.encode(String(token)), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('olc-cloud-ai-v1'), iterations: 120000 },
      km, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
    );
  }
  async function encryptJSON(obj, token) {
    const key = await tokenKey(token);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(obj)));
    return { v: 1, n: b64e(iv), c: b64e(new Uint8Array(ct)) };
  }
  async function decryptJSON(box, token) {
    const key = await tokenKey(token);
    return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(box.n) }, key, b64d(box.c))));
  }

  /* ---------- registry ---------- */
  async function loadRegistry() {
    const urls = [
      'https://proxy.cors.dev/https://raw.githubusercontent.com/' + CFG.owner + '/' + CFG.repo + '/' + CFG.branch + '/' + CFG.dir + '/' + CFG.usersFile,
      'https://raw.githubusercontent.com/' + CFG.owner + '/' + CFG.repo + '/' + CFG.branch + '/' + CFG.dir + '/' + CFG.usersFile,
      'https://cdn.jsdelivr.net/gh/' + CFG.owner + '/' + CFG.repo + '@' + CFG.branch + '/' + CFG.dir + '/' + CFG.usersFile
    ];
    let last = null;
    for (const u of urls) {
      try {
        const res = await fetch(u, { cache: 'no-store' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const j = await res.json();
        if (j && Array.isArray(j.users)) return j.users;
        throw new Error('格式异常');
      } catch (e) { last = e; }
    }
    throw new Error('无法读取云盘账户列表' + (last ? '（' + last.message + '）' : ''));
  }
  async function findUser(name) {
    const lower = String(name || '').toLowerCase();
    const users = await loadRegistry();
    return users.find(u => String(u.name || '').toLowerCase() === lower) || null;
  }
  async function decryptRecord(rec, pwd) {
    for (const v of pwdVariants(pwd)) {
      try { const t = await decryptBox(rec, v); if (t) return t; } catch (e) {}
    }
    return '';
  }
  async function tryAdminVault(pwd) {
    for (const v of pwdVariants(pwd)) {
      for (const item of ADMIN_VAULT) {
        try { const t = await decryptBox(item, v); if (t) return t; } catch (e) {}
      }
    }
    return '';
  }

  async function login(name, pwd) {
    if (!crypto || !crypto.subtle) throw new Error('当前环境不支持浏览器解密，请用 HTTPS 访问');
    const user = String(name || '').trim();
    if (!user) throw new Error('请输入云盘用户名');
    if (!pwd) throw new Error('请输入云盘密码');
    let token = '', loginName = user, role = 'user';
    if (isRootName(user)) {
      const rec = await findUser(user).catch(() => null);
      if (rec) token = await decryptRecord(rec, pwd);
      if (!token) token = await tryAdminVault(pwd);
      loginName = 'cyrcyrgo'; role = 'admin';
      if (!token) throw new Error('用户名或密码错误');
    } else {
      const rec = await findUser(user);
      if (!rec) throw new Error('云盘里没有这个账户');
      token = await decryptRecord(rec, pwd);
      if (!token) throw new Error('用户名或密码错误');
      loginName = rec.name;
    }
    const s = { u: loginName, login: String(name).trim(), role, token, ts: Date.now() };
    setSession(s);
    return s;
  }

  /* ---------- GitHub files ---------- */
  async function ghJSON(path, opts) {
    const s = getSession(); if (!s) throw new Error('未登录云盘');
    const res = await fetch(API + '/contents/' + path + (opts && opts.ref ? '?ref=' + CFG.branch : ''), Object.assign({
      cache: 'no-store',
      headers: { 'Authorization': 'token ' + s.token, 'Accept': 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }
    }, opts || {}));
    if (res.status === 401 || res.status === 403) { clearSession(); renderAccount(); throw new Error('云盘凭据已失效，请重新登录'); }
    if (res.status === 404) return null;
    if (!res.ok) {
      let msg = 'HTTP ' + res.status;
      try { const j = await res.json(); if (j && j.message) msg = j.message; } catch (e) {}
      const err = new Error(msg); err.status = res.status; throw err;
    }
    return res;
  }
  function cloudPath(p) { const s = getSession(); return CFG.dir + '/' + s.u + '/lc/' + p; }
  async function getFile(p) {
    const res = await ghJSON(cloudPath(p) + '?ref=' + CFG.branch, { ref: false });
    if (!res) return null;
    const j = await res.json();
    const text = dec.decode(b64d(String(j.content || '').replace(/[\r\n]/g, '')));
    return { text, sha: j.sha };
  }
  async function putFile(p, text, message) {
    const s = getSession(); if (!s) return null;
    const path = CFG.dir + '/' + s.u + '/lc/' + p;
    let sha = null;
    try { const cur = await getFile(p); sha = cur && cur.sha; } catch (e) {}
    const body = { message, content: b64e(enc.encode(text)), branch: CFG.branch };
    if (sha) body.sha = sha;
    let res = await fetch(API + '/contents/' + path, {
      method: 'PUT',
      headers: { 'Authorization': 'token ' + s.token, 'Accept': 'application/vnd.github+json', 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if ((res.status === 409 || res.status === 422) && !sha) {
      try { const cur = await getFile(p); if (cur) { body.sha = cur.sha; res = await fetch(API + '/contents/' + path, { method: 'PUT', headers: { 'Authorization': 'token ' + s.token, 'Accept': 'application/vnd.github+json', 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); } } catch (e) {}
    }
    if (!res.ok) {
      let msg = 'HTTP ' + res.status;
      try { const j = await res.json(); if (j && j.message) msg = j.message; } catch (e) {}
      throw new Error('云盘写入失败：' + msg);
    }
    return res.json();
  }

  /* ---------- custom problems ---------- */
  async function saveProblem(payload) {
    const s = getSession(); if (!s || !payload || !payload.id) return;
    try {
      await putFile('problems/' + payload.id + '.json', JSON.stringify(payload, null, 2), 'lc: save problem ' + payload.id);
      let list = [];
      try { const f = await getFile('custom.json'); if (f) list = JSON.parse(f.text) || []; } catch (e) {}
      list = list.filter(x => x.id !== payload.id);
      list.unshift({ id: payload.id, title: payload.title || payload.id, url: payload.url, difficulty: payload.difficulty, ts: payload.ts || Date.now(), explained: !!payload.explained });
      await putFile('custom.json', JSON.stringify(list.slice(0, 60), null, 2), 'lc: update custom index');
    } catch (e) { console.warn('[cloud] save problem', e && e.message); }
  }
  async function loadProblem(id) {
    if (!getSession()) return null;
    try {
      const f = await getFile('problems/' + id + '.json');
      if (!f) return null;
      const p = JSON.parse(f.text);
      if (window.OLC_CUSTOM) OLC_CUSTOM.saveProblem(p);
      return p;
    } catch (e) { return null; }
  }
  // 无需登录：从各账户公开的云盘 JSON 中查找已保存的自定义题
  let pubProblemCache = {}, pubProblemAt = 0;
  function userPubUrls(user, path) {
    const rel = CFG.dir + '/' + encodeURIComponent(user) + '/' + path;
    const raw = 'https://raw.githubusercontent.com/' + CFG.owner + '/' + CFG.repo + '/' + CFG.branch + '/' + rel;
    return [
      raw,
      'https://cdn.jsdelivr.net/gh/' + CFG.owner + '/' + CFG.repo + '@' + CFG.branch + '/' + rel
    ];
  }
  async function loadPublicProblem(id) {
    const key = String(id || '').trim();
    if (!key) return null;
    const lk = key.toLowerCase();
    if (pubProblemCache[lk] && Date.now() - pubProblemAt < 5 * 60 * 1000) return pubProblemCache[lk];
    let users = [];
    try { users = await loadRegistry(); } catch (e) { return null; }
    for (const u of users.slice(0, 8)) {
      const name = u && u.name;
      if (!name) continue;
      try {
        const list = await fetchFirst(userPubUrls(name, 'lc/custom.json'), 'json');
        const arr = Array.isArray(list) ? list : [];
        const hit = arr.find(x => x && String(x.id).toLowerCase() === lk);
        if (!hit) continue;
        const p = await fetchFirst(userPubUrls(name, 'lc/problems/' + encodeURIComponent(hit.id) + '.json'), 'json');
        if (p && p.id && p.markdown) {
          pubProblemCache[lk] = p; pubProblemAt = Date.now();
          return p;
        }
      } catch (e) {}
    }
    return null;
  }
  async function loadCloudList() {
    if (!getSession()) return;
    try {
      const f = await getFile('custom.json');
      if (f && window.OLC_CUSTOM) OLC_CUSTOM.mergeList(JSON.parse(f.text) || []);
    } catch (e) {}
  }
  async function saveExplanation(id, text) {
    if (!getSession() || !id || !text) return;
    try { await putFile('explanations/' + id + '.md', text, 'lc: save explanation ' + id); } catch (e) { console.warn('[cloud] save explanation', e && e.message); }
  }
  async function loadExplanation(id) {
    if (!getSession() || !id) return '';
    try {
      const f = await getFile('explanations/' + id + '.md');
      return f ? f.text : '';
    } catch (e) { return ''; }
  }

  /* ---------- IDE code backups ---------- */
  function codeFileName(id) { return String(id).replace(/[^A-Za-z0-9_-]/g, '_') + '.json'; }
  async function saveCodeBackup(id, code) {
    const s = getSession(); if (!s || !id || !code) return false;
    try {
      const box = await encryptJSON({ id: String(id), code: String(code), ts: Date.now() }, s.token);
      await putFile('code/' + codeFileName(id), JSON.stringify(box, null, 2), 'lc: backup code ' + id);
      let idx = {};
      try { const f = await getFile('code/index.json'); if (f) idx = JSON.parse(f.text) || {}; } catch (e) {}
      if (!idx.backups || typeof idx.backups !== 'object') idx.backups = {};
      idx.backups[id] = { file: codeFileName(id), ts: Date.now() };
      idx.updated = Date.now();
      await putFile('code/index.json', JSON.stringify(idx, null, 2), 'lc: update code backup index');
      return true;
    } catch (e) { console.warn('[cloud] save code backup', e && e.message); return false; }
  }
  async function loadCodeBackup(id) {
    const s = getSession(); if (!s || !id) return null;
    try {
      const f = await getFile('code/index.json');
      if (!f) return null;
      const idx = JSON.parse(f.text) || {};
      const meta = idx.backups && idx.backups[id];
      if (!meta) return null;
      const bf = await getFile('code/' + (meta.file || codeFileName(id)));
      if (!bf) return null;
      const data = await decryptJSON(JSON.parse(bf.text), s.token);
      return data && typeof data.code === 'string' ? data : null;
    } catch (e) { console.warn('[cloud] load code backup', e && e.message); return null; }
  }

  /* ---------- learning sync ---------- */
  function localLearning() {
    let progress = {}, quiz = {};
    try { progress = JSON.parse(localStorage.getItem('olc-progress') || '{}'); } catch (e) {}
    try { quiz = JSON.parse(localStorage.getItem('olc-quiz') || '{}'); } catch (e) {}
    return { progress, quiz, custom: window.OLC_CUSTOM ? OLC_CUSTOM.readList().map(x => x.id) : [], updated: Date.now() };
  }
  async function pullLearning() {
    if (!getSession()) return;
    try {
      const f = await getFile('learning.json');
      if (!f) return;
      const cloud = JSON.parse(f.text) || {};
      const progress = localLearning().progress;
      Object.keys(cloud.progress || {}).forEach(k => {
        if (!progress[k] || (cloud.progress[k] || 0) > (progress[k] || 0)) progress[k] = cloud.progress[k];
      });
      const quiz = localLearning().quiz;
      Object.keys(cloud.quiz || {}).forEach(k => { if (quiz[k] == null) quiz[k] = cloud.quiz[k]; });
      try { localStorage.setItem('olc-progress', JSON.stringify(progress)); localStorage.setItem('olc-quiz', JSON.stringify(quiz)); } catch (e) {}
      window.dispatchEvent(new CustomEvent('olc-learning-updated'));
    } catch (e) { console.warn('[cloud] pull learning', e && e.message); }
  }
  let pushTimer = null;
  function schedulePush() {
    if (!getSession()) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(pushLearning, 1600);
  }
  async function pushLearning() {
    if (!getSession()) return;
    try { await putFile('learning.json', JSON.stringify(localLearning(), null, 2), 'lc: sync learning records'); } catch (e) { console.warn('[cloud] push learning', e && e.message); }
  }

  /* ---------- AI config sync ---------- */
  let aiTimer = null;
  function onAIChange() {
    if (!getSession()) return;
    clearTimeout(aiTimer);
    aiTimer = setTimeout(saveAI, 1200);
  }
  async function saveAI() {
    if (!getSession() || !window.OLC_AI || !OLC_AI.hasKey()) return;
    try {
      const cfg = OLC_AI.exportConfig();
      const custom = cfg.route === 'custom' ? cfg.custom : null;
      const expires = custom ? 0 : Date.now() + 2 * 3600 * 1000;
      const box = await encryptJSON({ route: cfg.route, custom, expires, updated: Date.now() }, getSession().token);
      await putFile('ai.json', JSON.stringify(box, null, 2), 'lc: save ai settings');
    } catch (e) { console.warn('[cloud] save ai', e && e.message); }
  }
  async function loadAI() {
    if (!getSession() || !window.OLC_AI) return;
    try {
      const f = await getFile('ai.json');
      if (!f) return;
      const data = await decryptJSON(JSON.parse(f.text), getSession().token);
      if (!data) return;
      if (data.expires && Date.now() > data.expires) return;
      OLC_AI.applyConfig({ route: data.route, custom: data.custom });
    } catch (e) { console.warn('[cloud] load ai', e && e.message); }
  }

  /* ---------- public course library ---------- */
  const PUB = { dir: 'lc', index: 'ml.json' };
  let pubIndexCache = null, pubIndexAt = 0;

  function pubUrls(file) {
    const path = PUB.dir + '/' + file;
    const raw = 'https://raw.githubusercontent.com/' + CFG.owner + '/' + CFG.repo + '/' + CFG.branch + '/' + path;
    return [
      'https://' + CFG.owner + '.github.io/' + path,
      'https://cdn.jsdelivr.net/gh/' + CFG.owner + '/' + CFG.repo + '@' + CFG.branch + '/' + path,
      'https://proxy.cors.dev/' + raw,
      raw
    ];
  }
  async function fetchWithTimeout(url, ms) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms || 5000);
    try {
      return await fetch(url, { cache: 'no-store', signal: ctrl.signal });
    } finally {
      clearTimeout(timer);
    }
  }
  async function fetchFirst(urls, kind) {
    let last = null;
    for (const u of urls) {
      try {
        const res = await fetchWithTimeout(u, 5000);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return kind === 'json' ? await res.json() : await res.text();
      } catch (e) { last = e; }
    }
    throw last || new Error('无法读取公开库');
  }
  function normalizeIndex(j) {
    if (!j || typeof j !== 'object') return { items: {} };
    if (j.items && typeof j.items === 'object') return j;
    const items = {};
    Object.keys(j).forEach(k => { if (/^[A-Za-z0-9_]+$/.test(k) && j[k] && typeof j[k] === 'object') items[k] = j[k]; });
    return { items };
  }
  async function loadPublicIndex(force) {
    if (!force && pubIndexCache && Date.now() - pubIndexAt < 5 * 60 * 1000) return pubIndexCache;
    try {
      const j = await fetchFirst(pubUrls(PUB.index), 'json');
      pubIndexCache = normalizeIndex(j);
      pubIndexAt = Date.now();
      return pubIndexCache;
    } catch (e) {
      return pubIndexCache || { items: {} };
    }
  }
  async function publicText(path) {
    // 逐源尝试：Pages 可能把 .md 渲染成 HTML，此时继续尝试 jsDelivr / raw 取原文
    for (const u of pubUrls(path)) {
      try {
        const res = await fetchWithTimeout(u, 5000);
        if (!res.ok) continue;
        const t = await res.text();
        if (!t || t.length < 80) continue;
        if (/^\s*<!doctype html|<html[\s>]/i.test(t)) continue;
        return { text: t, url: u };
      } catch (e) {}
    }
    return null;
  }
  async function loadPublicExplanation(id) {
    const key = String(id || '').replace(/[^A-Za-z0-9_]/g, '');
    if (!key) return null;
    const idx = await loadPublicIndex(false);
    const meta = idx.items && idx.items[key];
    if (!meta) return null;
    const file = (typeof meta === 'string') ? meta : (meta.file || ('explain-' + key + '.txt'));
    let hit = await publicText(file);
    if (!hit && file !== ('explain-' + key + '.txt')) hit = await publicText('explain-' + key + '.txt');
    if (!hit) return null;
    return { text: hit.text, meta: typeof meta === 'object' ? meta : {}, file, url: hit.url };
  }
  async function ghPubGet(path) {
    const s = getSession(); if (!s) throw new Error('未登录云盘');
    const res = await fetch(API + '/contents/' + path + '?ref=' + CFG.branch, {
      cache: 'no-store',
      headers: { 'Authorization': 'token ' + s.token, 'Accept': 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error('公开库读取失败 HTTP ' + res.status);
    return res.json();
  }
  async function ghPubPut(path, text, message, sha) {
    const s = getSession(); if (!s) throw new Error('未登录云盘');
    const body = { message, content: b64e(enc.encode(text)), branch: CFG.branch };
    if (sha) body.sha = sha;
    const send = () => fetch(API + '/contents/' + path, {
      method: 'PUT',
      headers: { 'Authorization': 'token ' + s.token, 'Accept': 'application/vnd.github+json', 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    let res = await send();
    if ((res.status === 409 || res.status === 422) && !sha) {
      try { const cur = await ghPubGet(path); if (cur) { body.sha = cur.sha; res = await send(); } } catch (e) {}
    }
    if (!res.ok) {
      let msg = 'HTTP ' + res.status;
      try { const j = await res.json(); if (j && j.message) msg = j.message; } catch (e) {}
      throw new Error('公开库写入失败：' + msg);
    }
    return res.json();
  }
  async function publishExplanation(id, text, meta) {
    const key = String(id || '').replace(/[^A-Za-z0-9_]/g, '');
    if (!key || !text || text.length < 80) return { ok: false, reason: '内容为空' };
    if (!getSession()) return { ok: false, reason: '未登录云盘' };
    try {
      const file = 'explain-' + key + '.txt';
      const title = (meta && meta.title) || key;
      const existing = await ghPubGet(PUB.dir + '/' + file).catch(() => null);
      let existingText = '';
      if (existing) {
        try { existingText = dec.decode(b64d(String(existing.content || '').replace(/[\r\n]/g, ''))); } catch (e) {}
      }
      if (!existing || existingText.trim() !== String(text).trim()) {
        await ghPubPut(PUB.dir + '/' + file, text, 'lc: explain ' + key, existing && existing.sha);
      }

      let idx = null, sha = null;
      const cur = await ghPubGet(PUB.dir + '/' + PUB.index).catch(() => null);
      if (cur) {
        try { idx = normalizeIndex(JSON.parse(dec.decode(b64d(String(cur.content || '').replace(/[\r\n]/g, ''))))); } catch (e) { idx = null; }
        sha = cur.sha;
      }
      if (!idx) idx = { items: {} };
      const prev = idx.items[key];
      if (!prev || prev.file !== file || prev.title !== title) {
        idx.items[key] = { file: file, title: title, ts: Date.now(), by: getSession().u || '' };
        idx.updated = Date.now();
        await ghPubPut(PUB.dir + '/' + PUB.index, JSON.stringify(idx, null, 2), 'lc: update public index', sha);
      }
      pubIndexCache = idx; pubIndexAt = Date.now();
      return { ok: true, file, cached: !!(existing && existingText.trim() === String(text).trim()) };
    } catch (e) {
      console.warn('[cloud] publish explanation', e && e.message);
      return { ok: false, reason: e && e.message || String(e) };
    }
  }

  /* ---------- UI ---------- */
  function injectAccount() {
    const nav = document.querySelector('.head-nav');
    if (!nav || $('#acctNav')) return;
    const box = document.createElement('div');
    box.className = 'acct-nav'; box.id = 'acctNav';
    nav.insertBefore(box, nav.querySelector('.theme-btn') || null);
    renderAccount();
  }
  function renderAccount() {
    const box = $('#acctNav');
    if (!box) return;
    const s = getSession();
    if (s) {
      box.innerHTML = '<button class="acct-chip" id="acctChip" type="button" title="云盘账户"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="8" r="3.2"/><path d="M5.5 20c.7-3.8 3.4-5.6 6.5-5.6s5.8 1.8 6.5 5.6"/></svg><span>' + esc(s.login || s.u) + '</span></button>';
      $('#acctChip').addEventListener('click', openAccount);
    } else {
      box.innerHTML = '<button class="acct-link" id="acctLogin" type="button">登录</button><button class="acct-link primary" id="acctReg" type="button">注册</button>';
      $('#acctLogin').addEventListener('click', () => openAuth('login'));
      $('#acctReg').addEventListener('click', () => openAuth('register'));
    }
    const sum = $('#aiSummaryBtn');
    if (sum) sum.hidden = !s;
  }

  function modal() {
    let m = $('#cloudModal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'cloudModal'; m.className = 'cloud-modal';
    m.innerHTML = '<div class="cloud-dialog" id="cloudDialog"></div>';
    m.addEventListener('click', (e) => { if (e.target === m) closeModal(); });
    document.body.appendChild(m);
    return m;
  }
  function closeModal() { const m = $('#cloudModal'); if (m) m.classList.remove('open'); }
  function openModal(html) {
    const m = modal();
    $('#cloudDialog').innerHTML = html;
    m.classList.add('open');
    const c = $('#cloudClose'); if (c) c.addEventListener('click', closeModal);
  }
  function openAuth(mode) {
    const isReg = mode === 'register';
    openModal(`
      <div class="modal-head"><b>${isReg ? '用云盘账户注册' : '云盘账户登录'}</b><button class="close" id="cloudClose" type="button" aria-label="关闭">×</button></div>
      <p class="modal-sub">${isReg ? '填写你在 YUNPAN 云盘的用户名与密码，验证通过后即可拥有学习记录与讲解云同步。' : '使用 YUNPAN 云盘的用户名与密码登录，凭据只在浏览器本地解密。'}</p>
      <form id="cloudAuthForm" class="cloud-form">
        <label>云盘用户名<input id="cloudUser" type="text" autocomplete="username" required placeholder="如 neomiller"></label>
        <label>云盘密码<input id="cloudPass" type="password" autocomplete="current-password" required placeholder="至少 6 位"></label>
        <div class="err" id="cloudErr"></div>
        <button class="btn primary" id="cloudSubmit" type="submit" style="width:100%">${isReg ? '注册并绑定' : '登录'}</button>
      </form>
      <p class="modal-fine">云盘地址：<a href="https://o.xn--yus296h.ltd/yunpan/" target="_blank" rel="noopener">o.奶蛙.ltd/yunpan</a> · 没有账户请先在云盘页面注册</p>`);
    const form = $('#cloudAuthForm');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = $('#cloudErr'), btn = $('#cloudSubmit');
      err.textContent = '';
      btn.disabled = true; btn.textContent = isReg ? '验证中…' : '登录中…';
      try {
        const s = await login($('#cloudUser').value, $('#cloudPass').value);
        if (isReg) {
          try { await putFile('profile.json', JSON.stringify({ user: s.login, role: s.role, createdAt: Date.now() }, null, 2), 'lc: register profile'); } catch (e) {}
        }
        closeModal();
        toast(isReg ? '注册成功，云盘已绑定' : '已登录云盘 · ' + s.login);
        afterLogin();
      } catch (err2) {
        err.textContent = err2 && err2.message || '登录失败';
        btn.disabled = false; btn.textContent = isReg ? '注册并绑定' : '登录';
      }
    });
  }
  function openAccount() {
    const s = getSession(); if (!s) { openAuth('login'); return; }
    openModal(`
      <div class="modal-head"><b>云盘账户</b><button class="close" id="cloudClose" type="button" aria-label="关闭">×</button></div>
      <div class="cloud-account">
        <div class="ca-row"><span>账户</span><b>${esc(s.login || s.u)}</b></div>
        <div class="ca-row"><span>权限</span><b>${s.role === 'admin' ? '管理员' : '普通用户'}</b></div>
        <div class="ca-row"><span>数据目录</span><b>/yunpan/${esc(s.u)}/lc/</b></div>
      </div>
      <div class="cloud-actions">
        <button class="btn primary" id="caSummary" type="button">AI 总结学习记录</button>
        <button class="btn" id="caSync" type="button">立即同步学习记录</button>
        <button class="btn" id="caSaveAI" type="button">保存当前 AI 设置</button>
        <button class="btn" id="caOut" type="button">退出云盘</button>
      </div>
      <p class="modal-fine">登录后会自动把学习记录、自定义讲解和 AI 路线设置保存到你的云盘目录。</p>`);
    $('#caSummary').addEventListener('click', () => { closeModal(); summarize(); });
    $('#caSync').addEventListener('click', async () => { await pushLearning(); toast('学习记录已同步'); });
    $('#caSaveAI').addEventListener('click', async () => { await saveAI(); toast('AI 设置已保存到云盘'); });
    $('#caOut').addEventListener('click', () => {
      clearSession(); closeModal(); renderAccount(); toast('已退出云盘');
    });
  }

  /* ---------- AI summary ---------- */
  function learningBrief() {
    const lines = [];
    if (window.OLC && OLC.chapters) {
      const progress = JSON.parse(localStorage.getItem('olc-progress') || '{}');
      OLC.chapters().forEach(ch => {
        const ids = OLC.orderOf(ch.id) || [];
        const done = ids.filter(id => progress[id]).length;
        lines.push('- #' + ch.id + ' ' + ch.title + '：' + done + '/' + ids.length + ' 题已学');
      });
    }
    let quiz = {}, right = 0, total = 0;
    try { quiz = JSON.parse(localStorage.getItem('olc-quiz') || '{}'); } catch (e) {}
    Object.keys(quiz).forEach(k => { total++; });
    if (window.OLC && OLC.chapters) {
      OLC.chapters().forEach(ch => (ch.quizzes || []).forEach((q, i) => {
        const key = 'q' + ch.id + '-' + i;
        if (quiz[key] != null && Number(quiz[key]) === Number(q.answer)) right++;
      }));
    }
    if (total) lines.push('- 互动检查点：已作答 ' + total + ' 个，答对 ' + right + ' 个');
    const list = window.OLC_CUSTOM ? OLC_CUSTOM.readList() : [];
    if (list.length) lines.push('- 自定义 AI 讲解：' + list.map(x => x.id).join('、'));
    return lines.join('\n') || '- 暂无学习记录';
  }
  async function summarize() {
    if (!getSession()) { toast('请先登录云盘'); openAuth('login'); return; }
    if (!window.OLC_AI || !OLC_AI.hasKey()) { toast('请先解锁 AI 老师'); if (window.OLC_AI) OLC_AI.open(); return; }
    openModal(`
      <div class="modal-head"><b>AI 学习总结 · 查漏补缺</b><button class="close" id="cloudClose" type="button" aria-label="关闭">×</button></div>
      <div class="summary-body" id="summaryBody"><div class="explain-loading"><i></i><i></i><i></i></div></div>
      <p class="modal-fine">基于本机与云盘同步的学习记录生成，仅发送文字统计给 AI。</p>`);
    const body = $('#summaryBody');
    const system = '你是「OPEN LEARN C++」的竞赛教练。根据学生的学习记录，用中文 Markdown 输出：\n## 学习概况\n## 掌握较好的部分\n## 薄弱环节\n## 查漏补缺计划\n## 专项练习（给出 3~5 道洛谷题号、难度与训练目的）\n语气鼓励、具体、可执行。';
    const user = '我的洛谷入门六章学习记录：\n' + learningBrief() + '\n\n请总结并给出查漏补缺专项练习。';
    let latest = '';
    try {
      const text = await OLC_AI.complete(system, user, (full) => {
        latest = full;
        body.innerHTML = OLC_AI.markdown(full);
      }, { max_tokens: 2200, temperature: 0.6 });
      latest = text || latest;
      body.innerHTML = OLC_AI.markdown(latest);
    } catch (e) {
      body.innerHTML = '<p class="err">生成失败：' + esc(e && e.message || e) + '</p>';
    }
  }

  function afterLogin() {
    renderAccount();
    loadAI();
    pullLearning().then(() => { loadCloudList(); schedulePush(); });
  }

  /* ---------- toast ---------- */
  function toast(msg) {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2200);
  }

  /* ---------- boot ---------- */
  function boot() {
    injectAccount();
    if (getSession()) afterLogin();
    window.addEventListener('olc-progress-change', schedulePush);
    window.addEventListener('olc-learning-updated', () => {
      if (document.body.dataset.page === 'home') window.dispatchEvent(new Event('resize'));
    });
    const sum = $('#aiSummaryBtn');
    if (sum) sum.addEventListener('click', summarize);
  }
  window.OLC_CLOUD = {
    login, getSession, saveProblem, loadProblem, loadPublicProblem, pushLearning, pullLearning,
    summarize, onAIChange, toast, renderAccount,
    loadPublicIndex, loadPublicExplanation, publishExplanation,
    saveExplanation, loadExplanation,
    saveCodeBackup, loadCodeBackup
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
