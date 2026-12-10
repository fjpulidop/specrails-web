/*
 * Chrome of the Desktop window that mirrors the Companion replica. Every
 * string is the Desktop client's own (dashboard.json railPr / railRow,
 * liveBoard.json, builder.json, nav.json, agent.json, settings.json).
 */
const en = {
  railName: "Rail {{n}}",
  readyForReview: "Ready for review",
  review: "Review",
  createPr: "Create PR",
  draftPr: "Draft PR",
  publish: "Publish",
  continue: "Continue",
  running: "Running",
  failed: "Failed",
  waitingAnswer: "Waiting for your answer",
  mission: "Mission",
  you: "You",
  paired: "✓ Paired",
};

export default en;
export type CompanionMirrorText = typeof en;
