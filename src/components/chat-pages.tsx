import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDateTime } from "@/lib/format";
import type { Profile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { Chat } from "./chat";
import { Avatar } from "./picture";
import { Empty, PageTitle } from "./ui";

type Side = "customer" | "shop";
const base = { customer: "/messages", shop: "/vendor/messages" };

/** All chats of a customer or a shop. Both sides use this page. */
export async function ChatList({ side }: { side: Side }) {
  const supabase = await createClient();
  const { data: chats } = await supabase.from("conversations").select("*").order("last_message_at", { ascending: false });
  return (
    <>
      <PageTitle title="Messages" />
      {!chats?.length && (side === "customer"
        ? <Empty title="No messages yet" text="Open a shop and press Message the shop to ask something." href="/shops" action="See the shops" />
        : <Empty title="No messages yet" text="Students can write to you from your shop page or from an order." />)}
      <ul className="divide-y divide-line">
        {chats?.map((chat) => {
          const name = side === "customer" ? chat.shop_name : chat.customer_name;
          const isNew = chat.last_message_at > (side === "customer" ? chat.customer_read_at : chat.shop_read_at);
          return (
            <li key={chat.id}>
              <Link href={`${base[side]}/${chat.id}`} className="flex items-center gap-4 rounded-xl px-2 py-4 hover:bg-field">
                <Avatar path={null} name={name} />
                <span className="flex-1">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <strong className="text-lg">{name}</strong>
                    <span className="text-muted">{formatDateTime(chat.last_message_at)}</span>
                  </span>
                  <span className={`line-clamp-1 ${isNew ? "font-semibold" : "text-muted"}`}>{chat.last_message || "No messages yet"}</span>
                </span>
                {isNew && <span className="size-3 shrink-0 rounded-full bg-yolk-dark"><span className="sr-only">New message</span></span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export async function ChatRoom({ side, chatId, me }: { side: Side; chatId: number; me: Profile }) {
  if (!Number.isSafeInteger(chatId) || chatId < 1) notFound();
  const supabase = await createClient();
  const [{ data: chat }, { data: latest }] = await Promise.all([
    supabase.from("conversations").select("*").eq("id", chatId).maybeSingle(),
    supabase.from("messages").select("*").eq("conversation_id", chatId).order("id", { ascending: false }).limit(200),
  ]);
  if (!chat) notFound();
  return (
    <div className="max-w-3xl">
      <Link href={base[side]} className="link">All messages</Link>
      <h1 className="mt-3 mb-5">{side === "customer" ? chat.shop_name : chat.customer_name}</h1>
      <Chat chatId={chat.id} userId={me.id} initial={(latest ?? []).reverse()} />
    </div>
  );
}
