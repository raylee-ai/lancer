import { translateMessage } from "~/i18n";
import { workspaceMessages } from "~/i18n/domains/workspace";

const labelKeys = {
  running: "gittree.status.running",
  waiting: "gittree.status.waiting",
  failed: "gittree.status.failed",
  done: "gittree.status.completed",
  submit: "gittree.event.commit",
  handoff: "gittree.event.handoff",
  checkpoint: "gittree.event.checkpoint",
  test: "gittree.event.test",
  testFail: "gittree.event.testFail",
  review: "gittree.event.review",
  fork: "gittree.event.fork",
  merge: "gittree.event.merge",
  artifact: "gittree.event.artifact",
  tool: "gittree.event.tool",
  model: "gittree.event.switch",
  compact: "gittree.event.compact",
  wait: "gittree.status.waiting",
  xref: "gittree.event.xref",
  error: "gittree.event.error",
  retry: "gittree.event.retry",
  legendTitle: "gittree.legendTitle",
} as const;
type LabelKey = keyof typeof labelKeys;

export const t = (key: string): string => {
  const leaf = key.split(".").at(-1) ?? "";
  if (!(leaf in labelKeys)) return key;
  return translateMessage(workspaceMessages, labelKeys[leaf as LabelKey]);
};
