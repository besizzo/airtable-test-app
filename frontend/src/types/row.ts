export interface Row {
  id: number
  first_name: string
  last_name: string
  email: string
  phone: string | null
  company: string | null
  job_title: string | null
  department: string | null
  address: string | null
  city: string | null
  state: string | null
  country: string | null
  postal_code: string | null
  status: string
  priority: string
  source: string | null
  deal_value: number | null
  last_contact_date: string | null
  created_at: string
  updated_at: string
  notes: string | null
}
