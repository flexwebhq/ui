import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button, type ButtonProps } from "../Button/Button";
import { Icon } from "../Icon/Icon";

const squares = { sm: "w-7 px-0", md: "w-8 px-0", lg: "w-9 px-0" } as const;

export type IconButtonProps = Omit<ButtonProps, "children" | "asChild"> & {
  /** The Lucide icon to show. */
  icon: LucideIcon;
  /** Accessible name, required: the button has no visible text. Also shown as the native tooltip. */
  label: string;
};

/** A square button with only an icon. The label is its accessible name and tooltip. */
export function IconButton({ icon, label, size = "md", variant = "ghost", className, title, ...props }: IconButtonProps) {
  return (
    <Button
      aria-label={label}
      title={title ?? label}
      size={size}
      variant={variant}
      className={cn(squares[size ?? "md"], className)}
      {...props}
    >
      <Icon icon={icon} size={size === "sm" ? "sm" : "md"} />
    </Button>
  );
}
