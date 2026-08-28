import { cn } from "@/lib/cn";

const tones: Record<string, string> = {
  success: "bg-success/10 text-success",
  warning: "bg-warning/15 text-warning",
  danger: "bg-danger/10 text-danger",
  info: "bg-info/10 text-info",
  gold: "bg-accent/15 text-primary",
  muted: "bg-line text-muted",
  primary: "bg-primary/10 text-primary",
};

export function Badge({
  children,
  tone = "muted",
  className,
}: {
  children: React.ReactNode;
  tone?: keyof typeof tones;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-wide",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function statusTone(status: string): keyof typeof tones {
  const s = status.toLowerCase();
  if (["active", "paid", "verified", "published", "available", "success"].includes(s)) return "success";
  if (["pending", "partial", "follow_up", "attention", "onboarding", "nearly_full", "dp"].includes(s))
    return "warning";
  if (["overdue", "lost", "cancelled", "suspended", "inactive", "danger", "sold_out"].includes(s))
    return "danger";
  if (["gold", "platinum", "vip"].includes(s)) return "gold";
  if (["new_lead", "contacted", "draft", "candidate"].includes(s)) return "info";
  return "primary";
}
