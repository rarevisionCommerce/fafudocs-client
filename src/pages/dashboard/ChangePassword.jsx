import React from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import useAuth from "../../hooks/useAuth";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { toast } from "react-toastify";
import { PasswordInput, Button, Stack } from "@mantine/core";
import { IconLock, IconCheck, IconShieldCheck } from "@tabler/icons-react";
import { PageHeader } from "../../components/dashboard/DashboardUI";

function ChangePassword() {
  const axios = useAxiosPrivate();
  const { auth } = useAuth();

  const validationSchema = Yup.object().shape({
    password: Yup.string()
      .required("Password is required")
      .min(6, "Password must be at least 6 characters"),
    confirmPassword: Yup.string()
      .required("Confirm Password is required")
      .oneOf([Yup.ref("password")], "Passwords must match"),
  });
  const formOptions = { resolver: yupResolver(validationSchema) };

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm(formOptions);

  const changePassword = (data) => {
    return axios.patch(`/users/${auth?.userId}`, data);
  };

  const { mutate: changePassMutate, isLoading: loadingChangePass } =
    useMutation(changePassword, {
      onSuccess: (response) => {
        const text = response?.data?.message;
        toast.success(text);
        reset();
      },
      onError: (err) => {
        const text = err?.response?.data?.message || "something went wrong";
        toast.error(text);
      },
    });

  const handlePasswordChange = (data) => {
    changePassMutate(data);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <PageHeader
        icon={<IconLock size={22} />}
        title="Change Password"
        subtitle="Keep your vault account secure with a strong, unique password."
      />

      <div className="vault-card rounded-2xl p-6 md:p-8 space-y-6">
        <form onSubmit={handleSubmit(handlePasswordChange)}>
          <Stack spacing="md">
            <PasswordInput
              label="New Password"
              placeholder="Enter new password"
              icon={<IconLock size="1rem" />}
              {...register("password")}
              error={errors.password?.message}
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

            <PasswordInput
              label="Confirm Password"
              placeholder="Confirm new password"
              icon={<IconLock size="1rem" />}
              {...register("confirmPassword")}
              error={errors.confirmPassword?.message}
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

            <Button
              type="submit"
              fullWidth
              mt="sm"
              size="md"
              loading={loadingChangePass}
              radius="md"
              sx={{
                backgroundColor: "#10b981",
                color: "#022c22",
                fontWeight: 700,
                "&:hover": { backgroundColor: "#34d399" },
              }}
            >
              Update Password
            </Button>
          </Stack>
        </form>

        <div className="rounded-xl p-4 bg-white/[0.03] border border-white/[0.07]">
          <div className="flex items-center gap-2 mb-3 text-emerald-300 text-xs font-semibold uppercase tracking-wider font-display">
            <IconShieldCheck size={16} />
            Security Guidelines
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {[
              "Use at least 8 characters",
              "Include uppercase & lowercase letters",
              "Add numbers & special characters",
              "Avoid using personal information",
            ].map((tip) => (
              <div key={tip} className="flex items-center gap-2 text-xs text-slate-300">
                <span className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                  <IconCheck size={11} />
                </span>
                {tip}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChangePassword;
