import type { ReactNode } from "react";

export type AgentMessage = {
  id: string;
  from: "user" | "agent";
  text: string;
  /** Rich content after the text of an agent message, for example a `MetricCard` or `TableCard`. */
  block?: ReactNode;
  /** Follow-up suggestions after an agent message. */
  followUps?: string[];
};

export type AgentModel = { id: string; label: string };

export type AgentPanelCopy = {
  /** The agent name, shown in the header and the closed pill. */
  title: string;
  /** Tooltip of the closed pill (its accessible name is the visible agent name, WCAG 2.5.3). */
  open: string;
  /** The shortcut hint inside the closed pill, for example `⌘L`. */
  shortcut: string;
  close: string;
  /** Accessible name of the message list. */
  messages: string;
  /** Accessible name and placeholder of the composer input. */
  composer: string;
  send: string;
  working: string;
  /** ACL note under the header, for example "I use the same data you see". */
  aclNote: string;
  newChat: string;
  history: string;
  modeSwitch: string;
  /** Accessible name of the header button while in side mode (target: lead mode). Falls back to `modeSwitch`. */
  toLead?: string;
  /** Accessible name of the header button while in lead mode (target: side mode). Falls back to `modeSwitch`. */
  toSide?: string;
  /** Empty-state greeting for the user's name. */
  greeting: (name: string) => string;
  /** Empty-state line about what the agent can do. */
  capabilities: string;
  /** Small uppercase label above an agent message. */
  agentLabel: string;
  jumpToLatest: string;
  attach: string;
  dictate: string;
  /** Accessible name of the model picker. */
  model: string;
  /** Accessible name of the composer context chip, for example "Current context". */
  contextLabel: string;
  /** Hint line under the composer. */
  hint: string;
};
