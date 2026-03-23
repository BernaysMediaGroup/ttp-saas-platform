# TTP SaaS Platform - Test Account Setup Guide

## Prerequisites

Before setting up test accounts, ensure you have:

1. **Supabase Project Created**
   - Go to [https://app.supabase.com](https://app.supabase.com)
   - Create a new project or use an existing one
   - Note your project URL and API keys

2. **Node.js Installed**
   - Download from [https://nodejs.org/](https://nodejs.org/)
   - Verify installation: `node --version`

3. **Environment Variables Configured**
   - You'll need your Supabase credentials
   - These should be in your `web/.env.local` file

## Getting Your Supabase Credentials

### Step 1: Access Your Supabase Project
1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Sign in with your account
3. Click on your project name

### Step 2: Find Your API Keys
1. In the left sidebar, click **Settings** (gear icon)
2. Click **API** in the submenu
3. You'll see two keys:
   - **Project URL** - Copy this fully
   - **anon public** key - Copy this (starts with `eyJ...`)

### Step 3: Update Environment Variables
Create or update `web/.env.local` with:

```bash
NEXT_PUBLIC_SUPABASE_URL=YOUR_PROJECT_URL_HERE
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY_HERE
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_... (if you have Stripe set up)
```

Replace:
- `YOUR_PROJECT_URL_HERE` with your actual Supabase URL (e.g., `https://abcdefgh.supabase.co`)
- `YOUR_ANON_KEY_HERE` with your actual anon key

## Running the Setup Script

### Option 1: Windows Command Prompt (Easiest)
```cmd
setup-test-data.bat
```

### Option 2: Windows PowerShell
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
.\setup-test-data.ps1
```

### Option 3: macOS/Linux Terminal
```bash
chmod +x setup-test-data.js
node setup-test-data.js
```

### Option 4: Manual Environment Variables
If the scripts don't work, set the environment variables first:

**Windows PowerShell:**
```powershell
$env:NEXT_PUBLIC_SUPABASE_URL = "YOUR_URL_HERE"
$env:NEXT_PUBLIC_SUPABASE_ANON_KEY = "YOUR_KEY_HERE"
node setup-test-data.js
```

**macOS/Linux:**
```bash
export NEXT_PUBLIC_SUPABASE_URL="YOUR_URL_HERE"
export NEXT_PUBLIC_SUPABASE_ANON_KEY="YOUR_KEY_HERE"
node setup-test-data.js
```

## What the Setup Script Creates

### Test User Accounts
The script creates 3 test accounts with different roles:

| Role | Email | Password | Purpose |
|------|-------|----------|---------|
| Admin | `admin@example.com` | `Admin@123!` | Access admin dashboard |
| Server | `server@example.com` | `Server@123!` | Field process server |
| Client | `client@example.com` | `Client@123!` | Law firm client portal |

### Test Data
- **1 Legal Agency**: "Test Legal Services Agency"
- **4 Test Cases**: Sample legal cases with various statuses
- **1 Service Attempt**: Recorded GPS location and service result
- **2 Test Invoices**: Sample invoices for billing testing

## Troubleshooting

### "Missing required environment variables" Error
**Problem:** Script can't find Supabase credentials

**Solution:**
1. Check that `web/.env.local` exists
2. Verify file contains `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Run setup script from the project root directory
4. Try running with explicit environment variables (see Option 4 above)

### "Cannot find module '@supabase/supabase-js'" Error
**Problem:** Dependencies not installed

**Solution:**
```bash
cd web
npm install
cd ..
node setup-test-data.js
```

### "User already exists" Messages
**Problem:** Test accounts were already created

**Solution:**
This is normal if you run the script multiple times. You can:
- Use the existing accounts to test
- Delete accounts from Supabase dashboard and re-run
- Log in with the test credentials shown in the output

### Script Appears to Hang
**Problem:** Script is waiting for user input or network response

**Solution:**
- Check internet connection (must reach Supabase)
- Press Ctrl+C to stop and check the error
- Try running with a specific environment variable set:
  ```bash
  node setup-test-data.js
  ```

### "supabaseUrl is required" Error
**Problem:** Supabase URL not properly set

**Solution:**
```powershell
# Windows PowerShell - verify the URL is correct
Write-Host $env:NEXT_PUBLIC_SUPABASE_URL

# macOS/Linux - verify the URL is correct
echo $NEXT_PUBLIC_SUPABASE_URL
```

The URL should look like: `https://abcdefgh.supabase.co`

## After Setup

### 1. Start the Development Server
```bash
npm run dev
```

### 2. Open in Browser
Navigate to [http://localhost:3000](http://localhost:3000)

### 3. Test Login
Try logging in with one of the test accounts:
- Email: `admin@example.com`
- Password: `Admin@123!`

### 4. Follow Testing Workflows
See [TESTING.md](./TESTING.md) for comprehensive testing workflows and validation checklists.

## Important Security Notes

⚠️ **These are test credentials for development only!**

1. **Change Passwords**: After initial testing, change all test account passwords
2. **Don't Share URLs**: Never share your `.env.local` file or Supabase keys
3. **Use Test Mode**: Ensure Stripe is in test mode (keys start with `pk_test_`)
4. **Staging Environment**: For real testing, use a separate Supabase project
5. **Rotate Keys**: If you accidentally expose keys, regenerate them in Supabase

## Getting Help

If you encounter issues:

1. **Check the terminal output** - Look for specific error messages
2. **Verify Supabase connection** - Test with:
   ```bash
   curl https://YOUR_SUPABASE_URL/rest/v1/
   ```
3. **Check firewall/VPN** - Ensure you can reach Supabase
4. **Review TESTING.md** - Contains troubleshooting for common issues
5. **Check Supabase logs** - In project dashboard → Logs

## Next Steps

After successful setup:

1. ✅ Run the setup script
2. ✅ Start the development server (`npm run dev`)
3. ✅ Login with test accounts
4. ✅ Follow workflows in [TESTING.md](./TESTING.md)
5. ✅ Document any issues found
6. ✅ Prepare for production deployment

For detailed testing workflows and validation checklists, see [TESTING.md](./TESTING.md).
