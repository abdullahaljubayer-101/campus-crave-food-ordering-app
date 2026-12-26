import { ChatRoom } from "@/components/chat-pages";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Messages" };

export default async function MessagePage({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireRole("customer");
  return <main className="page"><ChatRoom side="customer" chatId={Number((await params).id)} me={me} /></main>;
}
