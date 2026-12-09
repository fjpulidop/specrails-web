/*
 * Strings of the shared chrome (window title bar, sidebar, mission composer),
 * as Specrails Desktop shows them (its nav, agent and common locales).
 */
const en = {
  newMission: "New mission",
  modeMission: "Mission",
  modeBoard: "Board",
  search: "Search",
  workspace: "Workspace",
  loops: "Loops",
  plugins: "Plugins",
  projects: "Projects",
  addProject: "Add project",
  toolLiveBoard: "Live board",
  toolAnalytics: "Analytics",
  toolCompanion: "Companion",
  toolDocs: "Docs",
  toolSettings: "Settings",
  toolInbox: "Inbox",
  composerPlaceholder: "What's the mission?",
  tierObserve: "Observe",
  tierObserveDesc: "Read only — nothing changes",
  tierEdit: "Edit",
  tierEditDesc: "Create and edit (reversible)",
  tierOperate: "Operate",
  tierOperateDesc: "Launch AI — costs money",
  tierAutonomous: "Autonomous",
  tierAutonomousDesc: "Delete and kill — irreversible",
  processes: "Processes",
  resources: "Resources",
  addContext: "Add context or action",
  send: "Send",
  stop: "Stop",
  queueMessage: "Queue message",
  sendHint: "Send (Enter) · New line (Shift+Enter)",
  gitBranch: "Branch",
  gitDirty: "Uncommitted changes",
  contextUsed: "Context used: {{percent}}%",
  effortMedium: "Medium",
};

export default en;
export type ChromeText = typeof en;
