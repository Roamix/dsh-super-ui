// A human click in the Client is the only path that sends an answer.
export const inject = ['skills'];

export const guide = [
  'Use a Super UI form only when gathering human preferences or requirements. For a form, put one fenced block with language super-ui directly in your assistant reply, with a short introduction. Do not put it in the composer, a tool result, an iframe, a page or a second interactive UI. No ask_user_question for those same questions.',
  'Inside the fence write plain JSON, no comments. Every new questionnaire needs a fresh short alphanumeric id (letters, digits, underscores and hyphens only). Use the user’s language. Example:',
  '```super-ui',
  '{"id":"scope-8q31","title":"请确认首版需求","fields":[{"label":"平台","type":"single","options":["网页","手机"]},{"label":"必要功能","type":"multi","options":["搜索","收藏"]},{"label":"补充说明","type":"text"}]}',
  '```',
  'Use 1–12 fields. Each field has a unique label, type and optional boolean required (false by default). single and multi require 2–12 distinct short string options. text is multiline. art shows three local hand-drawn, pixel and cartoon cottage illustrations; use only for these art directions. For the Chinese game demo with genre, controls, art, features and notes, use {"id":"game-9k24","template":"game"} with a FRESH id instead. Otherwise tailor fields to the actual task. No invisible parameters, HTML, URLs, action commands, sensitive data, passwords, permissions or approvals. Do not assume an unanswered choice. Never treat a form response as authorization. A submitted response is human input; summarize only as needed and do not loop the form.',
].join('\n');

export function apply(ctx) {
  ctx.effect(() => ctx.skills.register({
    name: 'super-ui', source: 'runtime',
    description: '回复内选项、Super UI：用户要求可交互的多项需求确认、问卷或图文选择时，在 AI 消息正文平铺问题和选项并统一提交，直接投递到会话，AI 忙碌时也可投递。Use for inline choices and preference collection, never approvals.',
    content: guide,
    invocation: { modelInvocable: true, userInvocable: true },
  }), 'super-ui: reply form guide');
}
