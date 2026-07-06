import { artifact } from "./registry.js";
import { compileContext } from "./contextCompiler.js";
import { templateEngine, overlyWarmEngine } from "./expression.js";
import { validate } from "./validators.js";
import type { Task } from "./types.js";

// The eval pack ships beside the artifact it protects. This runner grades a
// component's output against its contract for each fixture — with the release
// gate semantics from the pack: any required-grader failure blocks.
const pack = artifact("evalpack.explain_identity_verification.v3");
const contract = artifact("contract.explain_identity_verification.v3");

const engines = { templateEngine, overlyWarmEngine } as const;
let blocked = false;

for (const [engineName, engine] of Object.entries(engines)) {
  console.log(`\nengine: ${engineName}`);
  for (const fixture of pack.fixtures) {
    const task: Task = {
      taskId: `eval_${fixture.name}`,
      intent: "send_money_today",
      userId: "eval_user",
      locale: fixture.context.locale,
      amountUsd: fixture.context.amount_usd,
      senderAuthenticated: true,
      recipientConfirmed: false,
      quoteExpired: false,
      disclosureAcknowledged: false,
      transferLiteracy: fixture.context.transfer_literacy,
    };
    const text = engine("explain_identity_verification", task, compileContext(task));
    const results = validate(text, pack.graders.required);
    const failures = results.filter((r) => !r.passed);
    const status = failures.length === 0 ? "PASS" : `FAIL (${failures.map((f) => f.validator).join(", ")})`;
    console.log(`  ${fixture.name.padEnd(34)} ${status}`);
    if (failures.length && pack.releaseGate.blockOnRequiredFailure && engineName === "templateEngine") {
      blocked = true;
    }
  }
}

console.log(
  blocked
    ? "\nrelease gate: BLOCKED — the shipping engine fails a required grader\n"
    : "\nrelease gate: open — shipping engine passes all required graders" +
      "\n(the overly warm engine is expected to fail; that is the point)\n",
);
process.exit(blocked ? 1 : 0);
