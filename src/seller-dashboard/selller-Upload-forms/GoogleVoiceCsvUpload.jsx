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
  TextInput,
} from "@mantine/core";
import { IconInfoCircle, IconDownload, IconUpload } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { useForm } from "react-hook-form";
import useAuth from "../../hooks/useAuth";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";

const SAMPLE_GVOICE_CSV =
  "email,password,recoveryMail,state\ngvoice1@gmail.com,SecretPass123,recovery@gmail.com,NY\n";

function GoogleVoiceCsvUpload() {
  const { auth } = useAuth();
  const axiosPrivate = useAxiosPrivate();
  const sellerId = auth?.jabberId;
  const [singleFile, setSingleFile] = useState(null);
  const [sending, setSending] = useState(false);

  const { handleSubmit, reset } = useForm();

  const { data: priceData } = useQuery(
    ["price-gVoice"],
    () => axiosPrivate.get("/prices/one/gVoice"),
    {}
  );
  const productTypeId = priceData?.data?._id;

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
    const blob = new Blob([SAMPLE_GVOICE_CSV], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sample-gvoice.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const submitFile = () => {
    if (!productTypeId) {
      toast.warn("Price configuration not found for Google Voice.");
      return;
    }
    if (!singleFile) {
      toast.warn("Please upload CSV file!");
      return;
    }

    const formData = new FormData();
    formData.append("file", singleFile);
    formData.append("price", productTypeId);
    formData.append("sellerId", sellerId);

    setSending(true);
    axiosPrivate
      .post("csv/gvoice", formData)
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
          Upload Google Voice CSV
        </Title>

        <Paper
          p="md"
          shadow="sm"
          radius="md"
          style={{ backgroundColor: "#1f2937" }}
        >
          <Alert
            icon={<IconInfoCircle size={18} />}
            title="Google Voice CSV Upload Instructions"
            color="yellow"
            variant="light"
            mb="md"
          >
            <Text size="xs" mb="xs">
              Required columns: <strong>email, password, recoveryMail</strong>. Optional: state.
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
            <Grid.Col span={12} md={4}>
              <TextInput
                label={<span className="text-gray-200">Price</span>}
                value={`$${priceData?.data?.price || 0}`}
                disabled
                styles={{
                  label: { color: "#d1d5db" },
                  input: {
                    backgroundColor: "#374151",
                    color: "white",
                    borderColor: "#374151",
                    cursor: "not-allowed",
                  },
                }}
              />
            </Grid.Col>

            <Grid.Col span={12} md={8}>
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
              <Button
                type="submit"
                color="green"
                variant="filled"
                disabled={!productTypeId}
              >
                Upload CSV
              </Button>
            )}
          </div>
        </Paper>
      </form>
    </div>
  );
}

export default GoogleVoiceCsvUpload;

