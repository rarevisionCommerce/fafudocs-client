import React, { useState } from "react";
import {
  FileInput,
  Button,
  Title,
  Paper,
  Grid,
  Loader,
  Alert,
  Text,
} from "@mantine/core";
import { IconInfoCircle, IconDownload, IconUpload } from "@tabler/icons-react";
import { toast } from "react-toastify";
import { useForm } from "react-hook-form";
import useAuth from "../../hooks/useAuth";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";

const SAMPLE_DUMPS_CSV =
  "bin,country,svc,bank,type,level,exp,track1,track2,price\n" +
  "411111,United States,101,Chase,Debit,Classic,12/2028,%B4111111111111111^DOE/JOHN^281210100000?,4111111111111111=281210100000,30\n";

function DumpsCsvUpload() {
  const { auth } = useAuth();
  const axiosPrivate = useAxiosPrivate();
  const sellerId = auth?.jabberId;
  const [singleFile, setSingleFile] = useState(null);
  const [sending, setSending] = useState(false);

  const { handleSubmit, reset } = useForm();

  const handleFileChange = (file) => {
    if (!file) {
      setSingleFile(null);
      return;
    }
    if (file.size / (1024 * 1024) > 2) {
      toast.warn("File size exceeds 2MB limit.");
      setSingleFile(null);
      return;
    }
    setSingleFile(file);
  };

  const handleDownload = () => {
    const blob = new Blob([SAMPLE_DUMPS_CSV], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sample-dumps.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const submitFile = () => {
    if (!singleFile) {
      toast.warn("Please upload CSV file!");
      return;
    }

    const formData = new FormData();
    formData.append("file", singleFile);
    formData.append("sellerId", sellerId);

    setSending(true);
    axiosPrivate
      .post("csv/dump", formData)
      .then((response) => {
        toast.success(response?.data?.message);
        reset();
        setSingleFile(null);
      })
      .catch((error) => {
        console.error(error);
        toast.error(error?.response?.data?.message || "Upload failed");
      })
      .finally(() => {
        setSending(false);
      });
  };

  return (
    <div className="max-w-4xl mx-auto">
      <form onSubmit={handleSubmit(submitFile)}>
        <Title order={3} align="center" mb="lg" color="white">
          Upload Dumps CSV
        </Title>

        <Paper
          p="md"
          shadow="sm"
          radius="md"
          style={{ backgroundColor: "#1f2937" }}
        >
          <Alert
            icon={<IconInfoCircle size={18} />}
            title="Dumps CSV Upload Instructions"
            color="yellow"
            variant="light"
            mb="md"
          >
            <Text size="xs" mb="xs" style={{ wordBreak: "break-word" }}>
              Required columns: <strong>bin, country, svc, level, price</strong>.
              Optional: bank, type, exp, track1, track2.
            </Text>
            <Button
              size="xs"
              color="green"
              variant="filled"
              leftIcon={<IconDownload size={14} />}
              onClick={handleDownload}
            >
              Download Sample CSV
            </Button>
          </Alert>

          <Grid>
            <Grid.Col span={12} md={6}>
              <FileInput
                label={
                  <span className="text-gray-200">
                    CSV File <span className="text-red-500">*</span>
                  </span>
                }
                placeholder="Select .csv file"
                accept=".csv"
                icon={<IconUpload size={14} />}
                value={singleFile}
                onChange={handleFileChange}
                styles={{
                  label: { color: "#d1d5db" },
                  input: {
                    backgroundColor: "#111827",
                    color: "white",
                    borderColor: "#374151",
                  },
                  placeholder: { color: "#9ca3af" },
                }}
              />
            </Grid.Col>
          </Grid>

          <div className="flex justify-center mt-6 items-center">
            {sending ? (
              <Loader color="green" size="sm" />
            ) : (
              <Button type="submit" color="green" variant="filled">
                Upload CSV
              </Button>
            )}
          </div>
        </Paper>
      </form>
    </div>
  );
}

export default DumpsCsvUpload;

