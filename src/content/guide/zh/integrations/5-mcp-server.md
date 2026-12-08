<!-- guide-revision: mission-first-v1 -->

# 为智能体提供了解项目的工具

Specrails MCP 提供结构化的工具，涵盖项目上下文、spec、rail、loop、交付和观测。任务智能体用它们基于已记录的状态来操作应用；Claude Code 或 Codex 等外部助手也可以用它们从应用外部驱动 Specrails。

## 连接 Claude Code 或 Codex

Specrails MCP 默认开启。打开 **设置 → MCP**，点击 Claude Code 或 Codex 旁边的 **连接**，或者在终端里运行一条命令：

```bash
specrails-desktop mcp connect --client claude   # 或 codex
```

Specrails 会把自己加入客户端自己的配置，先备份该文件，不写入任何访问令牌，并立即检查连接。重复运行也没有问题。之后开启新的 Claude Code 或 Codex 会话。如果你想自己运行，**复制命令** 会给出客户端自己的命令。其他助手请使用 **复制配置**。

`specrails-desktop mcp status` 会显示哪些客户端已安装并已连接。如果有什么不正常，运行 `specrails-desktop mcp doctor`。它会检查应用、访问令牌文件、桥接程序及运行它的 Node、每个客户端的配置项以及一次真实连接，并给出每个问题的解决办法。它不会修改任何东西。升级 Node 之后，如果助手找不到 Specrails 了，再点一次 **连接** 即可。

## 决定助手可以做什么

**设置 → MCP** 把已连接的助手置于四个权限层级之下。**读取** 始终开启；**写入**、**启动 AI**（启动会花钱的 rail 和运行）以及 **破坏性操作** 默认开启，你可以关闭其中任意一个。需要已关闭层级的调用会被拒绝，并在消息中说明是哪一层级。这些层级只约束外部助手；任务智能体有它自己的权限级别。

**花费前先询问**（在同一面板中）是一个金额：超过它时，助手在开始付费工作之前必须先询问你；合并、pull request 和删除操作则始终会询问。开启 **精简版 MCP 工具**（默认开启）时，助手会得到一组精简的 15 个工具，例如 `specrails_overview`、`specrails_inbox`、`specrails_specs`、`specrails_rails`、`specrails_runs` 和 `specrails_wait`，并附带建议的下一步，且以你的语言回答。Specrails 自己的任务始终使用这组工具。

每个决定都会以一个简短菜单的形式呈现给你，推荐的选项排在最前面。在任何不可逆的操作或超过你上限的付费工作之前，助手会先展示预览并询问你；你的同意只适用于那一个具体操作。MCP 服务器运行在应用内部，只在你的电脑上监听，因此 Specrails 必须保持运行；关闭窗口后它会继续在托盘中运行。

## 仅供智能体：连接你的客户端

当有人请智能体进行连接时，请阅读 [专门的 MCP 连接手册](https://specrails.dev/for-agents/mcp.md)。它涵盖一条命令完成连接、为 Claude Code 和 Codex 手动注册、验证以及故障排查。网页版是纯 Markdown，不需要 JavaScript。

保持 Specrails 运行。客户端配置中不应包含任何令牌。仅完成注册并不能证明已连接：请完成 `initialize`、`tools/list` 和一次只读调用，例如带 `{"action":"app"}` 的 `specrails_overview`。

## 让引用保持明确的范围

逻辑项目拥有自己的待办列表。仓库标识符选择各个代码根目录，而一个 spec 或协同执行可以指定多个仓库。两个仓库中的相同文件路径并不是同一个引用。

多仓库实现请优先使用协同的 rail 和 loop 工具。旧的直接启动 job 的方式仍仅限主仓库，并且在多仓库项目中需要明确选择；它不是修改任意次要仓库的捷径。

## 驱动 Intent

智能体可以通过 MCP 完成整个 Intent。`intent_start` 会把它的消息作为第一个回合发送。`intent_add_repository` 为 Intent 添加一个仓库，`intent_launch_order` 记录各仓库 PR 之间的顺序。`intent_hand_off` 和 `intent_relaunch` 接受 `options.verifyInCi`，在此处无法运行某项检查时把验证交给 CI。**交给 Rail** 的预览会列出没有任何检查的仓库。

## 检查工具结果

工具可用并不能证明操作已经成功。请阅读结构化的错误和返回的标识符。请使用当前的项目清单，而不是从旧对话中猜测 ID、路径或 loop 能力。

在无法使用原生投递时，当前任务的连接可以在工具之间的安全边界投递经明确提升的 [调整方向消息](/docs/missions-steering-and-receipts)。这不会打断已在进行中的操作。
