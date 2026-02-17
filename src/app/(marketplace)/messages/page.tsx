"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import StatusBanner from "@/components/StatusBanner";

type Message = {
  id: string;
  body: string;
  created_at: string;
  sender_id: string;
  profile?: { full_name?: string | null; avatar_url?: string | null } | null;
};

export default function MessagesPage() {
  const supabase = useMemo(() => createClient(), []);
  const params = useSearchParams();
  const conversationId = params.get("conversation") ?? "";
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(Boolean(conversationId));
  const [hasFetched, setHasFetched] = useState(false);
  const [sending, setSending] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [sendMessage, setSendMessage] = useState<string | null>(null);
  const [sendMessageType, setSendMessageType] = useState<"success" | "error" | "info">("info");
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const fallbackAvatar = "/avatars/default-avatar.svg";
  const [participantMap, setParticipantMap] = useState<
    Map<string, { full_name?: string | null; avatar_url?: string | null }>
  >(new Map());
  const profileMap = useMemo(() => {
    const map = new Map<string, { full_name?: string | null; avatar_url?: string | null }>();
    messages.forEach((msg) => {
      if (msg.profile) {
        map.set(msg.sender_id, msg.profile);
      }
    });
    return map;
  }, [messages]);

  useEffect(() => {
    if (!conversationId) return;

    let active = true;

    supabase.auth.getUser().then(({ data }) => {
      if (active) setCurrentUserId(data.user?.id ?? null);
    });

    setLoading(true);
    setHasFetched(false);

    const loadParticipants = async () => {
      try {
        const { data } = await supabase
          .from("conversations")
          .select("host_id, renter_id")
          .eq("id", conversationId)
          .single();
        if (!data) return;
        const ids = [data.host_id, data.renter_id].filter(Boolean);
        if (ids.length === 0) return;
        const { data: profiles } = await supabase
          .from("profiles")
          .select("id, full_name, avatar_url")
          .in("id", ids);
        if (profiles && active) {
          setParticipantMap(new Map(profiles.map((profile) => [profile.id, profile])));
        }
      } catch {
        // ignore
      }
    };

    void loadParticipants();

    const loadMessages = async () => {
      try {
        const { data } = await supabase
          .from("messages")
          .select("id, body, created_at, sender_id, profile:profiles(full_name, avatar_url)")
          .eq("conversation_id", conversationId)
          .order("created_at", { ascending: true })
          .limit(50);
        if (active && data) {
          setMessages(data as Message[]);
          setHasMore((data ?? []).length >= 50);
        }
      } finally {
        if (active) {
          setLoading(false);
          setHasFetched(true);
        }
      }
    };

    void loadMessages();

    const channel = supabase
      .channel(`conversation-${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`
        },
        (payload) => {
          const incoming = payload.new as Message;
          setMessages((prev) => {
            if (prev.some((msg) => msg.id === incoming.id)) {
              return prev;
            }
            // Replace optimistic temp message if it matches body/sender within a short time.
            const tempIndex = prev.findIndex(
              (msg) =>
                msg.id.startsWith("temp-") &&
                msg.sender_id === incoming.sender_id &&
                msg.body === incoming.body
            );
            if (tempIndex >= 0) {
              const next = [...prev];
              next[tempIndex] = incoming;
              return next;
            }
            return [...prev, incoming];
          });
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [conversationId, supabase]);

  const handleSend = async () => {
    if (!text || !conversationId || sending) return;

    setSending(true);
    setSendMessage(null);

    const response = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId, body: text })
    });

    const result = await response.json();
    if (!response.ok) {
      setSendMessage(result?.error ?? "Unable to send message.");
      setSendMessageType("error");
      setSending(false);
      return;
    }

    const { data: authData } = await supabase.auth.getUser();
    const optimistic: Message = {
      id: result?.id ?? `temp-${Date.now()}`,
      body: text,
      created_at: new Date().toISOString(),
      sender_id: authData.user?.id ?? "me"
    };
    setMessages((prev) => (prev.some((msg) => msg.id === optimistic.id) ? prev : [...prev, optimistic]));

    setText("");
    setSending(false);
  };

  const handleLoadOlder = async () => {
    if (!conversationId || loadingMore || messages.length === 0) return;
    setLoadingMore(true);
    const oldest = messages[0]?.created_at;
    const { data } = await supabase
      .from("messages")
      .select("id, body, created_at, sender_id, profile:profiles(full_name, avatar_url)")
      .eq("conversation_id", conversationId)
      .lt("created_at", oldest)
      .order("created_at", { ascending: true })
      .limit(50);
    if (data && data.length > 0) {
      setMessages((prev) => [...(data as Message[]), ...prev]);
      setHasMore(data.length >= 50);
    } else {
      setHasMore(false);
    }
    setLoadingMore(false);
  };

  return (
    <main className="min-h-screen bg-breeze-50 px-6 py-12">
      <div className="mx-auto w-full max-w-4xl">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-ink-900">Messages</h1>
            <p className="mt-2 text-sm text-ink-700">
              Realtime chat between hosts and renters.
            </p>
          </div>
          <Link
            href="/messages/inbox"
            className="rounded-2xl border border-ink-900 px-4 py-2 text-xs font-semibold text-ink-900"
          >
            View inbox
          </Link>
        </header>

        <div className="mt-6 rounded-3xl border border-breeze-200 bg-white p-6">
          {conversationId ? (
            <div className="flex flex-col gap-4">
              {hasMore ? (
                <button
                  type="button"
                  onClick={handleLoadOlder}
                  disabled={loadingMore}
                  className="w-fit rounded-2xl border border-breeze-200 px-4 py-2 text-xs font-semibold text-ink-900"
                >
                  {loadingMore ? "Loading..." : "Load older messages"}
                </button>
              ) : null}
              <div className="max-h-[420px] overflow-y-auto rounded-2xl border border-breeze-200 p-4">
                {loading ? (
                  <p className="text-sm text-ink-700">Loading messages…</p>
                ) : hasFetched && messages.length === 0 ? (
                  <p className="text-sm text-ink-700">No messages yet.</p>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex items-start gap-3 pb-4 ${
                        msg.sender_id === currentUserId ? "justify-end" : "justify-start"
                      }`}
                    >
                      {msg.sender_id !== currentUserId ? (
                        <div className="mt-1 flex h-9 w-9 items-center justify-center rounded-full border border-breeze-200 bg-breeze-50">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={
                              msg.profile?.avatar_url ??
                              profileMap.get(msg.sender_id)?.avatar_url ??
                              participantMap.get(msg.sender_id)?.avatar_url ??
                              fallbackAvatar
                            }
                            alt={
                              msg.profile?.full_name ??
                              profileMap.get(msg.sender_id)?.full_name ??
                              participantMap.get(msg.sender_id)?.full_name ??
                              "User"
                            }
                            className="h-full w-full rounded-full object-cover"
                            onError={(event) => {
                              const target = event.currentTarget;
                              target.src = fallbackAvatar;
                            }}
                          />
                        </div>
                      ) : null}
                      <div className="max-w-[70%]">
                        <div
                          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                            msg.sender_id === currentUserId
                              ? "bg-ink-900 text-white"
                              : "bg-breeze-50 text-ink-900"
                          }`}
                        >
                          {msg.body}
                        </div>
                        <div
                          className={`mt-0.5 text-[11px] text-ink-500 ${
                            msg.sender_id === currentUserId ? "text-right" : "text-left"
                          }`}
                        >
                          {new Date(msg.created_at).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </div>
                      </div>
                      {msg.sender_id === currentUserId ? (
                        <div className="mt-1 flex h-9 w-9 items-center justify-center rounded-full border border-breeze-200 bg-breeze-50">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={
                              msg.profile?.avatar_url ??
                              profileMap.get(msg.sender_id)?.avatar_url ??
                              participantMap.get(msg.sender_id)?.avatar_url ??
                              fallbackAvatar
                            }
                            alt={
                              msg.profile?.full_name ??
                              profileMap.get(msg.sender_id)?.full_name ??
                              participantMap.get(msg.sender_id)?.full_name ??
                              "Me"
                            }
                            className="h-full w-full rounded-full object-cover"
                            onError={(event) => {
                              const target = event.currentTarget;
                              target.src = fallbackAvatar;
                            }}
                          />
                        </div>
                      ) : null}
                    </div>
                  ))
                )}
              </div>
              <StatusBanner message={sendMessage} type={sendMessageType} />
              <div className="flex gap-3">
                <input
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      handleSend();
                    }
                  }}
                  className="flex-1 rounded-2xl border border-breeze-200 px-4 py-3 text-sm"
                  placeholder="Write a message"
                />
                <button
                  onClick={handleSend}
                  disabled={sending}
                  className="rounded-2xl bg-ink-900 px-4 py-3 text-sm font-semibold text-white"
                >
                  {sending ? "Sending..." : "Send"}
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-ink-700">
              Provide a conversation id in the URL to start chatting.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
