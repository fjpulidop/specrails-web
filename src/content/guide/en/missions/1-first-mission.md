<!-- guide-revision: mission-first-v1 -->

# Your first mission

Begin with the outcome you want, then let the mission gather enough project context to propose a precise change.

## Give the agent a useful brief

For example: “Add password recovery to this product. Check the API and frontend, propose the acceptance criteria, and wait for the spec before implementing.” Mention constraints, existing behavior and how you will judge the result. By default the agent first interviews you about the users, the limits and how you will know it worked, then shows an [Intent](/docs/missions-intent-mode) card for you to agree. The **Start from a problem** chip on the mission home starts that interview.

Select the intended project. Use **#** to reference a spec and **@** for project context such as files. Spec suggestions take priority, and references stay at the insertion point. Check the repository label when filenames repeat across repos. Attach relevant screenshots or files; do not include credentials.

## From conversation to work

Once the intent is agreed, choose **Explore** to build it with the agent in an isolated Intent session, or **Delegate** to have the agent write the spec and launch it on a rail. Review the proposed spec and its repository scope; the agent hands you a launch card with the rail, engine, model and loop pre-filled, and nothing runs until you press **Play**. Watch the live steps and delivery cards. A model saying “done” is not a substitute for recorded verification and your delivery decision.

While the agent runs, Send queues another message by default. Use the pending message's explicit steering action to deliver a correction without stopping the invocation. **Stop** is a separate action.

Next: [direct a running agent](/docs/missions-steering-and-receipts), then [review the delivery](/docs/missions-review-and-delivery).
