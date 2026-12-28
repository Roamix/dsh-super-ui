# Super UI · dsh-super-ui

[中文说明](#中文说明) · [English](#english)　|　[安装](#安装) · [Install](#install) · [Releases](../../releases)

**在 DeepSeek Harness 的 AI 回复里直接点选，一次提交。** AI 还在运行时也能提交，聊天输入框里的草稿原样保留。

**Pick answers right in a DeepSeek Harness reply.** Submit them together, even while the agent is working, without touching your draft.

![图选示意：手绘风、像素风和卡通风三种小屋并排展示，中间的像素风被选中](docs/images/art-picker-mockup.png)

*图选示意（非插件实拍） · Illustration picker (mockup) — [查看原图 / Full size](docs/images/art-picker-mockup.png)*

---

# 中文说明

## 功能

- 选项渲染在 AI 回复正文中，与消息同宽、随对话滚动；不占用聊天输入框。
- 提交直接投递到当前会话，不经过输入框的 `send()` 通道，无需再点发送。
- AI 运行中可提交：以即时引导（steer）投递，在其下一步读取；空闲时作为普通消息立即处理。
- 收到 DSH 接收回执后才显示「已提交」并锁定；失败重试复用同一请求标识，不会重复发送。
- 发送前可预览将提交的内容。
- 每组 1–12 题：单选、多选、图选、多行文本；可单独清除某题或整体重置。
- 问题与选项由 AI 按当前任务生成；内置五题「游戏需求」模板。
- 选项定义为严格 JSON，不加载外部资源；无后端、无 API 密钥。
- 安装包约 19 kB（解压约 43 kB，其中 client.js 约 24 kB），无第三方运行时依赖；跟随 DSH 深浅色主题，支持键盘操作，中英文界面。

![记账 App 需求确认：单选界面风格和首页内容，多选记账方式和核心功能](docs/images/expense-app.png)

*记账 App 需求确认 · Expense tracker brief — [查看原图 / Full size](docs/images/expense-app.png)*

## 提交行为

| 场景 | 行为 | 实现 |
|---|---|---|
| AI 正在思考 | 可直接点选并提交 | 不等待会话空闲；以 steer 投递 |
| AI 正在输出回答 | 可随时提交 | 回复流式输出时，内容完整的选项块即可操作 |
| AI 正在执行任务 | 可提交新需求 | steer 消息在其下一个可处理步骤被读取 |
| AI 空闲 | 提交后直接开始处理 | 作为普通消息投递 |
| 输入框已有文字 | 保留原有文字 | 不读取、不改写输入框；选择作为新消息发送 |
| 提交成功 | 显示「已提交」，防止重复 | 收到回执后锁定；重试复用同一请求标识 |

## 安装

要求 DSH Desktop / Web `0.3.0-rc.5` 及以上（声明范围 `^0.3.0-rc.5 || ^0.4.0-rc.1`）、可发送消息的普通会话、Web Crypto（本地或 HTTPS）、宿主提供的 React 18+（表单用到 `useId` 与 `useSyncExternalStore`）。`0.3.0-rc.5` 上做过完整验收；`0.4.0-rc.1` 上已实测可用。

- **发行包：** 在 [Releases](../../releases) 下载 `dsh-super-ui-<版本>.tgz`，在 DSH「插件 → 添加插件」中选择该文件，或运行 `dsh plugin --profile desktop add ./dsh-super-ui-0.1.1.tgz`。
- **源码目录：** 在 DSH「插件 → 添加插件」中选择含 `package.json` 的目录，保留已构建的 `client.js`。目录安装会链接到原位置，之后不要移动该目录。

无需构建、API 密钥或后端。

## 使用

在会话中：

> 把需要我决定的问题和选项铺在回复里让我选，先不要开始开发。

插件会向 AI 注册 `super-ui` 技能，说明何时输出选项及其 JSON 格式。选完后可展开「查看将发送的内容」预览，再点「统一提交」。收到回执后按钮变为「已提交」并锁定；需要更改时让 AI 重新生成一组选项。

### 交互示例

**单选和多选可以放在同一条回复里。** 这份 README 的配图方案就是用 Super UI 选的：先选「三张静态截图」，再勾选想展示的功能。

![README 展示方案：已选中三张静态截图和真实软件界面，并勾选了四项功能](docs/images/readme-choices.png)

遇到难用文字说清的美术风格，可以让 AI 加一道图选题。`art` 提供三幅内置小屋插画，不支持外部图片。页首仅示意选择方式，实际插画和布局有所不同。

## 定义选项

AI 在回复中输出语言标记为 `super-ui` 的围栏块，内容为严格 JSON。内置模板：

```super-ui
{"id":"game-demo-01","template":"game"}
```

自定义选项：

```super-ui
{"id":"brief-demo-01","title":"首版需求确认","fields":[{"type":"single","label":"主要平台","options":["桌面","手机"],"required":true},{"type":"single","label":"操作方式","options":["点击","滑动","拖拽"]},{"type":"art","label":"美术风格"},{"type":"multi","label":"功能","options":["存档","成就","排行榜"]},{"type":"text","label":"其他补充"}]}
```

字段规则：`id` 为 1–64 位字母、数字、`_`、`-`，每组新选项使用新的 `id`；`title` 最多 120 字符；`fields` 含 1–12 题，每题有唯一的 `label`（≤96 字符）、`type` 和可选的 `required`（默认 `false`）。`single` 与 `multi` 需要 2–12 个不同选项（每项 ≤80 字符）。`text` 为多行文本，最多 1200 字符。`art` 使用三幅内置插画。至少回答一题才能提交，未答题按「待定」汇总。

## 限制

- AI 忙碌时按 steer 投递，在其下一步读取；已经开始的一次模型调用不会被改写。「已提交」表示会话已收到消息，不表示 AI 已理解或执行。
- 只有点击才会发送；状态仅保存在内存，刷新后不恢复。
- 不读取或改写输入框，不访问磁盘、历史记录或网络。提交的内容会成为会话中的普通用户消息，请勿填写密码或密钥；本插件不是授权或凭证确认机制。
- 不支持向子智能体转发、外部图片、隐藏命令或自动提交。
- 如果只看到代码：插件未启用、客户端未加载，或围栏语言标记不是 `super-ui`。

## 开发

Node.js 22.8+，无运行时依赖。修改 `src/` 后运行 `node build.mjs`，再执行 `node build.mjs --check`、`node --check client.js` 和 `npm test`。请提交生成后的 `client.js`。

## 许可证

[MIT](LICENSE)。三幅插画为原创矢量作品，采用同一许可。DeepSeek Harness 是独立项目，Super UI 不是 DeepSeek 官方产品。

---

# English

Super UI turns questions in a DeepSeek Harness reply into a form. Select one answer, check several options, or add a note, then send everything without replacing your chat draft.

[Illustration picker (mockup)](docs/images/art-picker-mockup.png) · [Expense tracker brief](docs/images/expense-app.png) · [Selected answers for this README](docs/images/readme-choices.png)

## Features

- Choices render inside the assistant's reply at full message width and scroll with the conversation; the composer is never taken over.
- Submissions go straight to the current session, bypassing the composer's `send()` channel; no extra send step.
- Submit while the agent is running: delivered as a steer message and read at its next step; when idle, sent as a normal message.
- *Submitted* appears and the choices lock only after DSH acknowledges; retries reuse the same request id, so nothing is sent twice.
- Preview the exact message before sending.
- 1–12 questions per set: single choice, multiple choice, illustration choice and multiline text; clear one answer or reset all.
- Questions and options are composed by the AI for the task at hand; a five-question game-brief template is built in.
- Strict JSON definitions with no external resources; no backend, no API key.
- About 19 kB packed (about 43 kB unpacked, of which client.js is about 24 kB) with no third-party runtime dependencies; follows the DSH theme, keyboard operable, Chinese and English UI.

## Submission behaviour

| Scenario | Behaviour | Implementation |
|---|---|---|
| The agent is thinking | Pick and submit right away | Never waits for an idle session; delivered as steer |
| The agent is streaming an answer | Submit at any time | A complete choices block is interactive while the rest streams |
| The agent is running a task | Send new requirements | The steer message is read at the agent's next processable step |
| The agent is idle | Processing starts right away | Delivered as a normal message |
| The composer has text | Existing text is kept | The composer is never read or rewritten; picks go out as a new message |
| Submission succeeds | *Submitted* appears; duplicates blocked | Locks after the receipt; retries reuse the same request id |

## Install

Requires DSH Desktop or Web `0.3.0-rc.5` or newer (declared as `^0.3.0-rc.5 || ^0.4.0-rc.1`), a normal session that can send messages, Web Crypto (localhost or HTTPS), and React 18+ from the host (the form uses `useId` and `useSyncExternalStore`). Fully verified on `0.3.0-rc.5`; verified working on `0.4.0-rc.1`.

- **Release package:** download `dsh-super-ui-<version>.tgz` from [Releases](../../releases) and pick it in DSH under *Plugins → Add plugin*, or run `dsh plugin --profile desktop add ./dsh-super-ui-0.1.1.tgz`.
- **Source folder:** in DSH, choose the folder that contains `package.json` under *Plugins → Add plugin* and keep the prebuilt `client.js`. The install links to that location; do not move it afterwards.

No build step, API key or backend.

## Use

In a session:

> Lay out whatever you need me to decide as choices in your reply before you start.

The plugin registers a `super-ui` skill that tells the assistant when to emit choices and in what JSON format. Pick your answers, optionally expand *Preview message*, then click *Submit answers*. The button turns to *Submitted* and locks once the receipt arrives; ask the assistant for a new set to change a pick.

## Define choices

The assistant writes a fenced block with the language tag `super-ui` containing strict JSON. Built-in template:

```super-ui
{"id":"game-demo-01","template":"game"}
```

A custom set:

```super-ui
{"id":"brief-demo-01","title":"首版需求确认","fields":[{"type":"single","label":"主要平台","options":["桌面","手机"],"required":true},{"type":"single","label":"操作方式","options":["点击","滑动","拖拽"]},{"type":"art","label":"美术风格"},{"type":"multi","label":"功能","options":["存档","成就","排行榜"]},{"type":"text","label":"其他补充"}]}
```

Schema: `id` is 1–64 characters (letters, digits, `_`, `-`), fresh for every new set; `title` up to 120 characters; `fields` holds 1–12 questions, each with a unique `label` (≤96 characters), a `type` and an optional `required` (default `false`). `single` and `multi` need 2–12 distinct options (≤80 characters each). `text` is a multiline answer up to 1200 characters. `art` uses three built-in illustrations. At least one answer is required; unanswered questions are reported as *Undecided*.

## Limits

- While the agent is busy, picks are delivered as steer and read at its next step; a model call already in flight is not rewritten. *Submitted* means the session accepted the message, not that the agent understood or acted on it.
- Only a click sends; state lives in memory and resets on reload.
- The composer is never read or changed; the plugin touches no disk, history or network. Submissions become ordinary user messages in the session — never type passwords or keys. This is not an approval or credential mechanism.
- Not supported: forwarding to subagents, external images, hidden commands, automatic submission.
- If you only see code, the plugin is disabled, its client did not load, or the fence language is not `super-ui`.

## Development

Node.js 22.8 or newer, no runtime dependencies. After editing `src/`, run `node build.mjs`, then `node build.mjs --check`, `node --check client.js` and `npm test`. Commit the generated `client.js`.

## License

[MIT](LICENSE). The three illustrations are original vector art released under the same license. DeepSeek Harness is an independent project; Super UI is not an official DeepSeek product.
