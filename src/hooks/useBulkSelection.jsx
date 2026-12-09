import { useState, useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import useAxiosPrivate from "./useAxiosPrivate";
import useAuth from "./useAuth";

export function useBulkSelection(productType) {
  const axiosPrivate = useAxiosPrivate();
  const { auth } = useAuth();
  const queryClient = useQueryClient();
  const [selectedIds, setSelectedIds] = useState([]);

  const toggleRow = useCallback((id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const toggleAll = useCallback((availableIds = []) => {
    setSelectedIds((prev) => {
      if (!availableIds.length) return [];
      const allOnPageSelected = availableIds.every((id) => prev.includes(id));
      if (allOnPageSelected) {
        return prev.filter((id) => !availableIds.includes(id));
      }
      const next = new Set(prev);
      availableIds.forEach((id) => next.add(id));
      return Array.from(next);
    });
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedIds([]);
  }, []);

  const { mutate: bulkAddMutate, isLoading: isBulkAdding } = useMutation(
    (payload) => axiosPrivate.post("/cart", payload),
    {
      onSuccess: (response) => {
        const added = response?.data?.addedCount ?? selectedIds.length;
        toast.success(
          added > 0
            ? `Added ${added} item${added === 1 ? "" : "s"} to cart`
            : response?.data?.message || "Cart updated"
        );
        setSelectedIds([]);
        queryClient.invalidateQueries([`shoppingCart-${auth?.userId}`]);
        queryClient.invalidateQueries([`shoppingCartac-${auth?.userId}`]);
        queryClient.invalidateQueries([`shoppingCartcard-${auth?.userId}`]);
        queryClient.invalidateQueries([`shoppingCartGvoice-${auth?.userId}`]);
        queryClient.invalidateQueries([`shoppingCartMail-${auth?.userId}`]);
        queryClient.invalidateQueries([`shoppingCartfiles-${auth?.userId}`]);
        queryClient.invalidateQueries([`shoppingCartDump-${auth?.userId}`]);
      },
      onError: (err) => {
        toast.error(err?.response?.data?.message || "Failed to add items to cart");
      },
    }
  );

  const submitBulkAdd = useCallback(() => {
    if (!selectedIds.length || !auth?.userId) return;
    const payload = selectedIds.map((productId) => ({
      userId: auth.userId,
      productId,
      productType,
    }));
    bulkAddMutate(payload);
  }, [selectedIds, auth?.userId, productType, bulkAddMutate]);

  return {
    selectedIds,
    toggleRow,
    toggleAll,
    clearSelection,
    submitBulkAdd,
    isBulkAdding,
  };
}

