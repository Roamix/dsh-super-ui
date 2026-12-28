import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { createEngine } from '../src/core.mjs';
import { makePlugin } from '../src/view.mjs';
import { apply, guide } from '../index.js';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const t = key => ({ intro: '仅确认需求', join: '、', unset: '待定', colon: '：' })[key];
const receipt = { ok: true, value: { accepted: true } };
const sample = '{"id":"game-001","template":"game"}';
const game = () => {
  const engine = createEngine();
  const spec = engine.parse(sample);
  return { engine, spec, store: engine.entry('first', spec) };
};
function transaction(store, send, running = true, allowed = true) {
  return store.submit({ allowed, running, send, t });
}

test('DSH manifest, localized metadata, icon and exports are included', async () => {
  const pkg = JSON.parse(await read('package.json'));
  for (const file of [pkg.exports['.'],pkg.exports['./client'],pkg.exports['./icon'],pkg.dsh.bundle.patch,'README.md','LICENSE']) {
    assert.ok((await stat(new URL('../' + file, import.meta.url))).size > 0);
  }
  for (const locale of ['zh','en']) {
    const { meta } = JSON.parse(await read(`locale/${locale}.json`));
    assert.ok(meta.title && meta.description);
  }
  assert.match(await read('cordis.patch.yml'), /name: dsh-super-ui\s*$/);
  const icon = await read('icon.svg');
  assert.ok(Buffer.byteLength(icon) < 256 * 1024);
  assert.doesNotMatch(icon, /script|foreignObject|<image|\son\w+=/i);
  assert.equal(pkg.name, 'dsh-super-ui');
  assert.match(await read('client.js'), /id: "dsh-super-ui"/);
});

test('runtime guide gives a valid custom form; only the assistant Markdown language layer is registered', () => {
  let skill, slot, dict;
  const effect = fn => fn();
  apply({ effect, skills: { register(s) { skill = s; } } });
  assert.equal(skill.name, 'super-ui');
  const engine = createEngine();
  assert.equal(engine.parse(guide.split('```super-ui\n')[1].split('\n```')[0]).fields.length, 3);
  const plugin = makePlugin({}, engine, null, '');
  plugin.apply({ effect, locale: { register(_ns, dictionary) { dict = dictionary; } },
    slots: { inject(name, fn) { assert.equal(name, 'conversation.chat.markdown.fence'); fn(); },
      register(config) { assert.equal(slot, undefined); slot = config; } } });
  assert.equal(slot.key, 'super-ui');
  assert.deepEqual(Object.keys(dict.zh).sort(), Object.keys(dict.en).sort());
});

