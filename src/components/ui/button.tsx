import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-all duration-300 disabled:opacity-60",
  {
    variants: {
      variant: {
        cyan: "bg-ember text-navy-deep hover:bg-ember-light",
        solid: "bg-ember text-navy-deep hover:bg-ember-light",
        outline: "border-2 border-white/80 text-white hover:bg-white/10",
        navy: "bg-navy text-white hover:bg-navy-soft",
        ghost: "bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/20",
      },
    },
    defaultVariants: { variant: "cyan" },
  },
);

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, asChild, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant }), className)}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";
