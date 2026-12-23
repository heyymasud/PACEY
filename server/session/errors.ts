import type { RuleId, Violation } from "../rules/program";
import { violatedRules } from "../rules/session-change";

export class SessionNotFoundError extends Error {}
/** Sesi, hari tujuan, atau usulan sudah tidak bisa diubah. Pesan siap tampil. */
export class SessionStateError extends Error {}

export class RuleViolationError extends Error {
  readonly rules: RuleId[];
  constructor(violations: Violation[]) {
    super(violations.map(({ message }) => message).join(" "));
    this.rules = violatedRules(violations);
  }
}
