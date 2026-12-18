import React, { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import useAuth from "../../hooks/useAuth";
import {
  Text,
  Modal,
  Button,
  Group,
  ActionIcon,
  Badge,
  Stack,
  Center,
  Loader,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  IconTrash,
  IconShoppingCart,
  IconCheck,
  IconAlertCircle,
  IconChevronDown,
  IconChevronRight,
} from "@tabler/icons-react";
import { toast } from "react-toastify";
import { PageHeader } from "../../components/dashboard/DashboardUI";

function Cart() {
  const axiosPrivate = useAxiosPrivate();
  const { auth } = useAuth();
  const [productId, setDeleteId] = useState("");
  const [deleteGroup, setDeleteGroup] = useState(null);
  const [expandedCategories, setExpandedCategories] = useState({});
  const queryClient = useQueryClient();
  const [deleteOpened, { open: openDelete, close: closeDelete }] =
    useDisclosure(false);
  const [clearOpened, { open: openClear, close: closeClear }] =
    useDisclosure(false);
  const [checkoutOpened, { open: openCheckout, close: closeCheckout }] =
    useDisclosure(false);

  const productMap = {
    gVoice: "GoogleVoice",
    mail: "TextNow/Mail",
    file: "File",
    dump: "Dump",
    card: "Card",
    account: "Account",
    ssn: "SSN/DOB",
  };

  function useShoppingCart() {
    return useQuery(
      [`shoppingCart-${auth?.userId}`],
      async () => {
        const { data } = await axiosPrivate.get(`/cart/${auth?.userId}`);
        return data;
      },
      {
        keepPreviousData: true,
        refetchInterval: 5000,
      }
    );
  }

  const { isLoading: loadingCart, data: cartData } = useShoppingCart();
  const totalItems = cartData?.cart?.length || 0;

  const toCents = (val) => Math.round((Number(val) || 0) * 100);
  const fromCents = (cents) => Number((cents / 100).toFixed(2));

  const totalPriceCents =
    cartData?.cart?.reduce(
      (accumulator, currentValue) => accumulator + toCents(currentValue.price),
      0
    ) || 0;
  const totalPrice = fromCents(totalPriceCents);

  const groupedCart = useMemo(() => {
    const groups = {};
    (cartData?.cart || []).forEach((item) => {
      const cat = item?.category || "other";
      if (!groups[cat]) {
        groups[cat] = {
          category: cat,
          label: productMap[cat] || cat,
          items: [],
          totalCents: 0,
        };
      }
      groups[cat].items.push(item);
      groups[cat].totalCents += toCents(item?.price);
    });
    return Object.values(groups).map((g) => ({
      ...g,
      totalPrice: fromCents(g.totalCents),
    }));
  }, [cartData?.cart]);

  const toggleCategoryExpand = (cat) => {
    setExpandedCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  function formatCurrency(number) {
    return Number.parseFloat(number)
      .toFixed(2)
      .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  const deleteProduct = () => {
    return axiosPrivate.delete(`/cart/${auth?.userId}/product/${productId}`);
  };
  const { isLoading: isDeleting, mutate: deleteProductMutate } = useMutation(
    deleteProduct,
    {
      onSuccess: (response) => {
        const text = response?.data?.message || "Order placed successfully";
        toast.success(text);
        queryClient.invalidateQueries([`shoppingCart-${auth?.userId}`]);
        queryClient.invalidateQueries(["payments"]);
        queryClient.invalidateQueries([`orders-${auth?.userId}`]);
      },
      onError: (err) => {
        const text = err?.response?.data?.message || "Something went wrong!!";
        toast.error(text);
      },
    }
  );

  const handleDelete = () => {
    if (deleteGroup) {
      deleteCategoryMutate(deleteGroup);
    } else {
      deleteProductMutate();
    }
    closeDelete();
  };

  const { isLoading: isDeletingCategory, mutate: deleteCategoryMutate } = useMutation(
    async (group) => {
      await Promise.all(
        group.items.map((item) =>
          axiosPrivate.delete(`/cart/${auth?.userId}/product/${item.productId}`)
        )
      );
    },
    {
      onSuccess: () => {
        toast.success(`Removed ${deleteGroup?.label || "category"} items from cart`);
        setDeleteGroup(null);
        queryClient.invalidateQueries([`shoppingCart-${auth?.userId}`]);
      },
      onError: (err) => {
        toast.error(err?.response?.data?.message || "Something went wrong!!");
      },
    }
  );

  const clearCart = () => {
    return axiosPrivate.delete(`/cart/products/${auth?.userId}`);
  };
  const { isLoading: clearCartLoading, mutate: clearCartMutate } = useMutation(
    clearCart,
    {
      onSuccess: (response) => {
        const text = response?.data?.message || "Order placed successfully";
        toast.success(text);
        queryClient.invalidateQueries([`shoppingCart-${auth?.userId}`]);
        queryClient.invalidateQueries(["payments"]);
        queryClient.invalidateQueries([`orders-${auth?.userId}`]);
      },
      onError: (err) => {
        const text = err?.response?.data?.message || "Something went wrong!!";
        toast.error(text);
      },
    }
  );
  const handleClear = () => {
    clearCartMutate();
    closeClear();
  };

  const checkout = () => {
    return axiosPrivate.post(`/orders/${auth?.userId}`);
  };
  const { isLoading: checkoutLoading, mutate: checkoutMutate } = useMutation(
    checkout,
    {
      onSuccess: (response) => {
        const text = response?.data?.message || "Order placed successfully";
        toast.success(text);
        queryClient.invalidateQueries([`shoppingCart-${auth?.userId}`]);
        queryClient.invalidateQueries(["payments"]);
        queryClient.invalidateQueries([`orders-${auth?.userId}`]);
      },
      onError: (err) => {
        const text = err?.response?.data?.message || "Something went wrong!!";
        toast.error(text);
      },
    }
  );
  const handleCheckout = () => {
    checkoutMutate();
    closeCheckout();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<IconShoppingCart size={22} />}
        title="Checkout Terminal"
        subtitle="Review your selected items before confirming your order."
        right={
          <span className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono-code text-xs font-semibold">
            {totalItems} {totalItems === 1 ? "Item" : "Items"}
          </span>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div
          className={`${
            cartData?.cart?.length > 0 ? "lg:col-span-8" : "lg:col-span-12"
          } vault-card rounded-2xl p-5`}
        >
          <div className="vault-table-wrap" tabIndex={0} role="region" aria-label="Shopping cart items">
            <table className="vault-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Product Category</th>
                  <th>Qty</th>
                  <th>Subtotal</th>
                  <th style={{ textAlign: "center" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {loadingCart ? (
                  <tr>
                    <td colSpan={5}>
                      <Center py="xl">
                        <Loader color="teal" />
                      </Center>
                    </td>
                  </tr>
                ) : !groupedCart.length ? (
                  <tr>
                    <td colSpan={5}>
                      <Stack align="center" spacing="xs" py="xl">
                        <IconShoppingCart
                          size={40}
                          className="text-slate-600"
                        />
                        <Text color="dimmed" size="md">
                          Your cart is empty
                        </Text>
                      </Stack>
                    </td>
                  </tr>
                ) : (
                  groupedCart.map((group, index) => {
                    const isExpanded = !!expandedCategories[group.category];
                    return (
                      <React.Fragment key={group.category}>
                        <tr>
                          <td className="font-mono-code text-slate-400">
                            {index + 1}
                          </td>
                          <td>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => toggleCategoryExpand(group.category)}
                                className="p-1 rounded-md hover:bg-white/[0.08] text-slate-400 hover:text-white transition-colors"
                                aria-label={`Toggle ${group.label} items`}
                              >
                                {isExpanded ? (
                                  <IconChevronDown size={15} />
                                ) : (
                                  <IconChevronRight size={15} />
                                )}
                              </button>
                              <Badge size="md" variant="light" color="teal">
                                {group.label}
                              </Badge>
                            </div>
                          </td>
                          <td>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono-code font-semibold bg-white/[0.06] text-slate-200 border border-white/[0.08]">
                              {group.items.length}x
                            </span>
                          </td>
                          <td className="font-mono-code font-semibold text-emerald-300">
                            ${formatCurrency(group.totalPrice)}
                          </td>
                          <td style={{ textAlign: "center" }}>
                            <ActionIcon
                              color="red"
                              variant="light"
                              onClick={() => {
                                setDeleteGroup(group);
                                setDeleteId("");
                                openDelete();
                              }}
                              loading={
                                isDeletingCategory &&
                                deleteGroup?.category === group.category
                              }
                              aria-label={`Remove all ${group.label} items`}
                            >
                              <IconTrash size={17} />
                            </ActionIcon>
                          </td>
                        </tr>
                        {isExpanded &&
                          group.items.map((item, subIdx) => (
                            <tr
                              key={item.productId || subIdx}
                              className="bg-black/30"
                            >
                              <td className="font-mono-code text-xs text-slate-500 pl-8">
                                {index + 1}.{subIdx + 1}
                              </td>
                              <td className="text-xs text-slate-400">
                                {item.description || `${group.label} #${subIdx + 1}`}
                              </td>
                              <td className="font-mono-code text-xs text-slate-400">
                                1x
                              </td>
                              <td className="font-mono-code text-xs text-slate-300">
                                ${formatCurrency(item.price)}
                              </td>
                              <td style={{ textAlign: "center" }}>
                                <ActionIcon
                                  size="sm"
                                  color="red"
                                  variant="subtle"
                                  onClick={() => {
                                    setDeleteGroup(null);
                                    setDeleteId(item.productId);
                                    openDelete();
                                  }}
                                  loading={
                                    isDeleting && productId === item.productId
                                  }
                                  aria-label="Remove item"
                                >
                                  <IconTrash size={14} />
                                </ActionIcon>
                              </td>
                            </tr>
                          ))}
                      </React.Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {cartData?.cart?.length > 0 && (
          <div className="lg:col-span-4 vault-card-accent rounded-2xl p-6 space-y-5">
            <div>
              <span className="text-[11px] font-mono-code uppercase tracking-widest text-emerald-400">
                Order Summary
              </span>
              <h2 className="font-display text-lg font-bold text-white mt-0.5">
                Ready to Purchase
              </h2>
            </div>

            <div className="space-y-3 py-4 border-y border-white/[0.08]">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Total Items</span>
                <span className="font-mono-code font-semibold text-white">
                  {totalItems}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300 font-medium">Total Price</span>
                <span className="font-mono-code text-2xl font-bold text-emerald-400">
                  ${formatCurrency(totalPrice)}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <Button
                fullWidth
                size="md"
                radius="md"
                leftIcon={<IconCheck size={18} />}
                onClick={openCheckout}
                loading={checkoutLoading}
                sx={{
                  backgroundColor: "#10b981",
                  color: "#022c22",
                  fontWeight: 700,
                  "&:hover": { backgroundColor: "#34d399" },
                }}
              >
                Checkout Now
              </Button>

              <Button
                fullWidth
                leftIcon={<IconTrash size={16} />}
                variant="subtle"
                color="red"
                onClick={openClear}
                loading={clearCartLoading}
              >
                Clear Cart
              </Button>
            </div>
          </div>
        )}
      </div>

      <Modal
        opened={deleteOpened}
        onClose={() => {
          setDeleteGroup(null);
          closeDelete();
        }}
        title={deleteGroup ? `Remove ${deleteGroup.label}` : "Remove Item"}
        centered
      >
        <Text size="sm">
          {deleteGroup
            ? `Are you sure you want to remove all ${deleteGroup.items.length} ${deleteGroup.label} item(s) from your cart?`
            : "Are you sure you want to remove this item from your cart?"}
        </Text>
        <Group position="right" mt="md">
          <Button
            variant="default"
            onClick={() => {
              setDeleteGroup(null);
              closeDelete();
            }}
          >
            Cancel
          </Button>
          <Button
            color="red"
            onClick={handleDelete}
            loading={isDeleting || isDeletingCategory}
          >
            Remove
          </Button>
        </Group>
      </Modal>

      <Modal
        opened={clearOpened}
        onClose={closeClear}
        title="Clear Cart"
        centered
      >
        <Stack align="center" spacing="sm">
          <IconAlertCircle size={40} color="orange" />
          <Text size="sm" align="center">
            Are you sure you want to remove <b>ALL</b> items ({totalItems}) from
            your cart? This action cannot be undone.
          </Text>
        </Stack>
        <Group position="center" mt="md" grow w="100%">
          <Button variant="default" onClick={closeClear}>
            Cancel
          </Button>
          <Button color="red" onClick={handleClear} loading={clearCartLoading}>
            Clear All
          </Button>
        </Group>
      </Modal>

      <Modal
        opened={checkoutOpened}
        onClose={closeCheckout}
        title="Confirm Checkout"
        centered
      >
        <Stack spacing="md">
          <Text size="sm">
            You are about to purchase <b>{totalItems}</b> items for a total of{" "}
            <Text span weight={700} color="teal">
              ${formatCurrency(totalPrice)}
            </Text>
            .
          </Text>
          <Text size="xs" color="dimmed">
            The amount will be deducted from your account balance immediately.
          </Text>
        </Stack>
        <Group position="right" mt="md">
          <Button variant="default" onClick={closeCheckout}>
            Cancel
          </Button>
          <Button
            color="teal"
            onClick={handleCheckout}
            loading={checkoutLoading}
          >
            Confirm Purchase
          </Button>
        </Group>
      </Modal>
    </div>
  );
}

export default Cart;
