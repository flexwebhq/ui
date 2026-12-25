import { ArrowDown } from "lucide-react";
import { useRef, useState, type UIEvent } from "react";
import { cn } from "@/lib/utils";
import { Button } from "../../atoms/Button/Button";
import { Icon } from "../../atoms/Icon/Icon";
import type { AgentMessage, AgentPanelCopy } from "./types";

const chip = "rounded-full px-2.5 py-1 text-xs text-ink shadow-ring transition-colors hover:bg-field focus-visible:outline-2 focus-visible:outline-accent";

/** A small suggestion button, used by the empty state and by follow-ups. */
export function Suggestion({ text, onSelect }: { text: string; onSelect?: (text: string) => void }) {
  return (
    <button type="button" className={cn(chip, "text-left")} onClick={() => onSelect?.(text)}>
      {text}
    </button>
  );
}

export type AgentMessagesProps = {
  messages: AgentMessage[];
  copy: Pick<AgentPanelCopy, "messages" | "agentLabel" | "jumpToLatest">;
  onSuggestion?: (text: string) => void;
  defaultScrolledUp?: boolean;
};

/** The scrollable message list: user bubbles on the right, agent text with a label, rich blocks, follow-ups and a jump-to-latest button. */
export function AgentMessages({ messages, copy, onSuggestion, defaultScrolledUp = false }: AgentMessagesProps) {
  const list = useRef<HTMLUListElement>(null);
  const [scrolledUp, setScrolledUp] = useState(defaultScrolledUp);
  const onScroll = (event: UIEvent<HTMLUListElement>) => {
    const el = event.currentTarget;
    setScrolledUp(el.scrollHeight - el.scrollTop - el.clientHeight > 48);
  };
  const jump = () => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
    setScrolledUp(false);
  };
  return (
    <div className="relative min-h-40 flex-1">
      <ul ref={list} aria-label={copy.messages} tabIndex={0} onScroll={onScroll} className="absolute inset-0 grid content-start gap-4 overflow-y-auto p-3">
        {messages.map((m) =>
          m.from === "user" ? (
            <li key={m.id} data-from="user" className="max-w-[85%] justify-self-end rounded-lg bg-field px-3 py-2 text-sm text-ink">
              {m.text}
            </li>
          ) : (
            <li key={m.id} data-from="agent" className="grid gap-2 text-sm text-ink">
              <span className="text-[0.6875rem] font-medium tracking-wide text-ink-2 uppercase">{copy.agentLabel}</span>
              <p>{m.text}</p>
              {m.block}
              {m.followUps && m.followUps.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {m.followUps.map((text) => (
                    <Suggestion key={text} text={text} onSelect={onSuggestion} />
                  ))}
                </div>
              )}
            </li>
          ),
        )}
      </ul>
      {scrolledUp && (
        <Button size="sm" variant="secondary" onClick={jump} className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full shadow-soft">
          <Icon icon={ArrowDown} size="sm" />
          {copy.jumpToLatest}
        </Button>
      )}
    </div>
  );
}
