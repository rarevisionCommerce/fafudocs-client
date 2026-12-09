import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, Group, Text, UnstyledButton } from "@mantine/core";
import {
  IconLogout,
  IconUser,
  IconWallet,
  IconKey,
  IconChevronDown,
} from "@tabler/icons-react";
import useLogout from "../hooks/useLogout";

function ProfileDropDown({ userName, balance }) {
  const navigate = useNavigate();
  const logOut = useLogout();
  const [userMenuOpened, setUserMenuOpened] = useState(false);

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
