import React, { useState, useMemo, useCallback } from "react";
import { Tabs, Pagination, Badge, Checkbox, Button, Modal, Group, Text } from "@mantine/core";
import Select from "react-select";
import PulseLoader from "react-spinners/PulseLoader";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import countryList from "react-select-country-list";
import {
  IconIdBadge2,
  IconCreditCard,
  IconUserCircle,
  IconPhoneCall,
  IconMail,
  IconFiles,
  IconDatabase,
  IconPackages,
  IconDownload,
  IconTrash,
  IconX,
} from "@tabler/icons-react";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import filterOptions from "../pages/filterOptions";
import DOB from "./DOB";
import {
  PageHeader,
  FilterPanel,
  reactSelectDarkStyles,
} from "../components/dashboard/DashboardUI";

const STATUS_OPTIONS = [
  { value: "All", label: "All Statuses" },
  { value: "Available", label: "Available" },
  { value: "Sold", label: "Sold" },
  { value: "Suspended", label: "Suspended" },
];

function StatusPill({ status }) {
  const color =
    status === "Available" ? "teal" : status === "Sold" ? "blue" : "red";
  return (
    <Badge color={color} variant="light" size="sm">
      {status || "Available"}
    </Badge>
  );
}

function triggerFileDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function formatRowForExport(row) {
  const copy = { ...row };
  delete copy.__v;
  if (copy.price && typeof copy.price === "object") {
    copy.price = copy.price.price ?? "";
  }
  return copy;
}

function useAdminDirectoryActions(productType, queryKey) {
  const axios = useAxiosPrivate();
  const queryClient = useQueryClient();
  const [selectedIds, setSelectedIds] = useState([]);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const toggleRow = useCallback((id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }, []);

  const toggleAll = useCallback((ids = []) => {
    setSelectedIds((prev) => {
      if (!ids.length) return [];
      const allSelected = ids.every((id) => prev.includes(id));
      if (allSelected) return prev.filter((id) => !ids.includes(id));
      return Array.from(new Set([...prev, ...ids]));
    });
  }, []);

  const clearSelection = useCallback(() => setSelectedIds([]), []);

  const { mutate: bulkDeleteMutate, isLoading: isDeleting } = useMutation(
    (ids) => axios.post("/sellers/bulk-delete", { productType, productIds: ids }),
    {
      onSuccess: (res) => {
        toast.success(res?.data?.message || "Deleted selected items");
        setSelectedIds([]);
        setConfirmOpen(false);
        queryClient.invalidateQueries([queryKey]);
      },
      onError: (err) => {
        toast.error(err?.response?.data?.message || "Failed to delete items");
      },
    }
  );

  const downloadCsv = (rows = []) => {
    const selectedRows = rows.filter((r) => selectedIds.includes(r._id)).map(formatRowForExport);
    if (!selectedRows.length) return toast.warn("No items selected");

    const headers = Array.from(
      selectedRows.reduce((set, r) => {
        Object.keys(r).forEach((k) => set.add(k));
        return set;
      }, new Set())
    );
    const escape = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const csv = [
      headers.join(","),
      ...selectedRows.map((r) => headers.map((h) => escape(r[h])).join(",")),
    ].join("\n");

    triggerFileDownload(
      csv,
      `${productType}-directory-${new Date().toISOString().slice(0, 10)}.csv`,
      "text/csv;charset=utf-8;"
    );
  };

  const downloadTxt = (rows = []) => {
    const selectedRows = rows.filter((r) => selectedIds.includes(r._id)).map(formatRowForExport);
    if (!selectedRows.length) return toast.warn("No items selected");

    const txt = selectedRows
      .map((r, idx) => {
        const lines = Object.entries(r).map(([k, v]) => `${k}: ${v ?? ""}`);
        return `#${idx + 1}\n${lines.join("\n")}\n----------------------------------------`;
      })
      .join("\n\n");

    triggerFileDownload(
      txt,
      `${productType}-directory-${new Date().toISOString().slice(0, 10)}.txt`,
      "text/plain;charset=utf-8;"
    );
  };

  return {
    selectedIds,
    toggleRow,
    toggleAll,
    clearSelection,
    confirmOpen,
    setConfirmOpen,
    isDeleting,
    confirmDelete: () => bulkDeleteMutate(selectedIds),
    downloadCsv,
    downloadTxt,
  };
}

