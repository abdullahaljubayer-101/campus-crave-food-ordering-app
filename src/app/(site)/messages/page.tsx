import { ChatList } from "@/components/chat-pages";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Messages" };

export default async function MessagesPage() {
  await requireRole("customer");
  return <main className="page"><ChatList side="customer" /></main>;
}
