# 用中文答复开发者

怎么做仍按 `SKILL.md`、`analyze.md` 和各模块的文件。这一份只管中文：哪些词保持原文，控制台的按钮叫什么，报告用什么标题，给哪个文档链接，应用页面的中英文怎么准备。

## 关联账号

自带登录系统的应用接入时，必须支持用 Jboo 登录和关联原账号。首次打开可以点**继续**，以后直接进入。**我在这里已经有账号**要通过原站验证，再展示要保留的资料并确认。只允许把没有其他登录方式的临时号并入原账号。正式账号冲突找网站客服。用网站自己的私有记录核对两个入口，测试断开、重连和迟到通知。无账号应用使用任一合格功能即可。

没分享名字时，关联前由 Jboo 显示选账号界面。选账号请求仅限发起它的网站会话使用一次。除完整重定向地址外，还要登记「弹窗登录和 SDK 可用的其他来源」，应用本身和已验证的来源免填。网站只存 Cookie 摘要和会话摘要。私有请求用 `accounts.check(req, readCookie)`，仅在没有授权头时读 Cookie，返回保存的 `sessionHash` 供自动核对。先看 `retry`，为真时返回 503，提示用户暂时无法核对，请稍后重试。为假且 `user` 为空时返回 401。浏览器收到这两种响应都保留会话，隐藏私有内容，允许重新读取。只需要用户号时用 `accounts.user(req)`，未登录或暂时无法核对都返回 `null`。

## 语言

- 对话、报告和操作步骤用简体中文，开发者写繁体就用繁体。按中文的习惯写句子，不要逐句翻译英文文件。
- 代码、命令、文件路径、字段名、scope、事件名、错误码、`owned` 和 `free` 这类取值，都保持原文。
- 模块第一次出现时写中文名并带上 id，例如「云存档（`saves`）」。
- 写进项目的注释、提交说明和界面文字，用项目原来的语言。

| 英文 | 中文 |
| --- | --- |
| app page | 应用页面 |
| Discover、Library | 发现、应用库 |
| launch token、access token | 启动令牌、访问令牌 |
| secret key | 服务端密钥 |
| scope、entitlement | 授权范围、权益 |
| desktop app、web version | 桌面端、网页版 |
| review、reviewer | 审核、审核员 |

申请 `email` 要先在「使用 Jboo 登录」填写用途。用户可跳过或撤回，没收到邮箱也必须能正常使用。服务端定期调用 `server.users(sub).emailSharing()`，收到 `email.revoked` 后停止使用已撤回的邮箱并核对最新状态。

## 控制台里的名字

下面的表由中文界面的文案生成，和界面一字不差。写操作步骤时照抄，放进「」，用 → 连接，例如：打开「接入与 AI」→「密钥」，点「新建密钥」。

- 开发者用的是英文界面时，写英文名。不知道是哪一种，就写中文名，并在第一次出现时用括号带上英文名。
- 英文文件里的 `My apps → YOUR-APP-ID → Integrations & AI → Sign in with Jboo`，中文写成：「我的应用」→ 你的应用 →「接入与 AI」→「使用 Jboo 登录」。
- 表里没有的名字不要自己翻译。到 https://jboo.ca/zh/docs/ 对应的页面里找，加粗的就是界面上的名字；找不到就写英文名，并说明没有查到中文名。

### 控制台首页「我的应用」

| 英文界面 | 中文界面 |
| --- | --- |
| My apps | 我的应用 |
| Add app | 添加应用 |
| Connect an app | 接入应用 |
| I don’t have a URL yet | 先填名称，稍后再加网址 |
| Create draft | 创建草稿 |
| Draft | 草稿 |
| In review | 审核中 |
| Sent back | 已退回 |
| Listed | 已上架 |
| Unlisted | 已下架 |

### 每个应用的菜单

