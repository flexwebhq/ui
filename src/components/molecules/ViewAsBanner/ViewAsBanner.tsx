import { LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "../../atoms/Button/Button";
import { Icon } from "../../atoms/Icon/Icon";
import { Banner } from "../Banner/Banner";

export type ViewAsBannerProps = {
  /** "Viewing as Ana (salesperson) · read-only". */
  message: string;
  /** When the read-only session ends (ISO). */
  expiresAt: string;
  /** "29 min left"; the banner updates it once a minute, never every second, so screen readers are not flooded. */
  remaining: (minutes: number) => string;
  exitLabel: string;
  onExit: () => void;
  /** Called once when the time is up. */
  onExpire?: () => void;
  /** The current time (stories and tests); defaults to the clock. */
  now?: () => number;
};

const minutesLeft = (expiresAt: string, now: number) => Math.max(0, Math.ceil((Date.parse(expiresAt) - now) / 60_000));

/** The visible banner of "View as": who you are viewing as, read-only, the time left (30 minutes at most) and Exit. */
export function ViewAsBanner({ message, expiresAt, remaining, exitLabel, onExit, onExpire, now = Date.now }: ViewAsBannerProps) {
  const [minutes, setMinutes] = useState(() => minutesLeft(expiresAt, now()));
  useEffect(() => {
    const timer = setInterval(() => setMinutes(minutesLeft(expiresAt, now())), 15_000);
    return () => clearInterval(timer);
  }, [expiresAt, now]);
  useEffect(() => {
    if (minutes === 0) onExpire?.();
  }, [minutes, onExpire]);
  return (
    <Banner
      className="bg-accent-bg"
      action={
        <Button size="sm" variant="secondary" onClick={onExit}>
          <Icon icon={LogOut} />
          {exitLabel}
        </Button>
      }
    >
      <span data-slot="view-as-banner">
        {message} · <span className="whitespace-nowrap">{remaining(minutes)}</span>
      </span>
    </Banner>
  );
}
