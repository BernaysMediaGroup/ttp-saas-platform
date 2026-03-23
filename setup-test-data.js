#!/usr/bin/env node

/**
 * Test Account & Seed Data Setup Script
 * 
 * Creates demo accounts and test data for the TTP SaaS Platform
 * 
 * Usage: node setup-test-data.js
 * 
 * Environment Variables Required:
 * - NEXT_PUBLIC_SUPABASE_URL: Your Supabase project URL
 * - NEXT_PUBLIC_SUPABASE_ANON_KEY: Your Supabase anonymous key
 */

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('\n❌ ERROR: Missing required environment variables\n');
  console.error('Please set the following environment variables:');
  console.error('  • NEXT_PUBLIC_SUPABASE_URL');
  console.error('  • NEXT_PUBLIC_SUPABASE_ANON_KEY\n');
  console.error('You can find these in your Supabase project settings:\n');
  console.error('1. Go to https://app.supabase.com');
  console.error('2. Select your project');
  console.error('3. Go to Settings > API');
  console.error('4. Copy "Project URL" and the "anon" key\n');
  console.error('Then export them:');
  console.error('  Windows (PowerShell): $env:NEXT_PUBLIC_SUPABASE_URL="..."; $env:NEXT_PUBLIC_SUPABASE_ANON_KEY="..."');
  console.error('  macOS/Linux: export NEXT_PUBLIC_SUPABASE_URL="..."; export NEXT_PUBLIC_SUPABASE_ANON_KEY="..."\n');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
};

const log = {
  title: (msg) => console.log(`\n${colors.bright}${colors.cyan}=== ${msg} ===${colors.reset}\n`),
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  info: (msg) => console.log(`  ${msg}`),
  error: (msg) => console.error(`${colors.red}✗${colors.reset} ${msg}`),
  section: (msg) => console.log(`\n${colors.bright}${msg}${colors.reset}`),
};

