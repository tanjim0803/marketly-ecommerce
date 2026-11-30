import type { LucideIcon } from "lucide-react";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  PackageOpen,
  XCircle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*  Page header                                                               */
/* -------------------------------------------------------------------------- */

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            {eyebrow}
          </p>
        )}
        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Cards                                                                     */
/* -------------------------------------------------------------------------- */

type Tone = "primary" | "blue" | "amber" | "rose" | "violet";

const toneStyles: Record<
  Tone,
  { icon: string; accent: string; bar: string }
> = {
  primary: {
    icon: "bg-primary/10 text-primary ring-primary/20",
    accent: "text-primary",
    bar: "bg-primary",
  },
  blue: {
    icon: "bg-new/10 text-new ring-new/20",
    accent: "text-new",
    bar: "bg-new",
  },
  amber: {
    icon: "bg-warning/15 text-warning ring-warning/25",
    accent: "text-warning",
    bar: "bg-warning",
  },
  rose: {
    icon: "bg-destructive/10 text-destructive ring-destructive/20",
    accent: "text-destructive",
    bar: "bg-destructive",
  },
  violet: {
    icon: "bg-violet-500/10 text-violet-500 ring-violet-500/20",
    accent: "text-violet-500",
    bar: "bg-violet-500",
  },
};

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "primary",
}: {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  tone?: Tone;
}) {
  return (
    <Card className="relative overflow-hidden p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {label}
          </p>
          <p className="mt-2 truncate font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {value}
          </p>
          {hint && (
            <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
          )}
        </div>
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-xl ring-1",
            toneStyles[tone].icon,
          )}
        >
          <Icon className="size-5" />
        </span>
      </div>
    </Card>
  );
}

export function SectionCard({
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <Card className={cn("flex flex-col overflow-hidden", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div>
          <h2 className="font-heading text-base font-bold text-foreground">
            {title}
          </h2>
          {description && (
            <p className="mt-0.5 text-xs text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {action}
      </div>
      <div className={cn("flex-1 p-5", bodyClassName)}>{children}</div>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/*  Pills and badges                                                          */
/* -------------------------------------------------------------------------- */

type PillTone = "success" | "warning" | "danger" | "neutral" | "info";

const pillTones: Record<PillTone, string> = {
  success: "bg-primary/10 text-primary ring-primary/20",
  warning: "bg-warning/15 text-warning ring-warning/25",
  danger: "bg-destructive/10 text-destructive ring-destructive/20",
  neutral: "bg-muted text-muted-foreground ring-border",
  info: "bg-new/10 text-new ring-new/20",
};

export function StatusPill({
  tone = "neutral",
  children,
  className,
}: {
  tone?: PillTone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ring-1",
        pillTones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function StockPill({ quantity }: { quantity: number }) {
  if (quantity <= 0) {
    return <StatusPill tone="danger">Out of stock</StatusPill>;
  }

  if (quantity <= 10) {
    return <StatusPill tone="warning">Low · {quantity}</StatusPill>;
  }

  return <StatusPill tone="success">{quantity} in stock</StatusPill>;
}

const methodTones: Record<string, string> = {
  GET: "bg-new/10 text-new ring-new/20",
  POST: "bg-primary/10 text-primary ring-primary/20",
  PATCH: "bg-warning/15 text-warning ring-warning/25",
  DELETE: "bg-destructive/10 text-destructive ring-destructive/20",
};

export function MethodBadge({ method }: { method: string }) {
  return (
    <span
      className={cn(
        "inline-flex min-w-14 items-center justify-center rounded-md px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ring-1",
        methodTones[method] ?? methodTones.GET,
      )}
    >
      {method}
    </span>
  );
}

export function AdminBadge() {
  return (
    <Badge className="gap-1 rounded-full normal-case tracking-normal">
      <CheckCircle2 className="size-3" />
      Admin
    </Badge>
  );
}

/* -------------------------------------------------------------------------- */
/*  Alerts and empty states                                                   */
/* -------------------------------------------------------------------------- */

const alertTones = {
  error: {
    wrap: "border-destructive/25 bg-destructive/10 text-destructive",
    Icon: XCircle,
  },
  success: {
    wrap: "border-primary/25 bg-primary/10 text-primary",
    Icon: CheckCircle2,
  },
  warning: {
    wrap: "border-warning/30 bg-warning/10 text-warning",
    Icon: AlertTriangle,
  },
  info: {
    wrap: "border-new/25 bg-new/10 text-new",
    Icon: Info,
  },
} as const;

export function InlineAlert({
  tone = "info",
  children,
  className,
}: {
  tone?: keyof typeof alertTones;
  children: React.ReactNode;
  className?: string;
}) {
  const { wrap, Icon } = alertTones[tone];

  return (
    <div
      className={cn(
        "flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm",
        wrap,
        className,
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function EmptyState({
  icon: Icon = PackageOpen,
  title,
  description,
  action,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <Icon className="size-7" />
      </span>
      <div>
        <p className="font-heading text-base font-bold text-foreground">
          {title}
        </p>
        {description && (
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Tables                                                                    */
/* -------------------------------------------------------------------------- */

export function TableSkeleton({
  rows = 5,
  columns = 5,
}: {
  rows?: number;
  columns?: number;
}) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <tr key={rowIndex} className="border-b border-border last:border-0">
          {Array.from({ length: columns }).map((__, columnIndex) => (
            <td key={columnIndex} className="px-4 py-3.5">
              <div
                className={cn(
                  "h-4 animate-pulse rounded bg-muted",
                  columnIndex === 0 ? "w-40" : "w-20",
                )}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

export function ProgressBar({
  value,
  tone = "primary",
  className,
}: {
  value: number;
  tone?: Tone;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-muted", className)}>
      <div
        className={cn("h-full rounded-full transition-all", toneStyles[tone].bar)}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
