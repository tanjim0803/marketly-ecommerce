"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  AccountAlert,
  AccountEmptyState,
  AccountPageHeader,
  AccountSection,
  ShippingAddressCard,
  StatusPill,
} from "@/components/account/ui";
import {
  createAccountAddress,
  deleteAccountAddress,
  updateAccountAddress,
} from "@/lib/account-api";
import { getApiErrorMessage } from "@/lib/api-error";
import { useAccountAddresses } from "@/lib/use-account-data";
import type { ShippingAddress } from "@/lib/types/account";

const addressSchema = z.object({
  name: z.string().min(2, "Recipient name is required"),
  address_line1: z.string().min(3, "Address line 1 is required"),
  address_line2: z.string().optional(),
  city: z.string().min(2, "City is required"),
  state: z.string().min(1, "State is required"),
  pin_code: z.string().min(3, "PIN / ZIP code is required"),
  country: z.string().min(2, "Country is required"),
});

type AddressFormData = z.infer<typeof addressSchema>;

const EMPTY_ADDRESS: AddressFormData = {
  name: "",
  address_line1: "",
  address_line2: "",
  city: "",
  state: "",
  pin_code: "",
  country: "",
};

function AddressFormSheet({
  address,
  open,
  onOpenChange,
  onSaved,
}: {
  address: ShippingAddress | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
    defaultValues: address
      ? {
          name: address.name,
          address_line1: address.address_line1,
          address_line2: address.address_line2 ?? "",
          city: address.city,
          state: address.state,
          pin_code: address.pin_code,
          country: address.country,
        }
      : EMPTY_ADDRESS,
  });

  const onSubmit = async (data: AddressFormData) => {
    setServerError(null);

    const payload = {
      name: data.name.trim(),
      address_line1: data.address_line1.trim(),
      address_line2: data.address_line2?.trim() || null,
      city: data.city.trim(),
      state: data.state.trim(),
      pin_code: data.pin_code.trim(),
      country: data.country.trim(),
    };

    try {
      if (address) {
        await updateAccountAddress(address.id, payload);
      } else {
        await createAccountAddress(payload);
      }

      onSaved();
      onOpenChange(false);
    } catch (error) {
      setServerError(
        getApiErrorMessage(
          error,
          "We could not save this address. Please check the fields and try again.",
        ),
      );
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full gap-0 overflow-y-auto sm:max-w-md"
      >
        <SheetHeader>
          <SheetTitle>
            {address ? "Edit delivery address" : "Add a delivery address"}
          </SheetTitle>
          <SheetDescription>
            {address
              ? "Update the details used for deliveries to this address."
              : "Save an address to make checkout faster next time."}
          </SheetDescription>
        </SheetHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-5 space-y-4"
          noValidate
        >
          {serverError && <AccountAlert tone="error">{serverError}</AccountAlert>}

          <div className="space-y-2">
            <Label htmlFor="address-name">Recipient name</Label>
            <Input
              id="address-name"
              placeholder="Jane Doe"
              {...register("name")}
              aria-invalid={Boolean(errors.name)}
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="address-line1">Address line 1</Label>
            <Input
              id="address-line1"
              placeholder="Flat / house number and street"
              {...register("address_line1")}
              aria-invalid={Boolean(errors.address_line1)}
            />
            {errors.address_line1 && (
              <p className="text-xs text-destructive">
                {errors.address_line1.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="address-line2">
              Address line 2{" "}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </Label>
            <Input
              id="address-line2"
              placeholder="Apartment, suite, landmark"
              {...register("address_line2")}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="address-city">City</Label>
              <Input
                id="address-city"
                placeholder="Dhaka"
                {...register("city")}
                aria-invalid={Boolean(errors.city)}
              />
              {errors.city && (
                <p className="text-xs text-destructive">{errors.city.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="address-state">State / region</Label>
              <Input
                id="address-state"
                placeholder="Dhaka Division"
                {...register("state")}
                aria-invalid={Boolean(errors.state)}
              />
              {errors.state && (
                <p className="text-xs text-destructive">
                  {errors.state.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="address-pin">PIN / ZIP code</Label>
              <Input
                id="address-pin"
                placeholder="1207"
                {...register("pin_code")}
                aria-invalid={Boolean(errors.pin_code)}
              />
              {errors.pin_code && (
                <p className="text-xs text-destructive">
                  {errors.pin_code.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="address-country">Country</Label>
              <Input
                id="address-country"
                placeholder="Bangladesh"
                {...register("country")}
                aria-invalid={Boolean(errors.country)}
              />
              {errors.country && (
                <p className="text-xs text-destructive">
                  {errors.country.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t border-border pt-4 sm:flex-row">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <CheckCircle2 className="size-4" />
              )}
              {address ? "Save changes" : "Add address"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}

export function AddressesView() {
  const { addresses, isLoading, isRefreshing, error, reload } =
    useAccountAddresses();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ShippingAddress | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (address: ShippingAddress) => {
    setEditing(address);
    setFormOpen(true);
  };

  const handleDelete = async (address: ShippingAddress) => {
    setDeletingId(address.id);
    setActionError(null);

    try {
      await deleteAccountAddress(address.id);
      setPendingDeleteId(null);
      setNotice("Address removed from your address book.");
      void reload();
    } catch (deleteError) {
      setActionError(
        getApiErrorMessage(deleteError, "We could not delete this address."),
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleSaved = () => {
    setNotice(
      editing
        ? "Address updated successfully."
        : "New address added to your address book.",
    );
    void reload();
  };

  return (
    <div className="space-y-6">
      <AccountPageHeader
        eyebrow="Delivery"
        title="Saved addresses"
        description="Manage the delivery addresses available at checkout. The first address is treated as your default."
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => void reload()}
              disabled={isRefreshing}
            >
              {isRefreshing ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <RefreshCw className="size-4" />
              )}
              Refresh
            </Button>
            <Button onClick={openCreate}>
              <Plus className="size-4" />
              Add address
            </Button>
          </>
        }
      />

      {notice && (
        <AccountAlert tone="success">
          <div className="flex items-start justify-between gap-3">
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss message"
              className="shrink-0 opacity-70 transition-opacity hover:opacity-100"
            >
              <X className="size-3.5" />
            </button>
          </div>
        </AccountAlert>
      )}

      {(error || actionError) && (
        <AccountAlert tone="error">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>{error ?? actionError}</span>
            <button
              type="button"
              onClick={() => {
                setActionError(null);
                void reload();
              }}
              className="font-semibold underline underline-offset-2"
            >
              Try again
            </button>
          </div>
        </AccountAlert>
      )}

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="h-48 animate-pulse rounded-xl border border-border bg-muted/40"
            />
          ))}
        </div>
      ) : addresses.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card">
          <AccountEmptyState
            icon={MapPin}
            title="No addresses saved"
            description="Add your first delivery address so checkout stays quick."
            action={
              <Button onClick={openCreate}>
                <Plus className="size-4" />
                Add address
              </Button>
            }
          />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((address, index) => {
            const isDefault = index === 0;
            const isPendingDelete = pendingDeleteId === address.id;

            return (
              <ShippingAddressCard
                key={address.id}
                address={address}
                isDefault={isDefault}
                badge={
                  isDefault ? <StatusPill tone="success">Default</StatusPill> : undefined
                }
                footer={
                  isPendingDelete ? (
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-destructive">
                        Delete this address permanently?
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => void handleDelete(address)}
                          disabled={deletingId === address.id}
                        >
                          {deletingId === address.id ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="size-3.5" />
                          )}
                          Delete
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setPendingDeleteId(null)}
                          disabled={deletingId === address.id}
                        >
                          Keep
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEdit(address)}
                      >
                        <Pencil className="size-3.5" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => setPendingDeleteId(address.id)}
                      >
                        <Trash2 className="size-3.5" />
                        Delete
                      </Button>
                    </div>
                  )
                }
              />
            );
          })}
        </div>
      )}

      <AccountSection
        title="Address book details"
        description="How saved addresses work with checkout."
        icon={MapPin}
      >
        <ul className="grid gap-3 text-xs leading-relaxed text-muted-foreground sm:grid-cols-2">
          <li className="rounded-lg border border-border bg-muted/20 px-3.5 py-3">
            Add multiple addresses and choose one at checkout. The first saved
            address is shown as your default here.
          </li>
          <li className="rounded-lg border border-border bg-muted/20 px-3.5 py-3">
            Addresses are private to your account. Orders keep a snapshot of the
            address used at the time of purchase.
          </li>
        </ul>
      </AccountSection>

      {formOpen && (
        <AddressFormSheet
          key={editing?.id ?? "new-address"}
          address={editing}
          open={formOpen}
          onOpenChange={(open) => {
            setFormOpen(open);
            if (!open) setEditing(null);
          }}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
