import type { ReactNode } from "react";
import { Button } from "../../atoms/Button/Button";
import { Dialog } from "../Dialog/Dialog";

export type ConfirmDialogProps = {
  open: boolean;
  title: string;
  /** What will happen and why it matters. */
  description: ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  /** Destructive or high-risk actions get the destructive button. */
  tone?: "default" | "destructive";
  onConfirm: () => void;
  onCancel: () => void;
  children?: ReactNode;
};

/** Asks before an action with consequences, for example granting a `risk: high` permission. Cancel is focused first. */
export function ConfirmDialog({ open, title, description, confirmLabel, cancelLabel, tone = "default", onConfirm, onCancel, children }: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      role="alertdialog"
      onClose={onCancel}
      title={title}
      description={description}
      closeLabel={cancelLabel}
      footer={
        <>
          <Button data-autofocus onClick={onCancel}>{cancelLabel}</Button>
          <Button variant={tone === "destructive" ? "destructive" : "primary"} onClick={onConfirm}>{confirmLabel}</Button>
        </>
      }
    >
      {children}
    </Dialog>
  );
}
