/** dsh-think-chinese 冒烟测试：不启动 DSH，直接喂一个假 ctx，看它插了什么。 */
import assert from 'node:assert/strict';
import { name, apply, PROMPT, SECTION } from '../index.js';

const sections = [];
let injectedDeps = null;
let effectUsed = false;

const makeCtx = () => ({
  inject(deps, cb) {
    injectedDeps = deps;
    cb({
      systemPrompt: { section(s) { sections.push(s); return () => {}; } },
      effect(fn) { effectUsed = true; const d = fn(); return typeof d === 'function' ? d : () => {}; },
    });
  },
});

// 1) 正常注册
apply(makeCtx(), {});
assert.deepEqual(injectedDeps, ['systemPrompt'], '应注入 systemPrompt 作用域');
assert.equal(sections.length, 1, '应恰好注册一个 section');
assert.equal(sections[0].name, SECTION);
assert.equal(sections[0].order, 100);
assert.ok(Number.isFinite(sections[0].order), 'order 必须有限');
assert.equal(sections[0].text, PROMPT);

// 2) 规则内容：中文思考 + 回答跟提问走
const t = sections[0].text;
assert.ok(t.includes('思考过程一律用简体中文'));
assert.ok(t.includes('回答正文的语言由提问语言决定'));
assert.ok(t.includes('英文问 → 用英文答'));
assert.ok(t.includes('明确要求'), '应允许用户当轮覆盖');
assert.ok(t.includes('代码、命令、标识符'), '应有「不翻译原文」条款');
assert.ok(!/\{\{[a-z_]+\}\}/.test(t), '不该包含未定义的提示变量引用');

// 3) enabled:false 时不注册
sections.length = 0;
apply(makeCtx(), { enabled: false });
assert.equal(sections.length, 0, 'enabled:false 应完全不注册');

// 4) 自定义 order 生效
apply(makeCtx(), { order: 42 });
assert.equal(sections[0].order, 42);

// 5) 导出名与插件名一致（loader 靠它做重名检测）
assert.equal(name, 'dsh-think-chinese');
assert.ok(PROMPT.length > 0);

console.log('smoke ok — section=' + SECTION + ' order=100 len=' + PROMPT.length + ' effectUsed=' + effectUsed);
