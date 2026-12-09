import React, { useState } from "react";
import {
  Select,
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
import { useForm, Controller } from "react-hook-form";
import useAuth from "../../hooks/useAuth";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";

const SAMPLE_SSN_CSV =
  "firstName,lastName,country,state,zip,dob,address,ssn,cs,city,description,enrollment,enrollmentDetails,twoFa,level,programs,email,emailPass,faUname,faPass,backupCode,securityQa\n" +
  "John,Doe,United States,NY,10001,1990-05-15,123 Main St,123-45-6789,750,New York,Clean record,N/A,N/A,,University,,john@example.com,pass123,fauser,fapass,112233,Mother maiden name\n";

function SsnCsvUpload() {
  const { auth } = useAuth();
  const axiosPrivate = useAxiosPrivate();
  const sellerId = auth?.jabberId;
  const [singleFile, setSingleFile] = useState(null);
  const [sending, setSending] = useState(false);

  const {
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    control,
  } = useForm();

  const { data: basesData } = useQuery(
    ["bases-"],
    () => axiosPrivate.get("/bases"),
    { refetchOnWindowFocus: true, keepPreviousData: true }
  );

  const baseOptions =
    basesData?.data?.bases?.map((item) => ({
      label: `${item.base} ($${item.price})`,
      value: item._id,
    })) || [];

  const selectedBaseId = watch("baseId");
  const selectedBase = basesData?.data?.bases?.find(
    (b) => b._id === selectedBaseId
  );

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
    const blob = new Blob([SAMPLE_SSN_CSV], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sample-ssncsv.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const submitFile = () => {
    if (!selectedBase) {
      toast.warn("Please select a base!");
      return;
    }
    if (!singleFile) {
      toast.warn("Please upload CSV file!");
      return;
    }

    const formData = new FormData();
    formData.append("file", singleFile);
    formData.append("base", selectedBase.base);
    formData.append("price", selectedBase._id);
    formData.append("sellerId", sellerId);

    setSending(true);
    axiosPrivate
      .post("csv/ssn", formData)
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
          Upload SSN/DOB CSV
        </Title>

        <Paper
          p="md"
          shadow="sm"
          radius="md"
          style={{ backgroundColor: "#1f2937" }}
        >
          <Alert
            icon={<IconInfoCircle size={18} />}
            title="CSV Upload Instructions"
            color="yellow"
            variant="light"
            mb="md"
          >
            <Text size="xs" mb="xs">
              Required columns: <strong>firstName, lastName, faUname, faPass, backupCode, dob, address, ssn, city</strong>.
              Optional: country, state, zip, cs, description, enrollment, enrollmentDetails, twoFa, level, programs, email, emailPass, securityQa.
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
              <Controller
                name="baseId"
                control={control}
                rules={{ required: "Base is required" }}
                render={({ field }) => (
                  <Select
                    label={
                      <span className="text-gray-200">
                        Base <span className="text-red-500">*</span>
                      </span>
                    }
                    placeholder="Select Base"
                    data={baseOptions}
                    searchable
                    {...field}
                    error={errors.baseId?.message}
                    styles={{
                      label: { color: "#d1d5db" },
                      input: {
                        backgroundColor: "#111827",
                        color: "white",
                        borderColor: "#374151",
                      },
                      item: {
                        "&[data-selected]": { backgroundColor: "#2563eb" },
                        "&[data-hovered]": { backgroundColor: "#374151" },
                      },
                      dropdown: {
                        backgroundColor: "#1f2937",
                        color: "white",
                        borderColor: "#374151",
                      },
                    }}
                  />
                )}
              />
            </Grid.Col>

            <Grid.Col span={12} md={4}>
              <TextInput
                label={<span className="text-gray-200">Base Price</span>}
                value={`$${selectedBase?.price || 0}`}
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

            <Grid.Col span={12} md={4}>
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

export default SsnCsvUpload;