test('no access to composer, browser storage, remote assets or HTML execution', async () => {
  const client = await read('client.js');
  assert.doesNotMatch(client, /inputActions|useInput\(|clipboard|document\.|\.innerHTML|dangerouslySetInnerHTML|\beval\(|\bfetch\(|XMLHttpRequest|localStorage|sessionStorage|https?:\/\//);
  assert.match(client, /ctx\.remote\.session\.prompt\(request, signal\)/);
  assert.deepEqual([...client.matchAll(/require\('([^']+)'\)/g)].map(m => m[1]), ['react']);
});

test('game: five questions, pictures, multi choice in display order, no assumptions', () => {
  const { engine, spec, store } = game();
  assert.equal(spec.fields.length, 5);
  assert.deepEqual(spec.fields[2].options, ['手绘风','像素风','卡通风']);
  store.change(1, '点击操作'); store.change(2, '手绘风'); store.change(3, ['成就','排行榜']); store.change(4, '第一行\n第二行');
  const summary = engine.describe(spec, store.snapshot().answers, t);
  assert.ok(summary.ready);
  assert.match(summary.text, /游戏类型：待定/);
  assert.match(summary.text, /排行榜、成就/);
  assert.match(summary.text, /第一行\n  第二行/);
  store.change(2, '');
  assert.deepEqual(store.snapshot().answers, ['', '点击操作', '', ['成就','排行榜'], '第一行\n第二行']);
  store.reset();
  assert.deepEqual(store.snapshot().answers, ['', '', '', [], '']);
});

test('reject partial JSON, unknown controls, hidden commands and ambiguous or oversized content', () => {
  const { engine } = game();
  const field = { label:'选择', type:'single', options:['A','B'] };
  const good = { id:'a', title:'确认', fields:[field] };
  assert.throws(() => engine.parse('{'));
  for (const input of [null, [], { ...good, send:true }, { ...good, id:'../../x' },
    { ...good, title:'a\u202eb' }, { ...good, fields:[field, field] }, { ...good, fields:[] },
    { ...good, fields:[{...field, options:['A',' A ']}] }, { ...good, fields:[{...field, type:'html'}] },
    { ...good, fields:[{...field, options: ['ok','x'.repeat(81)]}] }, { ...good, fields:[{...field, action:'send'}] },
    { ...good, fields:[{ label:'a', type:'art', options:['malicious'] }] },
    { ...good, template:'game' }]) assert.throws(() => engine.parse(JSON.stringify(input)));
});

test('missing required answers, read-only, empty and session-less forms never send', async () => {
  const { engine, spec, store } = game();
  const custom = engine.parse('{"id":"b","title":"需求","fields":[{"type":"text","label":"用途","required":true},{"type":"text","label":"其他"}]}');
  const required = engine.entry('first', custom);
  required.change(1,'说明');
  const noSession = engine.entry(undefined, spec);
  noSession.change(1, '点击操作');
  let calls = 0;
  const send = () => { calls++; return receipt; };
  await transaction(required, send); await transaction(noSession, send); await transaction(store, send);
  store.change(1,'点击操作'); await transaction(store, send, true, false);
  assert.equal(calls, 0);
  required.change(0, '说明'); await transaction(required, send);
  assert.equal(calls, 1);
});

for (const running of [true, false]) test(`direct delivery while ${running ? 'busy' : 'idle'} with admission receipt`, async () => {
  const { spec, engine, store } = game();
  store.change(2, '手绘风');
  let request;
  await transaction(store, (req) => { request = req; return receipt; }, running);
  assert.equal(store.snapshot().phase,'sent');
  assert.equal(request.sessionId, 'first');
  assert.equal(request.mode, running ? 'steer' : 'queue');
  assert.deepEqual(request.content, [{ type:'text', text:engine.describe(spec,store.snapshot().answers,t).text }]);
  assert.match(request.requestId, /^super-ui-[0-9a-f]{64}$/);
});

test('pending double clicks, remount and reset do not duplicate or change a submission', async () => {
  const { engine, store } = game();
  const phases = [];
  const unsub = store.subscribe(() => phases.push(store.snapshot().phase));
  store.change(1, '滑动操作');
  let calls = 0;
  const send = async () => { ++calls; return receipt; };
  const pending = transaction(store, send);
  assert.equal(store.snapshot().phase, 'sending');
  store.reset(); store.change(1, '点击操作');
  assert.equal(engine.entry('first', engine.parse(sample)), store);
  await transaction(store, send); await pending; await transaction(store, send); store.reset();
  assert.equal(calls, 1); assert.equal(store.snapshot().answers[1], '滑动操作');
  assert.deepEqual(phases, ['edit','sending','sent']); unsub(); assert.ok(!store.active());
});

test('transport throw, refusal and missing receipt retain answers and idempotency key', async () => {
  const { store } = game();
  store.change(4, '备注');
  const ids = new Set();
  for (const response of [false, {ok:false}, {ok:true,value:{}}, receipt]) {
    await transaction(store, req => { ids.add(req.requestId); if (!response) throw new Error('lost'); return response; });
    assert.equal(store.snapshot().phase, response === receipt ? 'sent' : 'error');
    assert.equal(store.snapshot().answers[4],'备注');
  }
  assert.equal(ids.size, 1);
});

test('session and form separation, retry IDs survive a page reload', async () => {
  const { engine, store, spec } = game();
  store.change(4,'private');
  assert.equal(engine.entry('second',spec).snapshot().answers[4], '');
  const first = await engine.requestId('first',spec,'x');
  assert.equal(first, await createEngine().requestId('first',spec,'x'));
  assert.notEqual(first, await engine.requestId('second',spec,'x'));
  assert.notEqual(first, await engine.requestId('first',{...spec,id:'another'},'x'));
  assert.notEqual(first, await engine.requestId('first',spec,'y'));
});

test('text answers drop control and invisible characters but keep newlines and tabs', () => {
  const { engine } = game();
  const custom = engine.parse('{"id":"c","title":"需求","fields":[{"type":"text","label":"补充"}]}');
  const store = engine.entry('first', custom);
  store.change(0, 'a\u0000b\u200bc\u202ed\n第二行\ttab');
  const summary = engine.describe(custom, store.snapshot().answers, t);
  assert.doesNotMatch(summary.text, /[\u0000\u200b\u202e]/u);
  assert.match(summary.text, /abcd\n  第二行\ttab/);
});

test('a submitted form stays submitted when old cache entries are evicted', async () => {
  const engine = createEngine();
  const spec = engine.parse(sample);
  const store = engine.entry('first', spec);
  store.change(2, '手绘风');
  await transaction(store, () => receipt);
  assert.equal(store.snapshot().phase, 'sent');
  for (let i = 0; i < 120; i++) engine.entry('filler-' + i, engine.parse('{"id":"filler-' + i + '","template":"game"}'));
  const again = engine.entry('first', spec);
  assert.equal(again, store);
  assert.equal(again.snapshot().phase, 'sent');
  let calls = 0;
  await transaction(again, () => { calls++; return receipt; });
  assert.equal(calls, 0);
});