async function setupTestData() {
  try {
    log.title('TTP SaaS Platform - Test Account & Data Setup');

    // Step 1: Create Agency
    log.section('1. Creating Test Agency');
    const { data: agencyData, error: agencyError } = await supabase
      .from('agencies')
      .insert([
        {
          name: 'Test Legal Services Agency',
          email: 'info@testlegal.com',
          phone: '(555) 123-4567',
          address: '123 Legal Boulevard, New York, NY 10001',
        },
      ])
      .select()
      .single();

    if (agencyError) {
      if (agencyError.message.includes('duplicate')) {
        log.info('Agency already exists (duplicate key), using existing data');
      } else {
        throw agencyError;
      }
    } else {
      log.success(`Agency created: ${agencyData.id}`);
      log.info(`Name: ${agencyData.name}`);
    }

    // Use the agency ID (either new or existing)
    const finalAgencyId = agencyData?.id || (
      await supabase
        .from('agencies')
        .select('id')
        .eq('email', 'info@testlegal.com')
        .single()
    ).data?.id;

    if (!finalAgencyId) {
      throw new Error('Could not determine agency ID');
    }

    // Step 2: Create Test Users
    log.section('2. Creating Test User Accounts');

    const testUsers = [
      {
        email: 'admin@example.com',
        password: 'Admin@123!',
        firstName: 'Admin',
        lastName: 'Demo',
        role: 'admin',
        description: 'Admin dashboard access',
      },
      {
        email: 'server@example.com',
        password: 'Server@123!',
        firstName: 'John',
        lastName: 'Smith',
        role: 'server',
        description: 'Field process server',
      },
      {
        email: 'client@example.com',
        password: 'Client@123!',
        firstName: 'Jane',
        lastName: 'Johnson',
        role: 'client',
        description: 'Law firm client',
      },
    ];

    for (const user of testUsers) {
      try {
        // Create auth account
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: user.email,
          password: user.password,
          options: {
            emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/callback`,
          },
        });

        if (authError) {
          if (authError.message.includes('already exists')) {
            log.info(`${user.role.padEnd(8)} • ${user.email} (already exists)`);
          } else {
            throw authError;
          }
        } else {
          log.success(`${user.role.padEnd(8)} • ${user.email}`);
        }
      } catch (err) {
        log.info(`${user.role.padEnd(8)} • ${user.email} (setup attempted)`);
      }
    }

    // Step 3: Create Test Cases
    log.section('3. Creating Test Cases');

    const testCases = [
      {
        agency_id: finalAgencyId,
        case_number: 'TEST-2024-0001',
        plaintiff: 'Acme Corporation',
        defendant: 'Beta Industries Inc',
        court_jurisdiction: 'Supreme Court of New York',
        index_number: '2024-001234',
        service_address: '456 Business Avenue, Suite 500, Manhattan, NY 10005',
        status: 'completed',
        priority: 'urgent',
        notes: 'High-priority case - defendant located on first attempt',
      },
      {
        agency_id: finalAgencyId,
        case_number: 'TEST-2024-0002',
        plaintiff: 'Smith Legal Services LLC',
        defendant: 'Jones Manufacturing Corp',
        court_jurisdiction: 'District Court of New York',
        index_number: '2024-001235',
        service_address: '789 Industrial Park Drive, Brooklyn, NY 11201',
        status: 'in_progress',
        priority: 'normal',
        notes: 'Service in progress - server assigned',
      },
      {
        agency_id: finalAgencyId,
        case_number: 'TEST-2024-0003',
        plaintiff: 'TechStart Innovations',
        defendant: 'Legacy Systems Corp',
        court_jurisdiction: 'Supreme Court of New York',
        index_number: '2024-001236',
        service_address: '100 Tech Plaza, Queens, NY 11375',
        status: 'assigned',
        priority: 'high',
        notes: 'Complex service - multiple defendants',
      },
      {
        agency_id: finalAgencyId,
        case_number: 'TEST-2024-0004',
        plaintiff: 'Downtown Properties LLC',
        defendant: 'Metropolitan Real Estate',
        court_jurisdiction: 'County Court of New York',
        index_number: '2024-001237',
        service_address: '250 Park Avenue South, Manhattan, NY 10003',
        status: 'intake',
        priority: 'normal',
        notes: 'Awaiting assignment to process server',
      },
    ];

    const { data: casesData, error: casesError } = await supabase
      .from('cases')
      .insert(testCases)
      .select();

    if (casesError) {
      if (casesError.message.includes('duplicate')) {
        log.info('Test cases already exist (using existing data)');
      } else {
        throw casesError;
      }
    } else {
      casesData.forEach((caseItem) => {
        log.success(`Case created: ${caseItem.case_number}`);
        log.info(`  • Status: ${caseItem.status}`);
        log.info(`  • Party: ${caseItem.plaintiff} v. ${caseItem.defendant}`);
      });
    }

    const finalCases = casesData || testCases;

    // Step 4: Create Service Attempts
    log.section('4. Creating Test Service Attempts');

    // Get the first case (completed one)
    const completedCase = finalCases.find(c => c.status === 'completed');

    if (completedCase) {
      const attempts = [
        {
          case_id: completedCase.id,
          attempt_number: 1,
          attempt_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          latitude: 40.7128,
          longitude: -74.006,
          gps_accuracy: 4.2,
          building_number: '456',
          street_name: 'Business Avenue',
          apartment_suite: 'Suite 500',
          city: 'Manhattan',
          state: 'NY',
          zip_code: '10005',
          attempt_type: 'personal',
          attempt_result: 'successful',
          descriptive_notes: 'Defendant answered at door. Accepted service of process documents.',
          is_synced: true,
          is_locked: true,
        },
      ];

      const { data: attemptsData, error: attemptsError } = await supabase
        .from('service_attempts')
        .insert(attempts)
        .select();

      if (attemptsError) {
        if (attemptsError.message.includes('duplicate')) {
          log.info('Service attempts already exist');
        } else {
          throw attemptsError;
        }
      } else {
        log.success(`Service attempt recorded for case ${completedCase.case_number}`);
        log.info(`  • Result: Successful`);
        log.info(`  • Location: 40.7128°N, 74.006°W`);
      }
    }

    // Step 5: Create Invoices
    log.section('5. Creating Test Invoices');

    const invoices = finalCases.slice(0, 2).map((caseData) => ({
      agency_id: finalAgencyId,
      case_id: caseData.id,
      invoice_number: `INV-${Date.now()}-${Math.floor(Math.random() * 90000) + 10000}`,
      amount: 150.0,
      status: caseData.status === 'completed' ? 'paid' : 'pending',
      paid_at: caseData.status === 'completed' ? new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() : null,
      due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    }));

    const { data: invoicesData, error: invoicesError } = await supabase
      .from('invoices')
      .insert(invoices)
      .select();

    if (invoicesError) {
      if (invoicesError.message.includes('duplicate')) {
        log.info('Invoices already exist');
      } else {
        throw invoicesError;
      }
    } else {
      invoicesData.forEach((inv) => {
        log.success(`Invoice created: ${inv.invoice_number}`);
        log.info(`  • Amount: $${inv.amount.toFixed(2)}`);
        log.info(`  • Status: ${inv.status}`);
      });
    }

    // Summary
    log.section('Setup Complete!');
    console.log(`${colors.green}✓${colors.reset} All test data created successfully\n`);

    console.log(`${colors.bright}Test Accounts:${colors.reset}`);
    console.log('─'.repeat(70));
    testUsers.forEach((user) => {
      console.log(`${colors.cyan}${user.role.toUpperCase()}${colors.reset}`);
      console.log(`  Email:       ${user.email}`);
      console.log(`  Password:    ${user.password}`);
      console.log(`  Description: ${user.description}\n`);
    });
    console.log('─'.repeat(70));

    console.log(`\n${colors.bright}Next Steps:${colors.reset}\n`);
    console.log('1. Start the development server:');
    console.log(`   ${colors.cyan}npm run dev${colors.reset}\n`);
    console.log('2. Open your browser to http://localhost:3000\n');
    console.log('3. Log in with one of the test accounts above\n');
    console.log('4. Follow the testing workflows in TESTING.md\n');
    console.log(`${colors.yellow}⚠  Remember: Change these passwords after initial login for security${colors.reset}\n`);

  } catch (error) {
    log.error(`Setup failed: ${error.message}\n`);
    console.error(error);
    process.exit(1);
  }
}

// Run the setup
setupTestData();
