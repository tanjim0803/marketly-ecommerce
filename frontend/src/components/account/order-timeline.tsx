import { Check, Clock, XCircle } from "lucide-react";

import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  getOrderLifecycle,
  ORDER_STATUS_META,
  trackingStep,
} from "@/lib/order-status";
import type { AccountOrder } from "@/lib/types/account";

const STEPS = [
  { label: "Order placed", description: "We received your order." },
  { label: "Processing", description: "Your items are being packed." },
  { label: "Shipped", description: "Handed over to the delivery partner." },
  { label: "Delivered", description: "Dropped off at your address." },
];

export function OrderTimeline({
  order,
  compact = false,
}: {
  order: AccountOrder;
  compact?: boolean;
}) {
  const lifecycle = getOrderLifecycle(order);
  const meta = ORDER_STATUS_META[lifecycle];
  const currentStep = trackingStep(order);

  if (lifecycle === "cancelled") {
    return (
      <div className="flex items-start gap-3 rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3.5">
        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive ring-1 ring-destructive/20">
          <XCircle className="size-4" />
        </span>
        <div>
          <p className="font-heading text-sm font-bold text-foreground">
            Order cancelled
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
            {meta.description}
          </p>
        </div>
      </div>
    );
  }

  const progress = (currentStep / (STEPS.length - 1)) * 100;

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Tracking
        </p>
        <span className="text-[11px] font-semibold text-primary">
          {Math.round(progress)}%
        </span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>

      <ol className="mt-4">
        {STEPS.map((step, index) => {
          const isDone = index < currentStep;
          const isCurrent = index === currentStep;
          const isUpcoming = index > currentStep;

          return (
            <li key={step.label} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full ring-1 transition-colors",
                    isDone && "bg-primary text-primary-foreground ring-primary",
                    isCurrent &&
                      "bg-primary/10 text-primary ring-primary/40 ring-2",
                    isUpcoming &&
                      "bg-muted text-muted-foreground/60 ring-border",
                  )}
                >
                  {isDone ? (
                    <Check className="size-3.5" />
                  ) : isCurrent ? (
                    <Clock className="size-3.5" />
                  ) : (
                    <span className="size-1.5 rounded-full bg-muted-foreground/40" />
                  )}
                </span>
                {index < STEPS.length - 1 && (
                  <span
                    className={cn(
                      "my-1 w-px flex-1",
                      index < currentStep ? "bg-primary/40" : "bg-border",
                    )}
                  />
                )}
              </div>

              <div className={cn("min-w-0", index < STEPS.length - 1 && "pb-5")}>
                <div className="flex flex-wrap items-center gap-2">
                  <p
                    className={cn(
                      "font-heading text-sm font-bold",
                      isUpcoming ? "text-muted-foreground" : "text-foreground",
                    )}
                  >
                    {step.label}
                  </p>
                  {isCurrent && (
                    <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-primary">
                      Now
                    </span>
                  )}
                  {isDone && (
                    <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground/70">
                      Done
                    </span>
                  )}
                </div>
                {!compact && (
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    {index === 0
                      ? formatDateTime(order.created_at)
                      : index === currentStep
                        ? meta.description
                        : step.description}
                  </p>
                )}
                {compact && index === 0 && (
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {formatDateTime(order.created_at)}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
