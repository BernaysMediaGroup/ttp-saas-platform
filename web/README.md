# 🚀 TTP SaaS Platform - Web Application

A comprehensive B2B SaaS platform for legal process serving, built with Next.js 15, React 19, and Supabase.

## Features

- ✅ **Admin Dashboard** - Complete case management and oversight
- ✅ **Client Portal** - Law firm access to their cases
- ✅ **Process Server Mobile App** - GPS tracking and service recording
- ✅ **AI-Powered OCR** - Automatic document data extraction
- ✅ **PDF Generation** - Professional affidavit creation
- ✅ **Real-Time Tracking** - Live server location monitoring
- ✅ **Stripe Integration** - Secure payment processing
- ✅ **Audit Trail** - Complete activity logging
- ✅ **Multi-Role Authentication** - Admin, Server, Client roles

## Quick Start

### 1. Environment Setup
```bash
cp .env.local.example .env.local
# Edit .env.local with your Supabase credentials
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run Development Server
```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

### 4. Create Test Data
```bash
# From project root
node setup-test-data.js
```

## Test Accounts

After running setup script:
- **Admin**: admin@example.com / Admin@123!
- **Server**: server@example.com / Server@123!
- **Client**: client@example.com / Client@123!

## Project Structure

```
web/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   ├── client/            # Client portal pages
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── client/           # Client-specific components
│   └── *.tsx             # Main components
├── lib/                  # Utilities and services
│   ├── supabase.ts       # Database client
│   ├── types.ts          # TypeScript definitions
│   └── *.ts              # Service modules
└── public/               # Static assets
```

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Payments**: Stripe
- **OCR**: Tesseract.js
- **PDF**: React PDF
- **Mobile**: React Native (separate app)

## Deployment

### Vercel (Recommended)
1. Push to GitHub
2. Import project on [vercel.com](https://vercel.com)
3. Set environment variables
4. Deploy automatically

See [VERCEL-DEPLOYMENT.md](./VERCEL-DEPLOYMENT.md) for detailed instructions.

### Other Platforms
- **Netlify**: Configure build settings for Next.js
- **Railway**: Connect to Supabase database
- **AWS**: Use Amplify or EC2 with Next.js

## Environment Variables

```bash
# Required
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Optional
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## Development

### Available Scripts
```bash
npm run dev      # Start development server
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

### Testing
See [TESTING.md](../TESTING.md) for comprehensive testing workflows.

### Database Schema
Run SQL scripts in Supabase dashboard to set up tables and policies.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is private and proprietary.

---

**Built with ❤️ for legal process serving professionals**
