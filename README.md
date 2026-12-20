
# 🔧 FixMate – Smart Device & Home Appliance Repair Platform

**FixMate** is a full-stack, role-based repair service booking platform designed to connect customers with verified technicians for smart device and home appliance repairs.

The platform allows customers to discover repair services, submit repair requests, track job progress, and pay securely after service completion. Technicians can manage their services and repair requests, while administrators oversee users, service approvals, bookings, and transactions.

---

## 🌐 Live Website

- **Live Site:** [Add Your Live Website URL]
- **Client Repository:** [Add Client GitHub Repository]
- **Server Repository:** [Add Server GitHub Repository]

---

## 🎯 Project Purpose

Finding a trustworthy repair technician can be challenging. Customers often have difficulty tracking their repair jobs and ensuring transparent payments.

FixMate solves these problems by providing:

- A centralized platform for repair services.
- Role-based dashboards for customers, technicians, and administrators.
- Transparent repair request tracking.
- Admin-approved technician services.
- Secure online payments after job completion.
- A structured system for managing repair services and transactions.

---

## ✨ Key Features

### 👤 Authentication & Authorization
- Secure user registration and login using BetterAuth.
- Customer and Technician role selection during registration.
- Admin accounts managed separately.
- JWT-based API authentication.
- Protected routes and role-based access control.
- Persistent authentication sessions.
- Update profile information and profile photo.

### 🛠️ Repair Services
- Browse all available repair services.
- Search services by title or category.
- Filter by category and service mode.
- Sort services by price and latest date.
- View detailed service information.
- Technician service management (Full CRUD).
- Image upload using ImgBB.
- Admin approval system for new services.

### 📦 Customer Dashboard
- View dashboard statistics.
- Browse personal repair requests.
- Track repair job status.
- Cancel requested bookings.
- Pay for completed repair jobs.
- View payment history.

### 🔧 Technician Dashboard
- Add new repair services.
- Manage and update existing services.
- Delete services.
- Toggle service availability.
- Accept or reject repair requests.
- Update job progress.
- Set the final repair amount.
- View technician dashboard statistics.

### 👨‍💼 Admin Dashboard
- Monitor platform statistics.
- Manage users and user roles.
- Approve or reject repair services.
- Monitor all repair bookings.
- View all payment transactions.
- Track total platform revenue.

### 💳 Payment System
- Stripe Checkout integration.
- Secure payment processing (Test Mode).
- Pay-after-service payment system.
- Payment verification.
- Transaction history.
- Duplicate payment prevention.

### 🎨 UI & User Experience
- Modern and responsive design.
- Mobile, tablet, and desktop support.
- Role-based dashboard navigation.
- Loading skeletons and custom error pages.
- Toast notifications.
- Confirmation dialogs.
- Empty states.
- Consistent status badges.

---

## 👥 User Roles

| Role | Permissions |
|---|---|
| Customer | Browse services, request repairs, track bookings, cancel requests, make payments |
| Technician | Create services, manage listings, accept requests, update job status |
| Admin | Manage users, approve services, monitor bookings and transactions |

---

## 🔄 Repair Job Workflow

The repair process follows a structured status pipeline:

`Requested → Accepted → In Progress → Completed → Paid`

Additional status options:

- Rejected
- Cancelled

**Payment Policy:** Customers can only make payments after the technician marks the repair job as completed and sets the final amount.

---

## 🗄️ Database Architecture

FixMate uses MongoDB with four main application data collections.

| Collection | Purpose |
|---|---|
| users | Stores user profiles, roles, and contact information |
| services | Stores technician repair service listings |
| bookings | Stores repair requests and job statuses |
| payments | Stores verified payment transactions |

BetterAuth also manages its own authentication-related collections, including sessions, accounts, and verifications.

### Database Relationships

- Users → Services: One technician can create multiple services.
- Services → Bookings: One service can receive multiple repair requests.
- Users → Bookings: Customers and technicians are linked to bookings through their email addresses.
- Bookings → Payments: Each booking can have at most one successful payment.

---

## 🛡️ Security Features

- BetterAuth authentication.
- JWT token verification.
- Role-based Express middleware.
- Protected API endpoints.
- Customer-specific booking access.
- Technician ownership verification.
- Server-side job status validation.
- Server-side payment amount verification.
- Environment variable protection.
- CORS configuration.
- Duplicate payment prevention.

