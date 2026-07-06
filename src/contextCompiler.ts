import type { ContextPacket, Task } from "./types.js";

// The compiler admits facts with provenance, excludes what is stale, and
// fails closed: if it cannot decide, the packet carries the safe default.
export function compileContext(task: Task): ContextPacket {
  const facts: ContextPacket["facts"] = [];
  const excluded: ContextPacket["excluded"] = [];

  facts.push({
    key: "verification_required_above_threshold",
    value: task.amountUsd > 500,
    source: "policy.identity.v12",
    authority: "compliance_approved",
    freshness: "2026-07-01",
  });
  facts.push({
    key: "transfer_may_be_delayed",
    value: true,
    source: "policy.identity.v12",
    authority: "compliance_approved",
  });
  facts.push({
    key: "accepted_identity_documents",
    value: ["INE", "pasaporte"],
    source: "kb.documents.mx.v4",
    authority: "product_owned",
  });
  facts.push({
    key: "transfer_literacy",
    value: task.transferLiteracy,
    source: "memory.user.transfer_literacy",
    authority: "memory",
    confidence: 0.78,
  });

  // A superseded policy is known to the system but must not reach the model.
  excluded.push({ key: "old_delay_policy", reason: "superseded_by_policy.identity.v12" });

  return {
    contextPacketId: `ctx_${task.taskId.slice(-4)}`,
    taskId: task.taskId,
    facts,
    excluded,
    safeDefault: "render_required_disclosures",
  };
}
