export type Fact = {
  key: string;
  value: unknown;
  source: string;
  authority: "compliance_approved" | "product_owned" | "memory" | "cached";
  freshness?: string;
  confidence?: number;
};

export type ContextPacket = {
  contextPacketId: string;
  taskId: string;
  facts: Fact[];
  excluded: { key: string; reason: string }[];
  safeDefault: string;
};

export type Task = {
  taskId: string;
  intent: string;
  userId: string;
  locale: string;
  amountUsd: number;
  senderAuthenticated: boolean;
  recipientConfirmed: boolean;
  quoteExpired: boolean;
  disclosureAcknowledged: boolean;
  transferLiteracy: "first_time_sender" | "understands_standard_transfer";
};

export type AuthorityDecision = {
  authorityId: string;
  capability: string;
  allowed: boolean;
  failedConditions: string[];
  humanApprovalRequired: boolean;
};

export type PolicyDecision = {
  policyId: string;
  decision: string;
  reason: string;
};

export type PlannerDecision = {
  decision: string;
  reason: string;
  reversible: true;
  skippedNodes: string[];
};

export type ValidationResult = {
  validator: string;
  passed: boolean;
};

export type Expression = {
  nodeId: string;
  contractId: string;
  text: string;
  degraded: boolean;
  validations: ValidationResult[];
};

export type Trace = {
  traceId: string;
  taskId: string;
  intent: string;
  contextPacketId: string;
  admittedFacts: string[];
  excludedFacts: string[];
  authority: AuthorityDecision;
  policies: PolicyDecision[];
  graphId: string;
  planner: PlannerDecision;
  expressions: { nodeId: string; contractId: string; degraded: boolean; failedValidators: string[] }[];
  renderer: string;
  confirmEnabled: boolean;
  outcome: string;
};
