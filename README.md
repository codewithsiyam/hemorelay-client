# PulseBridge BD — Client (Next.js App Router)

Frontend web application for **PulseBridge BD** (*Connect. Donate. Save Lives.*), built with Next.js App Router, TypeScript, Tailwind CSS, Better Auth Client, Recharts, Framer Motion, Lucide React, and Sonner.

## Key Features
- **Public Website**: Responsive Navbar & Footer (with current X brand mark), Hero with Join as a Donor & Search Donors CTAs, live DB-backed stats, pending blood requests listing, Contact Us form, and floating AI Blood Donation Chatbot.
- **Donor Search & PDF Export**: Dependent 64-district / 495-upazila dropdowns (`nuhil/bangladesh-geocode`), empty by default until Search is clicked, and print-to-PDF export.
- **Role-Based Sidebar Dashboard**: Dedicated responsive sidebar shell (no top navbar) supporting Donor, Volunteer, and Admin workflows, profile read/edit mode with locked email, request CRUD + atomic claim modal, admin user management (three-dot menu), volunteer status-only management, daily/weekly/monthly Recharts analytics, and SSLCOMMERZ funding history.

## Environment Variables
Copy `.env.example` to `.env.local`:
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Local Development & Build
```bash
npm install
npm run dev
npm run build
```
