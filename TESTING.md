# Testing Guide - TTP SaaS Platform

Complete guide for testing the Legal Process Serving SaaS platform including test account setup, workflows, and validation checklist.

## Table of Contents

1. [Environment Setup](#environment-setup)
2. [Test Accounts](#test-accounts)
3. [Feature Testing Workflows](#feature-testing-workflows)
4. [Validation Checklist](#validation-checklist)
5. [Troubleshooting](#troubleshooting)

---

## Environment Setup

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase project (https://supabase.com)
- `.env.local` configured with Supabase credentials

### 1. Configure Environment Variables

Create or update `.env.local` in the `web/` directory:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Stripe (for payment testing)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_test_key
STRIPE_SECRET_KEY=sk_test_your_secret_key

# Google Maps (optional, for server tracking)
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your-api-key
```

### 2. Install Dependencies

```bash
cd web
npm install
```

### 3. Deploy Database Schema

1. Log in to Supabase Dashboard
2. Navigate to SQL Editor
3. Copy the schema from `backend/supabase/schema.sql`
4. Execute the SQL to create tables and indexes

### 4. Set Up Test Accounts

```bash
# From project root directory
# On Windows, use WSL or GitBash or run the setup directly via Node.js
node setup-test-data.js
```

Alternatively, for manual setup:

```sql
-- Run this in Supabase SQL Editor to create the test agency
INSERT INTO agencies (name, email, phone, address) 
VALUES ('Test Legal Services', 'test@example.com', '555-0100', '123 Legal St');

-- Copy the agency ID from the result above and use it below
-- Create test users with appropriate roles
```

---

## Test Accounts

### Pre-configured Test Accounts

| Role | Email | Password | Use Case |
|------|-------|----------|----------|
| **Admin** | admin@example.com | Admin@123! | Dashboard, case management, invoicing |
| **Process Server** | server@example.com | Server@123! | Mobile app (simulate field operations) |
| **Client/Law Firm** | client@example.com | Client@123! | Client portal (view cases, download docs) |

### Account Credentials Summary

```
ADMIN ACCOUNT
Email:    admin@example.com
Password: Admin@123!
Role:     admin
Access:   Full dashboard, all features

SERVER ACCOUNT  
Email:    server@example.com
Password: Server@123!
Role:     server
Access:   Mobile field app (ProcessServerApp)

CLIENT ACCOUNT
Email:    client@example.com
Password: Client@123!
Role:     client
Access:   Client portal, case tracking, affidavit downloads
```

### First-Time Login

1. Go to http://localhost:3000
2. Supabase Auth will require email verification (in dev, auto-verified for test accounts)
3. You'll be redirected to the appropriate dashboard based on your role

⚠️ **Important**: Store these credentials securely during testing. Change them before production deployment.

---

## Feature Testing Workflows

### Workflow 1: Case Creation & Document OCR

**Objective**: Test AI-powered document intake and case creation

**Steps**:

1. **Login as Admin**
   - Go to http://localhost:3000
   - Click "New Case" button
   - ✅ Verify navigation to case form

2. **Upload a Legal Document**
   - Click "AI Document Intake" section
   - Upload a sample legal document (JPEG, PNG, or PDF)
   - ✅ Verify OCR processing starts
   - ✅ Verify extracted fields populate:
     - Plaintiff name
     - Defendant name
     - Court jurisdiction
     - Case number
   - ⚠️ Note: Server-side OCR is in mock mode. Production requires Tesseract.js setup

3. **Complete Case Details**
   - Review extracted data (may need manual correction)
   - Enter/update remaining fields:
     - Priority level (low/normal/high/urgent)
     - Service address
     - Additional notes
   - ✅ Verify form validation

4. **Submit Case**
   - Click "Create Case"
   - ✅ Verify success message
   - ✅ Verify case appears in case list
   - ✅ Verify case status is "intake"

---

### Workflow 2: Case Assignment & Service Attempts

**Objective**: Test marking cases in progress and recording services

**Steps**:

1. **Login as Admin**
   - Navigate to Cases dashboard
   - Click on a case with "intake" status
   - ✅ Verify case details panel opens

2. **View Case Details**
   - ✅ Verify all case information displayed correctly
   - ✅ Verify "Service Attempts" section is empty or shows history
   - Check case status is "intake"

3. **Simulate Mobile Field App (Manual)**
   - In real scenario, process server would:
     - Go to service address
     - Capture GPS location (Safe-Lock)
     - Take photos of building/person
     - Fill compliance form
     - Record service result (successful/unsuccessful)
   - For testing, this would sync to Supabase via mobile app

---

### Workflow 3: Affidavit Generation

**Objective**: Test automated PDF affidavit generation

**Steps**:

1. **Login as Admin**
   - Go to Cases with successful service attempts
   - Click on case to view details
   - ✅ Verify "Service Attempts" section shows successful attempt

2. **Generate Affidavit**
   - Click "Affidavit" or "Download" button next to successful attempt
   - ✅ PDF should download with:
     - Defendant information
     - Service date and time
     - Service address
     - Server signature line
     - Legal boilerplate

3. **Verify PDF Contents**
   - ✅ Professional legal formatting
   - ✅ All required fields populated
   - ✅ Proper spacing and typography
   - ✅ No broken formatting

---

### Workflow 4: Invoicing & Payment

**Objective**: Test invoice generation and payment flow

**Steps**:

1. **Login as Admin**
   - Navigate to **Invoices** tab
   - ✅ Verify invoice list loads

2. **View Invoices**
   - ✅ Verify invoices tied to completed cases appear
   - ✅ Each should show:
     - Invoice number (INV-YYYYMMDD-XXXXX format)
     - Amount ($150.00 default)
     - Due date (30 days)
     - Status (pending/paid/overdue)

3. **Mark Invoice as Paid** (Testing only)
   - Click "Mark Paid" button
   - ✅ Verify status changes to "paid"
   - ✅ Verify "paid on [date]" appears

4. **Test Payment Form** (if Stripe enabled)
   - Click invoice to open payment form
   - ✅ Verify payment details displayed correctly
   - ✅ Verify amount matches invoice
   - ⚠️ Use Stripe test card: 4242 4242 4242 4242

---

### Workflow 5: Client Portal Access

**Objective**: Test law firm client dashboards and document access

**Steps**:

1. **Login as Client**
   - Go to http://localhost:3000/client
   - ✅ Verify redirect to client portal
   - ✅ Verify "Welcome, Law Firm ABC" message

2. **View Assigned Cases**
   - ✅ Verify case list displays:
     - Case number
     - Plaintiff & defendant names
     - Status (intake/assigned/in_progress/completed)
     - Service count
   - ✅ Verify only this client's cases shown (data filtering)

3. **Click on Case**
   - Click any case to view details
   - ✅ Verify case information displays
   - ✅ Verify service attempt history shows

4. **Download Affidavit**
   - If case has successful service, click "Affidavit" button
   - ✅ Verify PDF downloads
   - ✅ Verify content is correct

---

### Workflow 6: Real-Time Server Tracking

**Objective**: Test live location monitoring dashboard

**Steps**:

1. **Login as Admin**
   - Navigate to **Server Tracking** tab
   - ✅ Verify tracking dashboard loads

2. **View Active Servers**
   - ✅ Verify list of active process servers displayed
   - Each server should show:
     - Name
     - Current case (if assigned)
     - Last location update

3. **Select Server**
   - Click on a server in the list
   - ✅ Verify details panel shows:
     - Server email
     - Last update timestamp
     - GPS coordinates (latitude/longitude)
     - Current case assignment

4. **Map Integration** (Future/Production)
   - ✅ Placeholder shows "Map integration required"
   - Production implementation would show live markers

---

### Workflow 7: Audit Trail Logging

**Objective**: Test compliance audit logging

**Steps**:

1. **Login as Admin**
   - Navigate to **Audit Logs** tab
   - ✅ Verify audit trail loads

2. **View Audit Events**
   - ✅ Verify events list shows recent actions:
     - case_created
     - affidavit_generated
     - invoice_created
     - attempt_recorded
   - Each event should show:
     - Action type (human-readable)
     - Entity (case/invoice/attempt)
     - Timestamp
     - User who performed action

3. **Filter by Action**
   - Click filter buttons (e.g., "Case Completed")
   - ✅ Verify list filters to show only matching events
   - ✅ Verify event counts displayed

4. **View Change Details**
   - Click "Changes" link on an event
   - ✅ Verify JSON diff shows what changed
   - ✅ Verify complete audit trail for compliance

---

## Validation Checklist

### Authentication & Authorization

- [ ] Can login with admin account
- [ ] Can login with server account  
- [ ] Can login with client account
- [ ] Admin sees full dashboard with all tabs
- [ ] Server sees only appropriate UI elements
- [ ] Client portal is accessible at /client
- [ ] Unauthorized access is blocked (test with modified URLs)

### Case Management

- [ ] Can create new case
- [ ] OCR document upload works (processes and extracts data)
- [ ] Can manually edit extracted case data
- [ ] Case appears in case list immediately after creation
- [ ] Can view case details
- [ ] Case status changes are reflected correctly
- [ ] Multiple cases can be created
- [ ] Cases filter/sort correctly in list

### Document Processing

- [ ] Supports JPEG, PNG, WebP image uploads
- [ ] Supports PDF file uploads
- [ ] Regex extraction finds relevant legal fields
- [ ] Extracted data displays in form
- [ ] Can download original document from case

### Service Attempts (Manual Testing)

- [ ] Service attempt data structure is correct
- [ ] Successful attempts show in case details
- [ ] Failed attempts show with reason
- [ ] GPS location data is captured
- [ ] Photos/evidence attached to attempts

### PDF Affidavit Generation

- [ ] PDF generated with correct case data
- [ ] Professional legal formatting applied
- [ ] All required fields populated
- [ ] Download works and file is readable
- [ ] Multiple affidavits can be generated for different cases

### Invoicing

- [ ] Invoices created with correct amounts ($150 default)
- [ ] Invoice numbers follow format: INV-YYYYMMDD-XXXXX
- [ ] Due date defaults to 30 days
- [ ] Invoice list displays all invoices
- [ ] Can mark invoice as paid
- [ ] Status changes reflected immediately
- [ ] Multiple invoices can be created

### Server Tracking

- [ ] Server Tracking tab accessible
- [ ] Active servers list displays
- [ ] Can select server to view details
- [ ] GPS coordinates shown with correct format
- [ ] Last update timestamp shows "X minutes ago"
- [ ] Current case assignment shows if applicable

### Audit Trail

- [ ] Audit Logs tab accessible
- [ ] Events logged for case creation
- [ ] Events logged for affidavit generation
- [ ] Events logged for invoicing
- [ ] Can filter by action type
- [ ] Can view change details (JSON diff)
- [ ] Timestamps are correct and recent

### Build & Performance

- [ ] Application builds without errors
- [ ] No TypeScript errors in console
- [ ] No runtime errors in browser console
- [ ] Pages load within 2 seconds
- [ ] Forms submit without lag
- [ ] PDF generation completes in <5 seconds

### Security

- [ ] Cannot access other agency's data
- [ ] Cannot access other user's cases
- [ ] Session persists until logout
- [ ] Logout clears session properly
- [ ] Protected endpoints return 401/403 when unauthorized
- [ ] Passwords not displayed in console or network tab

---

## Troubleshooting

### Common Issues

#### Issue: "supabaseUrl is required" error

**Solution**:
- Verify `NEXT_PUBLIC_SUPABASE_URL` is set in `.env.local`
- Verify value is correct (e.g., `https://xxxxx.supabase.co`)
- Restart dev server: `npm run dev`

#### Issue: Login fails with "Invalid credentials"

**Solution**:
- Verify test account exists in Supabase Auth
- Run `node setup-test-data.js` to create test accounts
- Check that email is verified (should auto-verify in dev)
- Verify password matches exactly (case-sensitive)

#### Issue: OCR returns placeholder data

**Solution**:
- This is expected in development mode
- Test endpoint at `/api/ocr/process-document`
- For production, implement actual Tesseract.js or Google Vision API
- See inline comments in `app/api/ocr/process-document/route.ts`

#### Issue: Invoice PDF doesn't download

**Solution**:
- Verify service attempt status is "successful"
- Check browser console for errors
- Verify React PDF library is installed: `npm install @react-pdf/renderer`
- Check that case data is complete (plaintiff, defendant, etc.)

#### Issue: Database connection fails

**Solution**:
- Verify Supabase project is active
- Check `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Verify RLS policies allow operations (check Supabase Logs)
- Ensure test account belongs to an agency
- Run schema setup again to verify tables exist

#### Issue: Build fails with TypeScript errors

**Solution**:
- Run: `npm run build` to see full errors
- Check that all imports are correct
- Verify environment variables are set
- Delete `.next` folder and rebuild: `rm -rf .next && npm run build`

---

## Testing in Production

### Before Going Live

1. ✅ All features tested with real Supabase project
2. ✅ Stripe API keys set to production keys
3. ✅ Email notifications configured
4. ✅ Error logging and monitoring enabled
5. ✅ Security audit completed
6. ✅ Performance testing completed
7. ✅ Database backups configured
8. ✅ User documentation reviewed

### Production Test Script

```bash
# Set production environment
export NODE_ENV=production
export ENVIRONMENT=production

# Build for production
npm run build

# Start production server
npm start

# Test critical workflows with real data
```

---

## Further Reading

- [Supabase Documentation](https://supabase.com/docs)
- [Next.js Testing Guide](https://nextjs.org/docs/testing)
- [Stripe Testing Guide](https://stripe.com/docs/testing)
- [React PDF Rendering](https://react-pdf.org/)

---

**Last Updated**: March 23, 2026
**Platform Version**: 1.0.0-beta
**Status**: Ready for Beta Testing
