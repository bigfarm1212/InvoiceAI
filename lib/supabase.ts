import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export interface Database {
  public: {
    Tables: {
      invoices: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          invoice_number: string
          invoice_date: string
          due_date: string
          sender_name: string
          sender_address: string
          sender_email: string | null
          sender_phone: string | null
          client_name: string
          client_address: string
          client_email: string | null
          items: any[]
          subtotal: number
          tax_rate: number
          tax_amount: number
          discount: number
          total: number
          currency: string
          notes: string | null
          payment_terms: string | null
          template: string | null
          branding: any | null
          status: 'draft' | 'sent' | 'paid' | 'overdue'
          user_id: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          invoice_number: string
          invoice_date: string
          due_date: string
          sender_name: string
          sender_address: string
          sender_email?: string | null
          sender_phone?: string | null
          client_name: string
          client_address: string
          client_email?: string | null
          items: any[]
          subtotal: number
          tax_rate: number
          tax_amount: number
          discount: number
          total: number
          currency: string
          notes?: string | null
          payment_terms?: string | null
          template?: string | null
          branding?: any | null
          status?: 'draft' | 'sent' | 'paid' | 'overdue'
          user_id?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          invoice_number?: string
          invoice_date?: string
          due_date?: string
          sender_name?: string
          sender_address?: string
          sender_email?: string | null
          sender_phone?: string | null
          client_name?: string
          client_address?: string
          client_email?: string | null
          items?: any[]
          subtotal?: number
          tax_rate?: number
          tax_amount?: number
          discount?: number
          total?: number
          currency?: string
          notes?: string | null
          payment_terms?: string | null
          template?: string | null
          branding?: any | null
          status?: 'draft' | 'sent' | 'paid' | 'overdue'
          user_id?: string | null
        }
      }
      user_settings: {
        Row: {
          id: string
          user_id: string
          created_at: string
          updated_at: string
          company_name: string
          company_address: string | null
          company_email: string | null
          company_phone: string | null
          vat_number: string | null
          tax_id: string | null
          website: string | null
          bank_name: string | null
          bank_account: string | null
          bank_swift: string | null
          default_tax_rate: number | null
        }
        Insert: {
          id?: string
          user_id: string
          created_at?: string
          updated_at?: string
          company_name: string
          company_address?: string | null
          company_email?: string | null
          company_phone?: string | null
          vat_number?: string | null
          tax_id?: string | null
          website?: string | null
          bank_name?: string | null
          bank_account?: string | null
          bank_swift?: string | null
          default_tax_rate?: number | null
        }
        Update: {
          id?: string
          user_id?: string
          created_at?: string
          updated_at?: string
          company_name?: string
          company_address?: string | null
          company_email?: string | null
          company_phone?: string | null
          vat_number?: string | null
          tax_id?: string | null
          website?: string | null
          bank_name?: string | null
          bank_account?: string | null
          bank_swift?: string | null
          default_tax_rate?: number | null
        }
      }
    }
  }
}
