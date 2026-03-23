#!/bin/bash
# Test Account Setup Script for TTP SaaS Platform
# 
# This script creates test accounts and seed data for development/testing.
# Requires: Supabase project with auth configured
#
# Usage: ./setup-test-data.sh
#
# Test Accounts Created:
# - Admin: admin@example.com / admin123
# - Process Server: server@example.com / server123
# - Client (Law Firm): client@example.com / client123

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}=== TTP SaaS Platform - Test Account Setup ===${NC}\n"

# Check environment variables
if [ -z "$SUPABASE_URL" ] || [ -z "$SUPABASE_ANON_KEY" ]; then
    echo -e "${RED}Error: Missing environment variables${NC}"
    echo "Please set: SUPABASE_URL and SUPABASE_ANON_KEY"
    echo ""
    echo "Get these from your Supabase project settings:"
    echo "1. Go to Supabase Dashboard > Project Settings > API"
    echo "2. Copy the 'Project URL' and 'anon' key"
    echo "3. Export as environment variables:"
    echo "   export SUPABASE_URL='your-project-url'"
    echo "   export SUPABASE_ANON_KEY='your-anon-key'"
    exit 1
fi

# Source the Node.js setup helper
cat > /tmp/setup-test-data.js << 'EOF'
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function setupTestData() {
  console.log('Processing test setup...\n');

  try {
    // Test 1: Create test agency
    console.log('1. Creating test agency...');
    const { data: agencyData, error: agencyError } = await supabase
      .from('agencies')
      .insert([
        {
          name: 'Test Legal Services Agency',
          email: 'info@testlegal.com',
          phone: '555-0100',
          address: '123 Legal Street, New York, NY 10001',
        },
      ])
      .select()
      .single();

    if (agencyError) throw agencyError;
    console.log(`   ✓ Agency created: ${agencyData.id}\n`);

    // Test 2: Create test users with different roles
    console.log('2. Creating test user accounts...');
    
    const testUsers = [
      {
        email: 'admin@example.com',
        password: 'Admin@123!',
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin',
      },
      {
        email: 'server@example.com',
        password: 'Server@123!',
        firstName: 'John',
        lastName: 'Smith',
        role: 'server',
      },
      {
        email: 'client@example.com',
        password: 'Client@123!',
        firstName: 'Jane',
        lastName: 'Johnson',
        role: 'client',
      },
    ];

    for (const user of testUsers) {
      // Register with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: user.email,
        password: user.password,
        options: {
          emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
        },
      });

      if (authError && !authError.message.includes('already exists')) {
        throw authError;
      }

      console.log(`   ✓ Created ${user.role}: ${user.email}`);
    }

    console.log('');
    
    // Test 3: Create test cases
    console.log('3. Creating test cases...');
    const testCases = [
      {
        agency_id: agencyData.id,
        case_number: 'TEST-2024-001',
        plaintiff: 'Acme Corp',
        defendant: 'Beta Inc',
        court_jurisdiction: 'Supreme Court of NY',
        index_number: '12345/2024',
        service_address: '456 Business Ave, Manhattan, NY 10005',
        status: 'intake',
        priority: 'high',
      },
      {
        agency_id: agencyData.id,
        case_number: 'TEST-2024-002',
        plaintiff: 'Smith Legal Services',
        defendant: 'Jones Manufacturing',
        court_jurisdiction: 'District Court of NY',
        index_number: '12346/2024',
        service_address: '789 Industrial Park, Brooklyn, NY 11201',
        status: 'assigned',
        priority: 'normal',
      },
      {
        agency_id: agencyData.id,
        case_number: 'TEST-2024-003',
        plaintiff: 'Tech Startup LLC',
        defendant: 'Legacy Corp',
        court_jurisdiction: 'Supreme Court of NY',
        index_number: '12347/2024',
        service_address: '100 Tech Plaza, Queens, NY 11375',
        status: 'in_progress',
        priority: 'urgent',
      },
    ];

    const { data: casesData, error: casesError } = await supabase
      .from('cases')
      .insert(testCases)
      .select();

    if (casesError) throw casesError;
    console.log(`   ✓ Created ${casesData.length} test cases\n`);

    // Test 4: Create test service attempts
    console.log('4. Creating test service attempts...');
    if (casesData.length > 0) {
      const attempt = {
        case_id: casesData[0].id,
        attempt_number: 1,
        attempt_date: new Date().toISOString(),
        latitude: 40.7128,
        longitude: -74.0060,
        gps_accuracy: 5.5,
        building_number: '456',
        street_name: 'Business Avenue',
        apartment_suite: 'Suite 100',
        city: 'Manhattan',
        state: 'NY',
        zip_code: '10005',
        attempt_type: 'personal',
        attempt_result: 'successful',
        descriptive_notes: 'Defendant answered door and accepted service',
      };

      const { error: attemptError } = await supabase
        .from('service_attempts')
        .insert([attempt]);

      if (attemptError) throw attemptError;
      console.log('   ✓ Created test service attempt\n');
    }

    // Test 5: Create test invoices
    console.log('5. Creating test invoices...');
    if (casesData.length > 0) {
      const invoices = casesData.slice(0, 2).map((caseData) => ({
        agency_id: agencyData.id,
        case_id: caseData.id,
        invoice_number: `INV-${Date.now()}-${Math.random().toString().slice(2, 7)}`,
        amount: 150.00,
        status: 'pending',
        due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      }));

      const { error: invoiceError } = await supabase
        .from('invoices')
        .insert(invoices);

      if (invoiceError) throw invoiceError;
      console.log(`   ✓ Created ${invoices.length} test invoices\n`);
    }

    console.log('═'.repeat(50));
    console.log('\n✅ TEST DATA SETUP COMPLETE\n');
    console.log('Test Accounts Created:');
    console.log('─'.repeat(50));
    testUsers.forEach(user => {
      console.log(`${user.role.toUpperCase()}: ${user.email} / ${user.password}`);
    });
    console.log('─'.repeat(50));
    console.log('\nNext Steps:');
    console.log('1. Start the development server: npm run dev');
    console.log('2. Navigate to http://localhost:3000');
    console.log('3. Log in with one of the test accounts above');
    console.log('4. Follow the Testing Workflow section in TESTING.md');
    console.log('\nNote: Change passwords after initial login for security.\n');

  } catch (error) {
    console.error('\n❌ Error setting up test data:', error.message);
    process.exit(1);
  }
}

// Run the setup
setupTestData();
EOF

echo -e "${YELLOW}Setting up test data in Supabase...${NC}\n"

# Run the Node.js script
if command -v node &> /dev/null; then
    node /tmp/setup-test-data.js
else
    echo -e "${RED}Error: Node.js is not installed${NC}"
    exit 1
fi

# Cleanup
rm -f /tmp/setup-test-data.js

echo ""
echo -e "${GREEN}Setup script completed successfully!${NC}\n"
