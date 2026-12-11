import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
        outline: "text-foreground border-border",
        success:
          "border-emerald-200 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 dark:border-emerald-800",
        warning:
          "border-amber-200 bg-amber-500/10 text-amber-600 dark:text-amber-400 dark:border-amber-800",
        accent:
          "border-teal-200 bg-teal-600/10 text-teal-700 dark:text-teal-400 dark:border-teal-800",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

import type { BadgeProps } from "@/interfaces";
export type { BadgeProps };

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
