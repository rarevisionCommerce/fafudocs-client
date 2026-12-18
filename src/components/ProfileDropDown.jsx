import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Menu, Text, UnstyledButton } from "@mantine/core";
import {
  IconLogout,
  IconUser,
  IconWallet,
  IconKey,
  IconChevronDown,
  IconCopy,
  IconCheck,
  IconUsers,
} from "@tabler/icons-react";
import { toast } from "react-toastify";
import useLogout from "../hooks/useLogout";
import useAuth from "../hooks/useAuth";
import useAxiosPrivate from "../hooks/useAxiosPrivate";

function ProfileDropDown({ userName, balance }) {
  const navigate = useNavigate();
  const logOut = useLogout();
  const { auth } = useAuth();
  const axiosPrivate = useAxiosPrivate();
  const [userMenuOpened, setUserMenuOpened] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);

  const { data: userAccountData } = useQuery(
    [`buyer-profile-${auth?.userId}`],
    () => axiosPrivate.get(`/users/account/${auth?.userId}`),
    { enabled: !!auth?.userId }
  );

  const referralCode = userAccountData?.data?.referralCode;
  const referralQuota = userAccountData?.data?.referralQuota ?? 3;
  const referralsUsed = userAccountData?.data?.referralsUsed ?? 0;
  const remainingReferrals = Math.max(0, referralQuota - referralsUsed);

  const copyReferralLink = (e) => {
    e.stopPropagation();
    if (!referralCode) return;
    const link = `${window.location.origin}/register?ref=${referralCode}`;
    navigator.clipboard.writeText(link);
    setCopiedRef(true);
    toast.success("Referral link copied!");
    setTimeout(() => setCopiedRef(false), 2000);
  };

  const signOut = async () => {
    await logOut();
    navigate("/");
  };

  const formatCurrency = (number) => {
    return Number.parseFloat(number || 0)
      .toFixed(2)
      .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  const initial = (userName || "U").charAt(0).toUpperCase();

  return (
    <Menu
      width={240}
      position="bottom-end"
      transitionProps={{ transition: "pop-top-right" }}
      onClose={() => setUserMenuOpened(false)}
      onOpen={() => setUserMenuOpened(true)}
      withinPortal
    >
      <Menu.Target>
        <UnstyledButton
          className={`flex items-center gap-2.5 pl-2 pr-2.5 py-1.5 rounded-xl border transition-all duration-150 ${
            userMenuOpened
              ? "bg-white/[0.08] border-emerald-500/40"
              : "bg-white/[0.04] border-white/[0.08] hover:bg-white/[0.08]"
          }`}
        >
          <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono-code text-xs font-semibold">
            ${formatCurrency(balance)}
          </span>

          <div className="hidden sm:flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950 font-bold text-xs flex items-center justify-center">
              {initial}
            </span>
            <Text weight={500} size="xs" className="text-slate-200">
              {userName}
            </Text>
          </div>
          <IconChevronDown size={14} className="text-slate-400" />
        </UnstyledButton>
      </Menu.Target>
      <Menu.Dropdown
        sx={{
          backgroundColor: "#0f1520",
          border: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <Menu.Label>Account</Menu.Label>
        <Menu.Item
          icon={<IconUser size="0.9rem" stroke={1.5} />}
          onClick={() => navigate("/dash/my-orders")}
        >
          My Orders
        </Menu.Item>
        <Menu.Item
          icon={<IconWallet size="0.9rem" stroke={1.5} />}
          onClick={() => navigate("/dash/addfunds")}
        >
          Add Balance
        </Menu.Item>
        <Menu.Item
          icon={<IconKey size="0.9rem" stroke={1.5} />}
          onClick={() => navigate("/dash/change-password")}
        >
          Change Password
        </Menu.Item>

        {referralCode && (
          <>
            <Menu.Divider />
            <Menu.Label>
              Referral ({remainingReferrals}/{referralQuota} left)
            </Menu.Label>
            <div className="px-3 py-1.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <IconUsers size={14} className="text-emerald-400 shrink-0" />
                <span className="font-mono-code text-xs text-emerald-300 font-semibold truncate">
                  {referralCode}
                </span>
              </div>
            </div>
            <Menu.Item
              icon={
                copiedRef ? (
                  <IconCheck size="0.9rem" stroke={1.5} className="text-emerald-400" />
                ) : (
                  <IconCopy size="0.9rem" stroke={1.5} />
                )
              }
              onClick={copyReferralLink}
            >
              {copiedRef ? "Copied Invite Link" : "Copy Referral Link"}
            </Menu.Item>
          </>
        )}

        <Menu.Divider />
        <Menu.Label>Session</Menu.Label>

        <Menu.Item
          icon={<IconLogout size="0.9rem" stroke={1.5} />}
          onClick={signOut}
          color="red"
        >
          Logout
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}

export default ProfileDropDown;
