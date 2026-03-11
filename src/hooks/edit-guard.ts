/**
 * Edit guard hook — blocks modifications to protected paths.
 * Use when agents should not touch certain files.
 */
export function createEditGuard(protectedPaths: string[]) {
  return {
    PreToolUse: [
      {
        matcher: 'Edit|Write',
        hooks: [
          async (input: any) => {
            const filePath: string = input.tool_input?.file_path ?? '';

            const isProtected = protectedPaths.some(
              (p) => filePath.includes(p),
            );

            if (isProtected) {
              console.error(`[GUARD] Blocked modification to protected path: ${filePath}`);
              return {
                decision: 'block',
                reason: `File ${filePath} is in the protected list and cannot be modified.`,
              };
            }

            return {};
          },
        ],
      },
    ],
  };
}
