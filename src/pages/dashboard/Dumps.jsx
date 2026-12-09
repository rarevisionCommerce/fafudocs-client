import React, { useState, useEffect, useMemo } from "react";
import Select from "react-select";
import { Link } from "react-router-dom";
import PulseLoader from "react-spinners/PulseLoader";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import useAxiosPrivate from '../../hooks/useAxiosPrivate';
import { Loader, Pagination, Checkbox } from "@mantine/core";
import filterOptions from "../filterOptions";
import countryList from "react-select-country-list";
import { useCreateCart } from "../../hooks/useCreateCart";
import useAuth from "../../hooks/useAuth";
import { CgShoppingCart } from "react-icons/cg";
import { IconDatabase } from "@tabler/icons-react";
import {
  PageHeader,
  FilterPanel,
  CartActionButton,
  BulkSelectBar,
  reactSelectDarkStyles,
} from "../../components/dashboard/DashboardUI";
import { useBulkSelection } from "../../hooks/useBulkSelection";

function Dumps() {
    const axios = useAxiosPrivate();
  const countryOptions = useMemo(() => countryList().getData(), []);
  const queryClient = useQueryClient();

  const { auth } = useAuth();
  const createCart = useCreateCart();
  const {
    selectedIds,
    toggleRow,
    toggleAll,
    clearSelection,
    submitBulkAdd,
    isBulkAdding,
  } = useBulkSelection("dump");

  //fetching files
  const [perPage, setPerPage] = useState(30);
  const [activePage, setPage] = useState(1);
  const [bank, setBank] = useState("");
  const [type, setType] = useState("");
  const [country, setCountry] = useState("");
  const [level, setLevel] = useState("");
  const [bin, setBin] = useState("");
  const [svc, setSvc] = useState("");

  const fetchDumps = () => {
    return axios.get(
      `/dumps?page=${activePage}&perPage=${perPage}&bank=${bank}&type=${type}&country=${country}&level=${level}&bin=${bin}&svc=${svc}`
    );
  };

  const {
    isLoading: loadingDumps,
    data: dumpsData,
    isRefetching: refetchingDumps,
    refetch,
  } = useQuery(["dumps", activePage], fetchDumps, {
    refetchOnWindowFocus: true,
    keepPreviousData: true,
  });

  const totalPages = Math.ceil(dumpsData?.data?.count / perPage);

  // pagination refetch
  useEffect(() => {
    refetch();
  }, [activePage, perPage, bank, type, country, level, bin, svc]);

  //end of fetching products------------------
  // reset filters
  const resetFilters = () => {
    setBank("");
    setCountry("");
    setType("");
    setPerPage(20);
    setLevel("");
    setBin("");
    setSvc("");
  };

  const onSubmitting = (ProductId) => {
    const data = {
      userId: auth?.userId,
      productId: ProductId,
      productType: "dump",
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
      [`shoppingCartDump-${auth?.userId}`],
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
        icon={<IconDatabase size={22} />}
        title="Dumps Marketplace"
        subtitle="Filter dumps by bank, country, type, level, BIN, and SVC."
      />

      <FilterPanel total={dumpsData?.data?.count || 0} onReset={resetFilters}>
        <form className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-400">Bank</label>
            <input
              type="text"
              className="vault-input"
              placeholder="Bank..."
              value={bank}
              onChange={(e) => {
                setBank(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-400">Country</label>
            <Select
              styles={reactSelectDarkStyles}
              options={countryOptions}
              value={country && country?.label}
              onChange={(selectOption) => {
                setCountry(selectOption?.value);
                setPage(1);
              }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-400">Type</label>
            <Select
              styles={reactSelectDarkStyles}
              options={filterOptions?.cardsType}
              value={type && type?.label}
              onChange={(selectOption) => {
                setType(selectOption?.value);
                setPage(1);
              }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-400">Level</label>
            <Select
              styles={reactSelectDarkStyles}
              options={filterOptions?.cardsLevel}
              value={level && level?.label}
              onChange={(selectOption) => {
                setLevel(selectOption?.value);
                setPage(1);
              }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-400">BIN</label>
            <input
              type="text"
              className="vault-input font-mono-code"
              placeholder="BIN..."
              value={bin}
              onChange={(e) => {
                setBin(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-400">SVC</label>
            <input
              type="text"
              className="vault-input font-mono-code"
              placeholder="SVC..."
              value={svc}
              onChange={(e) => {
                setSvc(e.target.value);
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

        <div className="vault-table-wrap" tabIndex={0} role="region" aria-label="Dumps inventory">
          <table className="vault-table">
            <thead>
              <tr>
                <th>
                  <Checkbox
                    color="teal"
                    transitionDuration={0}
                    checked={
                      dumpsData?.data?.files?.filter((d) => !isProductInCart(d?._id)).length > 0 &&
                      dumpsData?.data?.files
                        ?.filter((d) => !isProductInCart(d?._id))
                        .every((d) => selectedIds.includes(d._id))
                    }
                    indeterminate={
                      selectedIds.length > 0 &&
                      !dumpsData?.data?.files
                        ?.filter((d) => !isProductInCart(d?._id))
                        .every((d) => selectedIds.includes(d._id))
                    }
                    onChange={() =>
                      toggleAll(
                        (dumpsData?.data?.files || [])
                          .filter((d) => !isProductInCart(d?._id))
                          .map((d) => d._id)
                      )
                    }
                  />
                </th>
                <th>Bin</th>
                <th>SVC</th>
                <th>EXP</th>
                <th>Country</th>
                <th>Bank</th>
                <th>Type</th>
                <th>Level</th>
                <th>T1</th>
                <th>T2</th>
                <th>Price</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {refetchingDumps || loadingDumps ? (
                <tr>
                  <td colSpan={12} className="text-center py-8">
                    <PulseLoader color="#34d399" size={10} />
                  </td>
                </tr>
              ) : dumpsData?.data?.message ? (
                <tr>
                  <td colSpan={12} className="text-slate-400 text-center py-8">
                    {dumpsData?.data?.message}
                  </td>
                </tr>
              ) : (
                dumpsData?.data?.files?.map((file, index) => (
                  <tr key={index}>
                    <td>
                      <Checkbox
                        color="teal"
                        transitionDuration={0}
                        disabled={isProductInCart(file?._id)}
                        checked={selectedIds.includes(file?._id)}
                        onChange={() => toggleRow(file?._id)}
                      />
                    </td>
                    <td className="font-mono-code text-emerald-300">{file?.bin}</td>
                    <td className="font-mono-code">{file?.svc}</td>
                    <td className="font-mono-code">{file?.exp}</td>
                    <td>{file?.country}</td>
                    <td>{file.bank}</td>
                    <td>{file?.type}</td>
                    <td>{file?.level}</td>
                    <td>{file?.track1}</td>
                    <td>{file?.track2}</td>
                    <td className="font-mono-code font-semibold text-emerald-300">
                      ${formatCurrency(file?.price)}
                    </td>
                    <td>
                      {loadingDumps || loadingUserCart ? (
                        <Loader color="teal" size={17} />
                      ) : (
                        <CartActionButton
                          inCart={isProductInCart(file?._id)}
                          onClick={() => onSubmitting(file?._id)}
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

export default Dumps;
