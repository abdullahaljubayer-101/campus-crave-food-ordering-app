import { createClient } from "./supabase/client";

/**
 * Calls back for every new row that matches the filter.
 * The database only sends rows this person is allowed to read.
 * Returns a function that stops listening.
 */
export function onNewRow<Row>(table: "messages" | "notifications", filter: string, callback: (row: Row) => void) {
  const supabase = createClient();
  const channel = supabase
    .channel(`${table}:${filter}`)
    .on("postgres_changes", { event: "INSERT", schema: "public", table, filter }, (change) => callback(change.new as Row));
  let isStopped = false;
  // The session has to be known first. Without it the connection counts as a visitor and gets nothing.
  void supabase.realtime.setAuth().then(() => { if (!isStopped) channel.subscribe(); });
  return () => {
    isStopped = true;
    void supabase.removeChannel(channel);
  };
}
