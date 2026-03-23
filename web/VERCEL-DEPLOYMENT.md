# 🚀 Vercel Deployment Guide

## Prerequisites

1. **Vercel Account**: Sign up at [vercel.com](https://vercel.com)
2. **Supabase Project**: Your database should be set up and running
3. **Stripe Account**: For payment processing (optional for initial deployment)

## Step 1: Connect Your Repository

### Option A: GitHub Integration (Recommended)
1. Push your code to a GitHub repository
2. Go to [vercel.com](https://vercel.com)
3. Click "Import Project"
4. Connect your GitHub account
5. Select your repository
6. Configure the project (see Step 2)

### Option B: Manual Deploy
1. Install Vercel CLI: `npm i -g vercel`
2. Login: `vercel login`
3. Deploy: `cd web && vercel`

## Step 2: Configure Environment Variables

In your Vercel project settings, add these environment variables:

### Required Variables
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### Optional Variables (for full functionality)
```
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_... (for production)
STRIPE_SECRET_KEY=sk_live_... (for production)
NEXT_PUBLIC_SITE_URL=https://your-app.vercel.app
```

### How to Get Supabase Credentials
1. Go to [supabase.com](https://supabase.com)
2. Select your project
3. Go to Settings → API
4. Copy the Project URL and anon public key

## Step 3: Deploy

### Automatic Deployment (GitHub)
- Push to your main branch
- Vercel will automatically build and deploy

### Manual Deployment
```bash
cd web
vercel --prod
```

## Step 4: Set Up Database Schema

Before your app works, you need to create the database tables:

1. Go to your Supabase project dashboard
2. Click "SQL Editor" in the left sidebar
3. Run this SQL to create the `audit_logs` table:

```sql
-- Create audit_logs table for tracking changes
CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  agency_id uuid REFERENCES agencies(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  action VARCHAR(50) NOT NULL,
  resource_type VARCHAR(100) NOT NULL,
  resource_id uuid,
  changes jsonb,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Enable RLS
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Policy: Users can see logs for their agency
CREATE POLICY "Users can view own agency logs"
  ON audit_logs FOR SELECT
  USING (
    agency_id = (SELECT agency_id FROM profiles WHERE id = auth.uid())
  );

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_audit_logs_agency_id ON audit_logs(agency_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);
```

## Step 5: Create Test Accounts

After deployment, create test accounts by running:

```bash
# From your local project root
node setup-test-data.js
```

Or manually create accounts in Supabase Auth dashboard.

## Step 6: Test Your Deployment

1. Visit your Vercel deployment URL
2. Try logging in with test accounts:
   - **Admin**: admin@example.com / Admin@123!
   - **Server**: server@example.com / Server@123!
   - **Client**: client@example.com / Client@123!

## Troubleshooting

### Build Fails
- Check Vercel build logs
- Ensure all dependencies are in `package.json`
- Verify Node.js version (18+ required)

### Runtime Errors
- Check environment variables are set correctly
- Verify Supabase URL and keys
- Check browser console for errors

### Database Connection Issues
- Ensure Supabase project is active
- Check RLS policies are enabled
- Verify database schema is deployed

### OCR Not Working
- Server-side OCR requires proper file handling
- Check API route logs in Vercel dashboard
- Ensure Tesseract.js can load properly

## Production Considerations

### Security
- Use production Supabase keys (not anon keys for sensitive operations)
- Enable proper RLS policies
- Set up authentication properly

### Performance
- Enable Vercel Analytics for monitoring
- Consider using Vercel Edge Functions for global performance
- Set up proper caching headers

### Monitoring
- Use Vercel Analytics to monitor performance
- Set up error tracking (Sentry, etc.)
- Monitor database usage in Supabase

## Custom Domain (Optional)

1. Go to Vercel project settings
2. Click "Domains"
3. Add your custom domain
4. Configure DNS records as instructed

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anonymous key |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | No | Stripe publishable key |
| `STRIPE_SECRET_KEY` | No | Stripe secret key |
| `NEXT_PUBLIC_SITE_URL` | No | Your deployment URL |

---

**Need help?** Check the [TESTING.md](../TESTING.md) file for detailed testing workflows once deployed.