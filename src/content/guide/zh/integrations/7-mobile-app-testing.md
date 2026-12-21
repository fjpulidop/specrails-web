<!-- guide-revision: mission-first-v1 -->

# Tapflow

Tapflow 把 iOS 模拟器和 Android 模拟器的画面串流到 Specrails 中。开启它后，构建 Spec 的代理可以在设备上运行它构建的应用以及它自己的测试。**安装** 会运行 Tapflow 的设置程序，它可能会要求输入你的密码并安装 Android SDK。然后在测试时选择 **开启 Tapflow**，结束后选择 **关闭 Tapflow**；设备会在需要时启动。它需要 Apple Silicon 的 macOS。

## 插件目录

| 插件 | 范围 | 作用 |
| --- | --- | --- |
| **Headroom AI** | 整个 Specrails | 通过一个节省 token 的本地代理发送 Claude 和 Codex 的请求 |
| **Tapflow** | 整个 Specrails | 运行 iPhone 模拟器和 Android 模拟器，让代理测试它们构建的移动应用 |
| **Jira** | 一个项目 | 让项目的 Spec 与一个 [Jira 看板](3-jira-integration.md)保持同步 |
| **Serena** | 一个项目 | 帮助代理通过符号和引用（而不仅仅是文本）在代码中找到方向 |

**全局** 插件在所有地方生效。**项目** 插件只影响你设置了它的项目。

每张卡片只有一个按钮：**安装**；安装后变为 **管理**；有需要你注意的事情时变为 **检查**。

[添加插件](2-plugins.md)
