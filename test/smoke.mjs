/** dsh-think-chinese 冒烟测试：不启动 DSH，直接喂假 ctx，看它插了什么。 */
import assert from 'node:assert/strict';
import { name, apply, PROMPT, REMINDER, SECTION, CONTEXT_NAME } from '../index.js';

const makeCtx = () => {
  const sections = [];
  const contexts = [];
  const deps = [];
  return {
    sections, contexts, deps,
    inject(d, cb) {
      deps.push(d);
      cb({
        systemPrompt: {
          section(s) { sections.push(s); return () => {}; },
          context(c) { contexts.push(c); return () => {}; },
        },
        effect(fn) { const d = fn(); return typeof d === 'function' ? d : () => {}; },
      });
    },
  };
};

// 1) 双保险都注册上了
const a = makeCtx();
apply(a, {});
assert.deepEqual(a.deps[0], ['systemPrompt']);
assert.equal(a.sections.length, 1, '应注册一个系统提示 section');
assert.equal(a.sections[0].name, SECTION);
assert.equal(a.sections[0].order, -900, '应排在极靠前');
assert.equal(a.contexts.length, 1, '应注册一条运行时上下文');
assert.equal(a.contexts[0].name, CONTEXT_NAME);
assert.equal(a.contexts[0].order, 1, '运行时上下文应排最前');

// 2) 规则内容
const t = a.sections[0].text;
assert.ok(t.includes('思考过程一律用简体中文'));
assert.ok(t.includes('回答正文的语言由提问语言决定'));
assert.ok(t.includes('除下列内容外'), '应说明例外');
assert.ok(a.contexts[0].text.includes('必须全程用简体中文书写'));
assert.ok(!/\{\{[a-z_]+\}\}/.test(t + REMINDER), '不该含未定义的提示变量');

// 3) 开关
const b = makeCtx();
apply(b, { enabled: false });
assert.equal(b.sections.length + b.contexts.length, 0, 'enabled:false 应完全不注册');

const c = makeCtx();
apply(c, { reminder: false });
assert.equal(c.sections.length, 1);
assert.equal(c.contexts.length, 0, 'reminder:false 只留系统提示');

// 4) 自定义位置
const d = makeCtx();
apply(d, { order: 42, contextOrder: 77 });
assert.equal(d.sections[0].order, 42);
assert.equal(d.contexts[0].order, 77);

assert.equal(name, 'dsh-think-chinese');
console.log('smoke ok — section=' + SECTION + '(' + a.sections[0].order + ') context=' + CONTEXT_NAME + '(' + a.contexts[0].order + ')');
