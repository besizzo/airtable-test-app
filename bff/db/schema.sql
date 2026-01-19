-- CRM rows table with ~20 columns
CREATE TABLE IF NOT EXISTS rows (
  id SERIAL PRIMARY KEY,

  -- Contact info
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),

  -- Company info
  company VARCHAR(200),
  job_title VARCHAR(150),
  department VARCHAR(100),

  -- Address
  address VARCHAR(300),
  city VARCHAR(100),
  state VARCHAR(100),
  country VARCHAR(100),
  postal_code VARCHAR(20),

  -- CRM fields
  status VARCHAR(50) NOT NULL DEFAULT 'lead',
  priority VARCHAR(20) NOT NULL DEFAULT 'medium',
  source VARCHAR(100),
  deal_value NUMERIC(12, 2),

  -- Dates
  last_contact_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  -- Notes
  notes TEXT
);

-- Index for common queries
CREATE INDEX IF NOT EXISTS idx_rows_status ON rows(status);
CREATE INDEX IF NOT EXISTS idx_rows_email ON rows(email);
CREATE INDEX IF NOT EXISTS idx_rows_company ON rows(company);

-- Trigger function to notify on row changes
CREATE OR REPLACE FUNCTION notify_row_changes()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    PERFORM pg_notify('row_changes', json_build_object(
      'operation', 'INSERT',
      'id', NEW.id,
      'data', row_to_json(NEW)
    )::text);
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    NEW.updated_at = NOW();
    PERFORM pg_notify('row_changes', json_build_object(
      'operation', 'UPDATE',
      'id', NEW.id,
      'data', row_to_json(NEW)
    )::text);
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    PERFORM pg_notify('row_changes', json_build_object(
      'operation', 'DELETE',
      'id', OLD.id
    )::text);
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
DROP TRIGGER IF EXISTS row_changes_trigger ON rows;
CREATE TRIGGER row_changes_trigger
  AFTER INSERT OR UPDATE OR DELETE ON rows
  FOR EACH ROW
  EXECUTE FUNCTION notify_row_changes();
