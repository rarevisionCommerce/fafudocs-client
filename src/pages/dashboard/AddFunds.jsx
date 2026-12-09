import React, { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { useQuery, useMutation } from "@tanstack/react-query";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { toast } from "react-toastify";
import useAuth from "../../hooks/useAuth";
import QrCodeGenerator from "../../components/QrCodeGenerator";
import {
  Text,
  Select,
  NumberInput,
  Button,
  Loader,
  Badge,
  Box,
  Center,
} from "@mantine/core";
import {
  IconAlertCircle,
  IconWallet,
  IconCurrencyBitcoin,
  IconCopy,
  IconCheck,
} from "@tabler/icons-react";
import { PageHeader } from "../../components/dashboard/DashboardUI";

function AddFunds() {
  const axios = useAxiosPrivate();
  const { auth } = useAuth();
  const userId = auth?.userId;
  const userName = auth?.userName;

  const [cryptoCurrency, setCryptoCurrency] = useState("");
  const [paymentData, setPaymentData] = useState({});
  const [copiedAddress, setCopiedAddress] = useState(false);

  const getCurrencies = () => {
    return axios.get(`/payments/nowpayments/get-currencies`);
  };

  const { isLoading: loadingCurrencies, data: currenciesData } = useQuery(
    ["currencies"],
    getCurrencies,
    {
      keepPreviousData: true,
    }
  );

  const formattedArray = currenciesData?.data?.selectedCurrencies.map(
    (currency) => {
      let label;
      switch (currency) {
        case "BTC":
          label = "Bitcoin - BTC";
          break;
        case "LTC":
          label = "Litecoin - LTC";
          break;
        case "USDTERC20":
          label = "USDT - ERC20";
          break;
        case "SOL":
          label = "Solana - SOL";
          break;
        default:
          label = currency;
      }
      return { label, value: currency.toLowerCase() };
    }
  );

  const getMinAmount = () => {
    return axios.get(`/payments/nowpayments/min-amount/${cryptoCurrency}`);
  };

  const { data: minAmountData, refetch: refetchMinAmount } = useQuery(
    ["min-amount"],
    getMinAmount,
    {
      keepPreviousData: true,
      enabled: !!cryptoCurrency,
    }
  );

  useEffect(() => {
    if (cryptoCurrency) {
      refetchMinAmount();
    }
  }, [cryptoCurrency]);

  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm();

  const createPaymentFnc = (payAddress) => {
    return axios.post("/payments/nowpayments/create-payment", payAddress);
  };

  const { mutate: createPaymentMutate, isLoading: loadingCreatePayment } =
    useMutation(createPaymentFnc, {
      onSuccess: (response) => {
        toast.success(response?.data?.message);
        setPaymentData(response.data?.paymentData);
      },
      onError: (err) => {
        const text = err?.response?.data?.message;
        toast.error(text);

        if (!err.response?.data?.message) {
          toast.error("something went wrong");
        }
      },
    });

  const fetchPayments = () => {
    return axios.get(`/payments/payment-history/${userId}`);
  };

  const { isLoading: loadingPayments, data: paymentsData } = useQuery(
    ["payments"],
    fetchPayments,
    {
      refetchOnWindowFocus: true,
      keepPreviousData: true,
    }
  );

  const submit = (data) => {
    if (!cryptoCurrency) {
      toast.error("Please select cryptocurrency!");
      return;
    }

    const minAmount = parseFloat(minAmountData?.data?.fiat_equivalent);
    if (parseFloat(data.amount) < minAmount) {
      toast.error(
        `Minimum amount for ${cryptoCurrency} is ${Math.ceil(minAmount)}`
      );
      return;
    }

    const RATE_LIMIT_KEY = "wallet_generation_timestamps";
    const RATE_LIMIT_WINDOW = 60000;
    const MAX_REQUESTS = 3;

    const now = Date.now();
    let timestamps = JSON.parse(localStorage.getItem(RATE_LIMIT_KEY) || "[]");
    timestamps = timestamps.filter((ts) => now - ts < RATE_LIMIT_WINDOW);

    if (timestamps.length >= MAX_REQUESTS) {
      toast.error(
        `Rate limit exceeded: You can only generate ${MAX_REQUESTS} wallets per minute.`
      );
      return;
    }

    timestamps.push(now);
    localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(timestamps));

    data.userId = userId;
    data.userName = userName;
    data.cryptoCurrency = cryptoCurrency;
    createPaymentMutate(data);
  };

  const minAmtValue = minAmountData?.data?.fiat_equivalent
    ? Math.ceil(minAmountData?.data?.fiat_equivalent)
    : 0;

  const copyAddress = () => {
    if (!paymentData?.pay_address) return;
    navigator.clipboard.writeText(paymentData.pay_address);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2000);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<IconCurrencyBitcoin size={22} />}
        title="Treasury & Add Funds"
        subtitle="Generate a single-use crypto deposit address to top up your account balance."
      />

      {/* Warning Notice */}
      <div className="rounded-2xl p-4 bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
        <IconAlertCircle size={20} className="text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
          <strong className="text-amber-300">Important:</strong> We use{" "}
          <strong>one-time</strong> BTC / USDT / LTC / SOL addresses only. Send{" "}
          <strong>only 1 transaction</strong> per generated wallet — reusing an
          address will result in lost funds. Please{" "}
          <strong>send enough to cater for network/transaction fees</strong>;
          deposits take a <strong>maximum of 30 minutes</strong> to reflect in
          your account.
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Deposit Form */}
        <div
          className={`${
            paymentData?.order_id ? "lg:col-span-6" : "lg:col-span-5"
          } vault-card rounded-2xl p-6`}
        >
          <div className="flex items-center gap-3 mb-5 pb-4 border-b border-white/[0.07]">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-300 flex items-center justify-center">
              <IconWallet size={18} />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Create Deposit
              </h2>
              <p className="text-xs text-slate-400">
                Select coin & USD amount to generate wallet
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit(submit)} className="space-y-4">
            <Select
              label="Cryptocurrency"
              placeholder={
                loadingCurrencies ? "Loading currencies..." : "Select currency"
              }
              data={formattedArray || []}
              value={cryptoCurrency}
              onChange={setCryptoCurrency}
              disabled={loadingCurrencies}
              searchable
              radius="md"
              styles={{
                label: { color: "#cbd5e1", marginBottom: 6, fontSize: "0.8rem" },
                input: {
                  backgroundColor: "#090d14",
                  borderColor: "rgba(255,255,255,0.1)",
                  color: "#f1f5f9",
                },
              }}
            />

            <Controller
              name="amount"
              control={control}
              rules={{
                required: "Please enter amount",
                validate: (value) =>
                  parseFloat(value) >= minAmtValue ||
                  `Minimum amount for ${cryptoCurrency || "selected crypto"} is ${minAmtValue}`,
              }}
              render={({ field }) => (
                <NumberInput
                  label="Amount (USD)"
                  description={
                    cryptoCurrency && `Minimum deposit: $${minAmtValue}`
                  }
                  placeholder="0.00"
                  min={minAmtValue}
                  disabled={!cryptoCurrency}
                  error={errors.amount?.message}
                  precision={2}
                  radius="md"
                  parser={(value) => value.replace(/\$\s?|(,*)/g, "")}
                  formatter={(value) =>
                    !Number.isNaN(parseFloat(value))
                      ? `$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                      : "$ "
                  }
                  styles={{
                    label: {
                      color: "#cbd5e1",
                      marginBottom: 4,
                      fontSize: "0.8rem",
                    },
                    input: {
                      backgroundColor: "#090d14",
                      borderColor: "rgba(255,255,255,0.1)",
                      color: "#f1f5f9",
                    },
                  }}
                  {...field}
                />
              )}
            />

            <Button
              type="submit"
              fullWidth
              size="md"
              radius="md"
              loading={loadingCreatePayment}
              leftIcon={<IconWallet size={17} />}
              disabled={!cryptoCurrency}
              color="teal"
              sx={{
                backgroundColor: "#10b981",
                color: "#022c22",
                fontWeight: 700,
                "&:hover": { backgroundColor: "#34d399" },
              }}
            >
              Generate Payment Wallet
            </Button>
          </form>
        </div>

        {/* Right: Active Wallet OR Guidance */}
        <div
          className={`${
            paymentData?.order_id ? "lg:col-span-6" : "lg:col-span-7"
          }`}
        >
          {paymentData?.order_id ? (
            <div className="vault-card-accent rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-mono-code uppercase tracking-wider text-emerald-400">
                    Active Invoice
                  </span>
                  <h3 className="font-display text-lg font-bold text-white">
                    Wallet Details
                  </h3>
                </div>
                <Badge color="teal" variant="light" size="md">
                  {cryptoCurrency?.toUpperCase()}
                </Badge>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-5 bg-black/30 p-4 rounded-xl border border-white/[0.07]">
                <div className="p-3 bg-white rounded-xl shrink-0">
                  <QrCodeGenerator data={paymentData} />
                </div>
                <div className="space-y-3 min-w-0 w-full">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-slate-400">
                      Order ID
                    </p>
                    <p className="font-mono-code text-sm font-semibold text-white truncate">
                      {paymentData.order_id}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-slate-400">
                      Amount to Pay
                    </p>
                    <p className="font-mono-code text-lg font-bold text-emerald-400">
                      {paymentData.pay_amount} {cryptoCurrency?.toUpperCase()}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-slate-400 mb-1">
                      Payment Address
                    </p>
                    <div className="flex items-center gap-2">
                      <code className="text-xs font-mono-code text-slate-200 bg-white/[0.06] px-2.5 py-1.5 rounded-lg break-all flex-1">
                        {paymentData.pay_address}
                      </code>
                      <button
                        type="button"
                        onClick={copyAddress}
                        className="p-2 rounded-lg bg-white/[0.08] hover:bg-white/[0.14] text-slate-200 shrink-0"
                        title="Copy address"
                      >
                        {copiedAddress ? (
                          <IconCheck size={16} className="text-emerald-400" />
                        ) : (
                          <IconCopy size={16} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-200 px-3.5 py-2.5 text-xs text-center font-medium leading-relaxed">
                Send enough to cater for transaction fees. Do not reuse this
                address. Balance takes a max of 30 mins to reflect in your
                account.
              </div>
            </div>
          ) : (
            <div className="vault-card rounded-2xl p-6 h-full flex flex-col justify-between gap-4">
              <div>
                <span className="text-[11px] font-mono-code uppercase tracking-widest text-slate-400">
                  How Deposits Work
                </span>
                <h3 className="font-display text-lg font-bold text-white mt-1 mb-3">
                  Instant Automated Credit
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    {
                      step: "01",
                      title: "Select Coin",
                      desc: "Choose BTC, LTC, USDT-ERC20, or SOL.",
                    },
                    {
                      step: "02",
                      title: "Generate QR",
                      desc: "Get a unique single-use deposit address.",
                    },
                    {
                      step: "03",
                      title: "Auto-Credit",
                      desc: "Send enough for network fees; reflects in max 30 mins.",
                    },
                  ].map((s) => (
                    <div
                      key={s.step}
                      className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06]"
                    >
                      <span className="font-mono-code text-xs text-emerald-400 font-bold">
                        {s.step}
                      </span>
                      <p className="text-sm font-semibold text-white mt-1">
                        {s.title}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">{s.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
              <p className="text-xs text-slate-500">
                Rate limit: up to 3 wallet generations per minute.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Payment History Table */}
      <div className="vault-card rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-bold text-white">
            Payment History
          </h2>
          <Badge size="md" variant="dot" color="teal">
            Transactions
          </Badge>
        </div>

        <div className="vault-table-wrap" tabIndex={0} role="region" aria-label="Payment history">
          <table className="vault-table">
            <thead>
              <tr>
                <th>#</th>
                <th>ID / Code</th>
                <th>Status</th>
                <th>Date</th>
                <th>Wallet Address</th>
                <th>Coin</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {loadingPayments ? (
                <tr>
                  <td colSpan={7}>
                    <Center py="xl">
                      <Loader color="teal" />
                    </Center>
                  </td>
                </tr>
              ) : paymentsData?.data?.message ||
                !(paymentsData?.data?.transactions?.length > 0) ? (
                <tr>
                  <td colSpan={7}>
                    <Text align="center" py="md" color="dimmed">
                      {paymentsData?.data?.message || "No payments made!"}
                    </Text>
                  </td>
                </tr>
              ) : (
                paymentsData?.data?.transactions?.map((item, index) => (
                  <tr key={item?._id || index}>
                    <td className="font-mono-code text-slate-400">
                      {index + 1}
                    </td>
                    <td className="font-mono-code text-xs">{item?.id}</td>
                    <td>
                      <Badge
                        color={
                          item?.status?.toLowerCase() === "confirmed" ||
                          item?.status === "Approved"
                            ? "teal"
                            : "red"
                        }
                        variant="light"
                      >
                        {item?.status}
                      </Badge>
                    </td>
                    <td className="font-mono-code text-xs text-slate-300">
                      {item?.date?.substr(0, 10)}
                    </td>
                    <td>
                      <span className="font-mono-code text-xs text-slate-300 block max-w-[200px] truncate">
                        {item?.wallet}
                      </span>
                    </td>
                    <td>
                      <span className="px-2 py-0.5 rounded bg-white/[0.06] text-xs font-mono-code">
                        {item?.coin}
                      </span>
                    </td>
                    <td className="font-mono-code font-semibold text-emerald-300">
                      {item?.amount}
                    </td>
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

export default AddFunds;
