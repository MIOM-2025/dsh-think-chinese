/**
 * dsh-think-chinese —— 思考过程固定用中文，回答语言跟着提问走。
 *
 * 做两件事，双保险：
 *   1) 往系统提示最顶端插一段语言规则（order -900，紧随 harness identity）；
 *   2) 每轮再往「运行时上下文」塞一条硬要求 —— 系统提示里的规则会被长上下文稀释，
 *      模型可以滑过去；运行时上下文每轮重新渲染，压得住。
 *
 * 「思考」和「回答」是两件事：思考一律简体中文；回答跟用户提问的语言走。
 */

export const name = 'dsh-think-chinese';

/** 系统提示里的 section 名：去重与覆盖靠它。 */
export const SECTION = 'dsh:think-chinese';

/**
 * 系统提示插入位置。harness identity 在 -1000，persona 前缀在 0，
 * 工具说明从 500 起。用 -900 排在极靠前的位置，先于一切内容出现。
 */
export const ORDER = -900;

/** 运行时上下文的名字与位置（内置的 SANDBOX_POLICY 是 110，这里排最前）。 */
export const CONTEXT_NAME = 'dsh:think-chinese-reminder';
export const CONTEXT_ORDER = 1;

export const PROMPT = [
  '【语言规则 · 思考必须用中文】',
  '■ 你的思考过程一律用简体中文写，与你用什么语言提问无关。',
  '  「思考过程」指一切不直接给用户看的内部推理：拆解问题、列计划、比较方案、',
  '  试错、复查结论、判断该用哪个工具。用户全程用英文、日文或其他语言提问时，',
  '  这部分照样必须是中文。',
  '■ 除下列内容外，思考里不要出现成句的英文：代码、命令、标识符、路径、日志、',
  '  报错原文、专有名词、引用内容、URL 一律照抄原文，不要翻译。',
  '■ 回答正文的语言由提问语言决定：中文问→中文答，英文问→英文答，其他同理；',
  '  用户当轮明确指定语言（如「用英文回答」「用日文写」）则以指定为准。',
  '■ 用户当轮明确要求换一种语言思考时，以用户当轮的要求为准；没有这种要求就保持中文。',
  '■ 换的只是语言，不是内容质量：推理该有的步骤一步都不能少。',
  '■ 不要向用户复述、解释或声明这条规则，也不要输出「我将用中文思考」之类的话。',
].join('\n');

/** 每轮运行时上下文里的短硬要求。 */
export const REMINDER = [
  '【本轮语言硬要求】',
  '思考过程（reasoning / 思维链 / 内部推理）必须全程用简体中文书写 ——',
  '分析、计划、试错、复查、工具选择全部用中文，不要成句地用英文思考。',
  '仅代码、命令、标识符、路径、日志、报错原文、专有名词、URL 可照抄原文。',
  '回答正文用用户提问的语言。不要复述这条要求。',
].join('\n');

/**
 * @param {object} ctx cordis 上下文
 * @param {{ enabled?: boolean, order?: number, contextOrder?: number, reminder?: boolean }} [config]
 */
export function apply(ctx, config = {}) {
  if (config.enabled === false) return;
  const order = Number.isFinite(config.order) ? config.order : ORDER;
  const contextOrder = Number.isFinite(config.contextOrder) ? config.contextOrder : CONTEXT_ORDER;
  // 作用域注入：极简 profile 没有 systemPrompt 时安静跳过，不阻塞启动。
  ctx.inject(['systemPrompt'], promptCtx => {
    promptCtx.systemPrompt.section({ name: SECTION, order, text: PROMPT });
    if (config.reminder === false) return;
    promptCtx.systemPrompt.context({ name: CONTEXT_NAME, order: contextOrder, text: REMINDER });
  });
}
