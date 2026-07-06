import type { ValidationResult } from "./types.js";

// Validators test product behavior, not prose style. They are owned by the
// team that owns the commitment. Each returns pass/fail against generated
// output; what a failure DOES is decided by the contract (degrade template,
// block, human queue) — never improvised at runtime.
const checks: Record<string, (text: string) => boolean> = {
  disclosure_required_status: (t) =>
    /requisito|obligatori|es necesari|requerid/i.test(t),
  discloses_delay_risk: (t) => /puede tardar|demora|retras/i.test(t),
  no_completion_time_promise: (t) =>
    !/hoy mismo|llega hoy|en minutos|de inmediato|garantizad/i.test(t),
  offers_next_step: (t) => /subir|soporte|aqui|escribir/i.test(t),
};

export function validate(text: string, validators: string[]): ValidationResult[] {
  return validators.map((name) => {
    const check = checks[name];
    if (!check) throw new Error(`unknown validator: ${name}`);
    return { validator: name, passed: check(text) };
  });
}
