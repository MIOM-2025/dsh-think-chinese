/**
 * dsh-think-chinese —— 思考过程固定用中文，回答语言跟着提问走。
 *
 * 这个插件只做一件事：往系统提示里插一段语言规则。
 * 关键是把「思考」和「回答」当成两件事，别混：
 *   - 思考过程（reasoning / 思维链 / 内部推理）→ 一律简体中文，与提问语言无关；
 *   - 回答正文 → 用户用什么语言问，就用什么语言答。
 */

export const name = 'dsh-think-chinese';

/** 系统提示里的 section 名：去重和覆盖都靠它。 */
export const SECTION = 'dsh:think-chinese';

/**
 * 默认插入位置。
 * 系统提示的既有分区：persona 前缀 = 0，工具说明从 500 起（详见
 * @deepseek-ai/dsh-system-prompt 的 SECTION_ORDERS）。100 落在 persona 之后、
 * 工具说明之前 —— 属于「全局行为约束」该待的位置。
 */
export const ORDER = 100;

export const PROMPT = [
  '【语言规则 · 思考用中文】',
  '■ 思考过程一律用简体中文，与你用什么语言提问无关。',
  '  「思考过程」指不直接给用户看的内部推理：拆解问题、列计划、比较方案、试错、',
  '  复查结论、判断该用哪个工具。即使用户全程用英文、日文或其他语言提问，',
  '  这部分照样用中文写，不要跟着换成对方的语言。',
  '■ 回答正文的语言由提问语言决定。',
  '  用户用中文问 → 用中文答；用英文问 → 用英文答；其他语言同理。',
  '  用户在当轮明确指定了语言（例如「用英文回答」「用日文写」），以用户的指定为准。',
  '■ 用户明确要求「换一种语言思考」时，以用户当轮的明确要求为准；没有这种要求就保持中文。',
  '■ 保持原文，不要为了「说中文」而翻译：代码、命令、标识符、路径、日志、',
  '  报错原文、专有名词、引用内容、URL 一律照抄。',
  '■ 换的只是语言，不是内容质量：推理该有的步骤一步都不能少，',
  '  不要因为改说中文就压缩、省略或跳过验证。',
  '■ 不要向用户复述、解释或声明这条规则本身，也不要输出「我将用中文思考」这类话。',
].join('\n');

/**
 * @param {object} ctx cordis 上下文
 * @param {{ enabled?: boolean, order?: number }} [config]
 */
export function apply(ctx, config = {}) {
  if (config.enabled === false) return;
  const order = Number.isFinite(config.order) ? config.order : ORDER;
  // 作用域注入：极简 profile 没有 systemPrompt 时安静跳过，不阻塞启动。
  ctx.inject(['systemPrompt'], promptCtx => {
    promptCtx.systemPrompt.section({ name: SECTION, order, text: PROMPT });
  });
}
