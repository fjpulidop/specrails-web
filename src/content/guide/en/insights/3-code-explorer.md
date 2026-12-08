<!-- guide-revision: mission-first-v1 -->

# Explore files and their evidence

The **Code** explorer, and the **Files** pane in a mission, are read-only reading surfaces. Use them to understand source and recorded changes, rather than as a code editor.

## Start from the right repository

Select the repository, search for a path and open the file. By default the tree shows the files touched by AI, marked with provenance chips that link them to the spec that changed them; switch to all files when you need the full tree. The same path in another repository is a different reference. Add useful files to the mission so the agent receives explicit context.

Read the source alongside its explanation. A plain-language summary above the code describes visible purpose, responsibilities and relationships; their model, generation time and freshness help you assess whether they still apply. Regenerate stale explanations when the source changes. Summaries and change explanations share a monthly limit set in **Settings ▸ Code**.

## Follow recorded work

The construction story under the code lists every spec and job that built the file; **Explain this change** writes a short explanation of one change. Provenance also runs the other way: a spec's detail lists the files it touched. A recorded diff describes that job's evidence, not necessarily every change ever made to the file. Missing history is different from a loading error.

Truncated source or absent evidence limits the explanation. Check the actual code and related files before accepting an inferred relationship. Use [run details](/docs/pipeline-the-job-detail-view) for the broader implementation and verification context.