---

## 🧰 Technology Stack

### Frontend
- Next.js
- React.js
- JavaScript / TypeScript
- Tailwind CSS
- DaisyUI
- Lucide React

### Authentication
- BetterAuth
- JWT
- Role-Based Authentication

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose

### Payment & Media
- Stripe Checkout
- ImgBB API

### Deployment & Tools
- Vercel
- Git & GitHub
- VS Code
- npm

---

## 📁 Project Structure

### Client Side

```text
client/
├── public/
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   ├── (auth)/
│   │   ├── dashboard/
│   │   │   ├── customer/
│   │   │   ├── technician/
│   │   │   ├── admin/
│   │   │   └── profile/
│   │   ├── services/
│   │   ├── payment/
│   │   ├── layout.js
│   │   └── page.js
│   ├── components/
│   ├── lib/
│   ├── hooks/
│   └── styles/
├── .env.local
├── package.json
└── README.md
```

### Server Side

```text
server/
├── config/
├── middleware/
├── models/
├── routes/
├── controllers/
├── utils/
├── index.js
├── .env
└── package.json
```

*The directory structure may vary depending on the implementation.*

---

## ⚙️ Installation & Setup

### 1. Clone the Client Repository

```bash
git clone YOUR_CLIENT_REPOSITORY_URL
cd your-client-folder
npm install
```

### 2. Clone the Server Repository

```bash
git clone YOUR_SERVER_REPOSITORY_URL
cd your-server-folder
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the client project.

**Client `.env.local`:**

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key

BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:3000

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

Create a `.env` file in the server project.

**Server `.env`:**

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string
DB_NAME=fixmate

CLIENT_URL=http://localhost:3000

JWT_SECRET=your_jwt_secret

STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

IMGBB_API_KEY=your_imgbb_api_key
```

**Important:** Never upload `.env` or `.env.local` files containing real credentials to GitHub.

Make sure your production environment variables are configured in Vercel.

### 4. Run the Backend

```bash
npm run dev
```

### 5. Run the Frontend

```bash
npm run dev
```

Open your browser:

```text
http://localhost:3000
```

---

## 💳 Stripe Test Payment

FixMate uses Stripe Test Mode for online payments.

Use the following test card to test payment functionality:

| Field | Test Value |
|---|---|
| Card Number | 4242 4242 4242 4242 |
| Expiry Date | Any future date |
| CVC | Any 3 digits |
| ZIP | Any valid ZIP code |

Payments are available only for completed and unpaid repair bookings.

---

## 🔐 Testing Credentials

Use the following accounts to explore different dashboards.

| Account | Email | Password |
|---|---|---|
| Admin | [Admin Email] | [Admin Password] |
| Technician | [Technician Email] | [Technician Password] |
| Customer | [Customer Email] | [Customer Password] |

*Replace the placeholders with your actual working production test account credentials before submission.*

---

## 🚀 Deployment

The project is deployed using Vercel.

Before production deployment:

1. Configure all required environment variables.
2. Add the production domain to BetterAuth trusted origins.
3. Configure the Express server CORS allowed origins.
4. Verify the MongoDB production connection.
5. Configure Stripe Test Mode credentials.
6. Configure the Stripe webhook endpoint if webhook verification is implemented.
7. Test authentication and session persistence.
8. Verify every protected dashboard route.
9. Test API requests and payment functionality.
10. Ensure direct route reloads work correctly.

---

## 📌 Assignment Information

| Information | Details |
|---|---|
| Assignment | Assignment 9 |
| Category | 006 |
| Project Name | FixMate |
| Project Type | Full-Stack Web Application |
| Frontend | Next.js |
| Backend | Express.js |
| Database | MongoDB |
| Authentication | BetterAuth + JWT |
| Payment | Stripe |

---

## 👨‍💻 Developer

**Siyam Rahman**

BBA Finance Student | Full-Stack Web Developer

- GitHub: [https://github.com/samiursiyam](https://github.com/samiursiyam)
- Portfolio: [https://samiur-cv.netlify.app/](https://samiur-cv.netlify.app/)

---

## 📄 License

This project was developed for educational and learning purposes as part of Assignment 9 – Category 006.

© 2026 FixMate. All Rights Reserved.
