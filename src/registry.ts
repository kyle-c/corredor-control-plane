import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

// Every artifact has an id, lives in version control, and is loaded — never
// inlined into a prompt. The registry is deliberately dumb: id -> document.
const root = join(dirname(fileURLToPath(import.meta.url)), "..", "artifacts");

const registry = new Map<string, any>();

function loadDir(dir: string) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) loadDir(full);
    else if (entry.name.endsWith(".yaml")) {
      const doc = parse(readFileSync(full, "utf8"));
      if (!doc?.id) throw new Error(`artifact without id: ${full}`);
      registry.set(doc.id, doc);
    }
  }
}
loadDir(root);

export function artifact<T = any>(id: string): T {
  const doc = registry.get(id);
  if (!doc) throw new Error(`unknown artifact: ${id}`);
  return doc as T;
}

export function allArtifactIds(): string[] {
  return [...registry.keys()].sort();
}
