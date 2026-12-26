import { ChatList } from "@/components/chat-pages";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Messages" };

export default async function VendorMessagesPage() {
  await requireRole("vendor");
  return <ChatList side="shop" />;
}
