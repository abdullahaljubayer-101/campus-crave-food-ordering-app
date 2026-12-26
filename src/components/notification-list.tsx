import Link from "next/link";
import { markNotificationsRead } from "@/lib/actions/people";
import { formatDateTime } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { Empty, PageTitle } from "./ui";

/** The bell page. Customers, vendors and admins all use it. */
export async function NotificationList() {
  const supabase = await createClient();
  const { data: items } = await supabase.from("notifications").select("*").order("created_at", { ascending: false }).limit(50);
  return (
    <div className="max-w-3xl">
      <PageTitle title="Notifications">
        {items?.some((item) => !item.read_at) && (
          <form action={markNotificationsRead}><button className="button button-quiet button-small">Mark all as read</button></form>
        )}
      </PageTitle>
      {!items?.length && <Empty title="All quiet" text="News about orders, reviews and payments will show up here." />}
      <ul className="divide-y divide-line">
        {items?.map((item) => (
          <li key={item.id}>
            <Link href={item.href} className="flex items-start gap-3 rounded-xl px-2 py-3.5 hover:bg-field">
              <span className={`mt-2 size-3 shrink-0 rounded-full ${item.read_at ? "bg-line" : "bg-yolk-dark"}`}>
                {!item.read_at && <span className="sr-only">New</span>}
              </span>
              <span>
                <strong className="block">{item.title}</strong>{item.body}
                <span className="block text-muted">{formatDateTime(item.created_at)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
