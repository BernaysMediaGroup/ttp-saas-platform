# Legal Process Serving SaaS Platform

A comprehensive B2B SaaS platform for legal process serving agencies, featuring offline-first mobile app for field servers, web dashboards for admins and clients, and AI-powered automation.

## Tech Stack

- **Frontend (Web)**: Next.js 15 with TypeScript and Tailwind CSS
- **Mobile App**: React Native (iOS & Android)
- **Backend/Database**: Supabase (PostgreSQL, Auth, Storage)
- **APIs**: Google Maps API, Stripe API, AI OCR/Vision API

## Project Structure

```
├── web/           # Next.js admin/client dashboard
├── mobile/        # React Native field server app
├── backend/       # Supabase schemas and configurations
└── .github/       # GitHub configurations
```

## Features

### Field Server Mobile App
- Offline-first architecture with background sync
- Safe-Lock GPS capture for compliance
- Turn-by-turn routing integration
- Compliant data entry forms
- Demographic capture for legal requirements

### Admin Dashboard
- Centralized case management (Kanban/List view)
- AI-powered document intake (OCR extraction)
- Automated affidavit generation
- Real-time server location tracking

### Client Portal
- 24/7 self-service access
- Automated email notifications
- Secure document downloads

### Security & Compliance
- Tamper-proof records with amendment tracking
- 7-year data retention
- Role-based access control
- Encrypted data storage

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account
- Google Maps API key
- Stripe account
- AI OCR API access

### Installation

1. Clone the repository
2. Install dependencies for each part:

```bash
# Web dashboard
cd web
npm install

# Mobile app
cd ../mobile/ProcessServerApp
npm install

# Backend setup
cd ../backend
# Follow Supabase setup instructions
```

3. Configure environment variables (see .env.example files)

### Development

```bash
# Web dashboard
cd web
npm run dev

# Mobile app
cd mobile/ProcessServerApp
npx react-native run-android  # or run-ios
```

## Database Schema

See `backend/supabase/schema.sql` for the complete PostgreSQL schema including:
- Users (admins, servers, clients)
- Cases and service attempts
- Invoices and affidavits
- Security policies and triggers

## Deployment

- Web: Vercel or similar
- Mobile: App Store & Google Play
- Backend: Supabase Cloud

## Contributing

1. Follow the established code style
2. Write tests for new features
3. Update documentation
4. Create pull requests

## License

Proprietary - All rights reserved