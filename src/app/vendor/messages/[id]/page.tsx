import { ChatRoom } from "@/components/chat-pages";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Messages" };

export default async function VendorMessagePage({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireRole("vendor");
  return <ChatRoom side="shop" chatId={Number((await params).id)} me={me} />;
}
