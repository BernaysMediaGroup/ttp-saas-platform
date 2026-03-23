-- Database Schema for Legal Process Serving SaaS Platform
-- Supabase PostgreSQL

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Agencies table (B2B clients - process serving agencies)
CREATE TABLE agencies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    address TEXT,
    phone VARCHAR(20),
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Users table (Admins, Servers, Clients)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agency_id UUID REFERENCES agencies(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'server', 'client')),
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Cases table
CREATE TABLE cases (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agency_id UUID REFERENCES agencies(id) ON DELETE CASCADE,
    client_id UUID REFERENCES users(id) ON DELETE SET NULL, -- law firm client
    case_number VARCHAR(100) UNIQUE NOT NULL,
    plaintiff VARCHAR(255),
    defendant VARCHAR(255),
    court_jurisdiction VARCHAR(255),
    index_number VARCHAR(100),
    service_address TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'intake' CHECK (status IN ('intake', 'assigned', 'in_progress', 'completed', 'cancelled')),
    assigned_server_id UUID REFERENCES users(id) ON DELETE SET NULL,
    priority VARCHAR(20) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    notes TEXT,
    ai_extracted_data JSONB, -- for AI OCR extracted fields
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Service Attempts table
CREATE TABLE service_attempts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    case_id UUID REFERENCES cases(id) ON DELETE CASCADE,
    server_id UUID REFERENCES users(id) ON DELETE SET NULL,
    attempt_number INTEGER NOT NULL,
    attempt_date TIMESTAMP WITH TIME ZONE NOT NULL,
    -- Safe-Lock GPS & Photo data (tamper-proof once synced)
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    gps_accuracy DECIMAL(5, 2), -- in meters
    photo_url TEXT, -- Supabase storage URL
    -- Compliant Data Entry
    building_number VARCHAR(50),
    street_name VARCHAR(255),
    apartment_suite VARCHAR(100),
    city VARCHAR(100),
    state VARCHAR(50),
    zip_code VARCHAR(20),
    -- Demographic Capture
    perceived_race VARCHAR(50) CHECK (perceived_race IN ('White', 'Black', 'Asian', 'Hispanic', 'Native American', 'Other')),
    perceived_ethnicity VARCHAR(50),
    sex VARCHAR(20) CHECK (sex IN ('Male', 'Female', 'Non-binary', 'Unknown')),
    hair_color VARCHAR(50),
    approximate_age INTEGER CHECK (approximate_age >= 0 AND approximate_age <= 120),
    height_inches INTEGER CHECK (height_inches >= 0 AND height_inches <= 120),
    weight_pounds INTEGER CHECK (weight_pounds >= 0 AND weight_pounds <= 1000),
    door_description TEXT, -- wall/floor color, etc.
    -- Attempt details
    attempt_type VARCHAR(50) CHECK (attempt_type IN ('personal', 'substitute', 'abode', 'mailbox', 'posting', 'other')),
    attempt_result VARCHAR(50) CHECK (attempt_result IN ('successful', 'unsuccessful', 'rescheduled')),
    descriptive_notes TEXT,
    -- Sync status
    is_synced BOOLEAN DEFAULT FALSE,
    synced_at TIMESTAMP WITH TIME ZONE,
    -- Tamper-proof: once synced, core fields locked
    is_locked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Amendments table for corrections to locked records
CREATE TABLE service_attempt_amendments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    original_attempt_id UUID REFERENCES service_attempts(id) ON DELETE CASCADE,
    amendment_reason TEXT NOT NULL,
    amended_fields JSONB NOT NULL, -- what was changed
    amended_by UUID REFERENCES users(id) ON DELETE SET NULL,
    amended_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Affidavits table
CREATE TABLE affidavits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    case_id UUID REFERENCES cases(id) ON DELETE CASCADE,
    service_attempt_id UUID REFERENCES service_attempts(id) ON DELETE SET NULL,
    pdf_url TEXT NOT NULL, -- Supabase storage URL
    template_used VARCHAR(100),
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    signed_at TIMESTAMP WITH TIME ZONE,
    signed_by UUID REFERENCES users(id) ON DELETE SET NULL
);

-- Invoices table
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agency_id UUID REFERENCES agencies(id) ON DELETE CASCADE,
    client_id UUID REFERENCES users(id) ON DELETE SET NULL,
    case_id UUID REFERENCES cases(id) ON DELETE SET NULL,
    invoice_number VARCHAR(100) UNIQUE NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue', 'cancelled')),
    stripe_payment_intent_id VARCHAR(255),
    due_date DATE,
    paid_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Invoice items (for detailed billing)
CREATE TABLE invoice_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_id UUID REFERENCES invoices(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    quantity INTEGER DEFAULT 1,
    unit_price DECIMAL(10, 2) NOT NULL,
    total DECIMAL(10, 2) NOT NULL
);

-- Audit logs table (for compliance and tamper detection)
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(50) NOT NULL CHECK (action IN (
        'case_created', 'case_updated', 'case_completed',
        'attempt_recorded', 'attempt_synced',
        'affidavit_generated', 'affidavit_signed',
        'invoice_created', 'invoice_paid',
        'document_uploaded', 'document_processed',
        'user_login', 'user_logout', 'permission_change'
    )),
    entity_type VARCHAR(50) NOT NULL,
    entity_id VARCHAR(255) NOT NULL,
    changes JSONB, -- JSON diff of what changed
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    INDEX idx_audit_logs_user_id ON audit_logs(user_id),
    INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id),
    INDEX idx_audit_logs_action ON audit_logs(action),
    INDEX idx_audit_logs_created_at ON audit_logs(created_at)
);

-- Indexes for performance
CREATE INDEX idx_cases_agency_id ON cases(agency_id);
CREATE INDEX idx_cases_status ON cases(status);
CREATE INDEX idx_service_attempts_case_id ON service_attempts(case_id);
CREATE INDEX idx_service_attempts_server_id ON service_attempts(server_id);
CREATE INDEX idx_service_attempts_synced ON service_attempts(is_synced);
CREATE INDEX idx_invoices_agency_id ON invoices(agency_id);
CREATE INDEX idx_invoices_status ON invoices(status);

-- Row Level Security (RLS) policies
ALTER TABLE agencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE affidavits ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Basic RLS policies (to be customized based on auth)
-- Example: Users can only see their agency's data
CREATE POLICY "Users can view own agency data" ON agencies FOR SELECT USING (auth.uid() IN (SELECT id FROM users WHERE agency_id = agencies.id));
-- More policies needed based on roles

-- Triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_agencies_updated_at BEFORE UPDATE ON agencies FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_cases_updated_at BEFORE UPDATE ON cases FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_service_attempts_updated_at BEFORE UPDATE ON service_attempts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_invoices_updated_at BEFORE UPDATE ON invoices FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();