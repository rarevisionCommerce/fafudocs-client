import React from "react";
import { Loader, Tabs, Text, Center } from "@mantine/core";
import { IconInfoCircle, IconPackage } from "@tabler/icons-react";
import SsnOrders from "./orderpages/SsnOrders";
import GoogleVoiceOrders from "./orderpages/GoogleVoiceOrders";
import TextNowOrders from "./orderpages/TextNowOrders";
import CardsOrders from "./orderpages/CardsOrders";
import FileOrders from "./orderpages/FileOrders";
import AccountsOrders from "./orderpages/AccountsOrders";
import DumpsOrders from "./orderpages/DumpsOrders";
import { useQuery } from "@tanstack/react-query";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import useAuth from "../../hooks/useAuth";
import { PageHeader } from "../../components/dashboard/DashboardUI";

function MyOrders(props) {
  const axios = useAxiosPrivate();
  const { auth } = useAuth();
  const userId = auth?.roles?.includes("Admin") ? props?.buyerId : auth?.userId;

  const fetchOrders = () => {
    return axios.get(`/orders/${userId}`);
  };

  const { isLoading: loadingOrders, data: orders } = useQuery(
    [`orders-${userId}`],
    fetchOrders,
    {
      keepPreviousData: true,
      retry: 1,
    }
  );

  const mail = orders?.data?.mail || [];
  const gVoice = orders?.data?.gVoice || [];
  const ssn = orders?.data?.ssn || [];
  const account = orders?.data?.account || [];
  const file = orders?.data?.file || [];
  const card = orders?.data?.card || [];
  const dump = orders?.data?.dump || [];

  if (auth?.roles?.includes("Admin")) {
    if (loadingOrders) return <Loader size="sm" />;
  }

  return (
    <div className="space-y-5">
      {!auth?.roles?.includes("Admin") && (
        <>
          <PageHeader
            icon={<IconPackage size={22} />}
            title="My Orders"
            subtitle="Access and download your purchased items by category."
          />

          <div className="rounded-2xl p-4 bg-sky-500/10 border border-sky-500/25 flex items-center gap-3 text-xs sm:text-sm text-sky-100">
            <IconInfoCircle size={18} className="text-sky-400 shrink-0" />
            <span>
              After purchasing items in the shop, remember to save them locally
              to your PC.
            </span>
          </div>
        </>
      )}

      {loadingOrders ? (
        <Center h={200} className="vault-card rounded-2xl">
          <Loader size="lg" variant="dots" color="teal" />
          <Text ml="md" color="dimmed">
            Getting your orders...
          </Text>
        </Center>
      ) : (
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
              <Tabs.Tab value="ssn" icon={<IconPackage size={14} />}>
                SSN/DOB ({ssn.length})
              </Tabs.Tab>
              <Tabs.Tab value="googleVoice" icon={<IconPackage size={14} />}>
                Google Voice ({gVoice.length})
              </Tabs.Tab>
              <Tabs.Tab value="textNow" icon={<IconPackage size={14} />}>
                TextNow/Mail ({mail.length})
              </Tabs.Tab>
              <Tabs.Tab value="cards" icon={<IconPackage size={14} />}>
                Cards ({card.length})
              </Tabs.Tab>
              <Tabs.Tab value="files" icon={<IconPackage size={14} />}>
                Files ({file.length})
              </Tabs.Tab>
              <Tabs.Tab value="accounts" icon={<IconPackage size={14} />}>
                Accounts ({account.length})
              </Tabs.Tab>
              <Tabs.Tab value="dumps" icon={<IconPackage size={14} />}>
                Dumps ({dump.length})
              </Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="ssn">
              <SsnOrders ssn={ssn} />
            </Tabs.Panel>

            <Tabs.Panel value="googleVoice">
              <GoogleVoiceOrders gVoice={gVoice} />
            </Tabs.Panel>

            <Tabs.Panel value="textNow">
              <TextNowOrders mail={mail} />
            </Tabs.Panel>

            <Tabs.Panel value="cards">
              <CardsOrders card={card} />
            </Tabs.Panel>

            <Tabs.Panel value="files">
              <FileOrders file={file} />
            </Tabs.Panel>

            <Tabs.Panel value="accounts">
              <AccountsOrders account={account} />
            </Tabs.Panel>

            <Tabs.Panel value="dumps">
              <DumpsOrders dump={dump} />
            </Tabs.Panel>
          </Tabs>
        </div>
      )}
    </div>
  );
}

export default MyOrders;
