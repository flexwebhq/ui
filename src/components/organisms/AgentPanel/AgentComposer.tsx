import { Mic, Paperclip, Send } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";
import { IconButton } from "../../atoms/IconButton/IconButton";
import type { AgentModel, AgentPanelCopy } from "./types";

export type AgentComposerProps = {
  copy: Pick<AgentPanelCopy, "composer" | "send" | "attach" | "dictate" | "model" | "contextLabel" | "hint">;
  working: boolean;
  /** Current app or record, shown as a chip. */
  context?: string;
  /** Model picker options; the picker is shown only when given. */
  models?: AgentModel[];
  modelId?: string;
  onModelChange?: (modelId: string) => void;
  onSend?: (text: string) => void;
  onAttach?: () => void;
  onDictate?: () => void;
  /** Visible lines of the input; the home's large composer uses more. */
  rows?: number;
  className?: string;
};

/** The composer pinned at the bottom: context chip, attach, dictation, optional model picker, send and a hint line. */
export function AgentComposer({ copy, working, context, models, modelId, onModelChange, onSend, onAttach, onDictate, rows = 2, className }: AgentComposerProps) {
  const [text, setText] = useState("");
  const submit = () => {
    const value = text.trim();
    if (!value || working) return;
    onSend?.(value);
    setText("");
  };
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  };
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className={cn("grid gap-1.5 p-2", className)}
    >
      <div className="grid gap-1.5 rounded-lg bg-field p-2 shadow-ring">
        {context && (
          <span aria-label={copy.contextLabel} className="w-fit max-w-full truncate rounded-full bg-surface px-2 py-0.5 text-xs text-ink-2 shadow-ring">
            {context}
          </span>
        )}
        <textarea
          aria-label={copy.composer}
          placeholder={copy.composer}
          rows={rows}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={onKeyDown}
          className="w-full resize-none bg-transparent text-sm text-ink placeholder:text-ink-2 focus-visible:outline-none"
        />
        <div className="flex items-center gap-1">
          <IconButton icon={Paperclip} label={copy.attach} size="sm" type="button" onClick={onAttach} />
          <IconButton icon={Mic} label={copy.dictate} size="sm" type="button" onClick={onDictate} />
          <span className="flex-1" />
          {models && (
            <select
              aria-label={copy.model}
              value={modelId}
              onChange={(event) => onModelChange?.(event.target.value)}
              className="h-7 max-w-32 rounded-md bg-surface px-1.5 text-xs text-ink-2 shadow-ring"
            >
              {models.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.label}
                </option>
              ))}
            </select>
          )}
          <IconButton icon={Send} label={copy.send} size="sm" variant="primary" type="submit" disabled={working} />
        </div>
      </div>
      <p className="px-1 text-center text-[0.6875rem] text-ink-2">{copy.hint}</p>
    </form>
  );
}
