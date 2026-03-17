# Stitch Skills Setup Log

- Date: 2026-03-07
- Affected files:
  - `.cursor/mcp.json`
  - `.cursor/skills`
  - `.agents/skills/*`
- Change purpose:
  - Install `google-labs-code/stitch-skills` for the current project.
  - Link project-local skills into Cursor's project directory so the editor can discover them consistently.
- Retest guide:
  - Open Cursor in this workspace.
  - Confirm the project contains `.cursor/skills` and `.agents/skills`.
  - Reload the Cursor window if the skills do not appear immediately.
  - Ask the agent to use one of these skills: `design-md`, `enhance-prompt`, `react:components`, `remotion`, `shadcn-ui`, or `stitch-loop`.
