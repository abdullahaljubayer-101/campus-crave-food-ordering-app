import { Logo } from "@/components/logo";
import { Empty } from "@/components/ui";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="page grid max-w-xl gap-8">
      <Logo />
      <Empty isPage title="This plate is empty" text="We could not find that page. It may have been moved or deleted." href="/" action="Back to the menu" />
    </main>
  );
}
