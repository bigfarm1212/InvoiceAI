export interface Client {
  id?: string
  created_at?: string
  updated_at?: string
  company_name: string
  contact_person: string
  email: string
  address: string
  phone?: string
  vat_number?: string
  bank_details?: string
  notes?: string
}

export interface ClientFormData {
  company_name: string
  contact_person: string
  email: string
  address: string
  phone?: string
  vat_number?: string
  bank_details?: string
  notes?: string
}