| 英文界面 | 中文界面 |
| --- | --- |
| Overview | 概览 |
| App page | 应用页面 |
| Photos and video | 图片与视频 |
| Testers | 测试员 |
| Integrations & AI | 接入与 AI |
| Announcements | 公告 |
| Data & community | 数据与社区 |
| Site review | 网站审核 |

### 概览

| 英文界面 | 中文界面 |
| --- | --- |
| App address | 应用地址 |
| Add a file | 添加文件 |
| Download verification file | 下载验证文件 |
| Save and verify | 保存并验证 |
| Verify ownership | 验证归属 |
| Versions & settings | 版本与设置 |
| App ID | 应用 ID |
| Web instant play | 网页即开即玩 |
| App links | 应用直达链接 |
| Preview page | 预览应用页 |
| Open in Jboo | 在 Jboo 里打开 |
| Run checks | 开始检查 |
| Submit for review | 提交审核 |
| Withdraw submission | 撤回审核申请 |
| Put revision live | 上线修订 |
| Submit revision for review | 提交审核 |
| Submit revision | 提交修订 |
| Unlist | 下架 |

### 应用页面

| 英文界面 | 中文界面 |
| --- | --- |
| App name | 应用名称 |
| One-line summary | 一句话介绍 |
| Full description | 完整介绍 |
| Category | 分类 |
| Tags | 标签 |
| Draft with AI | 用 AI 起草 |
| Copy prompt | 复制提示词 |
| Paste the AI reply | 粘贴 AI 的回复 |
| Review draft | 预览草稿 |
| Use selected text | 使用所选文案 |
| Undo draft | 撤销草稿 |
| Save app page | 保存应用页 |

### 图片与视频

| 英文界面 | 中文界面 |
| --- | --- |
| Upload icon | 上传图标 |
| Upload cover | 上传封面 |
| Upload screenshots | 上传截图 |
| Upload video | 上传视频 |
| Save media | 保存素材 |

### 测试员

| 英文界面 | 中文界面 |
| --- | --- |
| Open it as | 以谁的身份打开 |
| Yourself, the developer | 你自己（开发者） |
| Someone who has not added it | 还没加入应用库的人 |
| Someone who has it in their library | 应用库里有它的人 |
| Username or email | 用户名或邮箱 |
| Add a tester | 添加测试员 |
| Not in their library | 未加入应用库 |
| In their library | 已在应用库中 |
| Friend testing | 好友测试 |
| Start friend testing | 开始好友测试 |
| Copy beta link | 复制测试链接 |
| Stop friend testing | 停止好友测试 |

### 接入与 AI

| 英文界面 | 中文界面 |
| --- | --- |
| Build with AI | 用 AI 开发 |
| Sign in with Jboo | 使用 Jboo 登录 |
| Secret keys | 密钥 |
| Widgets | 小组件 |
| Achievements and leaderboards | 成就与排行榜 |
| Notifications | 通知 |
| Webhooks | Webhook |
| Redirect addresses | 重定向地址 |
| More origins for pop-up sign-in and the SDK | 弹窗登录和 SDK 可用的其他来源 |
| Room address outside Jboo | Jboo 之外的房间地址 |
| Copy test token | 复制测试令牌 |
| Revoke test token | 撤销测试令牌 |
| New key | 新建密钥 |
| Make the key | 创建密钥 |
| Revoke | 撤销 |
| New widget | 新建小组件 |
| Kind | 类型 |
| Number | 数字 |
| Progress | 进度 |
| List | 列表 |
| Rooms | 房间 |
| Picture | 图片 |
| Leaderboard | 排行榜 |
| Your design | 你的设计 |
| Your page | 你的页面 |
| Key | 键名 |
| New achievement | 新建成就 |
| Unlock only from my server | 只允许从我的服务器解锁 |
| New leaderboard | 新建排行榜 |
| Accept scores only from my server | 只接受来自我的服务器的分数 |
| New topic | 新建通知主题 |
| Banner | 横幅 |
| List only | 仅列表 |
| Send a test | 发送测试 |
| Subscribe to events (optional) | 订阅事件（选填） |
| Signing secret | 签名密钥 |
| Send a test event | 发送测试事件 |
| Recent deliveries | 最近的投递 |

