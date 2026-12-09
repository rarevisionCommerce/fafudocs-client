import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import axios from "../api/axios";
import { toast } from "react-toastify";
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
} from "@mantine/core";
import { IconUser, IconLock, IconMail } from "@tabler/icons-react";

import FafuDocsLogo from "../components/FafuDocsLogo";

function Register() {
  const navigate = useNavigate();
  const [errMsg, setErrMsg] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();

  // sign......................
  // signup function
  const registerUser = (registerData) => {
    return axios.post("/users", registerData);
  };

  const {
    mutate: registerMutate,
    isLoading: registerLoading,
  } = useMutation(registerUser, {
    onSuccess: (response) => {
      reset();
      const text = response?.data?.message;
      toast.success(text);
      navigate("/");
    },
    onError: (err) => {
      const text = err?.response.data.message;
      setErrMsg(text);
      setTimeout(() => {
        setErrMsg("");
      }, 10000);

      if (!err.response.data.message) {
        toast.error("something went wrong");
      }
    },
  });

  const onSubmitting = (data) => {
    data.roles = "Buyer";
    data.accountType = "rarevision";

    registerMutate(data);
  };

  return (
    <div className="min-h-screen bg-[#07090D] flex items-center justify-center p-4">
      <Paper shadow="xl" radius="md" className="overflow-hidden w-full max-w-[1020px] bg-[#12161D] border border-[#232934]">
        <Grid gutter={0}>
          {/* Brand Column - Consistent with Login */}
          <Grid.Col span={12} md={6} className="hidden md:block">
            <Box
              className="h-full min-h-[540px] flex flex-col justify-between p-8 border-r border-[#232934]"
              style={{
                backgroundColor: "#0B0E13",
                backgroundImage:
                  "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
                backgroundSize: "36px 36px",
              }}
            >
              <div className="flex items-center justify-between">
                <FafuDocsLogo size={38} subtitle="fafudocs.com" />
                <span className="font-mono text-[11px] uppercase tracking-widest text-gray-400 border border-[#262D38] bg-[#11151C] px-2.5 py-1 rounded">
                  NEW // ACCOUNT
                </span>
              </div>

              <div className="my-auto py-8 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  fafudocs.com Registry
                </div>
                <Title
                  order={1}
                  className="text-white leading-[1.1] tracking-tight"
                  style={{
                    fontFamily: "'Space Grotesk', 'Plus Jakarta Sans', sans-serif",
                    fontSize: "2rem",
                  }}
                >
                  Open Your
                  <br />
                  <span className="text-gray-400">Vault Account.</span>
                </Title>
                <Text size="sm" className="text-gray-400 max-w-sm leading-relaxed">
                  Create an account on{" "}
                  <span className="text-gray-200 font-mono">fafudocs.com</span>{" "}
                  for instant access to verified records, bulk cart checkout, and order downloads.
                </Text>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-[#1E242E] text-xs font-mono text-gray-500">
                <span>&copy; {new Date().getFullYear()} FAFUDOCS</span>
                <span className="text-gray-400">fafudocs.com</span>
              </div>
            </Box>
          </Grid.Col>

          {/* Form Column */}
          <Grid.Col span={12} md={6}>
            <Container p={32} size="xs" py={44}>
               <Stack spacing="lg">
                 <div className="md:hidden flex justify-center">
                    <FafuDocsLogo size={40} subtitle="fafudocs.com" />
                 </div>
                
                <Title
                  order={2}
                  className="text-white"
                  style={{
                    fontFamily: "'Space Grotesk', 'Plus Jakarta Sans', sans-serif",
                  }}
                >
                  Create Account
                </Title>

                 {errMsg && (
                   <Alert color="red" variant="light">
                       {errMsg}
                   </Alert>
                )}

                <form onSubmit={handleSubmit(onSubmitting)}>
                  <Stack spacing="md">
                    <TextInput
                      label="Username"
                      placeholder="Choose a username"
                      icon={<IconUser size="0.8rem" />}
                      size="md"
                      {...register("userName", { required: "Username is required" })}
                      error={errors.userName?.message}
                      variant="filled"
                      styles={{ input: { backgroundColor: '#2C2E33', color: 'white' }, label: {color: '#C1C2C5'} }}
                    />

                    <TextInput
                      label="Email / Jabber ID"
                      placeholder="Enter your contact info"
                      icon={<IconMail size="0.8rem" />}
                      size="md"
                      {...register("jabberId", { required: "JabberId is required" })}
                      error={errors.jabberId?.message}
                      variant="filled"
                      styles={{ input: { backgroundColor: '#2C2E33', color: 'white' }, label: {color: '#C1C2C5'} }}
                    />

                    <PasswordInput
                      label="Password"
                      placeholder="Create a password"
                      icon={<IconLock size="0.8rem" />}
                      size="md"
                      {...register("password", { required: "Password is required" })}
                      error={errors.password?.message}
                      variant="filled"
                      styles={{ input: { backgroundColor: '#2C2E33', color: 'white' }, innerInput: {color: 'white'}, label: {color: '#C1C2C5'} }}
                    />

                    <Button 
                        fullWidth 
                        mt="xl" 
                        size="md" 
                        type="submit" 
                        loading={registerLoading}
                        color="green"
                    >
                      Register
                    </Button>
                  </Stack>
                </form>

                 <Group position="center" mt="md">
                  <Text color="dimmed" size="sm">
                    Already have an account?{' '}
                    <Anchor component={Link} to="/" weight={700} color="green">
                      Back to Login
                    </Anchor>
                  </Text>
                </Group>
               </Stack>
            </Container>
          </Grid.Col>
        </Grid>
      </Paper>
    </div>
  );
}

export default Register;
