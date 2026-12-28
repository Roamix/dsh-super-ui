// Kept independent of the DSH renderer so the wire protocol can be tested without a browser.
export function createEngine() {
  const artNames = ['手绘风', '像素风', '卡通风'];
  const game = {
    title: '开发前，请确认以下需求',
    fields: [
      { label: '游戏类型', type: 'single', options: ['消除游戏', '模拟经营', '休闲闯关'] },
      { label: '操作方式', type: 'single', options: ['点击操作', '滑动操作', '拖拽操作'] },
      { label: '美术风格', type: 'art' },
      { label: '需要哪些功能？', type: 'multi', options: ['排行榜', '道具', '存档', '成就'] },
      { label: '其他补充', type: 'text' },
    ],
  };
  const exact = (o, keys) => o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).every(k => keys.includes(k));
  function check(test) { if (!test) throw new Error('invalid-super-ui'); }
  function line(s, max) {
    check(typeof s === 'string' && s.trim().length > 0 && s.length <= max);
    check(!/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]/u.test(s));
    return s.trim();
  }
  // The invisible and control characters line() refuses, minus the newline and
  // tab a text answer legitimately contains. Titles and options come from the
  // model and are rejected outright; a text answer is user input, so it is
  // cleaned instead — describe() runs during render and must never throw on
  // what someone typed or pasted.
  const hiddenInText = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]/gu;
  function parse(code) {
    check(typeof code === 'string' && code.length <= 18000);
    const src = JSON.parse(code);
    check(typeof src?.id === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(src.id));
    const preset = src.template === 'game';
    check(exact(src, preset ? ['id', 'template'] : ['id', 'title', 'fields']));
    const data = preset ? game : src;
    check(Array.isArray(data.fields) && data.fields.length > 0 && data.fields.length <= 12);
    const fields = data.fields.map(f => {
      const list = f?.type === 'single' || f?.type === 'multi';
      check(list || f?.type === 'text' || f?.type === 'art');
      check(exact(f, list ? ['type','label','options','required'] : ['type','label','required']));
      check(f.required === undefined || typeof f.required === 'boolean');
      if (list) check(Array.isArray(f.options) && f.options.length >= 2 && f.options.length <= 12);
      const options = list ? f.options.map(s => line(s, 80)) : f.type === 'art' ? [...artNames] : [];
      check(new Set(options).size === options.length);
      return { type: f.type, label: line(f.label, 96), options, required: !!f.required };
    });
    check(new Set(fields.map(f => f.label)).size === fields.length);
    return { id: src.id, title: line(data.title, 120), fields };
  }
  function empty(spec) { return spec.fields.map(f => f.type === 'multi' ? [] : ''); }
  function describe(spec, answers, t) {
    let missing = -1, filled = 0;
    const rows = spec.fields.map((f, i) => {
      const a = answers[i];
      let value;
      if (f.type === 'multi') {
        check(Array.isArray(a) && a.every(x => f.options.includes(x)));
        value = f.options.filter(x => a.includes(x)).join(t('join'));
      } else if (f.type === 'text') {
        check(typeof a === 'string' && a.length <= 1200);
        value = a.replace(hiddenInText, '').trim().replace(/\r?\n/g, '\n  ');
      } else {
        check(a === '' || f.options.includes(a));
        value = a;
      }
      if (value) ++filled;
      else if (f.required && missing < 0) missing = i;
      return `${i + 1}. ${f.label}${t('colon')}${value || t('unset')}`;
    });
    return { ready: filled > 0 && missing < 0, filled, missing,
      text: [t('intro'), spec.title, ...rows].join('\n') };
  }

  // The same visible answer to the same form in one session must be idempotent
  // across retries, duplicate clicks, reconnection and re-rendering.
  async function requestId(sessionId, spec, text) {
    const bytes = new TextEncoder().encode(JSON.stringify(['super-ui-v1', sessionId, spec, text]));
    const hash = new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256', bytes));
    return 'super-ui-' + Array.from(hash, b => b.toString(16).padStart(2, '0')).join('');
  }
  function createEntry(sessionId, spec) {
    let state = { answers: empty(spec), phase: 'edit' };
    const listeners = new Set();
    function update(patch) {
      state = { ...state, ...patch };
      for (const callback of listeners) callback();
    }
    const locked = () => state.phase === 'sending' || state.phase === 'sent';
    return {
      subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
      snapshot: () => state,
      active: () => listeners.size > 0 || state.phase === 'sending',
      change(index, answer) {
        if (locked()) return;
        const answers = state.answers.slice();
        answers[index] = answer;
        update({ answers, phase: 'edit' });
      },
      reset() { if (!locked()) update({ answers: empty(spec), phase: 'edit' }); },
      async submit({ allowed, running, send, t }) {
        if (locked() || !sessionId || allowed !== true) return;
        const { text, ready } = describe(spec, state.answers, t);
        if (!ready) return;
        update({ phase: 'sending' });
        try {
          const id = await requestId(sessionId, spec, text);
          const request = { sessionId, requestId: id, mode: running ? 'steer' : 'queue', content: [{ type: 'text', text }] };
          const abort = new AbortController();
          let timer;
          try {
            const timeout = new Promise((_, reject) => {
              timer = setTimeout(() => { abort.abort(); reject(new Error('timeout')); }, 20000);
            });
            const result = await Promise.race([send(request, abort.signal), timeout]);
            update({ phase: result?.ok === true && result.value?.accepted === true ? 'sent' : 'error' });
          } finally { clearTimeout(timer); }
        } catch { update({ phase: 'error' }); }
      },
    };
  }
  // Bounded, per-page memory only. No browser storage or access to the chat draft.
  const cache = new Map();
  function entry(sessionId, spec) {
    const key = JSON.stringify([sessionId, spec]);
    const value = cache.get(key) || createEntry(sessionId, spec);
    cache.delete(key);
    cache.set(key, value);
    if (cache.size > 100) {
      for (const [k, v] of cache) {
        // A submitted form is never evicted: remounting it as editable would let
        // the same card be sent a second time.
        if (k !== key && !v.active() && v.snapshot().phase !== 'sent') cache.delete(k);
        if (cache.size <= 100) break;
      }
    }
    return value;
  }
  return { parse, describe, entry, requestId };
}
