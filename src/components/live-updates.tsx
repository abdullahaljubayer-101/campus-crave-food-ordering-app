"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { onNewRow } from "@/lib/live";

/** Refreshes the page when a new notification arrives, for example "Ready to collect". */
export function LiveUpdates({ userId }: { userId: string }) {
  const router = useRouter();
  useEffect(() => onNewRow("notifications", `user_id=eq.${userId}`, () => router.refresh()), [router, userId]);
  return null;
}
