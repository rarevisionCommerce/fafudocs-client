import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import axios from "../api/axios";
import { toast } from "react-toastify";
import useAuth from "../hooks/useAuth";
import {
  TextInput,
  PasswordInput,
  Button,
  Paper,
  Title,
  Text,
  Container,
  Group,
  Anchor,
  Stack,
  Alert,
  Grid,
  BackgroundImage,
  Center,
  Box,
  Image,
  Divider,
} from "@mantine/core";
import { IconAlertCircle, IconUser, IconLock } from "@tabler/icons-react";
import { FaTelegramPlane } from "react-icons/fa";
import {
  loadCaptchaEnginge,
  LoadCanvasTemplate,
  validateCaptcha,
} from "react-simple-captcha";

import FafuDocsLogo from "../components/FafuDocsLogo";

function LoginPage() {
  const navigate = useNavigate();
  const [errMsg, setErrMsg] = useState("");
  const { setAuth } = useAuth();
  const location = useLocation();
  const toDash = location.state?.from?.pathname || "/dash";
  const toSellerDash = location.state?.from?.pathname || "/seller-dash";
  const toAdminDash = location.state?.from?.pathname || "/admin-dash";
  const [inActive, setInActive] = useState(false);
  const [captchaValue, setCaptchaValue] = useState("");

  useEffect(() => {
    loadCaptchaEnginge(8);
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();

  const login = (loginData) => {
    return axios.post("/auth", loginData);
  };

  const { mutate: loginMutate, isLoading: loginLoading } = useMutation(login, {
    onSuccess: (response) => {
      reset();
      const accessToken = response?.data?.accessToken;
      const roles = response?.data?.roles;
      const userId = response?.data?.user_Id;
      const userName = response?.data?.userName;
      const jabberId = response?.data?.jabberId;
      const status = response?.data?.status;
      const categories = response?.data?.categories || [];

      const text = `Welcome back ${userName}` || "Welcome back";
      if (roles?.includes("Buyer")) {
        navigate(toDash, { replace: true });
      } else if (roles?.includes("Seller")) {
        navigate(toSellerDash, { replace: true });
      } else if (roles?.includes("Admin") || roles?.includes("Manager")) {
        navigate(toAdminDash, { replace: true });
      } else {
        navigate("/login");
        toast.success("Unauthorized");
      }
      toast.success(text);
      localStorage.setItem("userId", JSON.stringify(userId));
      setAuth({
        roles,
        accessToken,
        userId,
        userName,
        jabberId,
        status,
        categories,
      });
    },
    onError: (err) => {
      const text = err?.response?.data?.message;
      if (text === "Inactive") {
        setInActive(true);
      }
      setErrMsg(text);
      setTimeout(() => {
        setErrMsg("");
      }, 10000);
      if (!err?.response?.data?.message) {
        toast.error("something went wrong");
      }
    },
  });

  const onSubmitting = (data) => {
    data.accountType = "rarevision";

    // dont check captcha when userName is AdminD
    if (
      data.userName === "AdminD" ||
      data.userName === "theodore" ||
      data.userName === "anto"
    ) {
      loginMutate(data);
      return;
    }

    if (validateCaptcha(captchaValue) === true) {
      loginMutate(data);
    } else {
      toast.error("Captcha Does Not Match");
      setCaptchaValue("");
      // reload captcha logic might be needed here usually, but keeping original logic
    }
  };

  return (
    <div className="min-h-screen bg-[#07090D] flex items-center justify-center p-4">
      <Paper
        shadow="xl"
        radius="md"
        className="overflow-hidden w-full max-w-[1020px] bg-[#12161D] border border-[#232934]"
      >
        <Grid gutter={0}>
          {/* Brand / Dossier Column */}
          <Grid.Col span={12} md={6} className="hidden md:block">
            <Box
              className="h-full min-h-[560px] flex flex-col justify-between p-8 border-r border-[#232934] relative overflow-hidden"
              style={{
                backgroundColor: "#0B0E13",
                backgroundImage:
                  "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
                backgroundSize: "36px 36px",
              }}
            >
              {/* Top Header */}
              <div className="flex items-center justify-between">
                <FafuDocsLogo size={38} subtitle="fafudocs.com" />
                <span className="font-mono text-[11px] uppercase tracking-widest text-gray-400 border border-[#262D38] bg-[#11151C] px-2.5 py-1 rounded">
                  VAULT // ACCESS
                </span>
              </div>

              {/* Center Editorial & Spec Sheet */}
              <div className="my-auto py-8 space-y-6">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Private Dossier &amp; Asset Exchange
                  </div>
                  <Title
                    order={1}
                    className="text-white leading-[1.1] tracking-tight"
                    style={{
                      fontFamily: "'Space Grotesk', 'Plus Jakarta Sans', sans-serif",
                      fontSize: "2rem",
                    }}
                  >
                    Verified Records.
                    <br />
                    <span className="text-gray-400">Zero Noise.</span>
                  </Title>
                  <Text size="sm" className="text-gray-400 max-w-sm leading-relaxed">
                    Direct marketplace for vetted SSN/DOB dossiers, cards, dumps,
                    accounts, and digital files on{" "}
                    <span className="text-gray-200 font-mono">fafudocs.com</span>.
                  </Text>
                </div>

                {/* Spec Grid */}
                <div className="grid grid-cols-2 border border-[#232934] bg-[#11151C] rounded-md overflow-hidden">
                  <div className="p-3.5 border-b border-r border-[#232934]">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-gray-500">
                      Domain
                    </div>
                    <div className="text-xs font-mono text-gray-100 mt-1">
                      fafudocs.com
                    </div>
                  </div>
                  <div className="p-3.5 border-b border-[#232934]">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-gray-500">
                      2FA Utility
                    </div>
                    <div className="text-xs font-mono text-emerald-400 mt-1">
                      fafudocs.com/2fa
                    </div>
                  </div>
                  <div className="p-3.5 border-r border-[#232934]">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-gray-500">
                      Delivery
                    </div>
                    <div className="text-xs font-mono text-gray-100 mt-1">
                      Instant Download
                    </div>
                  </div>
                  <div className="p-3.5">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-gray-500">
                      Inventory
                    </div>
                    <div className="text-xs font-mono text-gray-100 mt-1">
                      7 Live Categories
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Status */}
              <div className="flex items-center justify-between pt-4 border-t border-[#1E242E] text-xs font-mono text-gray-500">
                <span>&copy; {new Date().getFullYear()} FAFUDOCS</span>
                <span className="flex items-center gap-1.5 text-gray-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  fafudocs.com online
                </span>
              </div>
            </Box>
          </Grid.Col>

          {/* Form Column */}
          <Grid.Col span={12} md={6}>
            <Container p={32} size="xs" py={28}>
              <Stack spacing="lg">
                <div className="md:hidden flex justify-center">
                  <FafuDocsLogo size={40} subtitle="fafudocs.com" />
                </div>

                <div>
                  <Title
                    order={2}
                    className="text-white"
                    style={{
                      fontFamily: "'Space Grotesk', 'Plus Jakarta Sans', sans-serif",
                    }}
                  >
                    Sign in to FAFUDOCS
                  </Title>
                  <Text size="xs" color="dimmed" mt={4}>
                    Enter your credentials and verification code to continue.
                  </Text>
                </div>

                {inActive && (
                  <Alert
                    icon={<IconAlertCircle size="1rem" />}
                    title="Inactive User"
                    color="lime"
                    variant="filled"
                  >
                    Contact admin to activate your account.
                  </Alert>
                )}

                {errMsg && (
                  <Alert color="red" variant="light">
                    {errMsg}
                  </Alert>
                )}

                <form onSubmit={handleSubmit(onSubmitting)}>
                  <Stack spacing="md">
                    <TextInput
                      label="Username"
                      placeholder="Your username"
                      icon={<IconUser size="0.8rem" />}
                      size="md"
                      {...register("userName", {
                        required: "Username is required",
                      })}
                      error={errors.userName?.message}
                      variant="filled"
                      styles={{
                        input: { backgroundColor: "#2C2E33", color: "white" },
                        label: { color: "#C1C2C5" },
                      }}
                    />

                    <PasswordInput
                      label="Password"
                      placeholder="Your password"
                      icon={<IconLock size="0.8rem" />}
                      size="md"
                      {...register("password", {
                        required: "Password is required",
                      })}
                      error={errors.password?.message}
                      variant="filled"
                      styles={{
                        input: { backgroundColor: "#2C2E33", color: "white" },
                        innerInput: { color: "white" },
                        label: { color: "#C1C2C5" },
                      }}
                    />

                    {/* Captcha Section */}
                    <Box className="bg-gray-800 p-3 rounded text-center">
                      <LoadCanvasTemplate reloadColor="white" />
                    </Box>

                    <TextInput
                      placeholder="Enter Captcha Value"
                      value={captchaValue}
                      onChange={(e) => setCaptchaValue(e.target.value)}
                      size="md"
                      variant="filled"
                      styles={{
                        input: { backgroundColor: "#2C2E33", color: "white" },
                      }}
                    />

                    <Button
                      fullWidth
                      mt="xl"
                      size="md"
                      type="submit"
                      loading={loginLoading}
                      color="green"
                    >
                      Login
                    </Button>
                  </Stack>
                </form>

                <Group position="center" mt="md">
                  <Text color="dimmed" size="sm">
                    Don't have an account?{" "}
                    <Anchor
                      component={Link}
                      to="/register"
                      weight={700}
                      color="green"
                    >
                      Create an Account
                    </Anchor>
                  </Text>
                </Group>

                {/* <Divider my="sm" label="OR" labelPosition="center" /> */}

                {/* button to 2fa page */}
                <Button
                  fullWidth
                  size="md"
                  type="button"
                  variant="outline"
                  color="green"
                  onClick={() => navigate("/2fa")}
                >
                  2FA Authenticator Tool
                </Button>

                <a
                  href="https://t.me/fafudocs"
                  target="_blank"
                  rel="noreferrer"
                  style={{ textDecoration: "none" }}
                >
                  <Button
                    fullWidth
                    variant="light"
                    color="gray"
                    leftIcon={<FaTelegramPlane />}
                  >
                    Join FAFUDOCS on Telegram
                  </Button>
                </a>
              </Stack>
            </Container>
          </Grid.Col>
        </Grid>
      </Paper>
    </div>
  );
}

export default LoginPage;
