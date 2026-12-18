# HEMORELAY Client

**Description:** Blood Donation & Donor Management Web Application (*Connecting Donors. Delivering Hope.*), built with Next.js App Router, TypeScript, Tailwind CSS, Better Auth Client, Recharts, Framer Motion, Sonner, and Lucide React.

## Key Features
- **Public Website**: Responsive Navbar & Footer (with HEMORELAY logo and current X brand mark), Hero with Join as a Donor, Search Donors, and Request Blood CTAs, live DB-backed stats, pending blood requests with District/Urgency filtering, Contact Us form, and floating AI Blood Donation Chatbot.
- **Donor Search & Smart Compatibility**: Dependent 64-district / 495-upazila dropdowns (`nuhil/bangladesh-geocode`), empty by default until Search is clicked, compatible blood group matching, geolocation helper, and print-to-PDF export.
- **Role-Based Sidebar Dashboard**: Dedicated responsive sidebar shell supporting Donor, Volunteer, and Admin workflows, Digital Donor Blood Card (printable PDF), 90-day cooldown tracker, in-app notifications bell, admin users management, volunteer status-only management, audit logs, Recharts analytics, and SSLCOMMERZ funding history.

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
