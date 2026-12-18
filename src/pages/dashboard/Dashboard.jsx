import React, { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  AppShell,
  Navbar,
  Header,
  Text,
  MediaQuery,
  Burger,
  Group,
  ActionIcon,
  ScrollArea,
  Indicator,
  UnstyledButton,
  Box,
  Button,
} from "@mantine/core";
import {
  IconNews,
  IconCurrencyBitcoin,
  IconCreditCard,
  IconShoppingCart,
  IconHeadset,
  IconRobot,
  IconBrandTelegram,
  IconMessageCircle,
  IconIdBadge2,
  IconPhoneCall,
  IconMail,
  IconFiles,
  IconDatabase,
  IconUserCircle,
  IconHelpCircle,
  IconShieldLock,
  IconChevronRight,
  IconLock,
} from "@tabler/icons-react";
import logo from "../../assets/graphics/fafudocs-logo.svg";
import ProfileDropDown from "../../components/ProfileDropDown";
import useAuth from "../../hooks/useAuth";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";

function MainLink({ icon, label, path, active, badge, onClick }) {
  return (
    <UnstyledButton
      component={NavLink}
      to={path}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className="group relative flex items-center justify-between w-full px-3 py-2.5 rounded-xl transition-all duration-150"
      sx={{
        backgroundColor: active ? "rgba(16, 185, 129, 0.12)" : "transparent",
        border: active
          ? "1px solid rgba(16, 185, 129, 0.28)"
          : "1px solid transparent",
        color: active ? "#ecfdf5" : "#94a3b8",
        "&:hover": {
          backgroundColor: active
            ? "rgba(16, 185, 129, 0.16)"
            : "rgba(255, 255, 255, 0.04)",
          color: "#f8fafc",
        },
      }}
    >
      {active && (
        <span
          aria-hidden="true"
          className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-emerald-400 shadow-[0_0_10px_#34d399]"
        />
      )}
      <div className="flex items-center gap-3 min-w-0">
        <span
          className={`flex items-center justify-center w-8 h-8 rounded-lg transition-colors ${
            active
              ? "bg-emerald-500/20 text-emerald-300"
              : "bg-white/[0.04] text-slate-400 group-hover:text-slate-200 group-hover:bg-white/[0.08]"
          }`}
        >
          {icon}
        </span>
        <span className="text-[13.5px] font-medium truncate">{label}</span>
      </div>
      {badge ? (
        <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono-code">
          {badge}
        </span>
      ) : (
        <IconChevronRight
          size={14}
          className={`transition-transform duration-150 ${
            active
              ? "opacity-80 text-emerald-300 translate-x-0"
              : "opacity-0 -translate-x-1 group-hover:opacity-50 group-hover:translate-x-0"
          }`}
        />
      )}
    </UnstyledButton>
  );
}

const ROUTE_TITLES = {
  news: "Playbook & News",
  addfunds: "Add Funds",
  ssn: "Accounts",
  cards: "Cards",
  accounts: "Accounts",
  voice: "Google Voice",
  "text-now": "TextNow / Mail",
  dumps: "Dumps",
  files: "Files",
  "my-orders": "My Orders",
  cart: "Shopping Cart",
  support: "Support Desk",
  faq: "FAQ & Rules",
  "2fa": "2FA Authenticator",
  "change-password": "Change Password",
};

function Dashboard() {
  const [opened, setOpened] = useState(false);
  const axiosPrivate = useAxiosPrivate();
  const { auth } = useAuth();
  const location = useLocation();

  const userName = auth?.userName || "username";

  // Cart Data
  const { data: cartData } = useQuery(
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
  const totalItems = cartData?.cart?.length || 0;

  // Payment History (Balance)
  const { data: paymentsData, isLoading: loadingPayments } = useQuery(
    ["payments"],
    () => axiosPrivate.get(`/payments/payment-history/${auth?.userId}`),
    {
      enabled: !!auth?.userId,
      refetchOnWindowFocus: true,
      keepPreviousData: true,
    }
  );

  // Marketplace & Platform Settings
  const { data: settingsData } = useQuery(
    ["marketplace-settings"],
    () => axiosPrivate.get("/admin-settings/public"),
    {
      refetchOnWindowFocus: true,
      keepPreviousData: true,
    }
  );
  const marketplaceCategories = settingsData?.data?.marketplaceCategories || {
    accounts: true,
    cards: true,
    gVoice: true,
    mail: true,
    dumps: true,
    files: true,
  };
  const requireDepositToView = settingsData?.data?.requireDepositToView ?? true;
  const userBalance = Number(paymentsData?.data?.balance || 0);

  // Unread Messages
  const { data: conversationData } = useQuery(
    [`message-count-${auth?.jabberId}`],
    () => axiosPrivate.get(`/support/customer-unread/${auth?.jabberId}`),
    {
      staleTime: 5000,
      refetchInterval: 5000,
    }
  );

  const unreadCount = conversationData?.data?.totalCustomerUnread || 0;

  const navSections = [
    {
      title: "Overview & Wallet",
      items: [
        { label: "News & Guide", path: "news", icon: <IconNews size={17} /> },
        {
          label: "Add Funds",
          path: "addfunds",
          icon: <IconCurrencyBitcoin size={17} />,
        },
      ],
    },
    {
      title: "Marketplace",
      items: [
        {
          label: "Accounts",
          path: "accounts",
          settingKey: "accounts",
          icon: <IconUserCircle size={17} />,
        },
        {
          label: "Cards",
          path: "cards",
          settingKey: "cards",
          icon: <IconCreditCard size={17} />,
        },
        {
          label: "Google Voice",
          path: "voice",
          settingKey: "gVoice",
          icon: <IconPhoneCall size={17} />,
        },
        {
          label: "TextNow / Mail",
          path: "text-now",
          settingKey: "mail",
          icon: <IconMail size={17} />,
        },
        {
          label: "Dumps",
          path: "dumps",
          settingKey: "dumps",
          icon: <IconDatabase size={17} />,
        },
        {
          label: "Files",
          path: "files",
          settingKey: "files",
          icon: <IconFiles size={17} />,
        },
      ].filter((item) => marketplaceCategories[item.settingKey] !== false),
    },
    {
      title: "Orders & Help",
      items: [
        {
          label: "My Orders",
          path: "my-orders",
          icon: <IconShoppingCart size={17} />,
        },
        {
          label: "Support",
          path: "support",
          icon: <IconHeadset size={17} />,
          badge: unreadCount > 0 ? unreadCount : null,
        },
        {
          label: "FAQ & Rules",
          path: "faq",
          icon: <IconHelpCircle size={17} />,
        },
      ],
    },
  ];

  const currentSegment =
    location.pathname.split("/").filter(Boolean).pop() || "news";
  const pageTitle = ROUTE_TITLES[currentSegment] || "Dashboard";

  return (
    <AppShell
      styles={{
        main: {
          background:
            "radial-gradient(1200px 600px at 18% -10%, rgba(16, 185, 129, 0.08), transparent 60%), radial-gradient(900px 500px at 95% 5%, rgba(245, 158, 11, 0.05), transparent 55%), #070a0f",
          minHeight: "100dvh",
          paddingTop: "calc(var(--mantine-header-height, 68px) + 12px)",
        },
      }}
      navbarOffsetBreakpoint="sm"
      asideOffsetBreakpoint="sm"
      navbar={
        <Navbar
          p="sm"
          hiddenBreakpoint="sm"
          hidden={!opened}
          width={{ sm: 256, lg: 272 }}
          sx={{
            backgroundColor: "#0a0e15",
            borderRight: "1px solid rgba(255, 255, 255, 0.07)",
          }}
        >
          <Navbar.Section
            grow
            component={ScrollArea}
            mx="-xs"
            px="xs"
            scrollbarSize={5}
          >
            <nav aria-label="Dashboard navigation" className="space-y-5 py-2">
              {navSections.map((section) => (
                <div key={section.title}>
                  <p className="px-3 mb-2 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-500 font-display">
                    {section.title}
                  </p>
                  <div className="space-y-1">
                    {section.items.map((link) => {
                      const isActive =
                        location.pathname === `/dash/${link.path}` ||
                        (link.path === "news" &&
                          (location.pathname === "/dash" ||
                            location.pathname === "/dash/"));
                      return (
                        <MainLink
                          key={link.path}
                          {...link}
                          active={isActive}
                          onClick={() => setOpened(false)}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </Navbar.Section>

          <Navbar.Section className="pt-3 mt-2 border-t border-white/[0.07]">
            <div className="space-y-2">
              <Link
                to="/dash/2fa"
                onClick={() => setOpened(false)}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/25 text-emerald-300 transition-colors"
              >
                <span className="flex items-center gap-2.5 text-xs font-semibold">
                  <IconShieldLock size={16} />
                  2FA Authenticator
                </span>
                <span className="text-[10px] font-mono-code px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-200">
                  OTP
                </span>
              </Link>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href="https://t.me/FafudocsBot"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.07] text-slate-300 text-xs font-medium transition-colors"
                >
                  <IconRobot size={15} className="text-sky-400" />
                  TG Bot
                </a>
                <a
                  href="https://t.me/fafudocs"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.07] text-slate-300 text-xs font-medium transition-colors"
                >
                  <IconBrandTelegram size={15} className="text-cyan-400" />
                  Channel
                </a>
              </div>
            </div>
          </Navbar.Section>
        </Navbar>
      }
      header={
        <Header
          height={{ base: 62, md: 68 }}
          px="md"
          sx={{
            backgroundColor: "rgba(10, 14, 21, 0.85)",
            backdropFilter: "blur(14px)",
            borderBottom: "1px solid rgba(255, 255, 255, 0.07)",
          }}
        >
          <div className="flex items-center justify-between h-full">
            <Group spacing="sm">
              <MediaQuery largerThan="sm" styles={{ display: "none" }}>
                <Burger
                  opened={opened}
                  onClick={() => setOpened((o) => !o)}
                  size="sm"
                  color="#cbd5e1"
                  aria-label="Toggle navigation"
                />
              </MediaQuery>

              <Link to="/dash/news" className="flex items-center gap-2.5">
                <div className="relative">
                  <img
                    src={logo}
                    alt="FAFUDOCS Logo"
                    className="w-9 h-9 rounded-xl object-cover ring-1 ring-emerald-400/40"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0a0e15]"
                  />
                </div>
                <div className="hidden sm:flex flex-col leading-tight">
                  <span className="font-display text-lg font-bold tracking-tight text-white">
                    FAFU<span className="text-emerald-400">DOCS</span>
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.14em] text-slate-400">
                    Vault Terminal
                  </span>
                </div>
              </Link>

              <Box className="hidden md:flex items-center gap-2 ml-4 pl-4 border-l border-white/[0.08]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <Text size="xs" className="text-slate-300 font-medium">
                  {pageTitle}
                </Text>
              </Box>
            </Group>

            <Group spacing="sm">
              <Link to="/dash/support" aria-label="Support messages">
                <Indicator
                  label={unreadCount}
                  size={16}
                  color="red"
                  inline
                  disabled={!unreadCount}
                >
                  <ActionIcon
                    size="lg"
                    radius="md"
                    sx={{
                      backgroundColor: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      color: "#cbd5e1",
                      "&:hover": {
                        backgroundColor: "rgba(255,255,255,0.09)",
                        color: "#fff",
                      },
                    }}
                  >
                    <IconMessageCircle size={18} />
                  </ActionIcon>
                </Indicator>
              </Link>

              <Link to="cart" aria-label="Shopping cart">
                <Indicator
                  label={totalItems}
                  size={16}
                  color="teal"
                  inline
                  disabled={!totalItems}
                >
                  <ActionIcon
                    size="lg"
                    radius="md"
                    sx={{
                      backgroundColor: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      color: "#cbd5e1",
                      "&:hover": {
                        backgroundColor: "rgba(255,255,255,0.09)",
                        color: "#fff",
                      },
                    }}
                  >
                    <IconShoppingCart size={18} />
                  </ActionIcon>
                </Indicator>
              </Link>

              <ProfileDropDown
                userName={userName}
                balance={paymentsData?.data?.balance || 0}
              />
            </Group>
          </div>
        </Header>
      }
    >
      <div className="max-w-[1440px] mx-auto pb-10">
        {(() => {
          const routeSettingMap = {
            accounts: "accounts",
            cards: "cards",
            voice: "gVoice",
            "text-now": "mail",
            dumps: "dumps",
            files: "files",
          };
          const settingKey = routeSettingMap[currentSegment];
          const isMarketplaceRoute = Boolean(settingKey);
          const isDisabled = settingKey && marketplaceCategories[settingKey] === false;

          if (isDisabled) {
            return (
              <div className="vault-card rounded-2xl p-10 text-center max-w-lg mx-auto mt-10 border border-white/10">
                <IconLock size={36} className="text-slate-400 mx-auto mb-3" />
                <h2 className="text-xl font-bold text-white mb-2">
                  Section Currently Unavailable
                </h2>
                <p className="text-sm text-slate-400 mb-5">
                  This marketplace category has been temporarily disabled by the administrator.
                </p>
                <Button component={Link} to="/dash/news" color="teal">
                  Back to Playbook
                </Button>
              </div>
            );
          }

          if (
            isMarketplaceRoute &&
            requireDepositToView &&
            !loadingPayments &&
            userBalance <= 0
          ) {
            return (
              <div className="vault-card rounded-2xl p-10 text-center max-w-lg mx-auto mt-10 border border-amber-500/30">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center mx-auto mb-4">
                  <IconLock size={24} />
                </div>
                <h2 className="text-xl font-bold text-white mb-2">
                  Deposit First to Browse Marketplace
                </h2>
                <p className="text-sm text-slate-400 mb-6 leading-relaxed">
                  Your account balance is currently <strong className="text-white">$0.00</strong>.
                  Please fund your wallet first to unlock and view marketplace inventory.
                </p>
                <Button
                  component={Link}
                  to="/dash/addfunds"
                  color="teal"
                  leftIcon={<IconCurrencyBitcoin size={18} />}
                >
                  Go to Add Funds
                </Button>
              </div>
            );
          }

          return <Outlet />;
        })()}
      </div>
    </AppShell>
  );
}

export default Dashboard;
