import { cn } from "@/lib/utils";

export function Button({ className = "", variant = "default", asChild = false, children, ...props }) {
  const variants = {
    default: "bg-primary text-primary-foreground hover:opacity-90",
    outline: "border border-border bg-background text-foreground hover:bg-muted",
  };
  const classes = cn(
    "inline-flex items-center justify-center rounded-full px-4 py-2 text-xs font-bold transition",
    variants[variant] || variants.default,
    className
  );

  if (asChild && typeof children === "object" && children !== null) {
    return <span className={classes}>{children}</span>;
  }

  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  );
}
