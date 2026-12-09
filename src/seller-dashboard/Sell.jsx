import React, { useState } from "react";
import {
  Tabs,
  Paper,
  Title,
  Alert,
  Loader,
  Center,
  SegmentedControl,
  Group,
  Text,
} from "@mantine/core";
import { IconAlertCircle } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import SsnUpload from "./selller-Upload-forms/SsnUpload";
import SsnCsvUpload from "./selller-Upload-forms/SsnCsvUpload";
import AccountsUpload from "./selller-Upload-forms/AccountsUpload";
import FileUpload from "./selller-Upload-forms/FileUpload";
import GoogleVoiceUpload from "./selller-Upload-forms/GoogleVoiceUpload";
import GoogleVoiceCsvUpload from "./selller-Upload-forms/GoogleVoiceCsvUpload";
import TextNowUpload from "./selller-Upload-forms/TextNowUpload";
import MailCsvUpload from "./selller-Upload-forms/MailCsvUpload";
import CardsUpload from "./selller-Upload-forms/CardsUpload";
import CardsCsvUpload from "./selller-Upload-forms/CardsCsvUpload";
import DumpsUpload from "./selller-Upload-forms/DumpsUpload";
import DumpsCsvUpload from "./selller-Upload-forms/DumpsCsvUpload";
import useAuth from "../hooks/useAuth";
import useAxiosPrivate from "../hooks/useAxiosPrivate";

const SELL_CATEGORIES = [
  { key: "ssn", label: "SSN/DOB", component: <SsnUpload />, csvComponent: <SsnCsvUpload /> },
  { key: "gVoice", label: "Google Voice", component: <GoogleVoiceUpload />, csvComponent: <GoogleVoiceCsvUpload /> },
  { key: "mail", label: "TextNow/Mail", component: <TextNowUpload />, csvComponent: <MailCsvUpload /> },
  { key: "card", label: "Cards", component: <CardsUpload />, csvComponent: <CardsCsvUpload /> },
  { key: "file", label: "Files", component: <FileUpload /> },
  { key: "account", label: "Accounts", component: <AccountsUpload /> },
  { key: "dump", label: "Dumps", component: <DumpsUpload />, csvComponent: <DumpsCsvUpload /> },
];

function Sell() {
  const { auth } = useAuth();
  const axiosPrivate = useAxiosPrivate();
  const [uploadModes, setUploadModes] = useState({});

  const { data: sellerAccount, isLoading } = useQuery(
    [`seller-profile-${auth?.userId}`],
    () => axiosPrivate.get(`/users/account/${auth?.userId}`),
    { enabled: !!auth?.userId, refetchOnWindowFocus: true }
  );

  const liveStatus = sellerAccount?.data?.status ?? auth?.status;
  const allowedCategories =
    sellerAccount?.data?.categories ?? auth?.categories ?? [];

  const visibleTabs = SELL_CATEGORIES.filter((cat) =>
    allowedCategories.includes(cat.key)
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
          Upload Products
        </Title>
      </Paper>

      {isLoading ? (
        <Center py="xl">
          <Loader color="blue" />
        </Center>
      ) : liveStatus !== "Active" ? (
        <Alert
          icon={<IconAlertCircle size="1rem" />}
          title={liveStatus === "Suspended" ? "Suspended" : "Account Inactive"}
          color="red"
          variant="filled"
        >
          Your seller account is currently {liveStatus || "inactive"}. You
          cannot upload products right now.
        </Alert>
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
              {visibleTabs.map((cat) => (
                <Tabs.Tab key={cat.key} value={cat.key}>
                  {cat.label}
                </Tabs.Tab>
              ))}
            </Tabs.List>

            {visibleTabs.map((cat) => {
              const mode = uploadModes[cat.key] || "single";
              return (
                <Tabs.Panel key={cat.key} value={cat.key} pt="xs">
                  {cat.csvComponent && (
                    <Group
                      justify="space-between"
                      align="center"
                      mb="sm"
                      p="xs"
                      style={{
                        backgroundColor: "#111827",
                        border: "1px solid #1f2937",
                        borderRadius: 8,
                      }}
                    >
                      <Text size="sm" c="dimmed">
                        Choose how you want to add {cat.label} products:
                      </Text>
                      <SegmentedControl
                        size="sm"
                        value={mode}
                        onChange={(val) =>
                          setUploadModes((prev) => ({ ...prev, [cat.key]: val }))
                        }
                        data={[
                          { label: "Single Item", value: "single" },
                          { label: "CSV File Upload", value: "csv" },
                        ]}
                      />
                    </Group>
                  )}
                  {cat.csvComponent && mode === "csv"
                    ? cat.csvComponent
                    : cat.component}
                </Tabs.Panel>
              );
            })}
          </Tabs>
        </Paper>
      )}
    </div>
  );
}

export default Sell;
