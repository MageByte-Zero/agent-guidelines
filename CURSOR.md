# Cursor 使用说明（AI 协作行为准则）

本目录已包含 Cursor 项目规则：

```
.cursor/rules/agent-guidelines.mdc
```

## 安装

**方式一：直接使用（推荐）**

把 `.cursor/rules/agent-guidelines.mdc` 复制到你的项目 `.cursor/rules/` 目录：

```bash
# 在任意项目根目录执行
mkdir -p .cursor/rules
cp /path/to/agent-guidelines/.cursor/rules/agent-guidelines.mdc .cursor/rules/
```

Cursor 会在该项目中自动应用这套准则（`alwaysApply: true`，覆盖 `.md/.java/.go/.py/.ts/.vue/.yaml/.sql/.sh` 等文件）。

**方式二：合并进现有规则**

若你已有 `.cursor/rules/` 下的其他规则，直接把本 `.mdc` 文件放入即可，Cursor 会同时加载多条规则。

## 与 Claude Code / Codex 的关系

| 工具 | 推荐文件 | 用途 |
|---|---|---|
| Claude Code | `CLAUDE.md` | 项目级说明（见同级 `CLAUDE.md`） |
| Codex / 通用 Agent | `AGENTS.md` | 更直接的执行规则与禁止事项（见同级 `AGENTS.md`） |
| Cursor | `.cursor/rules/agent-guidelines.mdc` | 自动应用的项目规则（本文件） |

三套文件内容一致，只是面向的工具与格式不同。更新准则时，建议同步修改三处，避免漂移。

## 定制

可在 `.mdc` 的 `globs` 中增删适配的文件类型，或在 `description` 中调整触发说明。其余行为约束与 `CLAUDE.md` / `AGENTS.md` 保持同源。
