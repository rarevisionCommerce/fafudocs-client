import React, { useState, useEffect } from "react";
import Select from "react-select";
import { useForm, Controller } from "react-hook-form";
import PulseLoader from "react-spinners/PulseLoader";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader, Pagination, Checkbox } from "@mantine/core";
import filterOptions from "../filterOptions";
import { useCreateCart } from "../../hooks/useCreateCart";
import useAuth from "../../hooks/useAuth";
import { CgShoppingCart } from "react-icons/cg";
import { IconMail } from "@tabler/icons-react";
import {
  PageHeader,
  FilterPanel,
  CartActionButton,
  BulkSelectBar,
  reactSelectDarkStyles,
} from "../../components/dashboard/DashboardUI";
import { useBulkSelection } from "../../hooks/useBulkSelection";
import { toast } from "react-toastify";
import useAxiosPrivate from '../../hooks/useAxiosPrivate';


function TextNow() {
    const axios = useAxiosPrivate();
  const { auth } = useAuth();
  const createCart = useCreateCart();
  const {
    selectedIds,
    toggleRow,
    toggleAll,
    clearSelection,
    submitBulkAdd,
    isBulkAdding,
  } = useBulkSelection("mail");

  const [category, setCategory] = useState("");
  const [perPage, setPerPage] = useState(30);
  const [activePage, setPage] = useState(1);
  const [products, setProducts] = useState([]);

  const fetchFiles = () => {
    return axios.get(
      `/mails?page=${activePage}&perPage=${perPage}&category=${category}`
    );
  };

  const {
    isLoading: loadingMails,
    data: mailData,
    refetch,
    isRefetching: refetchingMails,
  } = useQuery(["mails", activePage], fetchFiles, {
    refetchOnWindowFocus: true,
    keepPreviousData: true,
  });

  const totalPages = Math.ceil(mailData?.data?.count / perPage);

  // pagination refetch
  useEffect(() => {
    refetch();
  }, [activePage, category, perPage]);
  //end of fetching products------------------
  // reset filters
  const resetFilters = () => {
    setCategory("");
    setPerPage(20);
  };

  function isProductInLocalStorage(productId) {
    if (products) {
      return products.some((product) => product?.productId === productId);
    }
    return false;
  }


  // fetching category
  const fetchCategories = () => {
    return axios.get(`/categories/mail`)
  }

  const { isLoading: loadingCategories, data: categoriesData } = useQuery(
    [`mailCategory`],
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

    if(isProductInLocalStorage(ProductId)){
      toast.info("Item already in cart")
    }else{

      const data = {
        userId: auth?.userId,
        productId: ProductId,
        productType: "mail",
      };
      createCart(data);
    }
  };

  function formatCurrency(number) {
    return Number.parseFloat(number)
      .toFixed(2)
      .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

    // fetching user cart
    function useShoppingCart() {
      return useQuery(
        [`shoppingCartMail-${auth?.userId}`],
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
        icon={<IconMail size={22} />}
        title="TextNow / Mail"
        subtitle="Filter available TextNow and email accounts by category."
      />

      <FilterPanel total={mailData?.data?.count || 0} onReset={resetFilters}>
        <form className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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

        <div className="vault-table-wrap" tabIndex={0} role="region" aria-label="TextNow and Mail inventory">
          <table className="vault-table">
            <thead>
              <tr>
                <th>
                  <Checkbox
                    color="teal"
                    transitionDuration={0}
                    checked={
                      mailData?.data?.mails?.filter((m) => !isProductInCart(m?._id)).length > 0 &&
                      mailData?.data?.mails
                        ?.filter((m) => !isProductInCart(m?._id))
                        .every((m) => selectedIds.includes(m._id))
                    }
                    indeterminate={
                      selectedIds.length > 0 &&
                      !mailData?.data?.mails
                        ?.filter((m) => !isProductInCart(m?._id))
                        .every((m) => selectedIds.includes(m._id))
                    }
                    onChange={() =>
                      toggleAll(
                        (mailData?.data?.mails || [])
                          .filter((m) => !isProductInCart(m?._id))
                          .map((m) => m._id)
                      )
                    }
                  />
                </th>
                <th>#</th>
                <th>Category</th>
                <th>Price</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {refetchingMails || loadingMails ? (
                <tr>
                  <td colSpan={5} className="text-center py-8">
                    <PulseLoader color="#34d399" size={10} />
                  </td>
                </tr>
              ) : mailData?.data?.message ? (
                <tr>
                  <td colSpan={5} className="text-slate-400 text-center py-8">
                    {mailData?.data?.message}
                  </td>
                </tr>
              ) : (
                mailData?.data?.mails?.map((account, index) => (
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
                    <td className="font-medium text-white">{account?.category}</td>
                    <td className="font-mono-code font-semibold text-emerald-300">
                      ${formatCurrency(account?.price?.price)}
                    </td>
                    <td>
                      {loadingMails || loadingUserCart ? (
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

export default TextNow;
