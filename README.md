# dsh-think-chinese

让 DSH 的**思考过程一律用简体中文**；**回答语言跟着用户提问的语言走**。

两件事分开管：

| | 由什么决定 |
| --- | --- |
| 思考过程（reasoning / 思维链 / 内部推理） | 永远简体中文，跟提问语言无关 |
| 回答正文 | 用户用什么语言问，就用什么语言答 |

用户当轮明确指定语言（「用英文回答」「用日文写」），以用户指定为准；
用户明确要求换语言思考时，也以当轮要求为准。

## 装

```bash
# 1) 从 GitHub 装
dsh plugin --profile web add github:MIOM-2025/dsh-think-chinese

# 2) 或者本地目录装（改代码方便）
git clone https://github.com/MIOM-2025/dsh-think-chinese ~/dsh-think-chinese
dsh plugin --profile web add link:~/dsh-think-chinese
```

装完验一下：

```bash
dsh --profile web --dump-config | grep -A4 think-chinese   # 能看到条目就说明挂上了
```

**改完要重启 DSH 才生效**（它走的是启动时装配的系统提示）。

## 它怎么工作

只做一件事：往系统提示里插一个 section。

```js
ctx.inject(['systemPrompt'], promptCtx => {
  promptCtx.systemPrompt.section({ name: 'dsh:think-chinese', order: 100, text: PROMPT });
});
```

`order: 100` 落在 **persona 前缀（0）之后、工具说明（500）之前** ——
全局行为约束该待的位置。想调位置就改 `cordis.patch.yml` 里的 `order`。

规则里刻意写了几条防呆：

- 不翻译原文：代码、命令、路径、日志、报错、专有名词、URL 一律照抄；
- 换语言不降质：推理步骤一步都不能少，不许因为改说中文就压缩或跳过验证；
- 不许念叨规则本身：不要输出「我将用中文思考」这类话；
- 明确覆盖：用户当轮点名要别的语言，就听用户的。

## 配置

`cordis.patch.yml`：

```yaml
- insert:
    - id: think-chinese
      name: dsh-think-chinese
      config:
        enabled: true
        order: 100
```

| 键 | 默认 | 说明 |
| --- | --- | --- |
| `enabled` | `true` | 置 `false` 则完全不注册，等于临时关掉 |
| `order` | `100` | 系统提示里的插入位置 |

## 测试

```bash
npm test        # 或 node test/smoke.mjs
```

冒烟测试不启动 DSH，直接喂一个假 ctx，检查 section 名、order、规则文案、
`enabled:false` 与自定义 order 的行为。

## 卸载

```bash
dsh plugin --profile web remove dsh-think-chinese
```

## License

MIT
