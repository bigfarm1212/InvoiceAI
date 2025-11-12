export interface InvoiceItem {
  description: string
  quantity: number
  price: number
  amount: number
}

export type InvoiceTemplate = 'modern' | 'classic' | 'minimal' | 'professional'

export interface BrandingOptions {
  logoUrl?: string
  primaryColor: string
  secondaryColor: string
  fontFamily: string
  footerMessage?: string
}

export interface InvoiceData {
  invoiceNumber: string
  invoiceDate: string
  dueDate: string
  
  // Sender (your business)
  senderName: string
  senderAddress: string
  senderEmail?: string
  senderPhone?: string
  senderVatNumber?: string
  senderBankDetails?: string
  
  // Client
  clientName: string
  clientAddress: string
  clientEmail?: string
  clientPhone?: string
  clientVatNumber?: string
  clientBankDetails?: string
  clientContactPerson?: string
  
  // Items
  items: InvoiceItem[]
  
  // Totals
  subtotal: number
  taxRate: number
  taxAmount: number
  discount: number
  total: number
  
  // Additional
  currency: string
  notes?: string
  paymentTerms?: string
  
  // Branding & Template
  template?: InvoiceTemplate
  branding?: BrandingOptions
}

export interface AIResponse {
  invoiceData: InvoiceData
  rawResponse?: string
}
