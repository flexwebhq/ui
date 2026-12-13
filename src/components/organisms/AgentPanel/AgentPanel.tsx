import { Bot, Send, X } from "lucide-react";
import { useId } from "react";
import { cn } from "@/lib/utils";
import { Heading } from "../../atoms/Heading/Heading";
import { Icon } from "../../atoms/Icon/Icon";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { Input } from "../../atoms/Input/Input";

export type AgentMessage = { id: string; from: "user" | "agent"; text: string };

export type AgentPanelCopy = {
  title: string;
  /** Accessible name of the toggle shown while closed. */
  open: string;
  close: string;
  /** Accessible name of the message list. */
  messages: string;
  /** Accessible name of the composer input. */
  composer: string;
  send: string;
  working: string;
};

export type AgentPanelProps = {
  state: "closed" | "open" | "working";
  messages: AgentMessage[];
  copy: AgentPanelCopy;
  onToggle?: () => void;
  className?: string;
};

/** The embedded agent, visual only: a toggle when closed, a conversation panel when open, plus a status line while working. */
export function AgentPanel({ state, messages, copy, onToggle, className }: AgentPanelProps) {
  const id = useId();
  if (state === "closed") {
    return (
      <IconButton icon={Bot} label={copy.open} variant="primary" size="lg" aria-expanded={false} aria-controls={id} onClick={onToggle} className={cn("rounded-full shadow-soft", className)} />
    );
  }
  const working = state === "working";
  return (
    <aside id={id} aria-label={copy.title} data-slot="agent-panel" data-state={state} className={cn("flex w-80 max-w-full flex-col bg-surface shadow-ring", className)}>
      <header className="flex items-center gap-2 p-2 pl-3">
        <Icon icon={Bot} className="text-accent-ink" />
        <Heading level={2} size="base" className="flex-1">
          {copy.title}
        </Heading>
        <IconButton icon={X} label={copy.close} size="sm" aria-expanded aria-controls={id} onClick={onToggle} />
      </header>
      <ul aria-label={copy.messages} className="grid min-h-40 flex-1 content-start gap-2 overflow-y-auto p-3">
        {messages.map((m) => (
          <li key={m.id} data-from={m.from} className={cn("max-w-[85%] rounded-md px-3 py-2 text-sm text-ink", m.from === "user" ? "justify-self-end bg-accent-bg" : "justify-self-start bg-field")}>
            {m.text}
          </li>
        ))}
      </ul>
      {working && (
        <p role="status" className="flex items-center gap-2 px-3 pb-2 text-xs text-ink-2">
          <Icon icon={Bot} className="motion-safe:animate-pulse" />
          {copy.working}
        </p>
      )}
      <form onSubmit={(event) => event.preventDefault()} className="flex items-center gap-2 p-2">
        <Input aria-label={copy.composer} placeholder={copy.composer} />
        <IconButton icon={Send} label={copy.send} variant="primary" type="submit" disabled={working} />
      </form>
    </aside>
  );
}
