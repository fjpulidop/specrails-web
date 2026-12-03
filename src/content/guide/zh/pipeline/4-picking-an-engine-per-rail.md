<!-- guide-revision: mission-first-v1 -->

# 选择提供商及其能力

执行设置属于所选的提供商。熟悉的模型名称并不意味着每个提供商都支持相同的推理、结构化输出或审批控制。

## 先检查可用性

认证提供商 CLI，并在 Specrails 中确认其状态。在该提供商控件提供的模型和投入程度取值中进行选择。即使已安装 CLI，也可能因为会话、配额或远程服务不可用而失败。

Claude 和 Codex 使用不同的适配器。不受支持的组合应在循环开始之前就失败；例如，不能假定一个要求结构化、不使用工具的响应的步骤适用于所有提供商。

## 使用合适的控制层级

rail 的提供商/模型选择控制其执行。角色 Profile 和按智能体路由取决于提供商以及 Desktop 在项目中安装的 Core 工作流；请检查生效的配置，而不是假定某个 Profile 会改变每一次调用。

比较运行时，请保持相同的规格、仓库版本和验证标准。分别对待已报告、估算和不可用的成本。请参阅 [Profile](/docs/agents-profiles-and-the-balanced-default) 和[用量](/docs/insights-analytics-and-cost-tracking)。
