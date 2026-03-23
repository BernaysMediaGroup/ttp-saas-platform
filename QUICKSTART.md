# 🚀 TTP SaaS Platform - Quick Start Guide

Welcome! This guide will get you up and running with test accounts in minutes.

## ⚡ Quick Setup (5 Minutes)

### 1️⃣ Get Your Supabase Credentials
1. Go to [https://app.supabase.com](https://app.supabase.com)
2. Open your project
3. Click **Settings** > **API** in the left sidebar
4. Copy your **Project URL** and **anon public key**

### 2️⃣ Create Environment File
In the `web/` directory, copy `.env.local.example` to `.env.local`:

```bash
cp web\.env.local.example web\.env.local
```

Edit `web/.env.local` and paste your credentials:
```
NEXT_PUBLIC_SUPABASE_URL=YOUR_URL_HERE
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_KEY_HERE
```

### 3️⃣ Run Test Account Setup
Choose ONE method:

**Windows Command Prompt:**
```cmd
setup-test-data.bat
```

**Windows PowerShell:**
```powershell
.\setup-test-data.ps1
```

**macOS/Linux Terminal:**
```bash
node setup-test-data.js
```

### 4️⃣ Start Development Server
```bash
cd web
npm run dev
```

### 5️⃣ Login & Test
Visit [http://localhost:3000](http://localhost:3000) and login:
- **Email:** `admin@example.com`
- **Password:** `Admin@123!`

---

## 📝 Test Account Credentials

After setup, you'll have these accounts:

| Role | Email | Password |
|------|-------|----------|
| 👨‍💼 Admin | admin@example.com | Admin@123! |
| 🚗 Server | server@example.com | Server@123! |
| 👤 Client | client@example.com | Client@123! |

---

## 🧪 What's Included

✅ 3 User accounts with different roles  
✅ 1 Legal services agency (pre-configured)  
✅ 4 Sample legal cases with various statuses  
✅ Service attempt records with GPS data  
✅ Sample invoices for billing testing  

---

## 📚 Next Steps

After login, you can:

1. **Admin Dashboard** - View all cases, invoices, tracking, and audit logs
2. **Case Management** - Create new cases, assign to servers, track service
3. **Client Portal** - View cases from client perspective
4. **Document Upload** - Test OCR with sample documents
5. **Invoicing** - Generate and manage invoices

For detailed testing workflows, see [**TESTING.md**](./TESTING.md)

---

## ❓ Troubleshooting

### "Environment variables missing" error
→ Check that `.env.local` exists in `web/` directory with your Supabase credentials

### "User already exists" message
→ Normal if running setup multiple times. Use existing test accounts or re-delete accounts from Supabase.

### Can't connect to Supabase
→ Verify internet connection and that URL is correct: `https://xxx.supabase.co`

For more help, see [**SETUP-GUIDE.md**](./SETUP-GUIDE.md)

---

## 📖 Documentation

- **[TESTING.md](./TESTING.md)** - Complete testing workflows and validation checklist
- **[SETUP-GUIDE.md](./SETUP-GUIDE.md)** - Detailed setup instructions and troubleshooting
- **[README.md](./README.md)** - Project overview and architecture

---

## 🔒 Important Security Notes

⚠️ **These are test credentials for development only!**

- Change passwords after initial testing
- Never commit `.env.local` to version control
- Use Stripe test keys (start with `pk_test_`)
- Don't share your Supabase URL or API keys

---

**Ready? Start with Step 1 above!** ⬆️
