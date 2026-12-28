export function makePlugin(React, engine, cottage, css) {
  const h = React.createElement;
  const name = 'conversation.chat.markdown.fence';
  const namespace = 'super-ui';
  const zh = {
    join: '、', colon: '：', unset: '待定', intro: '我的表单答复如下（仅确认需求，不代表授权执行）：',
    choose: '点击图片选择', multi: '可多选', required: '必填', hint: '可以自行输入其他想法……',
    reset: '重置', submit: '统一提交', sending: '提交中…', sent: '已提交', retry: '重新提交',
    accepted: '本会话已收到答复。', busy: '可立即提交，AI 会在下一个可处理的步骤读取。',
    idle: '直接发到本会话，不占用聊天输入框。', denied: '此处无法向本会话发送消息。',
    failed: '未确认送达，选择已保留。原样重试不会重复发送。',
    clear: '清除选择', empty: '至少填写一项，其他可留待定。', need: '请先填写：', loading: '正在生成表单…',
    invalid: '表单格式不完整，无法提交。请让 AI 重新生成。',
    preview: '查看将发送的内容', sentPreview: '查看已提交的内容',
  };
  const en = {
    join: ', ', colon: ': ', unset: 'Undecided', intro: 'My responses (preferences only, not permission to take action):',
    choose: 'Select an illustration', multi: 'Choose any', required: 'Required', hint: 'Add any other thoughts…',
    reset: 'Reset', submit: 'Submit answers', sending: 'Sending…', sent: 'Submitted', retry: 'Retry',
    accepted: 'This session received your answers.', busy: 'The agent is busy. Send now for its next step, keeping your draft.',
    idle: 'Send directly to this session without changing your draft.', denied: 'Cannot send a message to this session here.',
    failed: 'Delivery unconfirmed. Answers kept. Retrying unchanged will not send twice.',
    clear: 'Clear choice', empty: 'Answer at least one question. Others can stay undecided.', need: 'Required: ', loading: 'Preparing the form…',
    invalid: 'Invalid form. Ask the assistant to generate it again.',
    preview: 'Preview message', sentPreview: 'View submitted message',
  };

  function Question({ field, i, value, uid, t, change }) {
    const { type, label, options, required } = field;
    const group = uid + '-' + i;
    const multi = type === 'multi', art = type === 'art';
    const short = type === 'single' && options.length <= 5 && options.every(s => s.length <= 16);
    const caption = [required && t('required'), multi ? t('multi') : art && t('choose')].filter(Boolean).join(' · ');
    const clearable = !required && (type === 'single' || art) && value !== '';
    const title = h('legend', { id: group + '-title' },
      h('span', { className: 'if-num', 'aria-hidden': true }, String(i + 1).padStart(2, '0')),
      label, caption && h('small', null, caption),
      clearable && h('button', { type:'button', className:'if-clear', 'aria-label': t('clear') + ' · ' + label,
        onClick: () => change(i, '') }, t('clear')));
    const body = type === 'text' ? h(React.Fragment, null,
      h('textarea', { value, rows: 3, maxLength: 1200, placeholder: t('hint'),
        'aria-labelledby': group + '-title', 'aria-required': required,
        onChange: event => change(i, event.currentTarget.value) }),
      value.length > 1000 && h('small', null, `${value.length} / 1200`)) :
      h('div', { className: 'if-options if-' + type }, options.map((option, j) => {
        const checked = multi ? value.includes(option) : value === option;
        const select = event => {
          const next = event.currentTarget.checked;
          change(i, multi ? (next ? [...value, option] : value.filter(x => x !== option)) : option);
        };
        return h('label', { key: option, className: 'if-opt' + (checked ? ' if-selected' : '') },
          art && cottage(h, j),
          h('span', null, h('input', { type: multi ? 'checkbox' : 'radio', name: group, checked, onChange: select }), option));
      }));
    return h('fieldset', { className: short ? 'if-short' : '' }, title, body);
  }

  function Form({ spec, sessionId, useAccess, useSession, send, t }) {
    const uid = React.useId();
    const permitted = useAccess('session/prompt');
    const running = useSession(s => s.running);
    const available = useSession(s => s.openState === 'open' && !s.removed && !s.subagent);
    const allowed = !!sessionId && permitted === true && !!available;
    const store = React.useMemo(() => engine.entry(sessionId, spec), [sessionId, spec]);
    const { answers, phase } = React.useSyncExternalStore(store.subscribe, store.snapshot);
    const summary = engine.describe(spec, answers, t);
    const sent = phase === 'sent', pending = phase === 'sending', failed = phase === 'error';
    const locked = sent || pending;
    const action = sent ? 'sent' : pending ? 'sending' : failed ? 'retry' : 'submit';
    const status = sent ? t('accepted') : pending ? t('sending') : !allowed ? t('denied') : failed ? t('failed') :
      summary.missing >= 0 ? t('need') + spec.fields[summary.missing].label : !summary.filled ? t('empty') : t(running ? 'busy' : 'idle');
    const onSend = () => store.submit({ allowed, running, send, t });
    return h('section', { className: 'if-reply', 'aria-labelledby': uid + '-heading', 'aria-busy': pending },
      h('style', null, css),
      h('h3', { id: uid + '-heading', className: 'if-title' }, spec.title),
      h('fieldset', { className: 'if-fields', disabled: locked },
        ...spec.fields.map((f, i) => h(Question, { key: i, field: f, i, value: answers[i], uid, t, change: store.change }))),
      summary.filled > 0 && h('details', { className: 'if-preview' },
        h('summary', null, t(sent ? 'sentPreview' : 'preview')), h('div', null, summary.text)),
      h('div', { className: 'if-footer' },
        h('div', { role: 'status', className: 'if-status if-' + phase }, status),
        h('div', { className: 'if-buttons' },
          !sent && h('button', { type: 'button', disabled: pending || !answers.some(a => a.length), onClick: store.reset }, t('reset')),
          h('button', { type: 'button', className: 'if-send', disabled: locked || !allowed || !summary.ready,
            title: !summary.filled ? t('empty') : status, onClick: onSend }, sent && '✓ ', t(action)))));
  }

  return {
    inject: ['slots', 'locale', 'remote', 'remote.session'],
    apply(ctx) {
      ctx.effect(() => ctx.locale.register(namespace, { en, zh }), 'super-ui: locale');
      const send = (request, signal) => ctx.remote.session.prompt(request, signal);
      function Fence(props) {
        const { code, streaming, t } = props;
        const spec = React.useMemo(() => {
          try { return engine.parse(code); } catch { return null; }
        }, [code]);
        // A complete JSON payload can render while the rest of the answer streams.
        if (!spec) return h('div', { role: 'status' }, t(streaming ? 'loading' : 'invalid'));
        return h(Form, { ...props, spec, send, key: JSON.stringify([props.sessionId, spec]) });
      }
      // A host without this slot, or one that refuses the registration, simply
      // gets no inline forms; the plugin must never disturb the host's rendering.
      const register = () => {
        try { return ctx.slots.register({ name, key: 'super-ui', id: 'dsh-super-ui/inline', locale: namespace }, Fence); }
        catch { return () => {}; }
      };
      try { ctx.slots.inject(name, register); } catch { /* the slot does not exist on this host */ }
    },
  };
}