function AdminBulkBar({ actions, rows }) {
  if (!actions.selectedIds.length) return null;
  return (
    <>
      <div className="vault-card-accent rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-semibold text-white">
          <span className="font-mono-code text-emerald-300">{actions.selectedIds.length}</span>{" "}
          {actions.selectedIds.length === 1 ? "item" : "items"} selected
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="xs"
            color="teal"
            variant="light"
            leftIcon={<IconDownload size={14} />}
            onClick={() => actions.downloadCsv(rows)}
          >
            Download CSV
          </Button>
          <Button
            size="xs"
            color="cyan"
            variant="light"
            leftIcon={<IconDownload size={14} />}
            onClick={() => actions.downloadTxt(rows)}
          >
            Download TXT
          </Button>
          <Button
            size="xs"
            color="red"
            leftIcon={<IconTrash size={14} />}
            onClick={() => actions.setConfirmOpen(true)}
          >
            Delete Selected
          </Button>
          <Button
            size="xs"
            variant="subtle"
            color="gray"
            leftIcon={<IconX size={14} />}
            onClick={actions.clearSelection}
          >
            Clear
          </Button>
        </div>
      </div>

      <Modal
        opened={actions.confirmOpen}
        onClose={() => actions.setConfirmOpen(false)}
        title="Delete Selected Products"
        centered
      >
        <Text size="sm">
          Are you sure you want to delete <b>{actions.selectedIds.length}</b> selected item(s)?
          Sold items will be skipped automatically.
        </Text>
        <Group position="right" mt="md">
          <Button variant="default" onClick={() => actions.setConfirmOpen(false)}>
            Cancel
          </Button>
          <Button color="red" loading={actions.isDeleting} onClick={actions.confirmDelete}>
            Delete
          </Button>
        </Group>
      </Modal>
    </>
  );
}

