<img src="assets/icon.png" width="96" height="96" alt="Jboo">

# 给编码 Agent 用的 Jboo Skill

[English](README.md) · 简体中文

[Jboo](https://jboo.ca/zh/) 是网页应用和网页游戏的家。这个仓库放的是 Jboo 给开发者发布的 Skill。装上它，编码 Agent 就能：

- 读你的项目，告诉你适合接入哪些 Jboo 功能，每一项基于哪些文件。这一步不改动任何东西；
- 用你项目自己的框架，把你选中的功能一个一个做出来，并跑完每一项的检查清单。能做的功能从在“发现”里上架、用 Jboo 登录、好友邀请，到云存档、成就、个人主页小组件、通知、Webhook 和 WebMCP 工具。

用中文或英文提都可以。你用什么语言，它就用什么语言回答；说中文时，控制台里的按钮也按中文界面的名字说。

## 安装

在应用的代码仓库里运行其中一条，然后新开一个会话。

| 使用 | 命令 |
| --- | --- |
| 任意编码 Agent | `npx skills add jboo-ai/skills` |
| Claude Code | `/plugin install jboo --marketplace jboo-ai/skills` |
| Codex | 先运行 `codex plugin marketplace add jboo-ai/skills`，再运行 `codex plugin add jboo@jboo` |
| Gemini CLI | `gemini extensions install https://github.com/jboo-ai/skills` |
| Antigravity | `agy plugin install https://github.com/jboo-ai/skills` |
| GitHub CLI 2.90 或更高版本 | `gh skill install jboo-ai/skills jboo-integration` |

第一条需要 Node.js 22.20 或更高版本。它会问你用哪些 Agent，Cursor、GitHub Copilot、OpenCode、Windsurf 和 Cline 都可以选。在 Claude 网页版或桌面应用里，打开[插件页](https://claude.ai/customize/plugins)，选择 **Add → Add marketplace**，填 `jboo-ai/skills`，再添加 **Jboo**。

## 试一试

- “这个应用放到 Jboo 上能做什么？看看代码，告诉我哪些值得接入。”
- “帮我准备好，把这个应用上架到 Jboo。它的网址是 https://my-app.example 。”
- “用户在 Jboo 里打开这个应用时，直接就是登录状态。应用 ID 是 my-app。”
- “让玩家能邀请 Jboo 好友进房间。”

前两句不需要 Jboo 账号。要做需要识别用户的功能，先在[开发者控制台](https://app.jboo.ca/developers)里新建应用，复制它的应用 ID。

## 它在你的电脑上做什么

Skill 是一些文字，加上两个没有依赖的 Node.js 脚本，任务需要时由 Agent 运行：

- `check-listing.mjs` 只请求你给它的应用网址。
- `dev-jboo.mjs` 在测试你的服务器时，在 `127.0.0.1` 上充当 Jboo。它一直运行到被停掉为止，自己不发出请求。

Agent 可能会读 `jboo.ca` 和 `app.jboo.ca` 上 Jboo 的公开文档。你同意的话，它可以从那里取一个文件 `jboo-server.mjs` 放进你的服务器，放之前会核对 SHA-256。你项目里的内容不会发给 Jboo。它写的代码在应用运行时会发送什么，每项任务结束时都会列出来。

只有部分功能需要服务端密钥。密钥放在你服务器的环境变量里：Skill 要求 Agent 不向你索要，也不打印出来。

## 更新和移除

| 使用 | 更新 | 移除 |
| --- | --- | --- |
| 任意编码 Agent | `npx skills update jboo-integration` | `npx skills remove jboo-integration` |
| Claude Code | `claude plugin update jboo@jboo` | `claude plugin uninstall jboo@jboo` |
| Codex | 先运行 `codex plugin marketplace upgrade jboo`，再运行 `codex plugin add jboo@jboo` | `codex plugin remove jboo@jboo` |
| Gemini CLI | `gemini extensions update jboo` | `gemini extensions uninstall jboo` |
| Antigravity | 重新运行安装命令 | `agy plugin uninstall jboo` |
| GitHub CLI | `gh skill update jboo-integration` | 删除 Skill 的文件夹 |
| Claude 网页版或桌面应用 | 新版本会自动更新 | 插件菜单里的 **Remove** |

## 帮助

文档：[Jboo Skill](https://jboo.ca/zh/docs/skill/)和[全部开发者文档](https://jboo.ca/zh/docs/)。有问题或发现了错误，请[提一个 issue](https://github.com/jboo-ai/skills/issues)，中英文都可以。不要写进密钥、令牌和别人的资料。

这个仓库由脚本从 Jboo 文档的源文件生成，提到这里的 pull request 会被覆盖，请改为提 issue。

## 许可证

Copyright 2026 Jboo，采用 [Apache License 2.0](LICENSE)。许可证不包括 Jboo 的名称和图标。
