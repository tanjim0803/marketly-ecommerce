"use client";

import { useCallback, useEffect, useState } from "react";

import { getAccountAddresses, getAccountOrders } from "@/lib/account-api";
import { getApiErrorMessage } from "@/lib/api-error";
import { sortOrdersNewestFirst } from "@/lib/order-status";
import type { AccountOrder, ShippingAddress } from "@/lib/types/account";

type LoadMode = "initial" | "refresh";

export function useAccountOrders() {
  const [orders, setOrders] = useState<AccountOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = useCallback(async (mode: LoadMode) => {
    if (mode === "initial") setIsLoading(true);
    setIsRefreshing(true);
    setError(null);

    try {
      const data = await getAccountOrders();
      setOrders(sortOrdersNewestFirst(data));
    } catch (fetchError) {
      setError(
        getApiErrorMessage(fetchError, "We could not load your orders."),
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    // Initial and manually-triggered loads share one function.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchOrders("initial");
  }, [fetchOrders]);

  const reload = useCallback(() => fetchOrders("refresh"), [fetchOrders]);

  return { orders, isLoading, isRefreshing, error, reload };
}

export function useAccountAddresses() {
  const [addresses, setAddresses] = useState<ShippingAddress[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAddresses = useCallback(async (mode: LoadMode) => {
    if (mode === "initial") setIsLoading(true);
    setIsRefreshing(true);
    setError(null);

    try {
      const data = await getAccountAddresses();
      setAddresses(data);
    } catch (fetchError) {
      setError(
        getApiErrorMessage(fetchError, "We could not load your saved addresses."),
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    // Initial and manually-triggered loads share one function.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchAddresses("initial");
  }, [fetchAddresses]);

  const reload = useCallback(() => fetchAddresses("refresh"), [fetchAddresses]);

  return { addresses, isLoading, isRefreshing, error, reload };
}
