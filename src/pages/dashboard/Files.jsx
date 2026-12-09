import React, { useState, useEffect, useMemo } from "react";
import Select from "react-select";
import { Link } from "react-router-dom";
import PulseLoader from "react-spinners/PulseLoader";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader, Pagination, Checkbox } from "@mantine/core";
import { useForm, Controller } from "react-hook-form";
import filterOptions from "../filterOptions";
import countryList from "react-select-country-list";
import { useCreateCart } from "../../hooks/useCreateCart";
import useAuth from "../../hooks/useAuth";
import { CgShoppingCart } from "react-icons/cg";
import { IconFiles, IconAlertTriangle } from "@tabler/icons-react";
import {
  PageHeader,
  FilterPanel,
  CartActionButton,
  BulkSelectBar,
  reactSelectDarkStyles,
} from "../../components/dashboard/DashboardUI";
import { useBulkSelection } from "../../hooks/useBulkSelection";
import useAxiosPrivate from '../../hooks/useAxiosPrivate';


function Files() {
    const axios = useAxiosPrivate();
  const countryOptions = useMemo(() => countryList().getData(), []);

  const { auth } = useAuth();
  const createCart = useCreateCart();
  const {
    selectedIds,
    toggleRow,
    toggleAll,
    clearSelection,
    submitBulkAdd,
    isBulkAdding,
  } = useBulkSelection("file");

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    resetField,
    control,
  } = useForm();

  //fetching files
  const [perPage, setPerPage] = useState(30);
  const [activePage, setPage] = useState(1);
  const [category, setCategory] = useState("");
  const [state, setState] = useState("");
  const [country, setCountry] = useState("");

  const fetchFiles = () => {
    return axios.get(
      `/files?page=${activePage}&perPage=${perPage}&category=${category}&state=${state}&country=${country}`
    );
  };

  const {
    isLoading: loadingFiles,
    data: filesData,
    refetch,
    isRefetching: refetchingFiles,
  } = useQuery(["files", activePage], fetchFiles, {
    refetchOnWindowFocus: true,
    keepPreviousData: true,
  });


  const totalPages = Math.ceil(filesData?.data?.count / perPage);
  
  // fetching category
  const fetchCategories = () => {
    return axios.get(`/categories/file`)
  }

  const { isLoading: loadingCategories, data: categoriesData } = useQuery(
    [`fileCategory`],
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

  // pagination refetch
  useEffect(() => {
    // queryClient.invalidateQueries(['accounts', activePage])
    refetch();
  }, [activePage, category, state, country, perPage]);
  //end of fetching products------------------
  // reset filters
  const resetFilters = () => {
    setCategory("");
    setState("");
    setCountry("");
    setPerPage(20);
  };

  const onSubmitting = (ProductId) => {
    const data = {
      userId: auth?.userId,
      productId: ProductId,
      productType: "file",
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
      [`shoppingCartfiles-${auth?.userId}`],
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
        icon={<IconFiles size={22} />}
        title="Files Marketplace"
        subtitle="Browse verified document files filtered by category, state, and country."
      />

      <div className="rounded-2xl p-4 bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-xs sm:text-sm text-amber-100">
        <IconAlertTriangle size={18} className="text-amber-400 shrink-0 mt-0.5" />
        <span>
          Refund for <strong>24h. Attention!</strong> Login only from a PC, not
          a mobile phone. From dirty IP addresses, there will be no return.
        </span>
      </div>

      <FilterPanel total={filesData?.data?.count || 0} onReset={resetFilters}>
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

        <div className="vault-table-wrap" tabIndex={0} role="region" aria-label="Files inventory">
          <table className="vault-table">
            <thead>
              <tr>
                <th>
                  <Checkbox
                    color="teal"
                    transitionDuration={0}
                    checked={
                      filesData?.data?.files?.filter((f) => !isProductInCart(f?._id)).length > 0 &&
                      filesData?.data?.files
                        ?.filter((f) => !isProductInCart(f?._id))
                        .every((f) => selectedIds.includes(f._id))
                    }
                    indeterminate={
                      selectedIds.length > 0 &&
                      !filesData?.data?.files
                        ?.filter((f) => !isProductInCart(f?._id))
                        .every((f) => selectedIds.includes(f._id))
                    }
                    onChange={() =>
                      toggleAll(
                        (filesData?.data?.files || [])
                          .filter((f) => !isProductInCart(f?._id))
                          .map((f) => f._id)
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
              {refetchingFiles || loadingFiles ? (
                <tr>
                  <td colSpan={8} className="text-center py-8">
                    <PulseLoader color="#34d399" size={10} />
                  </td>
                </tr>
              ) : filesData?.data?.message ? (
                <tr>
                  <td colSpan={8} className="text-slate-400 text-center py-8">
                    {filesData?.data?.message}
                  </td>
                </tr>
              ) : (
                filesData?.data?.files?.map((file, index) => (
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
                    <td className="font-medium text-white">{file?.category}</td>
                    <td className="max-w-xs">{file?.description}</td>
                    <td>{file?.state}</td>
                    <td>{file?.country}</td>
                    <td className="font-mono-code text-xs">{file?.size}</td>
                    <td className="font-mono-code font-semibold text-emerald-300">
                      ${formatCurrency(file?.price)}
                    </td>
                    <td>
                      {loadingFiles || loadingUserCart ? (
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

export default Files;
