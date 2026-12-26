import { PageTitle } from "@/components/ui";

export const metadata = { title: "Terms" };

const terms = [
  ["What this is", "Campus Crave is a student project. It shows how ordering food on campus could work. The sample shops do not cook, sell or deliver anything."],
  ["Your account", "Use your own email and keep your password to yourself. You can turn on two-step sign-in in your account settings."],
  ["Orders", "You can cancel an order until the shop starts cooking. After that, please talk to the shop."],
  ["Pay later", "An admin decides who can pay later and how much. Pay it back at the canteen office."],
  ["Reviews and messages", "Be kind and honest. Admins can delete reviews. Messages can only be read by you and the shop."],
  ["What we keep", "Your name, email, phone number, orders, reviews and messages. A shop sees your name and phone number when you order from it. We do not sell anything or show ads."],
  ["The demo", "Demo accounts are shared by everyone who tries them, so never type anything private there. The demo starts fresh every night."],
];

export default function TermsPage() {
  return (
    <main className="page max-w-3xl">
      <PageTitle title="Terms" text="Short and simple." />
      <dl className="grid gap-6">
        {terms.map(([title, text]) => <div key={title}><dt className="text-xl font-bold">{title}</dt><dd className="mt-1">{text}</dd></div>)}
      </dl>
    </main>
  );
}
