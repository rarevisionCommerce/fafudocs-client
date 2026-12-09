import React, { useState, useEffect, useMemo } from "react";
import Select from "react-select";
import PulseLoader from "react-spinners/PulseLoader";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import useAxiosPrivate from '../../hooks/useAxiosPrivate';
import { Loader, Pagination, Checkbox } from "@mantine/core";
import filterOptions from "../filterOptions";
import countryList from "react-select-country-list";
import { useCreateCart } from "../../hooks/useCreateCart";
import useAuth from "../../hooks/useAuth";
import { CgShoppingCart } from "react-icons/cg";
import MultiRangeSlider from "multi-range-slider-react";
import { IconCreditCard } from "@tabler/icons-react";
import {
  PageHeader,
  FilterPanel,
  CartActionButton,
  BulkSelectBar,
  reactSelectDarkStyles,
} from "../../components/dashboard/DashboardUI";
import { useBulkSelection } from "../../hooks/useBulkSelection";


function Cards() {
    const axios = useAxiosPrivate();
  const countryOptions = useMemo(() => countryList().getData(), []);
  const [value2, setValue2] = useState("");

  const { auth } = useAuth();
  const createCart = useCreateCart();
  const {
    selectedIds,
    toggleRow,
    toggleAll,
    clearSelection,
    submitBulkAdd,
    isBulkAdding,
  } = useBulkSelection("card");

  // filters
  const [perPage, setPerPage] = useState(30);
  const [activePage, setPage] = useState(1);
  const [bank, setBank] = useState("");
  const [type, setType] = useState("");
  const [country, setCountry] = useState("");
  const [level, setLevel] = useState("");
  const [bin, setBin] = useState("");
  const [state, setState] = useState("");
  const [classz, setClassz] = useState("");
  const [zip, setZip] = useState("");
  const [price, setPrice] = useState("");
  const [ssn, setSsn] = useState("");
  const [dob, setDob] = useState("");
  const [dl, setDl] = useState("");
  const [mmn, setMmn] = useState("");
  const [ip, setIp] = useState("");
  const [minValue, set_minValue] = useState(0);
  const [maxValue, set_maxValue] = useState(100);
  const handleInput = (e) => {
    set_minValue(e.minValue);
    set_maxValue(e.maxValue);
  };

  const fetchCards = () => {
    return axios.get(
      `/cards?page=${activePage}&perPage=${perPage}&bank=${bank}&type=${type}&level=${level}&bin=${bin}&state=${state}&country=${country}&classz=${classz}&zip=${zip}&price=${maxValue}&minPrice=${minValue}&ssn=${ssn}&dob=${dob}&dl=${dl}&mmn=${mmn}&ip=${ip}`
    );
  };

  const {
    isLoading: loadingCards,
    data: cardsData,
    refetch,
    isRefetching: refetchingCards,
  } = useQuery(["cards", activePage], fetchCards, {
    refetchOnWindowFocus: true,
    keepPreviousData: true,
  });

  const totalPages = Math.ceil(cardsData?.data?.count / perPage);

  // pagination refetch
  useEffect(() => {
    refetch();
  }, [
    activePage,
    perPage,
    bank,
    type,
    level,
    bin,
    state,
    country,
    classz,
    zip,
    price,
    ssn,
    dob,
    dl,
    mmn,
    ip,
    minValue,
    maxValue,
  ]);
  //end of fetching products------------------
  // reset filters
  const resetFilters = () => {
    setBank("");
    setState("");
    setCountry("");
    setType("");
    setPerPage(20);
    setLevel("");
    setBin("");
    setClassz("");
    setZip("");
    setPrice("");
    setSsn("");
    setDl("");
    setMmn("");
    setIp("");
  };

  const onSubmitting = (ProductId) => {
    const data = {
      userId: auth?.userId,
      productId: ProductId,
      productType: "card",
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
      [`shoppingCartcard-${auth?.userId}`],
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
        icon={<IconCreditCard size={22} />}
        title="Cards Marketplace"
        subtitle="Filter cards by BIN, bank, level, class, and verification attributes."
      />

      <FilterPanel total={cardsData?.data?.count || 0} onReset={resetFilters}>
        <form className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-400">Bank</label>
            <input
              type="text"
              className="vault-input"
              placeholder="Bank name..."
              value={bank}
              onChange={(e) => {
                setBank(e.target.value);
                setPage(1);
              }}
            />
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
              value={country && country?.label}
              onChange={(selectOption) => {
                setCountry(selectOption?.value);
                setPage(1);
              }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-400">Class</label>
            <Select
              styles={reactSelectDarkStyles}
              options={filterOptions?.cardsClass}
              value={classz && classz?.label}
              onChange={(selectOption) => {
                setClassz(selectOption?.value);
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

          {[
            { label: "SSN", val: ssn, setter: setSsn },
            { label: "DOB", val: dob, setter: setDob },
            { label: "DL", val: dl, setter: setDl },
            { label: "MMN", val: mmn, setter: setMmn },
            { label: "IP", val: ip, setter: setIp },
          ].map((f) => (
            <div key={f.label} className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-400">{f.label}</label>
              <select
                className="vault-input"
                value={f.val}
                onChange={(e) => {
                  f.setter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">Any</option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </div>
          ))}

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-400">BIN</label>
            <input
              type="text"
              className="vault-input font-mono-code"
              placeholder="e.g. 414720"
              value={bin}
              onChange={(e) => {
                setBin(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-400">Zip</label>
            <input
              type="text"
              className="vault-input font-mono-code"
              placeholder="ZIP code"
              value={zip}
              onChange={(e) => {
                setZip(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="flex flex-col justify-center gap-1.5">
            <label className="text-xs font-medium text-slate-400">
              Price:{" "}
              <span className="font-mono-code text-emerald-300">
                ${minValue} - ${maxValue}
              </span>
            </label>
            <MultiRangeSlider
              min={0}
              max={100}
              step={5}
              ruler={false}
              label={false}
              style={{
                border: "none",
                boxShadow: "none",
                padding: "10px 6px",
              }}
              barInnerColor="#10b981"
              barLeftColor="#1e293b"
              barRightColor="#1e293b"
              thumbLeftColor="#34d399"
              thumbRightColor="#34d399"
              minValue={minValue}
              maxValue={maxValue}
              onInput={(e) => {
                handleInput(e);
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

        <div className="vault-table-wrap" tabIndex={0} role="region" aria-label="Cards inventory">
          <table className="vault-table">
            <thead>
              <tr>
                <th>
                  <Checkbox
                    color="teal"
                    transitionDuration={0}
                    checked={
                      cardsData?.data?.cards?.filter((c) => !isProductInCart(c?._id)).length > 0 &&
                      cardsData?.data?.cards
                        ?.filter((c) => !isProductInCart(c?._id))
                        .every((c) => selectedIds.includes(c._id))
                    }
                    indeterminate={
                      selectedIds.length > 0 &&
                      !cardsData?.data?.cards
                        ?.filter((c) => !isProductInCart(c?._id))
                        .every((c) => selectedIds.includes(c._id))
                    }
                    onChange={() =>
                      toggleAll(
                        (cardsData?.data?.cards || [])
                          .filter((c) => !isProductInCart(c?._id))
                          .map((c) => c._id)
                      )
                    }
                  />
                </th>
                <th>Type</th>
                <th>Bin</th>
                <th>Bank</th>
                <th>Class</th>
                <th>Level</th>
                <th>Exp</th>
                <th>Country</th>
                <th>State</th>
                <th>Zip</th>
                <th>SSN</th>
                <th>DOB</th>
                <th>DL</th>
                <th>MMN</th>
                <th>IP</th>
                <th>Price</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loadingCards || refetchingCards ? (
                <tr>
                  <td colSpan={17} className="text-center py-8">
                    <PulseLoader color="#34d399" size={10} />
                  </td>
                </tr>
              ) : cardsData?.data?.message ? (
                <tr>
                  <td colSpan={17} className="text-slate-400 text-center py-8">
                    {cardsData?.data?.message}
                  </td>
                </tr>
              ) : (
                cardsData?.data?.cards?.map((card, index) => (
                  <tr key={index}>
                    <td>
                      <Checkbox
                        color="teal"
                        transitionDuration={0}
                        disabled={isProductInCart(card?._id)}
                        checked={selectedIds.includes(card?._id)}
                        onChange={() => toggleRow(card?._id)}
                      />
                    </td>
                    <td>{card?.type}</td>
                    <td className="font-mono-code text-emerald-300">{card?.bin}</td>
                    <td>{card.bank}</td>
                    <td>{card?.classz}</td>
                    <td>{card?.level}</td>
                    <td className="font-mono-code">{card?.exp}</td>
                    <td>{card?.country}</td>
                    <td>{card?.state}</td>
                    <td className="font-mono-code">{card?.zip}</td>
                    <td>{card?.ssn}</td>
                    <td>{card?.dob}</td>
                    <td>{card?.dl}</td>
                    <td>{card?.mmn}</td>
                    <td>{card?.ip}</td>
                    <td className="font-mono-code font-semibold text-emerald-300">
                      ${formatCurrency(card.price)}
                    </td>
                    <td>
                      {loadingCards || loadingUserCart ? (
                        <Loader color="teal" size={17} />
                      ) : (
                        <CartActionButton
                          inCart={isProductInCart(card?._id)}
                          onClick={() => onSubmitting(card?._id)}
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

export default Cards;
