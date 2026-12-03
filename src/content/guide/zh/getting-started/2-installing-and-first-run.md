<!-- guide-revision: mission-first-v1 -->

# 安装并连接提供商

在让智能体开始工作之前，先安装 Specrails、检查其前置条件，并登录你打算使用的提供商。

## 选择应用

从[下载页面](/download)获取适合你电脑的安装程序，该页面列出了发布在 [GitHub Releases](https://github.com/fjpulidop/specrails-desktop/releases/latest) 上的安装程序。请查看该版本的构件和要求：原生版本面向 macOS Apple Silicon 以及 Windows x64/ARM64。提供某个安装程序，并不表示每项平台功能的行为都完全相同。

npm 发行版在浏览器中提供 Specrails，需要 Node.js 20.19+、Git 以及一个已认证的提供商 CLI：

```sh
npm install -g specrails-desktop
specrails-desktop start
```

打开 `http://127.0.0.1:4200`。这种方式不会安装原生应用，也不会启用独立的原生任务窗口。请避免在同一端口上同时运行两种发行版。

无论哪种方式，Desktop 都是你唯一需要安装的 Specrails 软件。原生应用内置了引擎 Specrails Core；npm 发行版会在准备项目时自行下载匹配的 Core 版本。

## 完成设置

使用提供商自己的 CLI 安装并认证至少一个受支持的提供商。在 Specrails 中检查提供商是否可用，然后添加你的项目。之后 Desktop 会使用 Core 在你的仓库中准备工作流文件：无需单独安装 Core 包或运行命令，Core 也不包含模型订阅。

如果设置报告缺少运行时或有待完成的更新，请先在 Desktop 中解决该状态，再启动实现。**Desktop 设置 → 更新 → Specrails Core** 会显示正在使用的 Core 版本，并在更新中断后提供 **完成更新**；不要尝试手动安装 Core。请保留报告的错误：空白视图并不能证明你的项目已被删除。

下一步：[添加你的项目](/docs/getting-started-adding-your-first-project)。
