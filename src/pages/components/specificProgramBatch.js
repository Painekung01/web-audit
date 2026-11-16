/** Run existing single-program commands, respecting the group IDs returned by the API. */
export async function runSpecificProgramBatch(programs, execute, onProgress = () => {}) {
  const outcomes = new Map();
  for (const program of programs) {
    if (outcomes.get(program.programId)?.success) continue;
    try {
      const result = await execute(program.programId);
      const affectedIds = new Set([program.programId, ...(result?.programIds ?? [])].map(String));
      for (const selectedProgram of programs) {
        if (affectedIds.has(String(selectedProgram.programId))) {
          outcomes.set(selectedProgram.programId, { program: selectedProgram, success: true });
        }
      }
    } catch (error) {
      outcomes.set(program.programId, { program, success: false, message: error.message || "ดำเนินการไม่สำเร็จ" });
    }
    onProgress([...outcomes.values()].filter((outcome) => outcome.success).length);
  }
  return {
    succeeded: programs.filter((program) => outcomes.get(program.programId)?.success),
    failed: programs.flatMap((program) => {
      const outcome = outcomes.get(program.programId);
      return outcome?.success ? [] : [outcome];
    }),
  };
}
