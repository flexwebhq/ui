import { Bot, History, PanelLeft, PanelRight, Sparkles, SquarePen, X } from "lucide-react";
import { useId } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "../../atoms/Icon/Icon";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { AgentComposer, type AgentComposerProps } from "./AgentComposer";
import { AgentMessages, Suggestion } from "./AgentMessages";
import type { AgentMessage, AgentModel, AgentPanelCopy } from "./types";

export type { AgentMessage, AgentModel, AgentPanelCopy };

export type AgentPanelProps = {
  state: "closed" | "open" | "working";
  /** Open layout the header switch leads out of; picks the switch icon and its accessible name. Default `side`. */
  mode?: "side" | "lead";
  messages: AgentMessage[];
  copy: AgentPanelCopy;
  /** The user's name, for the empty-state greeting. */
  userName?: string;
  /** Current context in the header, for example "Orders · TRK-204". */
  context?: string;
  /** Current app or record in the composer chip. */
  composerContext?: string;
  /** Empty-state suggestions (3-4). */
  suggestions?: string[];
  models?: AgentModel[];
  modelId?: string;
  /** Starts with the "jump to latest" button visible (stories and tests). */
  defaultScrolledUp?: boolean;
  onToggle?: () => void;
  onNewChat?: () => void;
  onHistory?: () => void;
  onModeSwitch?: () => void;
  onSuggestion?: (text: string) => void;
  onModelChange?: (modelId: string) => void;
  onSend?: AgentComposerProps["onSend"];
  onAttach?: () => void;
  onDictate?: () => void;
  className?: string;
};

/** The embedded agent: a floating pill when closed; when open, a full-height panel with header, empty state or messages, and a pinned composer. */
export function AgentPanel({
  state, mode = "side", messages, copy, userName = "", context, composerContext, suggestions = [], models, modelId, defaultScrolledUp,
  onToggle, onNewChat, onHistory, onModeSwitch, onSuggestion, onModelChange, onSend, onAttach, onDictate, className,
}: AgentPanelProps) {
  const id = useId();
  if (state === "closed") {
    return (
      <button
        type="button"
        title={copy.open}
        aria-keyshortcuts="Meta+L Control+L"
        aria-expanded={false}
        aria-controls={id}
        onClick={onToggle}
        className={cn("inline-flex h-9 items-center gap-2 rounded-full bg-surface px-3 text-sm font-medium text-ink shadow-soft shadow-ring focus-visible:outline-2 focus-visible:outline-accent", className)}
      >
        <Icon icon={Sparkles} className="text-accent-ink" />
        {copy.title}
        <kbd aria-hidden className="rounded bg-field px-1.5 py-0.5 font-sans text-xs text-ink-2">{copy.shortcut}</kbd>
      </button>
    );
  }
  const working = state === "working";
  return (
    <aside id={id} aria-label={copy.title} data-slot="agent-panel" data-state={state} className={cn("flex h-full w-80 max-w-full flex-col bg-surface shadow-ring @3xl:w-96", className)}>
      <header className="grid gap-0.5 border-b border-line p-2 pl-3">
        <div className="flex items-center gap-1">
          <Icon icon={Bot} className="text-accent-ink" />
          <div className="min-w-0 flex-1 truncate text-sm">
            <h2 className="inline font-semibold text-ink">{copy.title}</h2>
            {context && <span className="text-ink-2"> · {context}</span>}
          </div>
          <IconButton icon={SquarePen} label={copy.newChat} size="sm" onClick={onNewChat} />
          <IconButton icon={History} label={copy.history} size="sm" onClick={onHistory} />
          <IconButton icon={mode === "lead" ? PanelRight : PanelLeft} label={(mode === "lead" ? copy.toSide : copy.toLead) ?? copy.modeSwitch} size="sm" onClick={onModeSwitch} />
          <IconButton icon={X} label={copy.close} size="sm" aria-expanded aria-controls={id} onClick={onToggle} />
        </div>
        <p className="text-xs text-ink-2">{copy.aclNote}</p>
      </header>
      {messages.length === 0 ? (
        <div className="grid min-h-40 flex-1 content-center justify-items-center gap-3 p-4 text-center">
          <Icon icon={Sparkles} size="lg" className="text-accent-ink" />
          <p className="text-base font-semibold text-ink">{copy.greeting(userName)}</p>
          <p className="text-sm text-ink-2">{copy.capabilities}</p>
          <div className="flex flex-wrap justify-center gap-1.5">
            {suggestions.slice(0, 4).map((text) => (
              <Suggestion key={text} text={text} onSelect={onSuggestion} />
            ))}
          </div>
        </div>
      ) : (
        <AgentMessages messages={messages} copy={copy} onSuggestion={onSuggestion} defaultScrolledUp={defaultScrolledUp} />
      )}
      {working && (
        <p role="status" className="flex items-center gap-2 px-3 pb-2 text-xs text-ink-2">
          <Icon icon={Bot} className="motion-safe:animate-pulse" />
          {copy.working}
        </p>
      )}
      <AgentComposer copy={copy} working={working} context={composerContext} models={models} modelId={modelId} onModelChange={onModelChange} onSend={onSend} onAttach={onAttach} onDictate={onDictate} />
    </aside>
  );
}
