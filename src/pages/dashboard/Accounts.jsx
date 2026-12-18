import React, { useState, useEffect, useMemo } from "react";
import Select from "react-select";
import { Link } from "react-router-dom";
import PulseLoader from "react-spinners/PulseLoader";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import useAxiosPrivate from '../../hooks/useAxiosPrivate';
import { Loader, Pagination, Checkbox, SegmentedControl, Badge } from "@mantine/core";
import SSNDOB from "./SSNDOB";
import filterOptions from "../filterOptions";
import countryList from "react-select-country-list";
import { CgShoppingCart } from "react-icons/cg";
import { IconUserCircle } from "@tabler/icons-react";
import {
  PageHeader,
  FilterPanel,
  CartActionButton,
  BulkSelectBar,
  reactSelectDarkStyles,
} from "../../components/dashboard/DashboardUI";
import { useBulkSelection } from "../../hooks/useBulkSelection";
import useAuth from "../../hooks/useAuth";
import { toast } from "react-toastify";
import { useCreateCart } from "../../hooks/useCreateCart";

function Accounts() {
    const axios = useAxiosPrivate();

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
  } = useBulkSelection("account");

  const countryOptions = useMemo(() => countryList().getData(), []);

  const [accountSource, setAccountSource] = useState("ssn");
  //fetching accounts
  const [perPage, setPerPage] = useState(20);
  const [activePage, setPage] = useState(1);
  const [category, setCategory] = useState("");
  const [state, setState] = useState("");
  const [country, setCountry] = useState("");
  const [sellerId, setSellerId] = useState("");

  const fetchAccounts = () => {
    return axios.get(
      `/accounts?page=${activePage}&perPage=${perPage}&category=${category}&state=${state}&country=${country}&sellerId=${sellerId}`
    );
  };

  const {
    isLoading: loadingAccounts,
    data: accountsData,
    refetch,
    isRefetching: refetchingAccounts,
  } = useQuery(["accounts", activePage], fetchAccounts, {
    refetchOnWindowFocus: true,
    keepPreviousData: true,
  });
  // pagination refetch
  const totalPages = Math.ceil(accountsData?.data?.count / perPage);

  useEffect(() => {
    // Invalidate the "user" query with the new userId when the name changes
    refetch();
  }, [activePage, category, state, country, sellerId, perPage]);
  //end of fetching products------------------

  // reset filters
  const resetFilters = () => {
    setCategory("");
    setState("");
    setCountry("");
    setSellerId("");
    setPerPage(20);
  };
  
  // fetching category
  const fetchCategories = () => {
    return axios.get(`/categories/account`)
  }

  const { isLoading: loadingCategories, data: categoriesData } = useQuery(
    [`accountsCategory`],
    fetchCategories,
    {
      refetchOnWindowFocus: true,
      keepPreviousData: true,
    },
  )

  //end of fetching categories------------------
   const categoriesOptions = [{}]
  categoriesData?.data?.categories?.map((item, index) => {
    categoriesOptions.push({
      label: item.category,
      value: item.category,
    })
  })

  const onSubmitting = (ProductId) => {
    const data = {
      userId: auth?.userId,
      productId: ProductId,
      productType: "account",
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
      [`shoppingCartac-${auth?.userId}`],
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
        icon={<IconUserCircle size={22} />}
        title="Accounts Marketplace"
        subtitle="Browse SSN/DOB bases and verified file accounts under one roof."
        right={
          <SegmentedControl
            size="sm"
            color="teal"
            value={accountSource}
            onChange={setAccountSource}
            data={[
              { label: "SSN / DOB (Bases)", value: "ssn" },
              { label: "File Accounts", value: "account" },
            ]}
            styles={{
              root: { backgroundColor: "#0e131b", border: "1px solid rgba(255,255,255,0.08)" },
              label: { color: "#cbd5e1" },
            }}
          />
        }
      />

      {accountSource === "ssn" ? (
        <SSNDOB />
      ) : (
        <>

      <FilterPanel total={accountsData?.data?.count || 0} onReset={resetFilters}>
        <form className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-400">Category</label>
            {loadingCategories ? (
              <div className="py-2">
                <PulseLoader color="#34d399" size={8} />
              </div>
            ) : (
              <Select
                styles={reactSelectDarkStyles}
                options={categoriesOptions}
                value={category && category?.label}
                onChange={(selectOption) => {
                  setCategory(selectOption?.value);
                }}
              />
            )}
          </div>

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
            <label className="text-xs font-medium text-slate-400">Country</label>
            <Select
              styles={reactSelectDarkStyles}
              options={countryOptions}
              value={country && country.label}
              onChange={(selectOption) => {
                setCountry(selectOption?.value);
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

        <div className="vault-table-wrap" tabIndex={0} role="region" aria-label="Accounts inventory">
          <table className="vault-table">
            <thead>
              <tr>
                <th>
                  <Checkbox
                    color="teal"
                    transitionDuration={0}
                    checked={
                      accountsData?.data?.accounts?.filter((a) => !isProductInCart(a?._id)).length > 0 &&
                      accountsData?.data?.accounts
                        ?.filter((a) => !isProductInCart(a?._id))
                        .every((a) => selectedIds.includes(a._id))
                    }
                    indeterminate={
                      selectedIds.length > 0 &&
                      !accountsData?.data?.accounts
                        ?.filter((a) => !isProductInCart(a?._id))
                        .every((a) => selectedIds.includes(a._id))
                    }
                    onChange={() =>
                      toggleAll(
                        (accountsData?.data?.accounts || [])
                          .filter((a) => !isProductInCart(a?._id))
                          .map((a) => a._id)
                      )
                    }
                  />
                </th>
                <th>Category</th>
                <th>Description</th>
                <th>State</th>
                <th>Country</th>
                <th>Size</th>
                <th>Price</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loadingAccounts || refetchingAccounts ? (
                <tr>
                  <td colSpan={8} className="text-center py-8">
                    <PulseLoader color="#34d399" size={10} />
                  </td>
                </tr>
              ) : accountsData?.data?.message ? (
                <tr>
                  <td colSpan={8} className="text-slate-400 text-center py-8">
                    {accountsData?.data?.message}
                  </td>
                </tr>
              ) : (
                accountsData?.data?.accounts?.map((account, index) => (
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
                    <td className="font-medium text-white">
                      <div className="flex items-center gap-2">
                        <span>{account?.category}</span>
                        {(account?.hasDl || account?.images?.length > 0) && (
                          <Badge size="xs" color="teal" variant="light">
                            With DL / Img
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="max-w-xs">{account?.description}</td>
                    <td>{account?.state}</td>
                    <td>{account?.country}</td>
                    <td className="font-mono-code text-xs">{account?.size}</td>
                    <td className="font-mono-code font-semibold text-emerald-300">
                      ${formatCurrency(account.price)}
                    </td>
                    <td>
                      {loadingAccounts || loadingUserCart ? (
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
        </>
      )}
    </div>
  );
}

export default Accounts;
