import { plural, taka } from "@/lib/format";

type Day = { day: string; orders: number; total: number };
const dayName = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** One bar per day. The table below it holds the same numbers for screen readers. */
export function SalesChart({ days }: { days: Day[] }) {
  const highest = Math.max(...days.map((day) => day.total), 1);
  const sum = days.reduce((total, day) => total + day.total, 0);
  const label = (day: Day) => dayName.format(new Date(`${day.day}T00:00:00Z`));
  return (
    <section className="panel">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6">
        <h2>Sales in the last {days.length} days</h2>
        <strong className="text-xl tabular-nums">{taka(sum)}</strong>
      </div>
      <div aria-hidden="true">
        <div className="flex h-44 items-end gap-0.5 border-b border-ink sm:gap-1.5">
          {days.map((day) => (
            <div key={day.day} className="group relative flex h-full flex-1 items-end">
              <div className="w-full rounded-t bg-leaf group-hover:bg-yolk-dark" style={{ height: `${(day.total / highest) * 100}%` }} />
              <span className="pointer-events-none absolute -top-5 left-1/2 z-10 hidden -translate-x-1/2 rounded-lg bg-ink px-3 py-1.5 whitespace-nowrap text-white group-hover:block group-first:left-0 group-first:translate-x-0 group-last:right-0 group-last:left-auto group-last:translate-x-0">
                {label(day)}: {taka(day.total)}, {plural(day.orders, "order")}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-muted">
          <span>{days[0] && label(days[0])}</span><span>Today</span>
        </div>
      </div>
      <table className="sr-only">
        <caption>Sales per day</caption>
        <thead><tr><th>Day</th><th>Sales</th><th>Orders</th></tr></thead>
        <tbody>{days.map((day) => <tr key={day.day}><td>{label(day)}</td><td>{taka(day.total)}</td><td>{day.orders}</td></tr>)}</tbody>
      </table>
    </section>
  );
}
