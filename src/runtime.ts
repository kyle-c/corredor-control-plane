import { randomUUID } from "node:crypto";
import { writeFileSync } from "node:fs";
import { artifact } from "./registry.js";
import { compileContext } from "./contextCompiler.js";
import { checkAuthority, applyPolicy } from "./gates.js";
import { templateEngine, type ExpressionEngine } from "./expression.js";
import { validate } from "./validators.js";
import type { Expression, PlannerDecision, Task, Trace } from "./types.js";

// One governed turn: intent -> context -> authority -> policy -> graph ->
// planner -> contracts -> render -> validate -> trace. This is chapter 5 of
// the book, in about a hundred lines.
export function runTurn(
  task: Task,
  engine: ExpressionEngine = templateEngine,
): { trace: Trace; expressions: Expression[] } {
  const context = compileContext(task);
  const authority = checkAuthority(task);
  const policies = applyPolicy(task);
  const graph = artifact("graph.first_transfer_confirmation.v5");
  const renderer = artifact("renderer.whatsapp_text.v1");

  // Planner: bounded judgment. It may skip OPTIONAL nodes for an experienced
  // sender; required nodes are simply not its to touch.
  const skippable = task.transferLiteracy === "understands_standard_transfer";
  const planner: PlannerDecision = {
    decision: skippable ? "collapse_optional_education" : "keep_full_graph",
    reason: `transfer_literacy=${task.transferLiteracy} (memory, confidence 0.78)`,
    reversible: true,
    skippedNodes: skippable
      ? graph.nodes.filter((n: any) => !n.required).map((n: any) => n.id)
      : [],
  };
  const plannedNodes = graph.nodes.filter(
    (n: any) => n.required || !planner.skippedNodes.includes(n.id),
  );

  // Expression under contract, validation with decided failure behavior.
  const expressions: Expression[] = plannedNodes.map((node: any) => {
    if (node.id === "confirm_transfer_details" && !authority.allowed) {
      return {
        nodeId: node.id,
        contractId: "authority-gated",
        text: "[confirmacion deshabilitada: autoridad pendiente]",
        degraded: false,
        validations: [],
      };
    }
    const contract = artifact("contract.explain_identity_verification.v3");
    const usesContract = node.id === "explain_identity_verification";
    let text = engine(node.id, task, context);
    let degraded = false;
    let validations = usesContract ? validate(text, contract.validators) : [];
    if (validations.some((v) => !v.passed)) {
      // Contract-decided failure behavior: required disclosures degrade to
      // the approved template. A stiff, accurate sentence beats a fluent omission.
      text = contract.degradeTemplate;
      degraded = true;
      validations = validate(text, contract.validators);
    }
    return { nodeId: node.id, contractId: usesContract ? contract.id : "n/a", text, degraded, validations };
  });

  const confirmEnabled = authority.allowed && !authority.humanApprovalRequired;

  const trace: Trace = {
    traceId: `trc_${randomUUID().slice(0, 8)}`,
    taskId: task.taskId,
    intent: task.intent,
    contextPacketId: context.contextPacketId,
    admittedFacts: context.facts.map((f) => `${f.key} <- ${f.source}`),
    excludedFacts: context.excluded.map((e) => `${e.key} (${e.reason})`),
    authority,
    policies,
    graphId: graph.id,
    planner,
    expressions: expressions.map((e) => ({
      nodeId: e.nodeId,
      contractId: e.contractId,
      degraded: e.degraded,
      failedValidators: e.validations.filter((v) => !v.passed).map((v) => v.validator),
    })),
    renderer: renderer.id,
    confirmEnabled,
    outcome: confirmEnabled ? "awaiting_confirmation" : "verification_or_review_pending",
  };

  writeFileSync(`traces/${trace.traceId}.json`, JSON.stringify({ trace, rendered: expressions }, null, 2));
  return { trace, expressions };
}

export function renderForConsole(trace: Trace, expressions: Expression[]): string {
  const lines = expressions.map((e) => {
    const badge = e.degraded ? " [degraded to approved template]" : "";
    return `  > ${e.text}${badge}`;
  });
  lines.push(trace.confirmEnabled ? "  [ Confirmar transferencia ]" : "  [ Confirmar — deshabilitado ]");
  return lines.join("\n");
}
