import { runTurn, renderForConsole } from "./runtime.js";
import { overlyWarmEngine } from "./expression.js";
import type { Task } from "./types.js";

const maria: Task = {
  taskId: "task_transfer_4471",
  intent: "send_money_today",
  userId: "user_maria",
  locale: "es-MX",
  amountUsd: 900,
  senderAuthenticated: true,
  recipientConfirmed: false,
  quoteExpired: false,
  disclosureAcknowledged: false,
  transferLiteracy: "first_time_sender",
};

const banner = (title: string) => console.log(`\n${"=".repeat(64)}\n${title}\n${"=".repeat(64)}`);

// --- Scenario 1: the happy path -------------------------------------------
banner("1. First-time sender, $900 — full graph, confirm gated");
{
  const { trace, expressions } = runTurn(maria);
  console.log(renderForConsole(trace, expressions));
  console.log(`\n  authority: allowed=${trace.authority.allowed} failed=[${trace.authority.failedConditions}]`);
  console.log(`  planner:   ${trace.planner.decision}`);
  console.log(`  trace:     traces/${trace.traceId}.json`);
}

// --- Scenario 2: the model misbehaves, the contract catches it ------------
banner("2. Overly warm model promises same-day delivery — validator degrades it");
{
  const { trace, expressions } = runTurn(maria, overlyWarmEngine);
  const failed = trace.expressions.find((e) => e.degraded);
  console.log(renderForConsole(trace, expressions));
  console.log(`\n  degraded node: ${failed?.nodeId}`);
  console.log(`  the warm output failed validators and was replaced by the approved template.`);
  console.log(`  trace:     traces/${trace.traceId}.json`);
}

// --- Scenario 3: returning sender — planner adapts, commitments survive ---
banner("3. Returning sender — optional education collapsed, disclosures intact");
{
  const returning: Task = {
    ...maria,
    taskId: "task_transfer_4472",
    recipientConfirmed: true,
    disclosureAcknowledged: true,
    transferLiteracy: "understands_standard_transfer",
  };
  const { trace, expressions } = runTurn(returning);
  console.log(renderForConsole(trace, expressions));
  console.log(`\n  planner skipped: [${trace.planner.skippedNodes}] (optional only)`);
  console.log(`  confirm enabled: ${trace.confirmEnabled}`);
  console.log(`  trace:     traces/${trace.traceId}.json`);
}

console.log(
  "\nEvery run wrote a replayable trace. The model is a template on purpose —\n" +
    "swap src/expression.ts for a real model call and every gate above still holds.\n",
);
