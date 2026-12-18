import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import useAxiosPrivate from "../hooks/useAxiosPrivate";
import { toast } from "react-toastify";
import PulseLoader from "react-spinners/PulseLoader";
import useAuth from "../hooks/useAuth";
import { Skeleton, Switch, NumberInput, Button } from "@mantine/core";
import { Link } from "react-router-dom";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import ProfitStats from "./ProfitStats";

function Dash() {
  const axios = useAxiosPrivate();
  const queryClient = useQueryClient();

  // seller id from auth
  const { auth } = useAuth();
  const sellerId = auth?.jabberId;
  const userId = auth?.userId;

  // fetching system infor Admin
  const fetchInfo = () => {
    return axios.get(`/admin`);
  };

  const { isLoading: loadingInfo, data: dashboardData, refetch: refetchInfo } = useQuery(
    ["admin-"],
    fetchInfo,
    {
      refetchOnWindowFocus: true,
      keepPreviousData: true,
    }
  );

  const { data: adminSettingsData } = useQuery(
    ["admin-settings"],
    () => axios.get("/admin-settings"),
    { refetchOnWindowFocus: true }
  );

  const updateSettings = async (patch) => {
    try {
      await axios.post("/admin-settings", patch);
      queryClient.invalidateQueries(["admin-settings"]);
      queryClient.invalidateQueries(["marketplace-settings"]);
      toast.success("Platform settings updated");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update settings");
    }
  };

  // fetching Dash Overview data
  const getDashboardData = async () => {
    return await axios.get(`/admin/stats`);
  };

  const {
    isLoading: loadingDashData,
    data: dashDataResponse,
    error: dashError,
    isError: isDashError,
    refetch,
  } = useQuery(["dashboard-data"], getDashboardData, {
    retry: 0,
    onError: (error) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to fetch dashboard data";
      toast.error(errorMessage);
    },
  });

  const [salesFilter, setSalesFilter] = useState("daily");

  const getSalesData = async () => {
    return await axios.get(`/admin/sales?filter=${salesFilter}`);
  };

  const { isLoading: loadingSalesData, data: salesDataResponse, refetch: refetchSales } = useQuery(
    ["sales-data", salesFilter],
    getSalesData,
    {
      retry: 0,
      onError: (error) => {
        console.error("Failed to fetch sales data", error);
      },
    }
  );

  const dashData = dashDataResponse?.data || {};
  const salesData = salesDataResponse?.data || [];


  const topClients = dashData.topClients || [];
  const bases = dashData.result || [];

  // clear profits
  const clearAllProfits = async () => {
    try {
      if (!dashboardData?.data?.totalProfit) {
        toast.error("No profits to clear");
        return;
      }
      // confirm before clearing profits
      const confirm = window.confirm("Are you sure you want to clear all profits?");
      if (!confirm) return;

      await axios.post(`/admin/clear-profits`);
      queryClient.invalidateQueries(["admin-"]);
      queryClient.invalidateQueries(["profit-data"]);
      refetchInfo();
      refetchSales();
      refetch();
      toast.success("All profits cleared");
    } catch (error) {
      toast.error("Failed to clear profits");
    }
  };


 
 

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case "sold":
        return "text-green-400 bg-green-900";
      case "available":
        return "text-blue-400 bg-blue-900";
      default:
        return "text-gray-300 bg-gray-700";
    }
  };

  const calculatePercentage = (count, total) => {
    return total > 0 ? ((count / total) * 100).toFixed(1) : 0;
  };

  function formatCurrency(number) {
    if (number === undefined || number === null) return "0.00";
    return Number.parseFloat(number)
      .toFixed(2)
      .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  return (
    <div className="bg-gray-900 min-h-screen py-4 px-1 md:px-6 shadow-md text-white">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-100">
          Dashboard Overview
        </h1>
      </div>

      <h2 className="text-lg mb-[10px] mt-[0px] font-bold text-gray-300">System Users</h2>
      {/* users div  */}
      {loadingInfo ? (
        <div className="min-h-[100px] bg-gray-800  text-gray-200 px-1 py-[20px] mb-7 shadow-md hover:bg-opacity-90 h ">
          <div className="flex flex-col w-[90%] justify-center md:w-full md:grid md:grid-cols-3 gap-4 md:content-center px-[50px] ">
            <Skeleton height={90} radius="sm" color="#374151" />
            <Skeleton height={90} radius="sm" color="#374151" />
            <Skeleton height={90} radius="sm" color="#374151" />
          </div>
        </div>
      ) : (
        <div className=" flex flex-col  md:grid md:grid-cols-3 gap-5 bg-gray-900 py-[20px] px-0 mb-7 ">
          <div className="min-h-[100px] bg-gray-800 rounded-lg border border-gray-700 text-gray-200 px-1 py-4 shadow-md hover:bg-gray-700 transition-all duration-200">
            <Link to={"/admin-dash/sellers"}>
              <h1 className="text-lg font-semibold text-center cursor-pointer text-blue-400 hover:text-blue-300">
                Sellers
              </h1>
            </Link>
            <div className="text-center text-2xl font-bold my-2 text-white">
              {dashboardData?.data?.totalSellers || 0}
            </div>
          </div>
          <div className="min-h-[100px] bg-gray-800 rounded-lg border border-gray-700 text-gray-200 px-1 py-4 shadow-md hover:bg-gray-700 transition-all duration-200">
            <Link to={"/admin-dash/buyers"}>
              <h1 className="text-lg font-semibold text-center cursor-pointer text-blue-400 hover:text-blue-300">
                Buyers
              </h1>
            </Link>
            <div className="text-center text-2xl font-bold my-2 text-white">
              {dashboardData?.data?.totalBuyers || 0}
            </div>
          </div>
          <div className="min-h-[100px] bg-gray-800 rounded-lg border border-gray-700 text-gray-200 px-1 py-4 shadow-md hover:bg-gray-700 transition-all duration-200">
            <Link to={"/admin-dash/admins"}>
              <h1 className="text-lg font-semibold text-center cursor-pointer text-blue-400 hover:text-blue-300">Managers</h1>
            </Link>
            <div className="text-center text-2xl font-bold my-2 text-white">
              {dashboardData?.data?.totalAdmins || 0}
            </div>
          </div>
        </div>
      )}

      <h2 className="text-lg mb-[10px] mt-[30px] font-bold text-gray-300">Products & Sales</h2>
      <div className="bg-gray-900 mb-8">
        {loadingInfo ? (
          <div className="flex flex-col w-[90%] justify-center md:w-full md:grid md:grid-cols-3 gap-4 md:content-center p-[50px] ">
            <Skeleton height={90} radius="sm" color="#374151" />
            <Skeleton height={90} radius="sm" color="#374151" />
            <Skeleton height={90} radius="sm" color="#374151" />
          </div>
        ) : (
          <div className="flex flex-col w-full md:grid md:grid-cols-3 gap-5 md:content-center py-5">
            <div className="min-h-[100px] bg-gray-800 rounded-lg border border-gray-700 text-gray-200 px-1 py-4 shadow-md hover:bg-gray-700 transition-all duration-200">
              <h1 className="text-lg font-semibold text-center text-blue-400">
                All Products
              </h1>
              <div className="text-center text-2xl font-bold my-2 text-white">
                {dashboardData?.data?.totalProducts || 0}
              </div>
            </div>
            <div className="min-h-[100px] bg-gray-800 rounded-lg border border-gray-700 text-gray-200 px-1 py-4 shadow-md hover:bg-gray-700 transition-all duration-200">
              <h1 className="text-lg font-semibold text-center text-blue-400">
                Sold Products
              </h1>
              <div className="text-center text-2xl font-bold my-2 text-white">
                {dashboardData?.data?.totalSoldProducts || 0}
              </div>
            </div>
            <div className="min-h-[100px] bg-gray-800 rounded-lg border border-gray-700 text-gray-200 px-4 py-4 shadow-md hover:bg-gray-700 transition-all duration-200">
              <h1 className="text-lg font-semibold text-center text-green-400">
                Total Profit
              </h1>
              <div className="text-center text-2xl font-bold my-1 text-white">
                ${formatCurrency(dashboardData?.data?.totalProfit || 0)}
              </div>
              <p className="text-center text-xs text-gray-400 mb-2">
                Sellers Cut: ${formatCurrency(dashboardData?.data?.sellerPayoutProfit || 0)} • Admin 100%: ${formatCurrency(dashboardData?.data?.adminSaleProfit || 0)}
              </p>
              <button
                onClick={() => clearAllProfits()}
                disabled={loadingSalesData || !dashboardData?.data?.totalProfit}
                className={`cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors w-full mt-1 ${!dashboardData?.data?.totalProfit ? 'bg-slate-600 cursor-not-allowed' : ''}`}
              >
                Clear Profits
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Marketplace Controls & Platform Rules */}
      <div className="bg-gray-800 rounded-xl border border-gray-700 p-5 mb-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-4 pb-3 border-b border-gray-700">
          <div>
            <h2 className="text-lg font-bold text-white">
              Marketplace Controls &amp; Platform Rules
            </h2>
            <p className="text-xs text-gray-400">
              Toggle active marketplace sections, deposit gate, and referral-only registration.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Active Marketplace Sections */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">
              Active Marketplace Categories
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { key: "accounts", label: "Accounts" },
                { key: "cards", label: "Cards" },
                { key: "gVoice", label: "Google Voice" },
                { key: "mail", label: "TextNow / Mail" },
                { key: "dumps", label: "Dumps" },
                { key: "files", label: "Files" },
              ].map((cat) => {
                const isActive =
                  adminSettingsData?.data?.marketplaceCategories?.[cat.key] ?? true;
                return (
                  <div
                    key={cat.key}
                    className="flex items-center justify-between bg-gray-900/70 border border-gray-700 rounded-lg px-3 py-2.5"
                  >
                    <span className="text-sm text-gray-200">{cat.label}</span>
                    <Switch
                      color="teal"
                      size="sm"
                      checked={isActive}
                      onChange={(e) =>
                        updateSettings({
                          marketplaceCategories: {
                            [cat.key]: e.currentTarget.checked,
                          },
                        })
                      }
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Deposit Gate & Referral Rules */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">
              Access &amp; Referral Rules
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between bg-gray-900/70 border border-gray-700 rounded-lg px-3 py-2.5">
                <div>
                  <div className="text-sm text-gray-200">Deposit First Gate</div>
                  <div className="text-xs text-gray-400">
                    Hide marketplace listings until buyer has balance &gt; $0
                  </div>
                </div>
                <Switch
                  color="teal"
                  checked={adminSettingsData?.data?.requireDepositToView ?? true}
                  onChange={(e) =>
                    updateSettings({
                      requireDepositToView: e.currentTarget.checked,
                    })
                  }
                />
              </div>

              <div className="flex items-center justify-between bg-gray-900/70 border border-gray-700 rounded-lg px-3 py-2.5">
                <div>
                  <div className="text-sm text-gray-200">
                    Referral-Only Registration
                  </div>
                  <div className="text-xs text-gray-400">
                    Disable direct buyer signup; require a valid referral code
                  </div>
                </div>
                <Switch
                  color="teal"
                  checked={adminSettingsData?.data?.requireReferral ?? true}
                  onChange={(e) =>
                    updateSettings({
                      requireReferral: e.currentTarget.checked,
                    })
                  }
                />
              </div>

              <div className="flex items-center justify-between gap-3 bg-gray-900/70 border border-gray-700 rounded-lg px-3 py-2.5">
                <div>
                  <div className="text-sm text-gray-200">
                    Default Referrals Per Buyer
                  </div>
                  <div className="text-xs text-gray-400">
                    Number of invites granted to each new buyer
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <NumberInput
                    min={0}
                    max={100}
                    size="xs"
                    w={75}
                    value={adminSettingsData?.data?.defaultReferralQuota ?? 3}
                    onChange={(val) => {
                      if (typeof val === "number") {
                        updateSettings({ defaultReferralQuota: val });
                      }
                    }}
                    styles={{
                      input: {
                        backgroundColor: "#111827",
                        color: "white",
                        borderColor: "#374151",
                      },
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* All Product Categories Breakdown */}
      {dashboardData?.data?.productStats?.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg mb-3 font-bold text-gray-300">
            Inventory & Sales by Product Type
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {dashboardData.data.productStats.map((stat) => {
              const soldPct =
                stat.total > 0 ? ((stat.sold / stat.total) * 100).toFixed(1) : "0.0";
              return (
                <div
                  key={stat.key}
                  className="bg-gray-800 rounded-xl border border-gray-700 p-4 shadow-sm"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-white">{stat.label}</span>
                    <span className="text-xs font-mono text-gray-400">
                      {stat.total.toLocaleString()} total
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center my-3">
                    <div className="bg-gray-900/70 rounded-lg py-1.5 px-1">
                      <div className="text-sm font-bold text-emerald-400">
                        {stat.available.toLocaleString()}
                      </div>
                      <div className="text-[11px] text-gray-400">Avail</div>
                    </div>
                    <div className="bg-gray-900/70 rounded-lg py-1.5 px-1">
                      <div className="text-sm font-bold text-blue-400">
                        {stat.sold.toLocaleString()}
                      </div>
                      <div className="text-[11px] text-gray-400">Sold</div>
                    </div>
                    <div className="bg-gray-900/70 rounded-lg py-1.5 px-1">
                      <div className="text-sm font-bold text-red-400">
                        {stat.suspended.toLocaleString()}
                      </div>
                      <div className="text-[11px] text-gray-400">Susp</div>
                    </div>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-blue-500 h-1.5 rounded-full"
                      style={{ width: `${Math.min(100, Number(soldPct))}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-gray-400 mt-1 text-right">
                    {soldPct}% sold
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {loadingSalesData ? (
        <div className="flex justify-center items-center py-12">
          <PulseLoader color="#3b82f6" />
        </div>
      ) : isDashError ? (
        <div className="flex justify-center items-center py-12">
          <div className="text-center">
            <div className="text-red-400 text-xl mb-4">
              Error loading platform statistics
            </div>
            <button
              onClick={() => refetch()}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      ) : (
        <>
          <ProfitStats />

          {/* Seller Payout Logs */}
          <div className="bg-gray-800 rounded-xl shadow-md border border-gray-700 p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-white">Recent Seller Payout Logs</h2>
                <p className="text-sm text-gray-400">Tracked payouts, cleared fines, and platform profit</p>
              </div>
            </div>
            <div className="overflow-x-auto rounded-lg border border-gray-700">
              <table className="w-full text-sm text-left text-gray-300">
                <thead className="bg-gray-900 text-xs uppercase text-gray-400">
                  <tr>
                    <th className="px-4 py-3">Seller</th>
                    <th className="px-4 py-3">Gross Sales</th>
                    <th className="px-4 py-3">Share %</th>
                    <th className="px-4 py-3">Fines Cleared</th>
                    <th className="px-4 py-3">Net Paid</th>
                    <th className="px-4 py-3">Platform Share</th>
                    <th className="px-4 py-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {!dashboardData?.data?.payoutLogs?.length ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-6 text-center text-gray-400">
                        No seller payouts recorded yet.
                      </td>
                    </tr>
                  ) : (
                    dashboardData.data.payoutLogs.map((log) => (
                      <tr key={log._id} className="border-t border-gray-700 hover:bg-gray-700/50">
                        <td className="px-4 py-2.5 font-mono text-white">{log.sellerId}</td>
                        <td className="px-4 py-2.5">${formatCurrency(log.grossSales)}</td>
                        <td className="px-4 py-2.5">{log.sharePercentage}%</td>
                        <td className="px-4 py-2.5 text-red-400">${formatCurrency(log.finesCleared)}</td>
                        <td className="px-4 py-2.5 text-blue-400 font-semibold">${formatCurrency(log.netPaid)}</td>
                        <td className="px-4 py-2.5 text-green-400 font-semibold">+${formatCurrency(log.platformShare + (log.finesCleared || 0))}</td>
                        <td className="px-4 py-2.5 text-xs text-gray-400">{new Date(log.createdAt).toLocaleString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sales Graph */}
          <div className="bg-gray-800 rounded-xl shadow-md border border-gray-700 p-6 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold text-white">Sales Overview</h2>
                <p className="text-sm text-gray-400">Total items sold over time</p>
              </div>
              <div className="mt-4 sm:mt-0 flex space-x-2">
                <button
                  onClick={() => setSalesFilter("daily")}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
                    salesFilter === "daily"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                  }`}
                >
                  Daily (Last 5 Days)
                </button>
                <button
                  onClick={() => setSalesFilter("monthly")}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
                    salesFilter === "monthly"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                  }`}
                >
                  Monthly
                </button>
                <button
                  onClick={() => setSalesFilter("yearly")}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
                    salesFilter === "yearly"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                  }`}
                >
                  Yearly
                </button>
              </div>
            </div>
            
            <div className="h-[300px] w-full">
              {loadingSalesData ? (
                <div className="w-full h-full flex items-center justify-center">
                  <PulseLoader color="#3b82f6" />
                </div>
              ) : salesData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={salesData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#9CA3AF', fontSize: 12 }}
                      dy={10}
                    />
                    <YAxis 
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#9CA3AF', fontSize: 12 }}
                    />
                    <Tooltip
                      contentStyle={{ 
                        backgroundColor: '#1F2937',
                        borderRadius: '8px',
                        border: '1px solid #374151',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                        color: '#fff'
                      }}
                      itemStyle={{ color: '#fff' }}
                      cursor={{ stroke: '#4B5563', strokeWidth: 1, strokeDasharray: '4 4' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="sales" 
                      stroke="#3b82f6" 
                      strokeWidth={3}
                      dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                      activeDot={{ r: 6, strokeWidth: 0 }}
                      animationDuration={1500}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  No sales data available.
                </div>
              )}
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Top Clients */}
            <div className="lg:col-span-1">
              <div className="bg-gray-800 rounded-xl shadow-md border border-gray-700">
                <div className="p-6 border-b border-gray-700">
                  <h2 className="text-lg font-semibold text-white">
                    Top Clients
                  </h2>
                  <p className="text-sm text-gray-400">
                    Clients with highest balances
                  </p>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {topClients.map((client, index) => (
                      <div
                        key={client.username}
                        className="flex items-center justify-between p-4 bg-gray-900 rounded-lg border border-gray-700"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-blue-900 bg-opacity-40 rounded-full flex items-center justify-center">
                            <span className="text-sm font-medium text-blue-400">
                              #{index + 1}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-gray-200">
                              {client.username}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-gray-100">
                            ${client.balance?.toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Base Statistics */}
            <div className="lg:col-span-2">
              <div className="bg-gray-800 rounded-xl shadow-md border border-gray-700">
                <div className="p-6 border-b border-gray-700">
                  <h2 className="text-lg font-semibold text-white">
                    Base Statistics
                  </h2>
                  <p className="text-sm text-gray-400">
                    Status breakdown for each base
                  </p>
                </div>
                <div className="p-6">
                  <div className="space-y-6">
                    {bases.map((base) => (
                      <div
                        key={base.base}
                        className="border border-gray-700 bg-gray-800 rounded-lg p-6"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-lg font-medium text-white">
                            {base.base}
                          </h3>
                          <span className="text-sm text-gray-400">
                            Total: {base.totalCount.toLocaleString()} items
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {base.statuses.map((statusData) => (
                            <div key={statusData.status} className="text-center">
                              <div
                                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                                  statusData.status,
                                )}`}
                              >
                                {statusData.status}
                              </div>
                              <div className="mt-2">
                                <p className="text-2xl font-bold text-white">
                                  {statusData.count.toLocaleString()}
                                </p>
                                <p className="text-sm text-gray-400">
                                  {calculatePercentage(
                                    statusData.count,
                                    base.totalCount,
                                  )}
                                  %
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Progress Bar */}
                        <div className="mt-4">
                          <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                            <span>Status Distribution</span>
                          </div>
                          <div className="w-full bg-gray-700 rounded-full h-2">
                            <div className="flex h-2 rounded-full overflow-hidden">
                              {base.statuses.map((statusData, index) => (
                                <div
                                  key={statusData.status}
                                  className={`${
                                    statusData.status.toLowerCase() === "sold"
                                      ? "bg-blue-500"
                                      : statusData.status.toLowerCase() ===
                                          "available"
                                        ? "bg-green-500"
                                        : "bg-gray-500"
                                  }`}
                                  style={{
                                    width: `${calculatePercentage(
                                      statusData.count,
                                      base.totalCount,
                                    )}%`,
                                  }}
                                ></div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Dash;

