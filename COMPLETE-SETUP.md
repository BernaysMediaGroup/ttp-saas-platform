# 📋 Complete Project Setup & Testing Instructions

Follow these step-by-step instructions to get the TTP SaaS Platform running with test accounts.

## Phase 1: environment Configuration (2 minutes)

### Step 1: Gather Supabase Credentials
Your Supabase credentials are needed to connect the app to your database.

1. Open [https://app.supabase.com](https://app.supabase.com) in your browser
2. Sign in or create an account
3. Select your project (or create a new one)
4. In the left sidebar, click **Settings** (gear icon) → **API**
5. You'll see:
   - `Project URL` - Copy the entire URL
   - `anon public` key - This is your API key
6. **Keep these safe - you'll need them in the next step**

### Step 2: Create Environment Configuration
In your terminal, navigate to the `web/` directory:

```bash
cd web
```

Copy the example environment file:

**Windows (Command Prompt):**
```cmd
copy .env.local.example .env.local
```

**Windows (PowerShell):**
```powershell
Copy-Item .env.local.example .env.local
```

**macOS/Linux:**
```bash
cp .env.local.example .env.local
```

### Step 3: Add Your Credentials
Open `web/.env.local` in your text editor and update:

```
NEXT_PUBLIC_SUPABASE_URL=YOUR_PROJECT_URL_HERE
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY_HERE
```

Replace:
- `YOUR_PROJECT_URL_HERE` with the full Supabase URL (e.g., `https://abcdefgh.supabase.co`)
- `YOUR_ANON_KEY_HERE` with your anon public key

**Example (with fake credentials):**
```
NEXT_PUBLIC_SUPABASE_URL=https://abcdefgh.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

✅ **Save and close the file**

---

## Phase 2: Dependencies Installation (3-5 minutes)

### Step 1: Install Root Dependencies
From the project root directory, install the setup script dependencies:

```bash
npm install
```

This installs `@supabase/supabase-js` which is needed for the setup script.

### Step 2: Install Web Dependencies
Navigate to the web directory and install Next.js dependencies:

```bash
cd web
npm install
```

This may take a few minutes - it's installing Next.js, React, Tailwind, Stripe, and other libraries.

When complete, you should see:
```
added X packages in Xs
```

---

## Phase 3: Deploy Database Schema (2 minutes)

Before creating test accounts, the database needs the `audit_logs` table.

### Step 1: Open Supabase Dashboard
1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Select your project
3. In the left sidebar, click **SQL Editor**

### Step 2: Create Audit Logs Table
Click **New Query** and run this SQL:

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

Click **Run** button (or Ctrl+Enter)

✅ **You should see "1 statement executed successfully"**

---

## Phase 4: Create Test Accounts & Seed Data (3-5 minutes)

### Step 1: Return to Project Root
```bash
cd ../..
```

You should be in the root directory (where `setup-test-data.bat` is located)

### Step 2: Run Setup Script
Choose the method for your operating system:

**Windows Command Prompt (Easiest):**
```cmd
setup-test-data.bat
```

**Windows PowerShell:**
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
.\setup-test-data.ps1
```

**macOS/Linux:**
```bash
node setup-test-data.js
```

### Step 3: Verify Success
You should see output like:

```
=== TTP SaaS Platform - Test Account & Data Setup ===

1. Creating Test Agency
✓ Agency created: f47ac10b-58cc-4372-a567-...

2. Creating Test User Accounts
✓ admin       • admin@example.com
✓ server      • server@example.com
✓ client      • client@example.com

3. Creating Test Cases
✓ Case created: TEST-2024-0001
  • Status: completed
  • Party: Acme Corporation v. Beta Industries Inc
...

Setup Complete!
✓ All test data created successfully
```

✅ **If you see this, test accounts are created!**

---

## Phase 5: Start the Application (1-2 minutes)

### Step 1: Start Development Server
```bash
cd web
npm run dev
```

You should see:
```
▲ Next.js 16.2.1
- Local:        http://localhost:3000
...
✓ Ready in 2.34s
```

### Step 2: Open in Browser
Click the link or visit: [http://localhost:3000](http://localhost:3000)

### Step 3: Log In
Use one of the test accounts:

| Account | Email | Password |
|---------|-------|----------|
| Admin | admin@example.com | Admin@123! |
| Server | server@example.com | Server@123! |
| Client | client@example.com | Client@123! |

✅ **You should see the admin dashboard or login page**

---

## Phase 6: Test the Platform (Follow TESTING.md)

Now that you're logged in, you can test the platform features:

### Next Steps:
1. **Explore Admin Dashboard** - View cases, invoices, server tracking, and audit logs
2. **Create a New Case** - Test document upload and OCR functionality
3. **Test Client Portal** - Login as `client@example.com` to see client features
4. **Generate Affidavit** - Create a PDF document from a case
5. **Test Invoicing** - Create and view invoices
6. **Track Server** - Monitor process server location in real-time

For detailed testing workflows with step-by-step instructions, see **[TESTING.md](./TESTING.md)**

---

## ⏱️ Total Setup Time: ~15-20 minutes

| Phase | Task | Time |
|-------|------|------|
| 1 | Environment Configuration | 2 min |
| 2 | Dependencies Installation | 3-5 min |
| 3 | Database Schema | 2 min |
| 4 | Test Accounts | 3-5 min |
| 5 | Start Application | 1-2 min |
| 6 | Testing | Variable |

---

## 🆘 Troubleshooting

### "npm: command not found"
**Problem:** Node.js isn't installed

**Solution:** Download and install from [https://nodejs.org/](https://nodejs.org/)

### "Cannot find module '@supabase/supabase-js'"
**Problem:** Dependencies not installed in root directory

**Solution:**
```bash
npm install
```

### "NEXT_PUBLIC_SUPABASE_URL is required"
**Problem:** Environment variables not set correctly

**Solution:**
1. Check that `web/.env.local` exists
2. Verify it has `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Verify values are correct (not empty, not wrapped in quotes)
4. Restart the development server

### "User 'admin@example.com' already exists"
**Problem:** Test accounts already created

**Solution:** This is normal! Use the existing accounts, or:
1. Delete accounts from Supabase dashboard (Authentication > Users)
2. Re-run `node setup-test-data.js`

### "Cannot connect to database"
**Problem:** Wrong Supabase URL

**Solution:**
1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Verify you're in the correct project
3. Get the URL from Settings > API
4. Update `web/.env.local`

### "Error: connect ECONNREFUSED 127.0.0.1:3000"
**Problem:** Port 3000 already in use

**Solution:**
```bash
npm run dev -- -p 3001
```
This runs the server on port 3001 instead.

### Still having issues?
1. Check [SETUP-GUIDE.md](./SETUP-GUIDE.md) for detailed troubleshooting
2. Review terminal output carefully - error messages often indicate the solution
3. Verify internet connection
4. Try running commands individually instead of copied blocks

---

## 🔒 Security Reminders

⚠️ **Important for Development Only**

1. **Never commit `.env.local`** - It's in `.gitignore` for a reason
2. **Change test passwords** - After initial testing, update these credentials
3. **Don't share credentials** - Keep your Supabase URL and API keys private
4. **Use Stripe test keys** - Ensure they start with `pk_test_`
5. **Create staging environment** - Use a separate Supabase project for real testing

---

## ✅ Success Checklist

You're ready when you can:

- [ ] ✅ Clone/access the TTP SaaS project
- [ ] ✅ Create `web/.env.local` with Supabase credentials
- [ ] ✅ Run `npm install` in root directory
- [ ] ✅ Run `npm install` in `web/` directory
- [ ] ✅ Deploy database schema (audit_logs table)
- [ ] ✅ Run setup script successfully
- [ ] ✅ Start development server (`npm run dev`)
- [ ] ✅ Access app at http://localhost:3000
- [ ] ✅ Login with test account
- [ ] ✅ See test cases in dashboard

---

## 📚 Documentation

Once setup is complete:

- **[QUICKSTART.md](./QUICKSTART.md)** - Fast reference guide
- **[TESTING.md](./TESTING.md)** - Complete feature testing workflows
- **[SETUP-GUIDE.md](./SETUP-GUIDE.md)** - Detailed environment setup
- **[web/README.md](./web/README.md)** - Next.js project documentation

---

**Questions? Start with Phase 1 above!** 👆
