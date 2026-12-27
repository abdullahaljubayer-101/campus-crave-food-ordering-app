# 🍳 Campus Crave

Skip the canteen line. Students order food from the shops on campus, go to class, and collect it when it is ready. Built as a team project for the canteens at United International University.

**🔗 Try it: https://campus-crave-uiu.vercel.app**

No sign-up needed. Press **Customer**, **Vendor** or **Admin** on the home page to look around. Every person, email and phone number in there is made up, and the demo goes back to normal every night.

Want your own shop? Sign up as a vendor and it starts with sample food and orders, so you can try everything right away.

![Campus Crave home page](screenshots/home.png)

## ✨ What it can do

**🎓 Students**
- Search the menu, filter it, and save favorites
- Order from many shops with one cart, and watch the order go from Placed to Ready without reloading
- **Eat now, pay later**, up to a limit that the admin sets
- Chat live with the shop, and review food after collecting it

**👩‍🍳 Vendors**
- Open a shop, add food with photos, and mark it as sold out
- See new orders the moment they come in
- Check sales, reviews and messages

**🛡️ Admins**
- Approve or pause shops
- See customers, orders and sales
- Set pay later limits and record payments

| Menu | Orders | Live chat |
| --- | --- | --- |
| ![Menu on a phone](screenshots/phone-menu.png) | ![Orders on a phone](screenshots/phone-orders.png) | ![Chat on a phone](screenshots/phone-chat.png) |

| Vendor | Admin |
| --- | --- |
| ![Vendor orders](screenshots/vendor.png) | ![Admin overview](screenshots/admin.png) |

## 🔐 How accounts stay safe

- Sign in with a password, a code by email, or a passkey (fingerprint or face)
- Two-step sign-in with an authenticator app
- The database itself checks who may see or change each row, so skipping the website does not help
- Prices, totals and limits are worked out in the database, never in the browser

## 🛠️ Built with

Next.js, React, TypeScript, Tailwind CSS and Supabase (Postgres, sign-in, live updates and photos). It runs on Vercel.

## 🚀 Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer and [Docker](https://www.docker.com/products/docker-desktop/) running.

```bash
npm install
npm run db:start
cp .env.example .env.local
```

`npm run db:start` prints a **Publishable** key. Paste it into `.env.local`, set `DEMO_PASSWORD=campus-crave-local`, then:

```bash
npm run dev
```

Open http://localhost:3000. Emails are not really sent on your computer, you can read them at http://127.0.0.1:54324.

Run the tests with `npm test`.

## 📁 Where things are

| Place | What is there |
| --- | --- |
| `src/app/` | The pages: `(site)` for students, `vendor`, `admin` and `(auth)` for sign-in |
| `src/components/` | The parts the pages are made of |
| `src/lib/` | Reading data, checking forms, and the actions behind the buttons |
| `supabase/migrations/` | The tables, who can see what, and the rules for orders and loans |
| `tests/` | Tests that try to break the rules, like reading someone else's order |

## 👥 Team

- **Abdullah Al Jubayer** (team leader)
- **Tansim Zannat Ridita**
- **Manzil Mahim**

## 📄 License

[MIT](LICENSE)

---

Made by **Abdullah Al Jubayer** and team · [GitHub](https://github.com/abdullahaljubayer-101) · [Portfolio](https://abdullahaljubayer.com)
