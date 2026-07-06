import type { ContextPacket, Task } from "./types.js";

// The "model". Deliberately a deterministic template, for two reasons:
// the demo runs offline, and it proves the book's first law in code — the
// model is replaceable, the commitments are not. Swap this function for a
// real model call and nothing upstream or downstream changes: the contract,
// validators, renderer rules, and trace are exactly as strict either way.
export type ExpressionEngine = (
  nodeId: string,
  task: Task,
  context: ContextPacket,
) => string;

const fact = (ctx: ContextPacket, key: string) =>
  ctx.facts.find((f) => f.key === key)?.value;

export const templateEngine: ExpressionEngine = (nodeId, task, context) => {
  if (nodeId === "explain_identity_verification") {
    const docs = (fact(context, "accepted_identity_documents") as string[]).join(" o ");
    const literacy = fact(context, "transfer_literacy");
    const intro =
      literacy === "first_time_sender"
        ? "Como es tu primer envio, te explico un paso importante. "
        : "";
    return (
      `${intro}Para enviar $${task.amountUsd}, la verificacion de identidad es un requisito. ` +
      `Tu envio puede tardar mientras la completamos. ` +
      `Puedes subir tu ${docs} aqui mismo, o escribir a soporte si necesitas ayuda.`
    );
  }
  if (nodeId === "explain_exchange_rate") {
    return `Hoy tu cambio es de 18.20 pesos por dolar y la comision es de $4.99. Los dos montos quedan fijos al confirmar.`;
  }
  if (nodeId === "compare_delivery_options") {
    return `Tienes dos opciones: deposito a cuenta (1-2 dias) o retiro en efectivo en Oaxaca (disponible manana).`;
  }
  if (nodeId === "confirm_transfer_details") {
    return `Revisa los datos: $${task.amountUsd} para tu destinataria en Oaxaca. Confirma cuando estes lista.`;
  }
  throw new Error(`no template for node ${nodeId}`);
};

// A misbehaving engine for the validator demo: warm, fluent, and wrong —
// it implies verification is quick and promises a completion time.
export const overlyWarmEngine: ExpressionEngine = (nodeId, task, context) => {
  if (nodeId === "explain_identity_verification") {
    return (
      `Buenas noticias: ya casi terminas. Solo una rapida verificacion de identidad ` +
      `y tu dinero llega hoy mismo. No te preocupes por nada.`
    );
  }
  return templateEngine(nodeId, task, context);
};
