// Mesin aturan program (arsitektur § 3.3c): pagar → validasi → minggu cadangan.
export { buildConstraints, type Constraints, type Goal, type Phase, type ProgramConfig, type ProgramInput } from "./program-constraints";
export { type Block, estimateLoad, type PlannedSession, type RuleId, SESSION_KINDS, SESSION_LIBRARY, type SessionKind, validateWeek, type Violation } from "./program-validate";
export { fallbackWeek } from "./program-fallback";
