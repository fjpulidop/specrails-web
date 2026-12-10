<!-- guide-revision: mission-first-v1 -->

# 了解 Specrails

Specrails 是一个本地工作空间，可将软件想法转化为明确的规格、协调的实现以及可审查的交付。建议从任务对话开始；当你想整理待办列表和执行通道时，再使用 Board。

## 首次使用流程

1. 安装应用并登录一个 AI 提供商。
2. 试用[示例项目](/docs/getting-started-try-the-sample-project)，或添加你自己的项目及其仓库。
3. 打开一个任务并描述问题。智能体会先与你商定一个 [intent](/docs/missions-intent-mode)，然后才编写规格。
4. 与智能体一起探索这项改动，或把规格交给某个 rail 执行并查看其证据。
5. 在接受每个受影响仓库的交付之前，先逐一审查。

任务除了实现之外，还可以进行探索、查看文件、操作浏览器以及监控进程。规格记录必须改变什么；循环定义工作如何推进。这是两个独立的决定。

## 各部分在哪里运行

Specrails 是一个应用。Desktop 内置了它的引擎 **Specrails Core**：添加项目时，Desktop 使用 Core 准备你的提供商所需的工作流文件；内置的 Implement 循环借助 Core 规划、开发、验证并审查改动，再把结果交回 Desktop。其余部分都由 Desktop 负责：任务、Board、worktree、提交、pull request 和历史记录。

Desktop 和 Core 通过你安装并登录的编码 CLI（Claude Code、Codex CLI、Gemini CLI 或 Kimi Code）工作，或者通过你连接的本地 OpenAI 兼容引擎工作。项目历史保存在本地，并不意味着模型调用也留在你的电脑上：提供商调用和已配置的集成可能会发送上下文并产生费用。

## Core 已内置于 Desktop

Core 不是独立的产品。你无需安装它、无需在终端中运行它，也无需把它加入你的仓库。Desktop 内置经过测试的版本；在 **Desktop 设置 → 更新 → Specrails Core** 中可以查看正在使用的版本，并将 Core 更新应用到所有项目。参见[更新](/docs/settings-updates)。

本指南说明当前的产品工作流程。如果找不到某个控件，请检查已安装的版本和[发行说明](https://github.com/fjpulidop/specrails-desktop/releases)。

继续阅读[安装](/docs/getting-started-installing-and-first-run)或[第一个任务](/docs/missions-first-mission)。
