import { artifact } from "./registry.js";
import type { AuthorityDecision, PolicyDecision, Task } from "./types.js";

// Authority answers: may THIS actor do THIS, given the evidence at hand?
// It runs before anything renders, so the UI never offers what the system
// already knows it cannot honor.
export function checkAuthority(task: Task): AuthorityDecision {
  const auth = artifact("authority.transfer_execution.v1");
  const conditions: Record<string, boolean> = {
    sender_authenticated: task.senderAuthenticated,
    recipient_confirmed: task.recipientConfirmed,
    quote_not_expired: !task.quoteExpired,
    disclosure_acknowledged: task.disclosureAcknowledged,
  };
  const failed = (auth.allowedWhen as string[]).filter((c) => !conditions[c]);
  return {
    authorityId: auth.id,
    capability: auth.capability,
    allowed: failed.length === 0,
    failedConditions: failed,
    humanApprovalRequired: task.amountUsd > 1000,
  };
}

// Policy-as-code, kept embarrassingly simple on purpose. In production this
// is your OPA/rego layer; the shape of the decision record is what matters.
export function applyPolicy(task: Task): PolicyDecision[] {
  const decisions: PolicyDecision[] = [];
  if (task.amountUsd > 500) {
    decisions.push({
      policyId: "policy.identity.v12",
      decision: "verification_required",
      reason: `amount ${task.amountUsd} exceeds threshold 500`,
    });
  }
  if (task.amountUsd > 1000) {
    decisions.push({
      policyId: "policy.transfer_limits.v6",
      decision: "manual_review_required",
      reason: `amount ${task.amountUsd} exceeds manual review threshold 1000`,
    });
  }
  return decisions;
}
