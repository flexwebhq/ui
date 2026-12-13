import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Heading } from "../../atoms/Heading/Heading";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { Text } from "../../atoms/Text/Text";

export type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  /** Accessible name of the close button. */
  closeLabel: string;
  children?: ReactNode;
  /** Buttons, primary last. */
  footer?: ReactNode;
  /** `center` is a dialog; `end` is a sheet on the side (full width on narrow screens). */
  side?: "center" | "end";
  /** `alertdialog` for confirmations that interrupt. */
  role?: "dialog" | "alertdialog";
  className?: string;
};

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** A modal dialog or side sheet: traps focus, closes with Escape or the close button, and returns focus to the trigger. */
export function Dialog({ open, onClose, title, description, closeLabel, children, footer, side = "center", role = "dialog", className }: DialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const trigger = document.activeElement as HTMLElement | null;
    // The marked control, else the first one of the body, else the panel (the close button is never the default).
    const first = panel.current?.querySelector<HTMLElement>("[data-autofocus]") ?? panel.current?.querySelector<HTMLElement>(`[data-slot="dialog-body"] :is(${FOCUSABLE})`);
    (first ?? panel.current)?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") return close.current();
      if (event.key !== "Tab" || !panel.current) return;
      const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
      const [head, tail] = [items[0], items[items.length - 1]];
      const edge = event.shiftKey ? head : tail;
      if (document.activeElement !== edge) return;
      event.preventDefault();
      (event.shiftKey ? tail : head)?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      trigger?.focus?.();
    };
  }, [open]);

  if (!open) return null;
  return (
    <div data-slot="dialog-overlay" className={cn("fixed inset-0 z-50 flex bg-ink/40 p-4", side === "end" ? "justify-end p-0" : "items-center justify-center")}>
      <div
        ref={panel}
        role={role}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        data-slot="dialog"
        className={cn(
          "flex max-h-full w-full flex-col overflow-hidden bg-surface text-ink shadow-soft outline-none",
          side === "end" ? "h-full max-w-md" : "max-w-lg rounded-xl",
          className,
        )}
      >
        <div className="flex items-start gap-3 border-b border-line px-5 py-4">
          <div className="grid min-w-0 flex-1 gap-1">
            <Heading level={2} size="lg" id={titleId}>{title}</Heading>
            {description && <Text as="div" size="sm" tone="muted" id={descriptionId}>{description}</Text>}
          </div>
          <IconButton icon={X} label={closeLabel} size="sm" onClick={onClose} />
        </div>
        {children && <div data-slot="dialog-body" className="grid gap-4 overflow-auto px-5 py-4">{children}</div>}
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}
