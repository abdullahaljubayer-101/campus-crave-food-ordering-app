"use client";

import { SendHorizontal } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { formatDateTime } from "@/lib/format";
import { onNewRow } from "@/lib/live";
import { createClient } from "@/lib/supabase/client";
import type { Tables } from "@/lib/supabase/types";

type ChatMessage = Tables<"messages">;

/** My own message comes back twice: from sending it and from the live connection. */
const addMessage = (old: ChatMessage[], message: ChatMessage) =>
  old.some(({ id }) => id === message.id) ? old : [...old, message];

/** A live conversation. Supabase Realtime pushes new messages, and only to its two people. */
export function Chat({ chatId, userId, initial }: { chatId: number; userId: string; initial: ChatMessage[] }) {
  const router = useRouter();
  const [messages, setMessages] = useState(initial);
  const [problem, setProblem] = useState("");
  const [isSending, setIsSending] = useState(false);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const markRead = async () => {
      await createClient().rpc("mark_chat_read", { p_chat: chatId });
      router.refresh();
    };
    void markRead();
    return onNewRow<ChatMessage>("messages", `conversation_id=eq.${chatId}`, (message) => {
      setMessages((old) => addMessage(old, message));
      if (message.sender_id !== userId) void markRead();
    });
  }, [chatId, router, userId]);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [messages]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = String(new FormData(form).get("body")).trim();
    if (!body) return;
    setIsSending(true);
    const { data, error } = await createClient().from("messages")
      .insert({ conversation_id: chatId, sender_id: userId, body }).select().single();
    setIsSending(false);
    if (error) return setProblem(error.code === "P0001" ? error.message : "Your message was not sent. Please try again.");
    setProblem("");
    setMessages((old) => addMessage(old, data));
    form.reset();
  }

  return (
    <div className="flex h-[calc(100dvh-17rem)] min-h-80 flex-col rounded-2xl border border-line">
      <ol ref={list} tabIndex={0} aria-label="Messages" aria-live="polite" className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
        {messages.length === 0 && <li className="m-auto text-muted">Say hello. New messages show up right away.</li>}
        {messages.map((message) => {
          const isMine = message.sender_id === userId;
          return (
            <li key={message.id} className={`max-w-[80%] ${isMine ? "self-end text-right" : "self-start"}`}>
              <p className={`inline-block rounded-2xl px-4 py-2 text-left break-words whitespace-pre-wrap ${isMine ? "bg-leaf text-white" : "bg-field"}`}>
                <span className="sr-only">{isMine ? "You: " : "They: "}</span>{message.body}
              </p>
              <time dateTime={message.created_at} className="mt-0.5 block text-[0.95rem] text-muted" suppressHydrationWarning>
                {formatDateTime(message.created_at)}
              </time>
            </li>
          );
        })}
      </ol>
      {problem && <p role="alert" className="mx-3 rounded-xl bg-chilli-soft px-4 py-2 text-chilli">{problem}</p>}
      <form onSubmit={send} className="flex gap-2 border-t border-line p-3">
        <input name="body" className="input" aria-label="Your message" placeholder="Write a message" maxLength={1000} autoComplete="off" />
        <button className="button button-main px-4" disabled={isSending} aria-label="Send"><SendHorizontal className="size-5" aria-hidden="true" /></button>
      </form>
    </div>
  );
}
