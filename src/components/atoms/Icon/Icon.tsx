import type { LucideIcon } from "lucide-react";
import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

const sizes = { sm: 14, md: 16, lg: 20 } as const;

export type IconProps = Omit<SVGProps<SVGSVGElement>, "ref"> & {
  /** A Lucide icon component, for example `Save` from `lucide-react`. */
  icon: LucideIcon;
  /** 14, 16 (default) or 20 px. */
  size?: keyof typeof sizes;
  /** Accessible name. Without it the icon is decorative and hidden from assistive technology. */
  label?: string;
};

/** A Lucide icon at a token size. It inherits the text color (`currentColor`). */
export function Icon({ icon: LucideComponent, size = "md", label, className, ...props }: IconProps) {
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
  return (
    <LucideComponent
      width={sizes[size]}
      height={sizes[size]}
      strokeWidth={2}
      className={cn("shrink-0", className)}
      {...a11y}
      {...props}
    />
  );
}
