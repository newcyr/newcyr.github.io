/* OPEN LEARN C++ — IDE (S-1.00 无 AI / X-1.01 全权协作) */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const params = new URLSearchParams(location.search);
  const VER_KEY = 'olc-ide-version';
  const WANDBOX = 'https://wandbox.org/api/compile.json';
  const GODBOLT = 'https://godbolt.org/api/compiler/g132/compile';
  const stripAnsi = (s) => String(s == null ? '' : s).replace(/\x1b\[[0-9;]*[A-Za-z]/g, '');

  const TEMPLATE = '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    \n    return 0;\n}\n';

  const state = {
    version: 's',
    problem: null,
    key: 'free',
    aiBusy: false,
    runBusy: false,
    messages: [],
    lastOutput: '',
    lastError: false,
    drawer: false
  };

  /* ---------- version ---------- */
  function getVer() {
    try { const v = localStorage.getItem(VER_KEY); return v === 'x' ? 'x' : (v === 's' ? 's' : ''); } catch (e) { return ''; }
  }
  function setVer(v) {
    state.version = v === 'x' ? 'x' : 's';
    try { localStorage.setItem(VER_KEY, state.version); } catch (e) {}
    applyVer();
  }
  function applyVer() {
    const isX = state.version === 'x';
    const name = isX ? 'X-1.01' : 'S-1.00';
    const nm = $('#verName'); if (nm) nm.textContent = name;
    const mode = $('#ideAIMode');
    if (mode) mode.textContent = isX ? 'X-1.01 · 全权协作' : 'S-1.00 · 无 AI';
    document.body.classList.toggle('ide-x', isX);
    document.body.classList.toggle('ide-noai', !isX);
    if (!isX) {
      if (state.drawer) closeDrawer();
      state.drawer = false;
      const d = $('#ideAI'); if (d) d.classList.remove('open');
      document.body.classList.remove('ide-ai-open');
    }
    const sub = $('#brandSub');
    if (sub) sub.textContent = isX ? 'NEWCYR · AI IDE' : 'NEWCYR · IDE';
    document.title = document.title.replace(/ · (AI IDE|IDE) · /, isX ? ' · AI IDE · ' : ' · IDE · ');
    renderSuggest();
  }

  /* ---------- storage ---------- */
  function storeGet(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function storeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function codeKey() { return 'olc-ide-code-' + state.key; }
  function stdinKey() { return 'olc-ide-stdin-' + state.key; }

  /* ---------- problem loading ---------- */
  function chipDiff(d) {
    const DIFF = ['暂无', '入门', '普及-', '普及/提高-', '普及+/提高', '提高+/省选-', '省选/NOI-', 'NOI/NOI+'];
    return DIFF[Number(d)] || '入门';
  }

  function renderStatic(pid, cid) {
    const p = (window.OLC && OLC.problem) ? OLC.problem(pid) : null;
    if (!p) return false;
    const sol = (window.OLC && OLC.solution) ? (OLC.solution(pid) || {}) : {};
    state.problem = {
      kind: 'static', id: pid, name: p.name, difficulty: p.difficulty,
      samples: Array.isArray(p.samples) ? p.samples : [], ref: sol.code || '', md: ''
    };
    state.key = 'p:' + pid;
    const crumb = $('#ideCrumb'); if (crumb) crumb.textContent = pid;
    const back = $('#backProblem');
    if (back) back.href = 'problem.html?c=' + (cid || '') + '&p=' + encodeURIComponent(pid);
    document.title = pid + ' ' + p.name + ' · AI IDE · OPEN LEARN C++';

    const mdLite = window.OLC ? OLC.mdLite : (x => esc(x || ''));
    let st = '';
    if (p.bg) st += '<div class="st-label">背景</div>' + mdLite(p.bg);
    st += '<div class="st-label">题目描述</div>' + mdLite(p.desc || '');
    if (p.input) st += '<div class="st-label">输入格式</div>' + mdLite(p.input);
    if (p.output) st += '<div class="st-label">输出格式</div>' + mdLite(p.output);
    if (p.hint) st += '<div class="st-label">提示</div>' + mdLite(p.hint);
    st += samplesHtml(state.problem.samples);

    $('#ideProblem').innerHTML = '<div class="ide-problem-inner">' +
      '<div class="ide-p-head"><span class="chip lime">' + esc(pid) + '</span><span class="chip">' + esc(chipDiff(p.difficulty)) + '</span></div>' +
      '<h2 class="ide-p-title">' + esc(p.name) + '</h2>' +
      '<div class="statement ide-statement">' + st + '</div>' +
      refBtnHtml() +
      '</div>';
    bindProblemPane();
    return true;
  }

  async function renderCustom(id) {
    let payload = null;
    try {
      if (window.OLC_CUSTOM) payload = OLC_CUSTOM.localProblem(id);
      if (!payload && window.OLC_CLOUD && OLC_CLOUD.loadPublicProblem) payload = await withTimeout(OLC_CLOUD.loadPublicProblem(id), 6000, null);
      if (!payload && window.OLC_CUSTOM) payload = await OLC_CUSTOM.fetchProblem(id);
    } catch (e) {}
    if (!payload) return false;
    if (window.OLC_CUSTOM && !OLC_CUSTOM.localProblem(id)) OLC_CUSTOM.saveProblem(payload);
    state.problem = {
      kind: 'custom', id: id, name: payload.title || id, difficulty: payload.difficulty,
      samples: Array.isArray(payload.samples) ? payload.samples : [], ref: '', md: payload.markdown || ''
    };
    state.key = 'id:' + id;
    const crumb = $('#ideCrumb'); if (crumb) crumb.textContent = id;
    const back = $('#backProblem');
    if (back) back.href = 'custom.html?id=' + encodeURIComponent(id) + '&v=20261206i';
    document.title = (id + ' ' + (payload.title || '') + ' · AI IDE · OPEN LEARN C++').trim();

    const md = (window.OLC_AI && OLC_AI.markdown) ? OLC_AI.markdown(payload.markdown || '') : '<pre>' + esc(payload.markdown || '') + '</pre>';
    $('#ideProblem').innerHTML = '<div class="ide-problem-inner">' +
      '<div class="ide-p-head"><span class="chip lime">' + esc(id) + '</span><span class="chip">' + esc(chipDiff(payload.difficulty)) + '</span><span class="chip">自定义题</span></div>' +
      '<h2 class="ide-p-title">' + esc(payload.title || id) + '</h2>' +
      '<div class="statement ide-statement">' + md + '</div>' +
      samplesHtml(state.problem.samples) +
      '</div>';
    if (window.renderMathInElement) {
      try { window.renderMathInElement($('#ideProblem'), { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false }); } catch (e) {}
    }
    return true;
  }

  function samplesHtml(samples) {
    if (!samples || !samples.length) return '';
    return '<div class="st-label">样例</div>' + samples.map((s, i) =>
      '<div class="ide-sample"><div class="ide-sample-head">样例 ' + (i + 1) + '</div>' +
      '<div class="ide-sample-cols"><div><span>输入</span><pre>' + esc(s[0] || '') + '</pre></div>' +
      '<div><span>输出</span><pre>' + esc(s[1] || '') + '</pre></div></div></div>'
    ).join('');
  }

  function refBtnHtml() {
    if (!state.problem || !state.problem.ref) return '';
    return '<div class="ide-ref"><button class="ide-btn" id="loadRef" type="button">载入本题参考代码</button><span>会覆盖当前编辑器内容</span></div>';
  }

  function bindProblemPane() {
    const ref = $('#loadRef');
    if (ref) ref.addEventListener('click', () => loadReference(true));
  }

  function renderBlank() {
    state.problem = null; state.key = 'free';
    $('#ideProblem').innerHTML = '<div class="ide-problem-inner"><div class="ide-p-head"><span class="chip lime">FREE</span></div>' +
      '<h2 class="ide-p-title">自由练习</h2>' +
      '<p class="ide-free-note">没有绑定题目。可以直接在右侧写代码、运行和自检；从任意题目详情页的 IDE 入口进入会自动带入题面与样例。</p>' +
      '<div class="ide-free-tips"><b>快捷键</b><ul><li>Ctrl / ⌘ + Enter：运行</li><li>Tab：缩进 4 格</li><li>Ctrl / ⌘ + S：保存</li></ul></div></div>';
  }

  /* ---------- editor ---------- */
  function initEditor() {
    const ta = $('#editor'), gutter = $('#gutter');
    if (!ta) return;
    const saved = storeGet(codeKey(), '');
    ta.value = saved || TEMPLATE;
    syncGutter();
    ta.addEventListener('input', () => { syncGutter(); saveSoon(); });
    ta.addEventListener('scroll', () => { if (gutter) gutter.scrollTop = ta.scrollTop; });
    ta.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const s = ta.selectionStart, en = ta.selectionEnd;
        ta.value = ta.value.slice(0, s) + '    ' + ta.value.slice(en);
        ta.selectionStart = ta.selectionEnd = s + 4;
        syncGutter(); saveSoon();
      } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault(); run();
      } else if (e.key.toLowerCase() === 's' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault(); save();
      } else if (e.key === 'Enter') {
        // keep indentation of current line
        const s = ta.selectionStart;
        const before = ta.value.slice(0, s);
        const line = before.slice(before.lastIndexOf('\n') + 1);
        const indent = (line.match(/^\s*/) || [''])[0];
        if (indent) {
          e.preventDefault();
          const ins = '\n' + indent;
          ta.value = ta.value.slice(0, s) + ins + ta.value.slice(ta.selectionEnd);
          ta.selectionStart = ta.selectionEnd = s + ins.length;
          syncGutter(); saveSoon();
        }
      }
    });
    const stdin = $('#stdin');
    if (stdin) {
      stdin.value = storeGet(stdinKey(), '');
      stdin.addEventListener('input', () => storeSet(stdinKey(), stdin.value));
    }
  }

  function syncGutter() {
    const ta = $('#editor'), gutter = $('#gutter');
    if (!ta || !gutter) return;
    const n = ta.value.split('\n').length;
    let s = '';
    for (let i = 1; i <= n; i++) s += i + '\n';
    gutter.textContent = s;
    gutter.scrollTop = ta.scrollTop;
  }
  let saveTimer = null;
  function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(() => storeSet(codeKey(), $('#editor').value), 500); }
  function save() { storeSet(codeKey(), $('#editor').value); const st = $('#stdin'); if (st) storeSet(stdinKey(), st.value); toast('已保存到本机'); }
  function setCode(code) {
    const ta = $('#editor'); if (!ta) return;
    ta.value = String(code == null ? '' : code);
    syncGutter(); saveSoon();
  }
  function loadReference(notify) {
    if (!state.problem || !state.problem.ref) { if (notify) toast('本题没有内置参考代码'); return false; }
    setCode(state.problem.ref);
    if (notify) toast('已载入参考代码');
    return true;
  }

  /* ---------- run / judge ---------- */
  function normalize(s) {
    return String(s == null ? '' : s).replace(/\r\n/g, '\n').split('\n').map(l => l.replace(/[ \t]+$/g, '')).join('\n').replace(/^\n+|\n+$/g, '').trim();
  }

  async function postJSON(url, body, ms) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms || 30000);
    try {
      const res = await fetch(url, {
        method: 'POST',
        signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(body)
      });
      if (!res.ok) throw new Error('编译服务返回 HTTP ' + res.status);
      return res.json();
    } finally { clearTimeout(timer); }
  }
  async function compileOnce(code, stdin) {
    return postJSON(WANDBOX, {
      compiler: 'gcc-13.2.0',
      code: code,
      stdin: stdin || '',
      'compiler-option-raw': '-std=c++17\n-O2',
      'runtime-option-raw': ''
    }, 30000);
  }
  async function compileGodbolt(code, stdin) {
    const j = await postJSON(GODBOLT, {
      source: code,
      options: { userArguments: '-std=c++17 -O2', filters: { execute: true } },
      executeParameters: { stdin: stdin || '', args: [] }
    }, 45000);
    const lines = (arr) => (arr || []).map(x => stripAnsi(x && x.text || '')).join('\n');
    if (j.code !== 0 || j.timedOut) {
      return {
        status: '1',
        compiler_error: (lines(j.stderr) + '\n' + lines(j.stdout)).trim() || ('编译失败（退出码 ' + j.code + '）'),
        compiler_message: '', program_output: '', program_error: ''
      };
    }
    const er = j.execResult;
    if (!er || er.didExecute === false) {
      return { status: '1', compiler_error: '备用编译服务未返回运行结果，请稍后重试', compiler_message: '', program_output: '', program_error: '' };
    }
    return {
      status: String(er.timedOut ? 124 : (er.code == null ? 0 : er.code)),
      program_output: lines(er.stdout),
      program_error: lines(er.stderr) || (er.timedOut ? '运行超时（超过 20 秒）' : ''),
      compiler_error: '', compiler_message: ''
    };
  }
  function isBusy(j) {
    if (!j) return false;
    const err = String((j.compiler_error || '') + (j.compiler_message || '') + (j.program_error || ''));
    return String(j.status) === '126' || /OCI runtime error|crun:\s*clone|Resource temporarily unavailable/i.test(err);
  }
  async function compile(code, stdin) {
    let last = null;
    try {
      const j = await compileOnce(code, stdin);
      if (!isBusy(j)) return j;
      last = j;
    } catch (e) {
      last = { status: '126', compiler_error: (e && e.message) || '编译服务连接失败' };
    }
    // Wandbox 容器资源不足时，立即切到 Compiler Explorer 执行
    try {
      return await compileGodbolt(code, stdin);
    } catch (e) {
      last = { status: '126', compiler_error: (e && e.message) || '备用编译服务连接失败' };
    }
    await new Promise(r => setTimeout(r, 1000 + Math.round(Math.random() * 300)));
    try {
      const j = await compileOnce(code, stdin);
      if (!isBusy(j)) return j;
      last = j;
    } catch (e) {}
    return last;
  }

  function interpret(j) {
    const status = String(j.status == null ? '0' : j.status);
    const out = (j.program_output || '') + (j.program_error || '');
    const cerr = (j.compiler_error || '') + (j.compiler_message || '');
    if (isBusy(j)) {
      return {
        ok: false, compileError: false, runtimeError: false, busy: true,
        text: '编译服务当前繁忙（Wandbox 容器资源不足，备用服务也未能完成）。请稍等几秒再点「运行」。',
        stdout: '', status: status
      };
    }
    const compileFailed = status !== '0' && status !== '0\n';
    let text = '';
    if (compileFailed) {
      text = (cerr || '编译失败').trim();
      return { ok: false, compileError: true, runtimeError: false, text: text, stdout: '', status: status };
    }
    if (cerr && !out) text = cerr.trim();
    if (out) text = out;
    if (!text) text = '（程序没有任何输出）';
    if (j.program_error && out.indexOf(j.program_error) === -1) text += '\n' + j.program_error;
    return { ok: status === '0', compileError: false, runtimeError: status !== '0', text: text.trim(), stdout: j.program_output || '', status: status };
  }

  async function run() {
    const ta = $('#editor'), stdin = $('#stdin'), outEl = $('#output'), statusEl = $('#runStatus');
    if (state.runBusy) return null;
    const code = ta.value;
    if (!code.trim()) { toast('请先写一点代码'); return null; }
    state.runBusy = true;
    const btn = $('#btnRun'); if (btn) btn.disabled = true;
    if (statusEl) statusEl.textContent = '编译运行中…';
    if (outEl) outEl.textContent = '正在提交到编译服务器…';
    try {
      const j = await compile(code, stdin ? stdin.value : '');
      const r = interpret(j);
      state.lastOutput = r.text;
      state.lastError = !r.ok;
      if (outEl) outEl.textContent = r.text;
      if (statusEl) {
        statusEl.textContent = r.busy ? '编译服务繁忙' : (r.compileError ? '编译失败' : (r.runtimeError ? ('运行错误 · 退出码 ' + r.status) : '运行成功'));
        statusEl.className = 'ide-run-status ' + (r.ok ? 'ok' : 'bad');
      }
      if (!r.ok) pulseAI();
      return r;
    } catch (e) {
      state.lastOutput = '无法连接编译服务：' + (e && e.message || e);
      state.lastError = true;
      if (outEl) outEl.textContent = state.lastOutput;
      if (statusEl) { statusEl.textContent = '网络错误'; statusEl.className = 'ide-run-status bad'; }
      return null;
    } finally {
      state.runBusy = false;
      if (btn) btn.disabled = false;
    }
  }

  async function checkSamples() {
    const samples = state.problem && state.problem.samples;
    if (!samples || !samples.length) { toast('这道题没有样例，先手动运行试试'); return; }
    if (state.runBusy) return;
    const box = $('#sampleResults');
    box.innerHTML = '<div class="ide-samples-tip">正在逐个运行 ' + samples.length + ' 组样例…</div>';
    const code = $('#editor').value;
    const rows = [];
    state.runBusy = true;
    const btn = $('#btnCheck'); if (btn) btn.disabled = true;
    try {
      for (let i = 0; i < samples.length; i++) {
        let r;
        try {
          const j = await compile(code, samples[i][0] || '');
          r = interpret(j);
        } catch (e) {
          r = { ok: false, compileError: false, runtimeError: true, text: '连接失败：' + (e && e.message || e), stdout: '' };
        }
        const pass = r.ok && normalize(r.stdout) === normalize(samples[i][1]);
        rows.push({ i: i, pass: pass, r: r, expected: samples[i][1], input: samples[i][0] });
      }
    } finally {
      state.runBusy = false;
      if (btn) btn.disabled = false;
    }
    const passed = rows.filter(x => x.pass).length;
    box.innerHTML = '<div class="ide-samples-head"><b>样例自检 ' + passed + '/' + rows.length + '</b>' +
      (passed === rows.length ? '<span class="ok">全部通过</span>' : '<span class="bad">还有未通过的样例</span>') + '</div>' +
      '<div class="ide-samples-grid">' + rows.map(x =>
        '<div class="ide-sample-result ' + (x.pass ? 'pass' : 'fail') + '">' +
        '<div class="isr-head">样例 ' + (x.i + 1) + ' · ' + (x.pass ? '通过' : (x.r.compileError ? '编译失败' : '答案错误')) + '</div>' +
        (x.pass ? '' : '<div class="isr-cols"><div><span>你的输出</span><pre>' + esc(x.r.stdout || x.r.text || '') + '</pre></div>' +
          '<div><span>期望输出</span><pre>' + esc(x.expected || '') + '</pre></div></div>') +
        '</div>').join('') + '</div>';
    if (passed < rows.length) {
      const firstFail = rows.find(x => !x.pass);
      if (firstFail) {
        const stdin = $('#stdin'); if (stdin) stdin.value = firstFail.input || '';
        const outEl = $('#output'); if (outEl) outEl.textContent = firstFail.r.text || '';
        state.lastOutput = firstFail.r.text || '';
        state.lastError = true;
      }
      pulseAI();
    }
  }

  function pulseAI() {
    if (state.version !== 'x') return;
    const b = $('#btnAI'); if (!b) return;
    b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse');
  }

  /* ---------- AI drawer ---------- */
  function aiReady() { return !!(window.OLC_AI && OLC_AI.hasKey && OLC_AI.hasKey()); }

  function openDrawer() {
    if (state.version !== 'x') return false;
    state.drawer = true;
    $('#ideAI').classList.add('open');
    document.body.classList.add('ide-ai-open');
    if (!aiReady()) {
      toast('请先解锁 AI 老师');
      if (window.OLC_AI) OLC_AI.open();
      return false;
    }
    if (!state.messages.length) greeting();
    return true;
  }
  function closeDrawer() {
    state.drawer = false;
    $('#ideAI').classList.remove('open');
    document.body.classList.remove('ide-ai-open');
    if (pendingAskResolve) {
      const r = pendingAskResolve; pendingAskResolve = null;
      r('（用户关闭了 AI 面板）');
    }
  }

  function greeting() {
    const p = state.problem;
    addBot('你好，我是 IDE 里的 AI 老师。' +
      (p ? ('当前题目是 **' + p.id + ' ' + p.name + '**。') : '当前是自由练习。') +
      '\n\nX-1.01 已开启：我可以直接改代码、运行、自检，也可以在需要时向你提出选择题。' +
      '\n\n写完后点「运行」或「自检样例」，出错时点 **AI 接入** 最快。');
  }

  function toolList() {
    const base = [
      'ide_set_code(code) — 用完整代码替换编辑器',
      'ide_append_code(code) — 在编辑器末尾追加代码',
      'ide_replace(from, to) — 把编辑器里的 from 文本替换为 to',
      'ide_set_stdin(text) — 设置标准输入',
      'ide_run() — 用当前代码和 stdin 运行',
      'ide_check_samples() — 逐个样例自检',
      'ide_get_code() — 读取当前编辑器代码',
      'ide_get_output() — 读取最近一次运行输出',
      'ide_save() — 保存到本机',
      'ide_load_reference() — 载入本题参考代码',
      'ide_reset_editor() — 重置为初始模板',
      'ide_open_problem() — 把题目面板滚到顶部',
      'ide_switch_version(version) — 切换 s / x 版本'
    ];
    if (state.version === 'x') base.push('ide_ask_user(question, options) — 向用户提出选择题并等待选择（选项为字符串数组）');
    return base;
  }

  function systemPrompt() {
    const p = state.problem;
    const code = ($('#editor') && $('#editor').value) || '';
    const stdin = ($('#stdin') && $('#stdin').value) || '';
    const statement = p ? (p.md || '') : '';
    const brief = statement ? statement.slice(0, 3200) : '';
    const lines = [
      '你是「OPEN LEARN C++」站内 AI IDE 的编程老师，服务正在学习洛谷入门 1~6 的初学者。',
      '用中文回答；先给结论或修改思路，再给必要的代码；代码统一 C++17，可用 #include <bits/stdc++.h>。',
      '你可以操作当前 IDE 页面。需要操作时，在回答末尾单独一行输出文本协议：',
      '<<<TOOL {"name":"ide_set_code","args":{"code":"..."}} >>>',
      '一次最多输出 2 条工具指令；系统会执行并把结果返回给你，你再给出最终答复。',
      '可用工具：',
      toolList().map(t => '· ' + t).join('\n'),
      '',
      state.version === 'x'
        ? '当前为 X-1.01：你拥有本页面的全部能力。当需求不明确时，应主动调用 ide_ask_user 提出选择题并等待用户选择，再继续；可以自行运行、自检、修改并保存代码。'
        : '当前为 S-1.00（无 AI）：界面不提供 AI 能力。',
      '',
      '当前版本：' + (state.version === 'x' ? 'X-1.01' : 'S-1.00'),
      p ? ('当前题目：' + p.id + ' ' + p.name) : '当前题目：自由练习（没有绑定题目）',
      brief ? ('题目内容（节选）：\n"""\n' + brief + '\n"""') : '',
      '当前代码：\n```cpp\n' + code.slice(0, 4500) + '\n```',
      stdin ? ('当前标准输入：\n```\n' + stdin.slice(0, 800) + '\n```') : '',
      state.lastOutput ? ('最近一次运行输出：\n```\n' + state.lastOutput.slice(0, 1600) + '\n```') : ''
    ];
    return lines.filter(Boolean).join('\n');
  }

  function transcript() {
    return state.messages.map(m => (m.role === 'user' ? '【用户】\n' : '【助手】\n') + m.content).join('\n\n');
  }

  function extractTools(text) {
    const calls = [];
    const re = /<<<TOOL\s*([\s\S]*?)\s*>>>/g;
    let m;
    while ((m = re.exec(text))) {
      try {
        const t = JSON.parse(m[1].trim());
        if (t && /^ide_[a-z_]+$/.test(t.name || '')) calls.push({ name: t.name, args: t.args || {} });
      } catch (e) {}
    }
    return { clean: text.replace(re, '').trim(), calls };
  }

  function chatEl() { return $('#ideAIChat'); }
  function scrollChat() { const c = chatEl(); if (c) c.scrollTop = c.scrollHeight; }

  function addUser(text) {
    const c = chatEl(); if (!c) return;
    const d = document.createElement('div');
    d.className = 'ai-msg user'; d.textContent = text;
    c.appendChild(d); scrollChat();
  }
  function addBot(text, opts) {
    const c = chatEl(); if (!c) return;
    const d = document.createElement('div');
    d.className = 'ai-msg bot';
    d.innerHTML = (window.OLC_AI && OLC_AI.markdown) ? OLC_AI.markdown(text) : '<p>' + esc(text) + '</p>';
    c.appendChild(d); scrollChat();
    if (!opts || opts.apply !== false) attachApply(d, text);
    return d;
  }
  function addTool(name, args, result) {
    const c = chatEl(); if (!c) return;
    const d = document.createElement('div');
    d.className = 'ai-tool';
    const label = {
      ide_set_code: '写入代码', ide_append_code: '追加代码', ide_replace: '替换代码',
      ide_set_stdin: '设置输入', ide_run: '运行', ide_check_samples: '样例自检',
      ide_get_code: '读取代码', ide_get_output: '读取输出', ide_save: '保存',
      ide_load_reference: '载入参考', ide_reset_editor: '重置', ide_open_problem: '查看题目',
      ide_switch_version: '切换版本', ide_ask_user: '询问用户'
    }[name] || name;
    d.innerHTML = '<b>' + esc(label) + '</b> ' + esc(String(result || '').slice(0, 40));
    d.title = result || '';
    c.appendChild(d); scrollChat();
  }
  function addTyping(on) {
    const c = chatEl(); if (!c) return;
    let el = $('#ideTyping');
    if (on) {
      if (el) return;
      el = document.createElement('div'); el.id = 'ideTyping'; el.className = 'ai-typing';
      el.innerHTML = '<i></i><i></i><i></i>';
      c.appendChild(el); scrollChat();
    } else if (el) el.remove();
  }

  function extractCode(text) {
    const re = /```(?:cpp|c\+\+|c|cc)?\s*\n([\s\S]*?)```/g;
    let m, best = '';
    while ((m = re.exec(text))) { const code = m[1]; if (code.length > best.length) best = code; }
    if (!best) {
      if (/^#include\s/m.test(text) && /int\s+main\s*\(/.test(text)) best = text;
    }
    return best.trim() ? best.replace(/\n$/, '') : '';
  }
  function attachApply(el, text) {
    const code = extractCode(text);
    if (!code) return;
    const btn = document.createElement('button');
    btn.className = 'ide-apply';
    btn.type = 'button';
    btn.textContent = '应用到编辑器';
    btn.addEventListener('click', () => {
      setCode(code); toast('已把 AI 的代码写入编辑器');
      btn.textContent = '已应用'; btn.disabled = true;
    });
    el.appendChild(btn);
  }

  let pendingAskResolve = null;
  function askUser(question, options) {
    return new Promise((resolve) => {
      const done = (v) => { pendingAskResolve = null; resolve(v); };
      pendingAskResolve = done;
      const c = chatEl(); if (!c) { done('（无法显示选项）'); return; }
      const opts = (Array.isArray(options) && options.length) ? options.map(String) : ['是', '否'];
      const card = document.createElement('div');
      card.className = 'ide-ask';
      const q = document.createElement('div'); q.className = 'ide-ask-q'; q.textContent = question || '请选择';
      card.appendChild(q);
      const wrap = document.createElement('div'); wrap.className = 'ide-ask-opts';
      opts.forEach((o) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = o;
        b.addEventListener('click', () => {
          wrap.querySelectorAll('button').forEach(x => { x.disabled = true; });
          b.classList.add('chosen');
          addUser(o);
          done(o);
        });
        wrap.appendChild(b);
      });
      card.appendChild(wrap);
      c.appendChild(card); scrollChat();
    });
  }

  async function runTool(name, args) {
    args = args || {};
    try {
      if (name === 'ide_set_code') {
        if (!args.code) return '没有收到代码';
        setCode(args.code); return '已写入编辑器（' + String(args.code).split('\n').length + ' 行）';
      }
      if (name === 'ide_append_code') {
        const ta = $('#editor'); if (!ta) return '编辑器不存在';
        setCode(ta.value.replace(/\s*$/, '\n') + (args.code || ''));
        return '已追加代码';
      }
      if (name === 'ide_replace') {
        const ta = $('#editor'); if (!ta) return '编辑器不存在';
        if (!args.from) return '缺少 from';
        if (ta.value.indexOf(args.from) === -1) return '未找到要替换的文本';
        setCode(ta.value.replace(args.from, args.to || ''));
        return '已替换代码';
      }
      if (name === 'ide_set_stdin') {
        const st = $('#stdin'); if (!st) return '输入框不存在';
        st.value = args.text || ''; storeSet(stdinKey(), st.value); return '已设置标准输入';
      }
      if (name === 'ide_run') {
        const r = await run();
        return r ? ('运行结束：' + (r.ok ? '成功' : '失败') + '\n' + String(r.text).slice(0, 800)) : '未能运行';
      }
      if (name === 'ide_check_samples') {
        await checkSamples();
        const head = $('#sampleResults .ide-samples-head');
        return head ? head.textContent : '已执行样例自检';
      }
      if (name === 'ide_get_code') {
        return (($('#editor') && $('#editor').value) || '').slice(0, 6000);
      }
      if (name === 'ide_get_output') return (state.lastOutput || '（还没有运行输出）').slice(0, 2000);
      if (name === 'ide_save') { save(); return '已保存到本机'; }
      if (name === 'ide_load_reference') return loadReference(false) ? '已载入参考代码' : '本题没有参考代码';
      if (name === 'ide_reset_editor') { setCode(TEMPLATE); return '已重置为初始模板'; }
      if (name === 'ide_open_problem') { const el = $('#ideProblem'); if (el) el.scrollTop = 0; return '已滚动到题目顶部'; }
      if (name === 'ide_switch_version') {
        const v = String(args.version || '').toLowerCase() === 'x' ? 'x' : 's';
        setVer(v); return '已切换到 ' + (v === 'x' ? 'X-1.01' : 'S-1.00');
      }
      if (name === 'ide_ask_user') {
        if (state.version !== 'x') return '当前 S-1.00 不支持向用户提问';
        return await askUser(args.question || args.q, args.options);
      }
      return '未知工具：' + name;
    } catch (e) {
      return '执行失败：' + (e && e.message || e);
    }
  }

  function streamBot() {
    const c = chatEl(); if (!c) return null;
    const d = document.createElement('div');
    d.className = 'ai-msg bot';
    c.appendChild(d); scrollChat();
    let latest = '', scheduled = false;
    const paint = () => {
      scheduled = false;
      d.innerHTML = (window.OLC_AI && OLC_AI.markdown) ? OLC_AI.markdown(latest) : '<p>' + esc(latest) + '</p>';
      scrollChat();
    };
    return {
      el: d,
      update(t) { latest = t; if (!scheduled) { scheduled = true; requestAnimationFrame(paint); } },
      final(t) { latest = t; paint(); return d; },
      remove() { d.remove(); }
    };
  }

  async function send(text) {
    text = String(text || '').trim();
    if (!text || state.aiBusy) return;
    if (!aiReady()) { toast('请先解锁 AI 老师'); if (window.OLC_AI) OLC_AI.open(); return; }
    const input = $('#ideAIPrompt'); if (input) input.value = '';
    addUser(text);
    state.messages.push({ role: 'user', content: text });
    state.aiBusy = true;
    const sendBtn = $('#ideAISend'); if (sendBtn) sendBtn.disabled = true;
    const messages = state.messages;
    try {
      for (let round = 0; round < 5; round++) {
        addTyping(true);
        let painter = null;
        const onDelta = (full) => {
          if (!painter) { addTyping(false); painter = streamBot(); }
          painter.update(full);
        };
        const out = await OLC_AI.complete(systemPrompt(), transcript(), onDelta, { max_tokens: 2200, temperature: 0.5 });
        addTyping(false);
        const raw = out || '';
        const { clean, calls } = extractTools(raw);
        if (calls.length && round < 4) {
          if (painter) { if (clean) painter.final(clean); else painter.remove(); }
          else if (clean) addBot(clean, { apply: false });
          messages.push({ role: 'assistant', content: raw });
          const results = [];
          for (const call of calls.slice(0, 2)) {
            const result = await runTool(call.name, call.args);
            addTool(call.name, call.args, result);
            results.push(call.name + ' → ' + result);
          }
          messages.push({ role: 'user', content: '工具执行结果：\n' + results.join('\n') + '\n请根据结果继续；若已满足用户需求，直接给出最终答复，不要重复相同工具指令。' });
          continue;
        }
        const finalText = clean || raw;
        if (painter) painter.final(finalText);
        else addBot(finalText);
        messages.push({ role: 'assistant', content: finalText });
        break;
      }
    } catch (e) {
      addTyping(false);
      const m = e && e.message || String(e);
      let hint = m;
      if (/Failed to fetch|NetworkError|load failed/i.test(m)) hint = '网络请求被浏览器拦截（CORS），请检查网络或换用自定义 API。';
      else if (/未解锁/.test(m)) hint = '请先解锁 AI 老师。';
      addBot('抱歉，AI 暂时不可用：' + hint, { apply: false });
    } finally {
      state.aiBusy = false;
      if (sendBtn) sendBtn.disabled = false;
    }
  }

  function directAccess() {
    if (!aiReady()) { toast('请先解锁 AI 老师'); if (window.OLC_AI) OLC_AI.open(); return; }
    if (!openDrawer()) return;
    const p = state.problem;
    const err = state.lastOutput || '';
    const msg = '请帮我检查这段代码' + (p ? ('（题目 ' + p.id + ' ' + p.name + '）') : '') +
      (err ? ('。最近一次运行输出：\n```\n' + err.slice(0, 1200) + '\n```') : '。') +
      '\n\n请先指出问题原因，再给出修改后的完整代码。';
    send(msg);
  }

  function aiAccess() {
    if (state.version !== 'x') { toast('当前为 S-1.00 纯 IDE 模式，切换到 X-1.01 可使用 AI'); openVerModal(); return; }
    if (!aiReady()) { toast('请先解锁 AI 老师'); if (window.OLC_AI) OLC_AI.open(); return; }
    if (!openDrawer()) return;
    const chat = chatEl();
    if (!chat) return;
    const old = chat.querySelector('#ideAccessChoice');
    if (old) old.remove();
    const box = document.createElement('div');
    box.className = 'ide-ask';
    box.id = 'ideAccessChoice';
    box.innerHTML = '<div class="ide-ask-q">要先让 AI 读取当前代码并直接接入 IDE，还是向它提问？</div>' +
      '<div class="ide-ask-opts">' +
      '<button type="button" data-act="attach">直接接入 IDE（检查并修改代码）</button>' +
      '<button type="button" data-act="ask">向 AI 提问</button>' +
      '</div>';
    chat.appendChild(box);
    scrollChat();
    box.querySelector('[data-act="attach"]').addEventListener('click', () => { box.remove(); directAccess(); });
    box.querySelector('[data-act="ask"]').addEventListener('click', () => {
      box.remove();
      const input = $('#ideAIPrompt');
      if (input) input.focus();
      toast('在下方输入你的问题，发送给 AI');
    });
  }

  function renderSuggest() {
    const wrap = $('#ideAISuggest'); if (!wrap) return;
    if (state.version !== 'x') { wrap.innerHTML = ''; wrap.style.display = 'none'; return; }
    wrap.style.display = '';
    const p = state.problem;
    let items = p
      ? ['这题的思路是什么？', '帮我检查边界情况', '运行报错了，帮我改', '解释一下样例']
      : ['帮我写一个快排模板', '解释这段代码在做什么', 'C++ 输入输出怎么写最快'];
    if (state.version === 'x') items = items.concat(['让我选下一步怎么做']);
    wrap.innerHTML = items.map(t => '<button type="button">' + esc(t) + '</button>').join('');
    $$('#ideAISuggest button').forEach(b => b.addEventListener('click', () => { if (openDrawer()) send(b.textContent); }));
  }

  /* ---------- toast ---------- */
  function toast(msg) {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 1900);
  }

  /* ---------- version modal ---------- */
  function openVerModal() { $('#verModal').classList.add('open'); }
  function closeVerModal() { $('#verModal').classList.remove('open'); }

  /* ---------- submit to Luogu ---------- */
  function copyText(text) {
    // 先在点击手势内同步复制，避免先开新标签页导致失焦、剪贴板写入失败
    try {
      const t = document.createElement('textarea');
      t.value = text;
      t.style.position = 'fixed';
      t.style.top = '0';
      t.style.left = '-9999px';
      t.style.opacity = '0';
      document.body.appendChild(t);
      t.focus({ preventScroll: true });
      t.select();
      t.setSelectionRange(0, t.value.length);
      const ok = document.execCommand('copy');
      t.remove();
      if (ok) return Promise.resolve(true);
    } catch (e) {}
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text).then(() => true, () => false);
      }
    } catch (e) {}
    return Promise.resolve(false);
  }
  const SP_C = 2 * Math.PI * 52;
  let spVal = 0, spTarget = 0, spRaf = 0, spStart = 0;
  function spPaint() {
    const bar = $('#spBar'), num = $('#spNum');
    if (bar) bar.style.strokeDashoffset = String(SP_C * (1 - spVal / 100));
    if (num) num.textContent = Math.round(spVal) + '%';
  }
  function spTick() {
    const d = spTarget - spVal;
    if (d <= 0.15) { spVal = spTarget; spPaint(); spRaf = 0; return; }
    spVal += Math.max(0.35, d * 0.07);
    spPaint();
    spRaf = requestAnimationFrame(spTick);
  }
  function spSet(n) {
    spTarget = Math.max(0, Math.min(100, n));
    if (!spRaf) spRaf = requestAnimationFrame(spTick);
  }
  function spShow() {
    const el = $('#submitProgress'); if (!el) return;
    spVal = 0; spTarget = 0; spStart = Date.now();
    spPaint();
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
    spSet(3);
  }
  function spHide() {
    const el = $('#submitProgress'); if (!el) return;
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
    if (spRaf) cancelAnimationFrame(spRaf);
    spRaf = 0;
  }
  function spText(label, sub) {
    const a = $('#spLabel'), b = $('#spSub');
    if (a && label) a.textContent = label;
    if (b && sub) b.textContent = sub;
  }
  function spFinish() {
    spSet(100);
    return new Promise(res => {
      const t0 = Date.now();
      (function poll() {
        const waited = Date.now() - spStart;
        if (spVal >= 99.5 && waited >= 1100) return res();
        if (Date.now() - t0 > 6000) return res();
        setTimeout(poll, 24);
      })();
    });
  }
  function withTimeout(p, ms, fallback) {
    return Promise.race([p, new Promise(r => setTimeout(() => r(fallback), ms))]);
  }
  async function submitToLuogu() {
    if (!state.problem) { toast('当前没有绑定洛谷题目'); return; }
    const id = String(state.problem.id || '').trim();
    if (!/^[A-Za-z]{1,6}[A-Za-z0-9_]*$/.test(id)) { toast('当前题号无法提交到洛谷'); return; }
    const editor = $('#editor');
    const code = editor.value;
    if (!code.trim()) { toast('请先写一点代码'); return; }
    const url = 'https://www.luogu.com.cn/problem/' + encodeURIComponent(id) + '#submit';

    spShow();
    spText('正在备份代码到云盘', '备份完成后自动复制代码并打开洛谷提交页');
    // 点击手势内先复制一次，保证进度结束后剪贴板里一定有代码
    const early = await copyText(code);

    const creep = setInterval(() => { if (spTarget < 90) spSet(spTarget + 1.5); }, 160);
    let backed = false;
    const cloud = window.OLC_CLOUD;
    if (cloud && cloud.getSession && cloud.getSession()) {
      try { backed = await withTimeout(cloud.saveCodeBackup(id, code), 15000, false); } catch (e) { backed = false; }
      if (backed) {
        try { if (window.OLC) OLC.markDone(id); } catch (e) {}
        try { await withTimeout(cloud.pushLearning(), 10000, null); } catch (e) {}
        spText('云盘备份完成', '正在准备提交到洛谷');
      } else {
        spText('云盘备份失败', '继续提交，代码仍会复制到剪贴板');
      }
    } else {
      spText('未登录云盘，跳过备份', '正在准备提交到洛谷');
    }
    clearInterval(creep);
    spSet(backed ? 95 : 92);
    await spFinish();
    spHide();

    let ok = false;
    try { ok = await copyText(code); } catch (e) {}
    if (!ok) ok = early;
    if (!ok) {
      try { editor.focus(); editor.select(); } catch (e) {}
      toast('复制失败，已全选代码，请按 Ctrl / ⌘ + C 后重试');
      return;
    }
    location.assign(url);
  }

  async function restoreCloudBackup() {
    if (!state.problem) return;
    const cloud = window.OLC_CLOUD;
    if (!cloud || !cloud.getSession || !cloud.getSession()) return;
    if (storeGet(codeKey(), '')) return;
    const data = await cloud.loadCodeBackup(state.problem.id);
    if (!data || typeof data.code !== 'string' || !data.code.trim()) return;
    const ta = $('#editor');
    if (!ta || (ta.value && ta.value !== TEMPLATE)) return;
    setCode(data.code);
    toast('已从云盘恢复上次提交的代码');
  }

  /* ---------- boot ---------- */
  async function boot() {
    const v = getVer();
    if (v) setVer(v); else { state.version = 's'; applyVer(); openVerModal(); }

    const pid = (params.get('p') || '').trim();
    const cid = (params.get('c') || '').trim();
    const id = (params.get('id') || '').trim();
    let ok = false;
    if (pid) ok = renderStatic(pid, cid);
    else if (id) ok = await renderCustom(id);
    if (!ok) renderBlank();

    initEditor();
    restoreCloudBackup();
    applyVer();
    renderSuggest();

    $('#btnRun').addEventListener('click', run);
    $('#btnSubmit').addEventListener('click', submitToLuogu);
    const sb = $('#btnSubmit');
    if (sb) sb.disabled = !(state.problem && /^[A-Za-z]{1,6}[A-Za-z0-9_]*$/.test(String(state.problem.id || '')));
    $('#btnCheck').addEventListener('click', checkSamples);
    $('#btnSave').addEventListener('click', save);
    $('#btnReset').addEventListener('click', () => { setCode(TEMPLATE); toast('已重置为初始模板'); });
    $('#btnAI').addEventListener('click', aiAccess);
    $('#verChip').addEventListener('click', openVerModal);
    $('#verClose').addEventListener('click', closeVerModal);
    $('#verModal').addEventListener('click', (e) => { if (e.target === $('#verModal')) closeVerModal(); });
    $$('.ide-ver-card').forEach(card => card.addEventListener('click', () => {
      setVer(card.dataset.ver); closeVerModal(); toast('已切换到 ' + (card.dataset.ver === 'x' ? 'X-1.01' : 'S-1.00'));
    }));
    $('#ideAIClose').addEventListener('click', closeDrawer);
    $('#ideAISend').addEventListener('click', () => send($('#ideAIPrompt').value));
    const prompt = $('#ideAIPrompt');
    prompt.addEventListener('input', () => { prompt.style.height = 'auto'; prompt.style.height = Math.min(120, prompt.scrollHeight) + 'px'; });
    prompt.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(prompt.value); }
    });

    window.requestAnimationFrame(() => {
      setTimeout(() => { const b = $('#boot'); if (b) b.classList.add('is-done'); }, 260);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
