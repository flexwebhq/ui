import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Heading } from "../../atoms/Heading/Heading";
import { Text } from "../../atoms/Text/Text";

export type AuthLayoutProps = {
  /** Whose screen this is, usually a BrandHeader. */
  brand: ReactNode;
  /** The screen title, the page's only h1. */
  title: string;
  description?: ReactNode;
  /** The form or message of the screen. */
  children: ReactNode;
  /** Under the card: help, legal or language links. */
  footer?: ReactNode;
  /** Brand panel beside the card on wide screens (welcome copy, tagline). Hidden below desktop width. */
  panel?: ReactNode;
  /** Accessible name of the brand panel region. */
  panelLabel?: string;
  className?: string;
};

/**
 * The frame of every sign-in screen: one centered card with the brand on top, and a brand panel beside it on desktop.
 * It adapts to its container width (`@container/auth`): full-bleed on mobile, a floating card from tablet up, card and
 * panel side by side on desktop. Accent colors come from the active brand (`data-brand`), never from props.
 */
export function AuthLayout({ brand, title, description, children, footer, panel, panelLabel, className }: AuthLayoutProps) {
  return (
    <div data-slot="auth-layout" className={cn("@container/auth min-h-full bg-page text-ink", className)}>
      <div className={cn("grid min-h-full", panel && "@4xl/auth:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]")}>
        {panel && (
          <aside
            aria-label={panelLabel}
            className="hidden flex-col justify-end gap-3 bg-accent-ink p-12 text-on-accent @4xl/auth:flex"
          >
            {panel}
          </aside>
        )}
        <main className="grid content-center justify-items-center gap-6 px-4 py-8 @md/auth:px-8 @md/auth:py-12">
          <div className="grid w-full max-w-sm gap-6 @md/auth:rounded-xl @md/auth:bg-surface @md/auth:p-8 @md/auth:shadow-soft">
            {brand}
            <div className="grid gap-1.5">
              <Heading level={1} size="2xl">
                {title}
              </Heading>
              {description && (
                <Text as="div" tone="muted">
                  {description}
                </Text>
              )}
            </div>
            {children}
          </div>
          {footer && <div className="flex max-w-sm flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-ink-2">{footer}</div>}
        </main>
      </div>
    </div>
  );
}
