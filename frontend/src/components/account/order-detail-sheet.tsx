"use client";

import { useState } from "react";
import {
  Loader2,
  MapPin,
  Package,
  ReceiptText,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { AddressLines, AccountAlert, OrderStatusPill } from "@/components/account/ui";
import { OrderTimeline } from "@/components/account/order-timeline";
import { cancelAccountOrder } from "@/lib/account-api";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatCurrency, formatDateTime } from "@/lib/format";
import {
  isCancellable,
  orderItemCount,
  orderNumber,
} from "@/lib/order-status";
import type { AccountOrder } from "@/lib/types/account";

export function OrderDetailSheet({
  order,
  open,
  onOpenChange,
  onCancelled,
}: {
  order: AccountOrder;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCancelled: () => void;
}) {
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const cancellable = isCancellable(order);
  const itemCount = orderItemCount(order);

  const handleCancel = async () => {
    setIsCancelling(true);
    setCancelError(null);

    try {
      await cancelAccountOrder(order.id);
      onCancelled();
      onOpenChange(false);
    } catch (error) {
      setCancelError(
        getApiErrorMessage(
          error,
          "We could not cancel this order. It may already be processing.",
        ),
      );
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full gap-0 overflow-y-auto p-0 sm:max-w-lg"
      >
        <div className="border-b border-border bg-muted/30 px-6 py-5 pr-14">
          <SheetHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <SheetTitle className="font-mono text-sm tracking-wide">
                Order {orderNumber(order.id)}
              </SheetTitle>
              <OrderStatusPill order={order} />
            </div>
            <SheetDescription>
              Placed on {formatDateTime(order.created_at)} · {itemCount}{" "}
              {itemCount === 1 ? "item" : "items"}
            </SheetDescription>
          </SheetHeader>
        </div>

        <div className="space-y-7 px-6 py-6">
          <section>
            <h3 className="flex items-center gap-2 font-heading text-sm font-bold text-foreground">
              <ReceiptText className="size-4 text-primary" />
              Items in this order
            </h3>
            <ul className="mt-3 divide-y divide-border overflow-hidden rounded-xl border border-border">
              {order.orderitems.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-3 bg-card px-4 py-3.5"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Package className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold leading-snug text-foreground">
                        {item.product?.title ?? "Product no longer available"}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {formatCurrency(item.price)} × {item.quantity}
                      </p>
                    </div>
                  </div>
                  <p className="shrink-0 font-heading text-sm font-bold text-foreground">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-3 flex items-center justify-between rounded-xl bg-muted/60 px-4 py-3">
              <span className="text-sm font-semibold text-muted-foreground">
                Order total
              </span>
              <span className="font-heading text-lg font-bold text-foreground">
                {formatCurrency(order.total_price)}
              </span>
            </div>
          </section>

          <section>
            <h3 className="font-heading text-sm font-bold text-foreground">
              Delivery progress
            </h3>
            <div className="mt-3 rounded-xl border border-border p-4">
              <OrderTimeline order={order} />
            </div>
          </section>

          <section>
            <h3 className="flex items-center gap-2 font-heading text-sm font-bold text-foreground">
              <MapPin className="size-4 text-primary" />
              Shipping address
            </h3>
            <div className="mt-3 rounded-xl border border-border p-4 text-sm">
              <AddressLines address={order.shipping_address} />
            </div>
          </section>

          {cancellable && (
            <section className="border-t border-border pt-5">
              {showCancelConfirm ? (
                <div className="rounded-xl border border-destructive/25 bg-destructive/5 p-4">
                  <p className="text-sm font-semibold text-foreground">
                    Cancel this order?
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Cancelling is permanent. This option disappears once
                    processing begins.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={handleCancel}
                      disabled={isCancelling}
                    >
                      {isCancelling ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <XCircle className="size-4" />
                      )}
                      Yes, cancel order
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowCancelConfirm(false)}
                      disabled={isCancelling}
                    >
                      Keep order
                    </Button>
                  </div>
                  {cancelError && (
                    <p className="mt-2 text-xs font-medium text-destructive">
                      {cancelError}
                    </p>
                  )}
                </div>
              ) : (
                <div className="flex flex-col gap-3 rounded-xl border border-border bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Changed your mind?
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      You can cancel while the order is still pending.
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => setShowCancelConfirm(true)}
                  >
                    <XCircle className="size-4" />
                    Cancel order
                  </Button>
                </div>
              )}
            </section>
          )}

          {!cancellable && order.status !== "cancelled" && (
            <AccountAlert tone="info" className="text-xs">
              This order can no longer be cancelled because it has moved past
              the pending stage.
            </AccountAlert>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