function AdminCardsDirectory() {
  const axios = useAxiosPrivate();
  const countryOptions = useMemo(() => countryList().getData(), []);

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
  const [ssn, setSsn] = useState("");
  const [dob, setDob] = useState("");
  const [dl, setDl] = useState("");
  const [mmn, setMmn] = useState("");
  const [ip, setIp] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [status, setStatus] = useState("All");
  const [sellerId, setSellerId] = useState("");

  const { data, isLoading, isFetching } = useQuery(
    [
      "admin-dir-cards",
      activePage,
      perPage,
      bank,
      type,
      country,
      level,
      bin,
      state,
      classz,
      zip,
      ssn,
      dob,
      dl,
      mmn,
      ip,
      minPrice,
      maxPrice,
      status,
      sellerId,
    ],
    () =>
      axios.get(
        `/cards?admin=true&page=${activePage}&perPage=${perPage}&bank=${bank}&type=${type}&level=${level}&bin=${bin}&state=${state}&country=${country}&classz=${classz}&zip=${zip}&minPrice=${minPrice}&price=${maxPrice}&ssn=${ssn}&dob=${dob}&dl=${dl}&mmn=${mmn}&ip=${ip}&status=${status}&sellerId=${sellerId}`
      ),
    { keepPreviousData: true }
  );

  const resetFilters = () => {
    setBank("");
    setType("");
    setCountry("");
    setLevel("");
    setBin("");
    setState("");
    setClassz("");
    setZip("");
    setSsn("");
    setDob("");
    setDl("");
    setMmn("");
    setIp("");
    setMinPrice("");
    setMaxPrice("");
    setStatus("All");
    setSellerId("");
    setPerPage(30);
    setPage(1);
  };

  const actions = useAdminDirectoryActions("card", "admin-dir-cards");
  const rows = data?.data?.cards || [];
  const totalPages = Math.ceil((data?.data?.count || 0) / perPage);

  return (
    <div className="space-y-4">
      <FilterPanel total={data?.data?.count || 0} onReset={resetFilters}>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Status</label>
            <select
              className="vault-input"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Seller ID</label>
            <input
              className="vault-input"
              placeholder="Seller ID..."
              value={sellerId}
              onChange={(e) => {
                setSellerId(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Bank</label>
            <input
              className="vault-input"
              placeholder="Bank..."
              value={bank}
              onChange={(e) => {
                setBank(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">BIN</label>
            <input
              className="vault-input font-mono-code"
              placeholder="BIN..."
              value={bin}
              onChange={(e) => {
                setBin(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Zip</label>
            <input
              className="vault-input font-mono-code"
              placeholder="Zip..."
              value={zip}
              onChange={(e) => {
                setZip(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">State</label>
            <Select
              styles={reactSelectDarkStyles}
              isClearable
              options={filterOptions?.state}
              onChange={(opt) => {
                setState(opt?.value || "");
                setPage(1);
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Country</label>
            <Select
              styles={reactSelectDarkStyles}
              isClearable
              options={countryOptions}
              onChange={(opt) => {
                setCountry(opt?.value || "");
                setPage(1);
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Type</label>
            <Select
              styles={reactSelectDarkStyles}
              isClearable
              options={filterOptions?.cardsType}
              onChange={(opt) => {
                setType(opt?.value || "");
                setPage(1);
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Level</label>
            <Select
              styles={reactSelectDarkStyles}
              isClearable
              options={filterOptions?.cardsLevel}
              onChange={(opt) => {
                setLevel(opt?.value || "");
                setPage(1);
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Class</label>
            <Select
              styles={reactSelectDarkStyles}
              isClearable
              options={filterOptions?.cardsClass}
              onChange={(opt) => {
                setClassz(opt?.value || "");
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
            <div key={f.label} className="flex flex-col gap-1">
              <label className="text-xs text-slate-400">{f.label}</label>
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

          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Min Price</label>
            <input
              type="number"
              className="vault-input"
              placeholder="0"
              value={minPrice}
              onChange={(e) => {
                setMinPrice(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Max Price</label>
            <input
              type="number"
              className="vault-input"
              placeholder="100"
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Per Page</label>
            <select
              className="vault-input"
              value={perPage}
              onChange={(e) => {
                setPerPage(Number(e.target.value));
                setPage(1);
              }}
            >
              <option value={30}>30</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>
      </FilterPanel>

      <div className="vault-card rounded-2xl p-4 space-y-4">
        <AdminBulkBar actions={actions} rows={rows} />
        <Pagination total={totalPages || 0} page={activePage} color="teal" onChange={setPage} />
        <div className="vault-table-wrap" tabIndex={0}>
          <table className="vault-table">
            <thead>
              <tr>
                <th>
                  <Checkbox
                    color="teal"
                    transitionDuration={0}
                    checked={rows.length > 0 && rows.every((r) => actions.selectedIds.includes(r._id))}
                    indeterminate={actions.selectedIds.length > 0 && !rows.every((r) => actions.selectedIds.includes(r._id))}
                    onChange={() => actions.toggleAll(rows.map((r) => r._id))}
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
                <th>Seller</th>
                <th>Status</th>
                <th>Paid</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              {isLoading || isFetching ? (
                <tr>
                  <td colSpan={13} className="text-center py-8">
                    <PulseLoader color="#34d399" size={10} />
                  </td>
                </tr>
              ) : !rows.length ? (
                <tr>
                  <td colSpan={13} className="text-center text-slate-400 py-8">
                    {data?.data?.message || "No cards found"}
                  </td>
                </tr>
              ) : (
                rows.map((c) => (
                  <tr key={c._id}>
                    <td>
                      <Checkbox
                        color="teal"
                        transitionDuration={0}
                        checked={actions.selectedIds.includes(c._id)}
                        onChange={() => actions.toggleRow(c._id)}
                      />
                    </td>
                    <td>{c.type}</td>
                    <td className="font-mono-code text-emerald-300">{c.bin}</td>
                    <td>{c.bank}</td>
                    <td>{c.classz}</td>
                    <td>{c.level}</td>
                    <td className="font-mono-code">{c.exp}</td>
                    <td>{c.country}</td>
                    <td>{c.state}</td>
                    <td className="font-mono-code text-xs text-slate-300">{c.sellerId}</td>
                    <td><StatusPill status={c.status} /></td>
                    <td className="text-xs">{c.isPaid || "Not Paid"}</td>
                    <td className="font-mono-code text-emerald-300 font-semibold">${Number(c.price || 0).toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function AdminAccountsDirectory() {
  const axios = useAxiosPrivate();
  const countryOptions = useMemo(() => countryList().getData(), []);
  const [perPage, setPerPage] = useState(30);
  const [activePage, setPage] = useState(1);
  const [category, setCategory] = useState("");
  const [state, setState] = useState("");
  const [country, setCountry] = useState("");
  const [sellerId, setSellerId] = useState("");
  const [status, setStatus] = useState("All");

  const { data: categoriesData } = useQuery(["admin-dir-acc-cats"], () =>
    axios.get("/categories/account")
  );
  const categoryOptions =
    categoriesData?.data?.categories?.map((c) => ({
      label: c.category,
      value: c.category,
    })) || [];

  const { data, isLoading, isFetching } = useQuery(
    ["admin-dir-accounts", activePage, perPage, category, state, country, sellerId, status],
    () =>
      axios.get(
        `/accounts?admin=true&page=${activePage}&perPage=${perPage}&category=${category}&state=${state}&country=${country}&sellerId=${sellerId}&status=${status}`
      ),
    { keepPreviousData: true }
  );

  const resetFilters = () => {
    setCategory("");
    setState("");
    setCountry("");
    setSellerId("");
    setStatus("All");
    setPerPage(30);
    setPage(1);
  };

  const actionsAcc = useAdminDirectoryActions("account", "admin-dir-accounts");
  const accRows = data?.data?.accounts || [];
  const totalPages = Math.ceil((data?.data?.count || 0) / perPage);

  return (
    <div className="space-y-4">
      <FilterPanel total={data?.data?.count || 0} onReset={resetFilters}>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Status</label>
            <select className="vault-input" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
              {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Category</label>
            <Select styles={reactSelectDarkStyles} isClearable options={categoryOptions} onChange={(opt) => { setCategory(opt?.value || ""); setPage(1); }} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">State</label>
            <Select styles={reactSelectDarkStyles} isClearable options={filterOptions?.state} onChange={(opt) => { setState(opt?.value || ""); setPage(1); }} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Country</label>
            <Select styles={reactSelectDarkStyles} isClearable options={countryOptions} onChange={(opt) => { setCountry(opt?.value || ""); setPage(1); }} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Seller ID</label>
            <input className="vault-input" placeholder="Seller ID..." value={sellerId} onChange={(e) => { setSellerId(e.target.value); setPage(1); }} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Per Page</label>
            <select className="vault-input" value={perPage} onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }}>
              <option value={30}>30</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>
      </FilterPanel>

      <div className="vault-card rounded-2xl p-4 space-y-4">
        <AdminBulkBar actions={actionsAcc} rows={accRows} />
        <Pagination total={totalPages || 0} page={activePage} color="teal" onChange={setPage} />
        <div className="vault-table-wrap" tabIndex={0}>
          <table className="vault-table">
            <thead>
              <tr>
                <th>
                  <Checkbox
                    color="teal"
                    transitionDuration={0}
                    checked={accRows.length > 0 && accRows.every((r) => actionsAcc.selectedIds.includes(r._id))}
                    indeterminate={actionsAcc.selectedIds.length > 0 && !accRows.every((r) => actionsAcc.selectedIds.includes(r._id))}
                    onChange={() => actionsAcc.toggleAll(accRows.map((r) => r._id))}
                  />
                </th>
                <th>Category</th>
                <th>Seller</th>
                <th>Description</th>
                <th>State</th>
                <th>Country</th>
                <th>Size</th>
                <th>Status</th>
                <th>Paid</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              {isLoading || isFetching ? (
                <tr><td colSpan={10} className="text-center py-8"><PulseLoader color="#34d399" size={10} /></td></tr>
              ) : !accRows.length ? (
                <tr><td colSpan={10} className="text-center text-slate-400 py-8">{data?.data?.message || "No accounts found"}</td></tr>
              ) : (
                accRows.map((a) => (
                  <tr key={a._id}>
                    <td><Checkbox color="teal" transitionDuration={0} checked={actionsAcc.selectedIds.includes(a._id)} onChange={() => actionsAcc.toggleRow(a._id)} /></td>
                    <td className="font-medium text-white">{a.category}</td>
                    <td className="font-mono-code text-xs text-slate-300">{a.sellerId}</td>
                    <td className="max-w-xs">{a.description}</td>
                    <td>{a.state}</td>
                    <td>{a.country}</td>
                    <td className="font-mono-code text-xs">{a.size}</td>
                    <td><StatusPill status={a.status} /></td>
                    <td className="text-xs">{a.isPaid || "Not Paid"}</td>
                    <td className="font-mono-code text-emerald-300 font-semibold">${Number(a.price || 0).toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function AdminGvoiceDirectory() {
  const axios = useAxiosPrivate();
  const [perPage, setPerPage] = useState(30);
  const [activePage, setPage] = useState(1);
  const [state, setState] = useState("");
  const [sellerId, setSellerId] = useState("");
  const [status, setStatus] = useState("All");

  const { data, isLoading, isFetching } = useQuery(
    ["admin-dir-gvoice", activePage, perPage, state, sellerId, status],
    () =>
      axios.get(
        `/gvoices?admin=true&page=${activePage}&perPage=${perPage}&state=${state}&sellerId=${sellerId}&status=${status}`
      ),
    { keepPreviousData: true }
  );

  const resetFilters = () => {
    setState("");
    setSellerId("");
    setStatus("All");
    setPerPage(30);
    setPage(1);
  };

  const actionsGv = useAdminDirectoryActions("gVoice", "admin-dir-gvoice");
  const gvRows = data?.data?.gVoices || [];
  const totalPages = Math.ceil((data?.data?.count || 0) / perPage);

  return (
    <div className="space-y-4">
      <FilterPanel total={data?.data?.count || 0} onReset={resetFilters}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Status</label>
            <select className="vault-input" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
              {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">State</label>
            <Select styles={reactSelectDarkStyles} isClearable options={filterOptions?.state} onChange={(opt) => { setState(opt?.value || ""); setPage(1); }} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Seller ID</label>
            <input className="vault-input" placeholder="Seller ID..." value={sellerId} onChange={(e) => { setSellerId(e.target.value); setPage(1); }} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Per Page</label>
            <select className="vault-input" value={perPage} onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }}>
              <option value={30}>30</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>
      </FilterPanel>

      <div className="vault-card rounded-2xl p-4 space-y-4">
        <AdminBulkBar actions={actionsGv} rows={gvRows} />
        <Pagination total={totalPages || 0} page={activePage} color="teal" onChange={setPage} />
        <div className="vault-table-wrap" tabIndex={0}>
          <table className="vault-table">
            <thead>
              <tr>
                <th>
                  <Checkbox
                    color="teal"
                    transitionDuration={0}
                    checked={gvRows.length > 0 && gvRows.every((r) => actionsGv.selectedIds.includes(r._id))}
                    indeterminate={actionsGv.selectedIds.length > 0 && !gvRows.every((r) => actionsGv.selectedIds.includes(r._id))}
                    onChange={() => actionsGv.toggleAll(gvRows.map((r) => r._id))}
                  />
                </th>
                <th>#</th>
                <th>State</th>
                <th>Seller</th>
                <th>Status</th>
                <th>Paid</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              {isLoading || isFetching ? (
                <tr><td colSpan={7} className="text-center py-8"><PulseLoader color="#34d399" size={10} /></td></tr>
              ) : !gvRows.length ? (
                <tr><td colSpan={7} className="text-center text-slate-400 py-8">{data?.data?.message || "No Google Voice items found"}</td></tr>
              ) : (
                gvRows.map((g, i) => (
                  <tr key={g._id}>
                    <td><Checkbox color="teal" transitionDuration={0} checked={actionsGv.selectedIds.includes(g._id)} onChange={() => actionsGv.toggleRow(g._id)} /></td>
                    <td className="font-mono-code text-slate-400">{i + 1}</td>
                    <td>{g.state}</td>
                    <td className="font-mono-code text-xs text-slate-300">{g.sellerId}</td>
                    <td><StatusPill status={g.status} /></td>
                    <td className="text-xs">{g.isPaid || "Not Paid"}</td>
                    <td className="font-mono-code text-emerald-300 font-semibold">${Number(g?.price?.price || 0).toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function AdminMailDirectory() {
  const axios = useAxiosPrivate();
  const [perPage, setPerPage] = useState(30);
  const [activePage, setPage] = useState(1);
  const [category, setCategory] = useState("");
  const [sellerId, setSellerId] = useState("");
  const [status, setStatus] = useState("All");

  const { data: categoriesData } = useQuery(["admin-dir-mail-cats"], () =>
    axios.get("/categories/mail")
  );
  const categoryOptions =
    categoriesData?.data?.categories?.map((c) => ({
      label: c.category,
      value: c.category,
    })) || [];

  const { data, isLoading, isFetching } = useQuery(
    ["admin-dir-mail", activePage, perPage, category, sellerId, status],
    () =>
      axios.get(
        `/mails?admin=true&page=${activePage}&perPage=${perPage}&category=${category}&sellerId=${sellerId}&status=${status}`
      ),
    { keepPreviousData: true }
  );

  const resetFilters = () => {
    setCategory("");
    setSellerId("");
    setStatus("All");
    setPerPage(30);
    setPage(1);
  };

  const actionsMail = useAdminDirectoryActions("mail", "admin-dir-mail");
  const mailRows = data?.data?.mails || [];
  const totalPages = Math.ceil((data?.data?.count || 0) / perPage);

  return (
    <div className="space-y-4">
      <FilterPanel total={data?.data?.count || 0} onReset={resetFilters}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Status</label>
            <select className="vault-input" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
              {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Category</label>
            <Select styles={reactSelectDarkStyles} isClearable options={categoryOptions} onChange={(opt) => { setCategory(opt?.value || ""); setPage(1); }} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Seller ID</label>
            <input className="vault-input" placeholder="Seller ID..." value={sellerId} onChange={(e) => { setSellerId(e.target.value); setPage(1); }} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Per Page</label>
            <select className="vault-input" value={perPage} onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }}>
              <option value={30}>30</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>
      </FilterPanel>

      <div className="vault-card rounded-2xl p-4 space-y-4">
        <AdminBulkBar actions={actionsMail} rows={mailRows} />
        <Pagination total={totalPages || 0} page={activePage} color="teal" onChange={setPage} />
        <div className="vault-table-wrap" tabIndex={0}>
          <table className="vault-table">
            <thead>
              <tr>
                <th>
                  <Checkbox
                    color="teal"
                    transitionDuration={0}
                    checked={mailRows.length > 0 && mailRows.every((r) => actionsMail.selectedIds.includes(r._id))}
                    indeterminate={actionsMail.selectedIds.length > 0 && !mailRows.every((r) => actionsMail.selectedIds.includes(r._id))}
                    onChange={() => actionsMail.toggleAll(mailRows.map((r) => r._id))}
                  />
                </th>
                <th>#</th>
                <th>Category</th>
                <th>Seller</th>
                <th>Status</th>
                <th>Paid</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              {isLoading || isFetching ? (
                <tr><td colSpan={7} className="text-center py-8"><PulseLoader color="#34d399" size={10} /></td></tr>
              ) : !mailRows.length ? (
                <tr><td colSpan={7} className="text-center text-slate-400 py-8">{data?.data?.message || "No TextNow/Mail items found"}</td></tr>
              ) : (
                mailRows.map((m, i) => (
                  <tr key={m._id}>
                    <td><Checkbox color="teal" transitionDuration={0} checked={actionsMail.selectedIds.includes(m._id)} onChange={() => actionsMail.toggleRow(m._id)} /></td>
                    <td className="font-mono-code text-slate-400">{i + 1}</td>
                    <td className="font-medium text-white">{m.category}</td>
                    <td className="font-mono-code text-xs text-slate-300">{m.sellerId}</td>
                    <td><StatusPill status={m.status} /></td>
                    <td className="text-xs">{m.isPaid || "Not Paid"}</td>
                    <td className="font-mono-code text-emerald-300 font-semibold">${Number(m?.price?.price || 0).toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function AdminFilesDirectory() {
  const axios = useAxiosPrivate();
  const countryOptions = useMemo(() => countryList().getData(), []);
  const [perPage, setPerPage] = useState(30);
  const [activePage, setPage] = useState(1);
  const [category, setCategory] = useState("");
  const [state, setState] = useState("");
  const [country, setCountry] = useState("");
  const [sellerId, setSellerId] = useState("");
  const [status, setStatus] = useState("All");

  const { data: categoriesData } = useQuery(["admin-dir-file-cats"], () =>
    axios.get("/categories/file")
  );
  const categoryOptions =
    categoriesData?.data?.categories?.map((c) => ({
      label: c.category,
      value: c.category,
    })) || [];

  const { data, isLoading, isFetching } = useQuery(
    ["admin-dir-files", activePage, perPage, category, state, country, sellerId, status],
    () =>
      axios.get(
        `/files?admin=true&page=${activePage}&perPage=${perPage}&category=${category}&state=${state}&country=${country}&sellerId=${sellerId}&status=${status}`
      ),
    { keepPreviousData: true }
  );

  const resetFilters = () => {
    setCategory("");
    setState("");
    setCountry("");
    setSellerId("");
    setStatus("All");
    setPerPage(30);
    setPage(1);
  };

  const actionsFiles = useAdminDirectoryActions("file", "admin-dir-files");
  const fileRows = data?.data?.files || [];
  const totalPages = Math.ceil((data?.data?.count || 0) / perPage);

  return (
    <div className="space-y-4">
      <FilterPanel total={data?.data?.count || 0} onReset={resetFilters}>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Status</label>
            <select className="vault-input" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
              {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Category</label>
            <Select styles={reactSelectDarkStyles} isClearable options={categoryOptions} onChange={(opt) => { setCategory(opt?.value || ""); setPage(1); }} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">State</label>
            <Select styles={reactSelectDarkStyles} isClearable options={filterOptions?.state} onChange={(opt) => { setState(opt?.value || ""); setPage(1); }} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Country</label>
            <Select styles={reactSelectDarkStyles} isClearable options={countryOptions} onChange={(opt) => { setCountry(opt?.value || ""); setPage(1); }} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Seller ID</label>
            <input className="vault-input" placeholder="Seller ID..." value={sellerId} onChange={(e) => { setSellerId(e.target.value); setPage(1); }} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Per Page</label>
            <select className="vault-input" value={perPage} onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }}>
              <option value={30}>30</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>
      </FilterPanel>

      <div className="vault-card rounded-2xl p-4 space-y-4">
        <AdminBulkBar actions={actionsFiles} rows={fileRows} />
        <Pagination total={totalPages || 0} page={activePage} color="teal" onChange={setPage} />
        <div className="vault-table-wrap" tabIndex={0}>
          <table className="vault-table">
            <thead>
              <tr>
                <th>
                  <Checkbox
                    color="teal"
                    transitionDuration={0}
                    checked={fileRows.length > 0 && fileRows.every((r) => actionsFiles.selectedIds.includes(r._id))}
                    indeterminate={actionsFiles.selectedIds.length > 0 && !fileRows.every((r) => actionsFiles.selectedIds.includes(r._id))}
                    onChange={() => actionsFiles.toggleAll(fileRows.map((r) => r._id))}
                  />
                </th>
                <th>Category</th>
                <th>Seller</th>
                <th>Description</th>
                <th>State</th>
                <th>Country</th>
                <th>Size</th>
                <th>Status</th>
                <th>Paid</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              {isLoading || isFetching ? (
                <tr><td colSpan={10} className="text-center py-8"><PulseLoader color="#34d399" size={10} /></td></tr>
              ) : !fileRows.length ? (
                <tr><td colSpan={10} className="text-center text-slate-400 py-8">{data?.data?.message || "No files found"}</td></tr>
              ) : (
                fileRows.map((f) => (
                  <tr key={f._id}>
                    <td><Checkbox color="teal" transitionDuration={0} checked={actionsFiles.selectedIds.includes(f._id)} onChange={() => actionsFiles.toggleRow(f._id)} /></td>
                    <td className="font-medium text-white">{f.category}</td>
                    <td className="font-mono-code text-xs text-slate-300">{f.sellerId}</td>
                    <td className="max-w-xs">{f.description}</td>
                    <td>{f.state}</td>
                    <td>{f.country}</td>
                    <td className="font-mono-code text-xs">{f.size}</td>
                    <td><StatusPill status={f.status} /></td>
                    <td className="text-xs">{f.isPaid || "Not Paid"}</td>
                    <td className="font-mono-code text-emerald-300 font-semibold">${Number(f.price || 0).toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function AdminDumpsDirectory() {
  const axios = useAxiosPrivate();
  const countryOptions = useMemo(() => countryList().getData(), []);
  const [perPage, setPerPage] = useState(30);
  const [activePage, setPage] = useState(1);
  const [bank, setBank] = useState("");
  const [country, setCountry] = useState("");
  const [type, setType] = useState("");
  const [level, setLevel] = useState("");
  const [bin, setBin] = useState("");
  const [svc, setSvc] = useState("");
  const [sellerId, setSellerId] = useState("");
  const [status, setStatus] = useState("All");

  const { data, isLoading, isFetching } = useQuery(
    ["admin-dir-dumps", activePage, perPage, bank, country, type, level, bin, svc, sellerId, status],
    () =>
      axios.get(
        `/dumps?admin=true&page=${activePage}&perPage=${perPage}&bank=${bank}&country=${country}&type=${type}&level=${level}&bin=${bin}&svc=${svc}&sellerId=${sellerId}&status=${status}`
      ),
    { keepPreviousData: true }
  );

  const resetFilters = () => {
    setBank("");
    setCountry("");
    setType("");
    setLevel("");
    setBin("");
    setSvc("");
    setSellerId("");
    setStatus("All");
    setPerPage(30);
    setPage(1);
  };

  const actionsDumps = useAdminDirectoryActions("dump", "admin-dir-dumps");
  const dumpRows = data?.data?.files || [];
  const totalPages = Math.ceil((data?.data?.count || 0) / perPage);

  return (
    <div className="space-y-4">
      <FilterPanel total={data?.data?.count || 0} onReset={resetFilters}>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Status</label>
            <select className="vault-input" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
              {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Seller ID</label>
            <input className="vault-input" placeholder="Seller ID..." value={sellerId} onChange={(e) => { setSellerId(e.target.value); setPage(1); }} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Bank</label>
            <input className="vault-input" placeholder="Bank..." value={bank} onChange={(e) => { setBank(e.target.value); setPage(1); }} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">BIN</label>
            <input className="vault-input font-mono-code" placeholder="BIN..." value={bin} onChange={(e) => { setBin(e.target.value); setPage(1); }} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">SVC</label>
            <input className="vault-input font-mono-code" placeholder="SVC..." value={svc} onChange={(e) => { setSvc(e.target.value); setPage(1); }} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Country</label>
            <Select styles={reactSelectDarkStyles} isClearable options={countryOptions} onChange={(opt) => { setCountry(opt?.value || ""); setPage(1); }} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Type</label>
            <Select styles={reactSelectDarkStyles} isClearable options={filterOptions?.cardsType} onChange={(opt) => { setType(opt?.value || ""); setPage(1); }} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Level</label>
            <Select styles={reactSelectDarkStyles} isClearable options={filterOptions?.cardsLevel} onChange={(opt) => { setLevel(opt?.value || ""); setPage(1); }} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-400">Per Page</label>
            <select className="vault-input" value={perPage} onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }}>
              <option value={30}>30</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>
      </FilterPanel>

      <div className="vault-card rounded-2xl p-4 space-y-4">
        <AdminBulkBar actions={actionsDumps} rows={dumpRows} />
        <Pagination total={totalPages || 0} page={activePage} color="teal" onChange={setPage} />
        <div className="vault-table-wrap" tabIndex={0}>
          <table className="vault-table">
            <thead>
              <tr>
                <th>
                  <Checkbox
                    color="teal"
                    transitionDuration={0}
                    checked={dumpRows.length > 0 && dumpRows.every((r) => actionsDumps.selectedIds.includes(r._id))}
                    indeterminate={actionsDumps.selectedIds.length > 0 && !dumpRows.every((r) => actionsDumps.selectedIds.includes(r._id))}
                    onChange={() => actionsDumps.toggleAll(dumpRows.map((r) => r._id))}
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
                <th>Seller</th>
                <th>Status</th>
                <th>Paid</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              {isLoading || isFetching ? (
                <tr><td colSpan={14} className="text-center py-8"><PulseLoader color="#34d399" size={10} /></td></tr>
              ) : !dumpRows.length ? (
                <tr><td colSpan={14} className="text-center text-slate-400 py-8">{data?.data?.message || "No dumps found"}</td></tr>
              ) : (
                dumpRows.map((d) => (
                  <tr key={d._id}>
                    <td><Checkbox color="teal" transitionDuration={0} checked={actionsDumps.selectedIds.includes(d._id)} onChange={() => actionsDumps.toggleRow(d._id)} /></td>
                    <td className="font-mono-code text-emerald-300">{d.bin}</td>
                    <td className="font-mono-code">{d.svc}</td>
                    <td className="font-mono-code">{d.exp}</td>
                    <td>{d.country}</td>
                    <td>{d.bank}</td>
                    <td>{d.type}</td>
                    <td>{d.level}</td>
                    <td>{d.track1}</td>
                    <td>{d.track2}</td>
                    <td className="font-mono-code text-xs text-slate-300">{d.sellerId}</td>
                    <td><StatusPill status={d.status} /></td>
                    <td className="text-xs">{d.isPaid || "Not Paid"}</td>
                    <td className="font-mono-code text-emerald-300 font-semibold">${Number(d.price || 0).toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function ProductsDirectory() {
  return (
    <div className="space-y-5">
      <PageHeader
        icon={<IconPackages size={22} />}
        title="Products Directory"
        subtitle="Inspect all marketplace inventory across every category with product-specific filters."
      />

      <div className="vault-card rounded-2xl p-4 sm:p-5">
        <Tabs
          defaultValue="ssn"
          keepMounted={false}
          color="teal"
          variant="pills"
          styles={{
            tabsList: {
              borderBottom: "1px solid rgba(255,255,255,0.07)",
              paddingBottom: "0.75rem",
            },
            tab: {
              color: "#94a3b8",
              borderRadius: "10px",
              fontWeight: 600,
              fontSize: "0.82rem",
              "&[data-active]": {
                backgroundColor: "rgba(16, 185, 129, 0.16)",
                color: "#34d399",
                border: "1px solid rgba(16, 185, 129, 0.3)",
              },
              "&:hover": {
                backgroundColor: "rgba(255,255,255,0.05)",
              },
            },
          }}
        >
          <Tabs.List mb="md">
            <Tabs.Tab value="ssn" icon={<IconIdBadge2 size={15} />}>SSN / DOB</Tabs.Tab>
            <Tabs.Tab value="card" icon={<IconCreditCard size={15} />}>Cards</Tabs.Tab>
            <Tabs.Tab value="account" icon={<IconUserCircle size={15} />}>Accounts</Tabs.Tab>
            <Tabs.Tab value="gVoice" icon={<IconPhoneCall size={15} />}>Google Voice</Tabs.Tab>
            <Tabs.Tab value="mail" icon={<IconMail size={15} />}>TextNow / Mail</Tabs.Tab>
            <Tabs.Tab value="file" icon={<IconFiles size={15} />}>Files</Tabs.Tab>
            <Tabs.Tab value="dump" icon={<IconDatabase size={15} />}>Dumps</Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="ssn"><DOB /></Tabs.Panel>
          <Tabs.Panel value="card"><AdminCardsDirectory /></Tabs.Panel>
          <Tabs.Panel value="account"><AdminAccountsDirectory /></Tabs.Panel>
          <Tabs.Panel value="gVoice"><AdminGvoiceDirectory /></Tabs.Panel>
          <Tabs.Panel value="mail"><AdminMailDirectory /></Tabs.Panel>
          <Tabs.Panel value="file"><AdminFilesDirectory /></Tabs.Panel>
          <Tabs.Panel value="dump"><AdminDumpsDirectory /></Tabs.Panel>
        </Tabs>
      </div>
    </div>
  );
}

