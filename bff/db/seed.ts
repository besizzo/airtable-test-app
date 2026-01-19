import { Pool } from 'pg'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const TOTAL_ROWS = 50000
const BATCH_SIZE = 1000

const statuses = ['lead', 'contacted', 'qualified', 'proposal', 'negotiation', 'closed_won', 'closed_lost']
const priorities = ['low', 'medium', 'high', 'urgent']
const sources = ['website', 'referral', 'cold_call', 'linkedin', 'trade_show', 'advertisement', 'email_campaign']
const departments = ['Sales', 'Marketing', 'Engineering', 'Finance', 'HR', 'Operations', 'Support', 'Legal']
const jobTitles = ['CEO', 'CTO', 'CFO', 'Manager', 'Director', 'VP', 'Engineer', 'Analyst', 'Consultant', 'Coordinator']

// Simple random data generators
const firstNames = ['James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda', 'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica', 'Thomas', 'Sarah', 'Charles', 'Karen', 'Daniel', 'Nancy', 'Matthew', 'Lisa', 'Anthony', 'Betty', 'Mark', 'Margaret', 'Donald', 'Sandra', 'Steven', 'Ashley', 'Paul', 'Kimberly', 'Andrew', 'Emily', 'Joshua', 'Donna', 'Kenneth', 'Michelle']
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson']
const companies = ['Acme Corp', 'TechFlow Inc', 'GlobalSoft', 'DataDrive', 'CloudNine', 'InnovateTech', 'BlueSky Systems', 'NextGen Solutions', 'PrimeWare', 'CoreLogic', 'Synergy Labs', 'Vertex Digital', 'Quantum Dynamics', 'Apex Industries', 'Pinnacle Group', 'Summit Enterprises', 'Horizon Tech', 'Atlas Solutions', 'Fusion Systems', 'Catalyst Corp']
const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose', 'Austin', 'Jacksonville', 'Fort Worth', 'Columbus', 'Charlotte', 'Seattle', 'Denver', 'Boston', 'Portland', 'Miami']
const states = ['NY', 'CA', 'IL', 'TX', 'AZ', 'PA', 'FL', 'OH', 'NC', 'WA', 'CO', 'MA', 'OR', 'GA', 'MI', 'NV', 'NJ', 'VA', 'TN', 'MN']
const countries = ['USA', 'Canada', 'UK', 'Germany', 'France', 'Australia', 'Japan', 'Brazil', 'Mexico', 'India']
const streetNames = ['Main St', 'Oak Ave', 'Maple Dr', 'Cedar Ln', 'Pine Rd', 'Elm St', 'Park Ave', 'Lake Dr', 'Hill Rd', 'River Blvd']

function random<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()))
}

function generateRow(index: number) {
  const firstName = random(firstNames)
  const lastName = random(lastNames)
  const company = random(companies)
  const domain = company.toLowerCase().replace(/\s+/g, '') + '.com'

  return {
    first_name: firstName,
    last_name: lastName,
    email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${index}@${domain}`,
    phone: `+1-${randomInt(200, 999)}-${randomInt(100, 999)}-${randomInt(1000, 9999)}`,
    company: company,
    job_title: random(jobTitles),
    department: random(departments),
    address: `${randomInt(100, 9999)} ${random(streetNames)}`,
    city: random(cities),
    state: random(states),
    country: random(countries),
    postal_code: String(randomInt(10000, 99999)),
    status: random(statuses),
    priority: random(priorities),
    source: random(sources),
    deal_value: Math.random() > 0.3 ? randomInt(1000, 500000) : null,
    last_contact_date: Math.random() > 0.2 ? randomDate(new Date('2023-01-01'), new Date()).toISOString().split('T')[0] : null,
    notes: Math.random() > 0.5 ? `Notes for contact ${index}` : null
  }
}

async function seed() {
  const pool = new Pool({
    host: process.env.PGHOST || 'localhost',
    port: parseInt(process.env.PGPORT || '5432'),
    user: process.env.PGUSER || 'airtable',
    password: process.env.PGPASSWORD || 'airtable',
    database: process.env.PGDATABASE || 'airtable'
  })

  const client = await pool.connect()

  try {
    console.log('Running schema...')
    const schema = readFileSync(join(__dirname, 'schema.sql'), 'utf-8')
    await client.query(schema)
    console.log('Schema applied successfully')

    // Check if data already exists
    const countResult = await client.query('SELECT COUNT(*) FROM rows')
    const existingCount = parseInt(countResult.rows[0].count)

    if (existingCount >= TOTAL_ROWS) {
      console.log(`Database already has ${existingCount} rows. Skipping seed.`)
      return
    }

    if (existingCount > 0) {
      console.log(`Clearing ${existingCount} existing rows...`)
      await client.query('TRUNCATE rows RESTART IDENTITY')
    }

    console.log(`Seeding ${TOTAL_ROWS} rows...`)
    const startTime = Date.now()

    for (let batch = 0; batch < TOTAL_ROWS / BATCH_SIZE; batch++) {
      const values: unknown[] = []
      const placeholders: string[] = []

      for (let i = 0; i < BATCH_SIZE; i++) {
        const rowIndex = batch * BATCH_SIZE + i
        const row = generateRow(rowIndex)
        const offset = i * 18
        placeholders.push(
          `($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4}, $${offset + 5}, $${offset + 6}, $${offset + 7}, $${offset + 8}, $${offset + 9}, $${offset + 10}, $${offset + 11}, $${offset + 12}, $${offset + 13}, $${offset + 14}, $${offset + 15}, $${offset + 16}, $${offset + 17}, $${offset + 18})`
        )
        values.push(
          row.first_name,
          row.last_name,
          row.email,
          row.phone,
          row.company,
          row.job_title,
          row.department,
          row.address,
          row.city,
          row.state,
          row.country,
          row.postal_code,
          row.status,
          row.priority,
          row.source,
          row.deal_value,
          row.last_contact_date,
          row.notes
        )
      }

      await client.query(
        `INSERT INTO rows (first_name, last_name, email, phone, company, job_title, department, address, city, state, country, postal_code, status, priority, source, deal_value, last_contact_date, notes)
         VALUES ${placeholders.join(', ')}`,
        values
      )

      const progress = ((batch + 1) * BATCH_SIZE / TOTAL_ROWS * 100).toFixed(1)
      process.stdout.write(`\rProgress: ${progress}% (${(batch + 1) * BATCH_SIZE}/${TOTAL_ROWS})`)
    }

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(2)
    console.log(`\nSeeding complete! ${TOTAL_ROWS} rows inserted in ${elapsed}s`)

  } finally {
    client.release()
    await pool.end()
  }
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
