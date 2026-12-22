<img src="assets/icon.png" width="96" height="96" alt="Jboo">

# The Jboo skill for coding agents

English · [简体中文](README.zh-CN.md)

[Jboo](https://jboo.ca) is a home for web apps and web games. This repository holds the skill Jboo publishes for developers. With it, a coding agent can:

- read your project and tell you which Jboo features suit it, with the files each one builds on. This changes nothing;
- build the features you choose, one at a time, in your project's own framework, and run each one's checklist. They range from the listing in Discover, Sign in with Jboo and friend invites to cloud saves, achievements, profile widgets, notifications, webhooks and WebMCP tools.

Ask in English or in Chinese. It answers in the language you use, and in Chinese it calls the console's buttons what the Chinese console calls them.

## Install

Run one of these in your app's repository, then start a new session.

| With | Command |
| --- | --- |
| Any coding agent | `npx skills add jboo-ai/skills` |
| Claude Code | `/plugin install jboo --marketplace jboo-ai/skills` |
| Codex | `codex plugin marketplace add jboo-ai/skills`, then `codex plugin add jboo@jboo` |
| Gemini CLI | `gemini extensions install https://github.com/jboo-ai/skills` |
| Antigravity | `agy plugin install https://github.com/jboo-ai/skills` |
| GitHub CLI 2.90 or later | `gh skill install jboo-ai/skills jboo-integration` |

The first needs Node.js 22.20 or later. It asks which agents you use, among them Cursor, GitHub Copilot, OpenCode, Windsurf and Cline. In Claude on the web or the desktop app, open [the plugins page](https://claude.ai/customize/plugins), choose **Add → Add marketplace**, enter `jboo-ai/skills` and add **Jboo**.

## Try it

- "What could this app do on Jboo? Look at the code and tell me what is worth connecting."
- "Get this app ready to be listed on Jboo. It runs at https://my-app.example."
- "Sign people in when they open this app in Jboo. Its App ID is my-app."
- "Let players invite their Jboo friends into a room."

The first two need no Jboo account. To build a feature that identifies people, create the app in the [developer console](https://app.jboo.ca/developers) and copy its App ID.

## What it does on your machine

The skill is text, and two Node.js scripts without dependencies that the agent runs when a task calls for them:

- `check-listing.mjs` requests the address of your app that you give it, and nothing else.
- `dev-jboo.mjs` stands in for Jboo on `127.0.0.1` while your server is tested. It runs until it is stopped and makes no requests.

The agent may read Jboo's public documentation at `jboo.ca` and `app.jboo.ca`. If you agree, it can add one file from there to your server, `jboo-server.mjs`, after checking its SHA-256. Nothing from your project is sent to Jboo. What the code it writes sends when your app runs is listed at the end of each task.

A secret key is needed only for some features. It belongs in your server's environment: the skill tells the agent never to ask for it or print it.

## Update and remove

| With | Update | Remove |
| --- | --- | --- |
| Any coding agent | `npx skills update jboo-integration` | `npx skills remove jboo-integration` |
| Claude Code | `claude plugin update jboo@jboo` | `claude plugin uninstall jboo@jboo` |
| Codex | `codex plugin marketplace upgrade jboo`, then `codex plugin add jboo@jboo` | `codex plugin remove jboo@jboo` |
| Gemini CLI | `gemini extensions update jboo` | `gemini extensions uninstall jboo` |
| Antigravity | The install command again | `agy plugin uninstall jboo` |
| GitHub CLI | `gh skill update jboo-integration` | Delete the skill's folder |
| Claude on the web or the desktop app | New versions arrive on their own | **Remove**, in the plugin's menu |

## Help

Documentation: [the Jboo skill](https://jboo.ca/docs/skill/) and [everything for developers](https://jboo.ca/docs/). For a question or a fault, [open an issue](https://github.com/jboo-ai/skills/issues). Leave keys, tokens and people's data out of it.

This repository is written by a script from the source of Jboo's own documentation, so a pull request here would be overwritten. Please open an issue instead.

## License

Copyright 2026 Jboo, under the [Apache License 2.0](LICENSE). The license does not cover the Jboo name and icon.
