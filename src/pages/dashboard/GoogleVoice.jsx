import React, { useState, useEffect } from "react";
import Select from "react-select";
import { useForm, Controller } from "react-hook-form";
import PulseLoader from "react-spinners/PulseLoader";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import useAxiosPrivate from '../../hooks/useAxiosPrivate';
import { Loader, Pagination, Checkbox } from "@mantine/core";
import filterOptions from "../filterOptions";
import { useCreateCart } from "../../hooks/useCreateCart";
import useAuth from "../../hooks/useAuth";
import { CgShoppingCart } from "react-icons/cg";
import { IconPhoneCall } from "@tabler/icons-react";
import {
  PageHeader,
  FilterPanel,
  CartActionButton,
  BulkSelectBar,
  reactSelectDarkStyles,
} from "../../components/dashboard/DashboardUI";
import { useBulkSelection } from "../../hooks/useBulkSelection";

function GoogleVoice() {
    const axios = useAxiosPrivate();
  const [state, setState] = useState("");
  const [perPage, setPerPage] = useState(30);
  const [activePage, setPage] = useState(1);

  const createCart = useCreateCart();
  const { auth } = useAuth();
  const {
    selectedIds,
    toggleRow,
    toggleAll,
    clearSelection,
    submitBulkAdd,
    isBulkAdding,
  } = useBulkSelection("gVoice");

  const fetchFiles = () => {
    return axios.get(
      `/gvoices?page=${activePage}&perPage=${perPage}&state=${state}`
    );
  };

  const {
    isLoading: loadingVoices,
    data: googleVoice,
    refetch,
    isRefetching: refetchingGoogeVoice,
  } = useQuery(["files", activePage], fetchFiles, {
    refetchOnWindowFocus: true,
    keepPreviousData: true,
  });

  const totalPages = Math.ceil(googleVoice?.data?.count / perPage);

  // pagination refetch
  useEffect(() => {
    refetch();
  }, [activePage, perPage, state]);

  //end of fetching products------------------
  // reset filters
  const resetFilters = () => {
    setState("");
    setPerPage(20);
  };

  const onSubmitting = (ProductId) => {
    const data = {
      userId: auth?.userId,
      productId: ProductId,
      productType: "gVoice",
    };
    createCart(data);
  };

  function formatCurrency(number) {
    return Number.parseFloat(number)
      .toFixed(2)
      .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }


  // fetching user cart
  function useShoppingCart() {
    return useQuery(
      [`shoppingCartGvoice-${auth?.userId}`],
      async () => {
        const { data } = await axios.get(`/cart/${auth?.userId}`);
        return data;
      },
      {
        keepPreviousData: true,
        refetchInterval: 3000,
        // 5 seconds in milliseconds
      }
    );
  }
  const { isLoading: loadingUserCart, data: cartData } = useShoppingCart();

  // func to checkm if a product is in cart
  function isProductInCart(productId) {
    for (let i = 0; i < cartData?.cart?.length; i++) {
      // Check if the current item's productId matches the target productId
      if (cartData?.cart[i]?.productId === productId) {
        return true;
      }
    }
    return false;
  }



  return (
    <div className="space-y-5">
      <PageHeader
        icon={<IconPhoneCall size={22} />}
        title="Google Voice"
        subtitle="Filter available Google Voice accounts by state."
      />

      <FilterPanel total={googleVoice?.data?.count || 0} onReset={resetFilters}>
        <form className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-400">State</label>
            <Select
              styles={reactSelectDarkStyles}
              options={filterOptions?.state}
              value={state && state.label}
              onChange={(selectOption) => {
                setState(selectOption?.value);
                setPage(1);
              }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-400">Per Page</label>
            <select
              className="vault-input"
              value={perPage}
              onChange={(e) => {
                setPerPage(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Select per page</option>
              <option value="30">30</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
          </div>
        </form>
      </FilterPanel>

      <div className="vault-card rounded-2xl p-5 space-y-4">
        <Pagination
          total={totalPages || 0}
          page={activePage}
          color="teal"
          onChange={setPage}
        />

        <div className="vault-table-wrap" tabIndex={0} role="region" aria-label="Google Voice inventory">
          <table className="vault-table">
            <thead>
              <tr>
                <th>
                  <Checkbox
                    color="teal"
                    transitionDuration={0}
                    checked={
                      googleVoice?.data?.gVoices?.filter((g) => !isProductInCart(g?._id)).length > 0 &&
                      googleVoice?.data?.gVoices
                        ?.filter((g) => !isProductInCart(g?._id))
                        .every((g) => selectedIds.includes(g._id))
                    }
                    indeterminate={
                      selectedIds.length > 0 &&
                      !googleVoice?.data?.gVoices
                        ?.filter((g) => !isProductInCart(g?._id))
                        .every((g) => selectedIds.includes(g._id))
                    }
                    onChange={() =>
                      toggleAll(
                        (googleVoice?.data?.gVoices || [])
                          .filter((g) => !isProductInCart(g?._id))
                          .map((g) => g._id)
                      )
                    }
                  />
                </th>
                <th>#</th>
                <th>State</th>
                <th>Price</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {refetchingGoogeVoice || loadingVoices ? (
                <tr>
                  <td colSpan={5} className="text-center py-8">
                    <PulseLoader color="#34d399" size={10} />
                  </td>
                </tr>
              ) : googleVoice?.data?.message ? (
                <tr>
                  <td colSpan={5} className="text-slate-400 text-center py-8">
                    {googleVoice?.data?.message}
                  </td>
                </tr>
              ) : (
                googleVoice?.data?.gVoices?.map((account, index) => (
                  <tr key={index}>
                    <td>
                      <Checkbox
                        color="teal"
                        transitionDuration={0}
                        disabled={isProductInCart(account?._id)}
                        checked={selectedIds.includes(account?._id)}
                        onChange={() => toggleRow(account?._id)}
                      />
                    </td>
                    <td className="font-mono-code text-slate-400">{index + 1}</td>
                    <td>{account?.state}</td>
                    <td className="font-mono-code font-semibold text-emerald-300">
                      ${formatCurrency(account?.price?.price)}
                    </td>
                    <td>
                      {loadingVoices || loadingUserCart ? (
                        <Loader color="teal" size={17} />
                      ) : (
                        <CartActionButton
                          inCart={isProductInCart(account?._id)}
                          onClick={() => onSubmitting(account?._id)}
                        />
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <BulkSelectBar
        count={selectedIds.length}
        onAdd={submitBulkAdd}
        onClear={clearSelection}
        loading={isBulkAdding}
      />
    </div>
  );
}

export default GoogleVoice;
