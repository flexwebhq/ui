import { cn } from "@/lib/utils";

export type BrandHeaderProps = {
  /** The site or company name. */
  name: string;
  /** One or two letters for the logo tile when there is no logo image. */
  initials: string;
  logoUrl?: string | null;
  /** A short line under the name. */
  tagline?: string;
  className?: string;
};

/**
 * Whose screen this is: the logo (or the initials on an accent tile) and the name. The logo is decorative because
 * the name is always written next to it. The accent follows the brand layer (`data-brand`, src/styles/brand.css).
 */
export function BrandHeader({ name, initials, logoUrl, tagline, className }: BrandHeaderProps) {
  return (
    <div data-slot="brand-header" className={cn("flex items-center gap-3", className)}>
      {logoUrl ? (
        <img src={logoUrl} alt="" className="size-10 shrink-0 rounded-md object-contain" />
      ) : (
        <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-md bg-accent-ink font-semibold text-on-accent">
          {initials}
        </span>
      )}
      <div className="grid min-w-0">
        <p className="truncate font-semibold text-ink">{name}</p>
        {tagline && <p className="truncate text-sm text-ink-2">{tagline}</p>}
      </div>
    </div>
  );
}
