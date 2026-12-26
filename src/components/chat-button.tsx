"use client";

import { MessageCircle } from "lucide-react";
import { openChat } from "@/lib/actions/people";
import { ActionButton } from "./form";

export function ChatButton({ target, label }: { target: { shopId: number } | { orderId: number }; label: string }) {
  return (
    <ActionButton action={() => openChat(target)}>
      <MessageCircle className="size-5" aria-hidden="true" /> {label}
    </ActionButton>
  );
}
