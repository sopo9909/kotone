import { applyFixes, lint, type LintResult } from "@kotone/core";

export type WorkerRequest = {
  id: number;
  kind: "lint" | "fix";
  text: string;
  formal: boolean;
};

export type WorkerResponse =
  | { id: number; kind: "lint"; result: LintResult }
  | { id: number; kind: "fix"; text: string; applied: number };

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const msg = event.data;
  const style = msg.formal ? "formal" : "default";
  if (msg.kind === "fix") {
    const result = lint(msg.text, { style });
    const fixed = applyFixes(msg.text, result.findings, { style });
    const response: WorkerResponse = { id: msg.id, kind: "fix", text: fixed.text, applied: fixed.applied };
    self.postMessage(response);
    return;
  }
  const response: WorkerResponse = { id: msg.id, kind: "lint", result: lint(msg.text, { style }) };
  self.postMessage(response);
};
