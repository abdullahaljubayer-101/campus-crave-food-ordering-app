# 🍔 Campus Crave API

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white)
![Status](https://img.shields.io/badge/Status-In%20Progress-yellow?style=flat-square)

The **REST API** behind [Campus Crave](https://github.com/abdullahaljubayer-101/campus-crave-food-ordering-app), a canteen management and food ordering platform for **United International University (UIU)**. It handles authentication, customers, vendors, products, carts and orders on top of a MySQL database. ⚙️

---

## ✨ Features

- 🔐 **Auth**: login/logout with session cookies and passwords hashed using **bcrypt**
- 📧 **Email verification and OTP password reset** sent with **Nodemailer**
- 👥 **Three roles**: customer, vendor and admin
- ✅ **Vendor approval** by the admin
- 🍱 **Products**: create, list, search, filter by category, vendor or price range, mark available, delete
- 🖼️ **Image uploads** for avatars and products with **Multer**
- 🛒 **Cart and orders** for customers
- 📊 **Dashboard counts** for orders, customers and vendors

## 🛠️ Tech stack

`Node.js` · `Express` · `MySQL (mysql2)` · `bcrypt` · `Multer` · `Nodemailer` · `cookie-parser` · `CORS` · `dotenv`

## 🚀 Getting started

```bash
git clone https://github.com/abdullahaljubayer-101/campus-crave-api.git
cd campus-crave-api
npm install
```

### 1. Set up the database

Create a MySQL database and run the schema:

```bash
mysql -u <user> -p <database> < sql/schema.sql
```

### 2. Add environment variables

Copy the example file and fill in your own values:

```bash
cp .env.example .env
```

```env
SERVER_PORT=8000
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=your_password
MYSQL_DATABASE=campus_crave

MAIL_USERNAME=you@gmail.com
MAIL_PASSWORD=your_gmail_app_password
```

> 💡 For Gmail, use an [App Password](https://support.google.com/accounts/answer/185833), not your normal password. `.env` is git-ignored.

### 3. Run it

```bash
npm run dev
```

The API starts on `http://localhost:<SERVER_PORT>/`.

## 📡 API overview

| Area | Example endpoints |
| ---- | ----------------- |
| 🔐 Auth | `POST /api/auth/login` · `POST /api/auth/register/customer` · `POST /api/auth/register/vendor` · `POST /api/auth/send-otp` · `POST /api/auth/confirm-otp` · `POST /api/auth/reset-password` · `GET /api/auth/logout` |
| 🧑‍🎓 Customers | `GET /api/customer` · `GET /api/customer/:id` · `GET /api/customer/search/:key` · `POST /api/customer/cart` · `GET /api/customers/order` |
| 🏪 Vendors | `GET /api/vendor` · `GET /api/vendor/:id` · `GET /api/vendor/search/:key` · `GET /api/approved/:id` |
| 🍱 Products | `POST /api/product/create` · `GET /api/product` · `GET /api/product/:id` · `GET /api/product/search/:key` · `GET /api/product/price/:min&:max` · `GET /api/product/delete/:id` |
| 🖼️ Uploads | `POST /api/upload-avatar` · `POST /api/upload-product` |
| 📊 Stats | `GET /api/count/order` · `GET /api/count/customer` · `GET /api/count/vendor` |

## 🗄️ Database

Defined in `sql/schema.sql`:

`user` · `admin` · `customer` · `vendor` · `product` · `category` · `product_to_category` · `favorite` · `cart` · `order`

## 📁 Project structure

```text
campus-crave-api/
├── app.js            # Express app and all routes
├── database/         # Queries for auth, customers, vendors, products
├── helper/           # Email sender and helper functions
└── sql/              # Schema and sample queries
```

---

## 🔗 Related repo

- 📱 Frontend: [campus-crave-food-ordering-app](https://github.com/abdullahaljubayer-101/campus-crave-food-ordering-app)

---

Made by **Abdullah Al Jubayer** · [GitHub](https://github.com/abdullahaljubayer-101) · [Portfolio](https://abdullahaljubayer.com)
