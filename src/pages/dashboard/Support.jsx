import React, { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import useAxiosPrivate from "../../hooks/useAxiosPrivate";
import useAuth from "../../hooks/useAuth";
import { toast } from "react-toastify";
import { format } from "timeago.js";
import {
  Text,
  Textarea,
  Button,
  Loader,
  ScrollArea,
  Stack,
  Avatar,
} from "@mantine/core";
import {
  IconSend,
  IconMessageCircle,
  IconUser,
  IconHeadset,
} from "@tabler/icons-react";

function Support() {
  const axios = useAxiosPrivate();
  const { auth } = useAuth();
  const queryClient = useQueryClient();
  const viewport = useRef(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();

  const getConversation = () => {
    return axios.get(`/support/messages/customer/${auth?.jabberId}`);
  };

  const { data: conversationData, isLoading: loadingConversation } = useQuery({
    queryKey: [`messages-${auth?.jabberId}`],
    queryFn: getConversation,
    refetchInterval: 3000,
  });

  useEffect(() => {
    if (viewport.current) {
      viewport.current.scrollTo({
        top: viewport.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [conversationData?.data?.messages?.length]);

  const uploadMessage = (message) => {
    return axios.post("/support", message);
  };

  const { mutate: messageMutate, isLoading: messageLoading } = useMutation({
    mutationFn: uploadMessage,
    onSuccess: (response) => {
      toast.success(response?.data?.message);
      queryClient.invalidateQueries([`messages-${auth?.jabberId}`]);
      reset();
    },
    onError: (err) => {
      const text = err?.response?.data?.message || "Something went wrong";
      toast.error(text);
    },
  });

  const submitMessage = (data) => {
    if (!auth?.jabberId || !auth?.roles?.[0] || !auth?.userName) {
      toast.error("User information missing, cannot send message.");
      return;
    }
    const payload = {
      jabberId: auth.jabberId,
      role: auth.roles[0],
      userName: auth.userName,
      message: data.message,
    };
    messageMutate(payload);
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100dvh-112px)] min-h-[520px] flex flex-col vault-card rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 bg-[#0a0e15] border-b border-white/[0.08] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 flex items-center justify-center">
            <IconHeadset size={20} />
          </div>
          <div>
            <h1 className="font-display text-base font-bold text-white">
              Support Desk
            </h1>
            <p className="text-xs text-slate-400">
              Describe your issue. For deposit issues, include your wallet
              address.
            </p>
          </div>
        </div>
        <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Live Concierge
        </span>
      </div>

      {/* Chat Area */}
      <ScrollArea viewportRef={viewport} className="flex-1 p-5 bg-[#070a0f]/70">
        {loadingConversation ? (
          <Stack align="center" justify="center" h="100%" py="xl">
            <Loader variant="dots" color="teal" />
            <Text color="dimmed" size="sm">
              Loading conversation...
            </Text>
          </Stack>
        ) : conversationData?.data?.messages?.length === 0 ? (
          <Stack align="center" justify="center" h="100%" py="xl" spacing="xs">
            <IconMessageCircle size={44} className="text-slate-600" />
            <Text color="dimmed" size="sm">
              No messages yet. Start a conversation below.
            </Text>
          </Stack>
        ) : (
          <div className="space-y-4">
            {conversationData?.data?.messages?.map((message, index) => {
              const isUser = message.from === auth?.roles[0];
              return (
                <div
                  key={index}
                  className={`flex items-start gap-2.5 ${
                    isUser ? "justify-end" : "justify-start"
                  }`}
                >
                  {!isUser && (
                    <Avatar radius="xl" color="teal" size="md" variant="light">
                      <IconHeadset size="1rem" />
                    </Avatar>
                  )}
                  <div
                    className={`max-w-[78%] flex flex-col ${
                      isUser ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap break-words ${
                        isUser
                          ? "bg-emerald-500/20 border border-emerald-500/30 text-emerald-50 rounded-tr-sm"
                          : "bg-[#131a25] border border-white/[0.08] text-slate-200 rounded-tl-sm"
                      }`}
                    >
                      {message.message}
                    </div>
                    <span className="text-[11px] text-slate-500 mt-1 px-1">
                      {message?.createdAt ? format(message.createdAt) : ""}
                    </span>
                  </div>
                  {isUser && (
                    <Avatar radius="xl" color="green" size="md" variant="filled">
                      <IconUser size="1rem" />
                    </Avatar>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </ScrollArea>

      {/* Input Area */}
      <div className="p-4 bg-[#0a0e15] border-t border-white/[0.08]">
        <form
          onSubmit={handleSubmit(submitMessage)}
          className="flex items-end gap-3"
        >
          <div className="flex-1">
            <Textarea
              placeholder="Type your message..."
              autosize
              minRows={1}
              maxRows={4}
              radius="md"
              {...register("message", { required: true })}
              error={errors.message && "Message is required"}
              disabled={messageLoading}
              styles={{
                input: {
                  backgroundColor: "#070a0f",
                  borderColor: "rgba(255,255,255,0.1)",
                  color: "#f1f5f9",
                },
              }}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  !e.nativeEvent?.isComposing
                ) {
                  e.preventDefault();
                  handleSubmit(submitMessage)();
                }
              }}
            />
          </div>
          <Button
            type="submit"
            radius="md"
            size="md"
            leftIcon={<IconSend size={16} />}
            loading={messageLoading}
            sx={{
              backgroundColor: "#10b981",
              color: "#022c22",
              fontWeight: 700,
              "&:hover": { backgroundColor: "#34d399" },
            }}
          >
            Send
          </Button>
        </form>
      </div>
    </div>
  );
}

export default Support;
