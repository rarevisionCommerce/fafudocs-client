import React from "react";
import { Tabs, Paper, Title, Alert, Loader, Center } from "@mantine/core";
import { IconAlertCircle } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import AccountProducts from "./Productpages/AccountProducts";
import CardProducts from "./Productpages/CardProducts";
import DumpProducts from "./Productpages/DumpProducts";
import FileProducts from "./Productpages/FileProducts";
import GoogleVoiceProducts from "./Productpages/GoogleVoiceProducts";
import SsnProducts from "./Productpages/SsnProducts";
import TextNowProducts from "./Productpages/TextNowProducts";
import useAuth from "../hooks/useAuth";
import useAxiosPrivate from "../hooks/useAxiosPrivate";

const PRODUCT_TABS = [
  { key: "ssn", label: "SSN/DOB", component: <SsnProducts /> },
  { key: "gVoice", label: "Google Voice", component: <GoogleVoiceProducts /> },
  { key: "mail", label: "TextNow/Mail", component: <TextNowProducts /> },
  { key: "card", label: "Cards", component: <CardProducts /> },
  { key: "file", label: "Files", component: <FileProducts /> },
  { key: "account", label: "Accounts", component: <AccountProducts /> },
  { key: "dump", label: "Dumps", component: <DumpProducts /> },
];

function MyProduct() {
  const { auth } = useAuth();
  const axiosPrivate = useAxiosPrivate();

  const { data: sellerAccount, isLoading } = useQuery(
    [`seller-profile-${auth?.userId}`],
    () => axiosPrivate.get(`/users/account/${auth?.userId}`),
    { enabled: !!auth?.userId, refetchOnWindowFocus: true }
  );

  const allowedCategories =
    sellerAccount?.data?.categories ?? auth?.categories ?? [];

  const visibleTabs = PRODUCT_TABS.filter((tab) =>
    allowedCategories.includes(tab.key)
  );

  return (
    <div className="bg-gray-900 min-h-screen py-6 px-4">
      <Paper
        p="md"
        shadow="sm"
        radius="md"
        style={{ backgroundColor: "#1f2937", marginBottom: "20px" }}
      >
        <Title order={2} color="white" align="center">
          My Products
        </Title>
      </Paper>

      {isLoading ? (
        <Center py="xl">
          <Loader color="blue" />
        </Center>
      ) : visibleTabs.length === 0 ? (
        <Alert
          icon={<IconAlertCircle size="1rem" />}
          title="No Categories Assigned"
          color="yellow"
          variant="filled"
        >
          No product categories have been enabled for your account yet. Contact
          an administrator.
        </Alert>
      ) : (
        <Paper p="md" shadow="sm" radius="md" style={{ backgroundColor: "#1f2937" }}>
          <Tabs
            defaultValue={visibleTabs[0].key}
            styles={{
              tab: {
                color: "#d1d5db",
                "&[data-active]": { borderColor: "#3b82f6", color: "#3b82f6" },
                "&:hover": { backgroundColor: "#374151" },
              },
            }}
          >
            <Tabs.List>
              {visibleTabs.map((tab) => (
                <Tabs.Tab key={tab.key} value={tab.key}>
                  {tab.label}
                </Tabs.Tab>
              ))}
            </Tabs.List>

            {visibleTabs.map((tab) => (
              <Tabs.Panel key={tab.key} value={tab.key} pt="xs">
                {tab.component}
              </Tabs.Panel>
            ))}
          </Tabs>
        </Paper>
      )}
    </div>
  );
}

export default MyProduct;
