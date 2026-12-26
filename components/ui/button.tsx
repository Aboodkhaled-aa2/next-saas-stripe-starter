import * as React from "react";
import { cva, VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 text-sm font-semibold tracking-[0.01em] transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/80 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:opacity-50 disabled:cursor-not-allowed ring-offset-background select-none active:scale-[0.97] hover:-translate-y-px",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-500 text-white shadow-lg shadow-blue-950/40 hover:from-blue-500 hover:via-blue-400 hover:to-indigo-400 hover:shadow-blue-500/25",
        destructive:
          "bg-gradient-to-r from-rose-600 to-red-500 text-white shadow-lg shadow-red-950/30 hover:from-rose-500 hover:to-red-400",
        outline:
          "border border-blue-400/25 bg-white/[0.03] text-slate-100 hover:border-blue-400/60 hover:bg-blue-500/10 hover:text-white",
        secondary:
          "border border-violet-400/15 bg-gradient-to-r from-indigo-500/15 to-violet-500/15 text-indigo-100 hover:border-violet-300/35 hover:from-indigo-500/25 hover:to-violet-500/25",
        ghost: "text-slate-300 hover:bg-blue-500/10 hover:text-white",
        link: "text-blue-400 underline-offset-4 hover:text-violet-300 hover:underline",
        disable:
          "border border-slate-700 bg-slate-900/60 text-slate-500 cursor-not-allowed",
      },
      size: {
        default: "h-10 px-5",
        sm: "h-9 px-3.5 text-xs",
        lg: "h-12 px-8 text-base",
        icon: "size-10",
      },
      rounded: {
        default: "rounded-xl",
        sm: "rounded-lg",
        lg: "rounded-xl",
        xl: "rounded-2xl",
        "2xl": "rounded-2xl",
        full: "rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      rounded: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, rounded, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, rounded, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