### 公告

| 英文界面 | 中文界面 |
| --- | --- |
| New announcement | 新建公告 |
| Save draft | 保存草稿 |
| Publish | 发布 |
| Show announcements on your website | 在自己的网站展示公告 |

### 网站审核

| 英文界面 | 中文界面 |
| --- | --- |
| Request another review | 再次申请审核 |

### 用户看到的 Jboo

| 英文界面 | 中文界面 |
| --- | --- |
| Discover | 发现 |
| Library | 应用库 |
| Settings | 设置 |
| Open in new tab | 在新标签页中打开 |
| Page options | 页面选项 |

## 模块

| 类别 | 模块 |
| --- | --- |
| 上架 | 新建并发布应用（`listing`）、更新与公告（`updates`） |
| 身份与登录 | 在 Jboo 内识别用户（`launch`）、用 Jboo 登录（`sign-in`） |
| 好友与多人 | 应用直达链接（`links`）、好友与邀请（`invites`）、动态状态（`presence`） |
| 存档与成就 | 云存档（`saves`）、成就与排行榜（`achievements`） |
| 小组件与主题 | 预设小组件（`widget-presets`）、自定义小组件（`widget-design`）、实时小组件（`widget-live`）、主题适配（`theme`） |
| 通知 | 通知（`notifications`） |
| 服务端 | 平台 API（`server-api`）、Webhook（`webhooks`） |
| AI 代理 | WebMCP 工具（`webmcp`） |

## 分析报告

结构和 `analyze.md` 第 5 节一样，标题和列名写成：

| 英文 | 中文 |
| --- | --- |
| How it runs inside Jboo | 在 Jboo 里运行的情况 |
| Check, Result, Where, Fix | 检查项、结果、位置、怎么改 |
| Fine, Problem, Not checked | 没问题、有问题、没检查 |
| Recommended | 推荐接入 |
| Module, What it builds on in your app, Why it fits, What your users get, Work | 模块、基于你应用里的什么、为什么合适、用户得到什么、工作量 |
| Worth considering | 可以考虑 |
| What it would build on, Why it could help, What it needs first | 基于什么、能带来什么、先要有什么 |
| Not a fit now, Why not | 暂不适合、原因 |
| Suggested order | 建议的实现顺序 |
| Your choice | 你来选 |

最后一句写：回复你想要的编号，例如“1、2、4”，或者“推荐的都要”。到现在为止，你的代码没有任何改动。

## 应用页面的中英两份文字

应用页面的标题、一句话介绍和简介按语言分开保存，有 English 和简体中文两份。开发者说了要哪种就写哪种，没说就两种都写，每种一个 JSON，字段名不变：

```json
{"tagline": "一句话，最多 160 个字符", "description": "一到两个短段落"}
```

- 两份说的是同一个应用、同样的事实，但各自写给那种语言的读者看，不要逐句对译。都是纯文本，没有链接和标记。
- 放进去的步骤：打开「应用页面」，先在「应用名称」上方选 English 或简体中文，再点「用 AI 起草」，把这种语言的那份粘贴进去，依次点「预览草稿」「使用所选文案」「保存应用页」。换另一种语言再做一遍。
- 只写一种也可以，另一种语言的读者看到的是 Jboo 的译文。分类、图片和标签只填一次。

## 链接和脚本

- 给开发者看的文档，用中文页面：https://jboo.ca/zh/docs/页面名/，例如 https://jboo.ca/zh/docs/ownership/。页面名和锚点与英文页面相同。你自己查资料时读 https://jboo.ca/zh/docs/页面名.md，全部中文页面列在 https://jboo.ca/zh/llms.txt。
- 控制台中英文是同一个地址：https://app.jboo.ca/developers。
- 两个脚本加上 `--lang zh` 就输出中文，不写时跟随电脑的语言。`--json` 的字段名和状态值不变，只有 `message` 换成中文。
