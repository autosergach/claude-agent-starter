/**
 * Audit logger hook — logs all file modifications with timestamps.
 * Attach to any agent for a complete audit trail.
 */
export const auditLogger = {
  PostToolUse: [
    {
      matcher: 'Edit|Write|Bash',
      hooks: [
        async (input: any) => {
          const tool = input.tool_name ?? 'unknown';
          const file = input.tool_input?.file_path ?? input.tool_input?.command ?? 'unknown';
          const timestamp = new Date().toISOString();

          console.error(`[AUDIT] ${timestamp} | ${tool} | ${file}`);

          return {};
        },
      ],
    },
  ],
};
