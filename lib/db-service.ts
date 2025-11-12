import { supabase } from './supabase'
import { InvoiceData } from '@/types/invoice'

export interface SavedInvoice extends InvoiceData {
  id: string
  created_at: string
  updated_at: string
  status: 'draft' | 'sent' | 'paid' | 'overdue'
}

// Save a new invoice with retry logic for unique invoice numbers
export async function saveInvoice(invoiceData: InvoiceData, userId: string): Promise<SavedInvoice> {
  const maxRetries = 3
  let lastError: any = null
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      // On retry, regenerate the invoice number
      let invoiceNumber = invoiceData.invoiceNumber
      
      if (attempt > 0) {
        // Regenerate invoice number on retry
        const now = new Date()
        const dateStr = now.toISOString().split('T')[0].replace(/-/g, '') // YYYYMMDD
        
        const { data: todayInvoices } = await supabase
          .from('invoices')
          .select('invoice_number')
          .like('invoice_number', `INV-${dateStr}-%`)
          .order('created_at', { ascending: false })
          .limit(100)
        
        let counter = 1
        if (todayInvoices && todayInvoices.length > 0) {
          const counters = todayInvoices
            .map(inv => {
              const parts = inv.invoice_number.split('-')
              return parts.length === 3 ? parseInt(parts[2]) : 0
            })
            .filter(num => !isNaN(num))
          
          if (counters.length > 0) {
            counter = Math.max(...counters) + 1
          }
        }
        
        invoiceNumber = `INV-${dateStr}-${String(counter).padStart(3, '0')}`
        console.log(`Retry attempt ${attempt + 1}: Generated new invoice number ${invoiceNumber}`)
      }
      
      const { data, error } = await supabase
        .from('invoices')
        .insert({
          invoice_number: invoiceNumber,
          invoice_date: invoiceData.invoiceDate,
          due_date: invoiceData.dueDate,
          sender_name: invoiceData.senderName,
          sender_address: invoiceData.senderAddress,
          sender_email: invoiceData.senderEmail || null,
          sender_phone: invoiceData.senderPhone || null,
          sender_vat_number: invoiceData.senderVatNumber || null,
          sender_bank_details: invoiceData.senderBankDetails || null,
          client_name: invoiceData.clientName,
          client_address: invoiceData.clientAddress,
          client_email: invoiceData.clientEmail || null,
          client_phone: invoiceData.clientPhone || null,
          client_vat_number: invoiceData.clientVatNumber || null,
          client_bank_details: invoiceData.clientBankDetails || null,
          client_contact_person: invoiceData.clientContactPerson || null,
          items: invoiceData.items,
          subtotal: invoiceData.subtotal,
          tax_rate: invoiceData.taxRate,
          tax_amount: invoiceData.taxAmount,
          discount: invoiceData.discount,
          total: invoiceData.total,
          currency: invoiceData.currency,
          notes: invoiceData.notes || null,
          payment_terms: invoiceData.paymentTerms || null,
          template: invoiceData.template || 'modern',
          branding: invoiceData.branding || null,
          status: 'draft',
          user_id: userId
        })
        .select()
        .single()

      if (error) {
        // Check if it's a uniqueness constraint error
        if (error.code === '23505' || error.message?.includes('duplicate') || error.message?.includes('unique')) {
          console.log(`Invoice number ${invoiceNumber} already exists, retrying...`)
          lastError = error
          // Wait a bit before retrying to avoid race conditions
          await new Promise(resolve => setTimeout(resolve, 100 * (attempt + 1)))
          continue
        }
        throw error
      }

      return convertToInvoiceData(data)
    } catch (error) {
      lastError = error
      if (attempt === maxRetries - 1) {
        break
      }
    }
  }
  
  console.error('Error saving invoice after retries:', lastError)
  throw new Error('Failed to save invoice: Unable to generate unique invoice number')
}

// Update an existing invoice
export async function updateInvoice(id: string, invoiceData: Partial<InvoiceData>, userId: string): Promise<SavedInvoice> {
  const updateData: any = {
    updated_at: new Date().toISOString()
  }

  if (invoiceData.invoiceNumber) updateData.invoice_number = invoiceData.invoiceNumber
  if (invoiceData.invoiceDate) updateData.invoice_date = invoiceData.invoiceDate
  if (invoiceData.dueDate) updateData.due_date = invoiceData.dueDate
  if (invoiceData.senderName) updateData.sender_name = invoiceData.senderName
  if (invoiceData.senderAddress) updateData.sender_address = invoiceData.senderAddress
  if (invoiceData.senderEmail !== undefined) updateData.sender_email = invoiceData.senderEmail
  if (invoiceData.senderPhone !== undefined) updateData.sender_phone = invoiceData.senderPhone
  if (invoiceData.senderVatNumber !== undefined) updateData.sender_vat_number = invoiceData.senderVatNumber
  if (invoiceData.senderBankDetails !== undefined) updateData.sender_bank_details = invoiceData.senderBankDetails
  if (invoiceData.clientName) updateData.client_name = invoiceData.clientName
  if (invoiceData.clientAddress) updateData.client_address = invoiceData.clientAddress
  if (invoiceData.clientEmail !== undefined) updateData.client_email = invoiceData.clientEmail
  if (invoiceData.clientPhone !== undefined) updateData.client_phone = invoiceData.clientPhone
  if (invoiceData.clientVatNumber !== undefined) updateData.client_vat_number = invoiceData.clientVatNumber
  if (invoiceData.clientBankDetails !== undefined) updateData.client_bank_details = invoiceData.clientBankDetails
  if (invoiceData.clientContactPerson !== undefined) updateData.client_contact_person = invoiceData.clientContactPerson
  if (invoiceData.items) updateData.items = invoiceData.items
  if (invoiceData.subtotal !== undefined) updateData.subtotal = invoiceData.subtotal
  if (invoiceData.taxRate !== undefined) updateData.tax_rate = invoiceData.taxRate
  if (invoiceData.taxAmount !== undefined) updateData.tax_amount = invoiceData.taxAmount
  if (invoiceData.discount !== undefined) updateData.discount = invoiceData.discount
  if (invoiceData.total !== undefined) updateData.total = invoiceData.total
  if (invoiceData.currency) updateData.currency = invoiceData.currency
  if (invoiceData.notes !== undefined) updateData.notes = invoiceData.notes
  if (invoiceData.paymentTerms !== undefined) updateData.payment_terms = invoiceData.paymentTerms
  if (invoiceData.template) updateData.template = invoiceData.template
  if (invoiceData.branding !== undefined) updateData.branding = invoiceData.branding

  // Check if the invoice exists and belongs to the user
  const { data: existingInvoice, error: fetchError } = await supabase
    .from('invoices')
    .select('user_id')
    .eq('id', id)
    .eq('user_id', userId)
    .single()

  if (fetchError) {
    console.error('Error fetching invoice for update:', fetchError)
    throw new Error('Invoice not found or unauthorized')
  }

  const { data, error } = await supabase
    .from('invoices')
    .update(updateData)
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .single()

  if (error) {
    console.error('Error updating invoice:', error)
    throw new Error('Failed to update invoice')
  }

  return convertToInvoiceData(data)
}

// Get all invoices with optional pagination and filtering
export async function getAllInvoices(
  userId: string,
  page: number = 1, 
  limit: number = 10, 
  status?: string,
  clientName?: string
): Promise<{ data: SavedInvoice[], pagination: { currentPage: number, totalPages: number, totalItems: number, itemsPerPage: number } }> {
  // If limit is set to a very high number, we want all invoices
  const fetchAll = limit >= 10000;
  
  // Filter by user ID only - this ensures each user only sees their own invoices
  let query = supabase
    .from('invoices')
    .select('*', { count: 'exact' })
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  // Apply status filter if provided
  if (status && status !== 'all') {
    query = query.eq('status', status)
  }

  // Apply client name filter if provided
  if (clientName) {
    query = query.eq('client_name', clientName)
  }

  // Apply pagination only if not fetching all
  if (!fetchAll) {
    const startIndex = (page - 1) * limit
    query = query.range(startIndex, startIndex + limit - 1)
  }

  const { data, error, count } = await query

  if (error) {
    console.error('Error fetching invoices:', error)
    throw new Error('Failed to fetch invoices')
  }

  const totalItems = count || data.length
  const totalPages = fetchAll ? 1 : Math.ceil(totalItems / limit)

  return {
    data: data.map(convertToInvoiceData),
    pagination: {
      currentPage: fetchAll ? 1 : page,
      totalPages,
      totalItems,
      itemsPerPage: fetchAll ? totalItems : limit
    }
  }
}

// Get a single invoice by ID
export async function getInvoiceById(id: string, userId: string): Promise<SavedInvoice> {
  // Check if the invoice exists and belongs to the user
  const { data: invoice, error: fetchError } = await supabase
    .from('invoices')
    .select('*')
    .eq('id', id)
    .eq('user_id', userId)
    .single()

  if (fetchError) {
    console.error('Error fetching invoice:', fetchError)
    throw new Error('Invoice not found')
  }

  return convertToInvoiceData(invoice)
}

// Delete an invoice
export async function deleteInvoice(id: string, userId: string): Promise<void> {
  // Check if the invoice exists and belongs to the user
  const { data: existingInvoice, error: fetchError } = await supabase
    .from('invoices')
    .select('user_id')
    .eq('id', id)
    .eq('user_id', userId)
    .single()

  if (fetchError) {
    console.error('Error fetching invoice for deletion:', fetchError)
    throw new Error('Invoice not found or unauthorized')
  }

  const { error } = await supabase
    .from('invoices')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)

  if (error) {
    console.error('Error deleting invoice:', error)
    throw new Error('Failed to delete invoice')
  }
}

// Update invoice status
export async function updateInvoiceStatus(id: string, status: 'draft' | 'sent' | 'paid' | 'overdue', userId: string): Promise<SavedInvoice> {
  // Check if the invoice exists and belongs to the user
  const { data: existingInvoice, error: fetchError } = await supabase
    .from('invoices')
    .select('user_id')
    .eq('id', id)
    .eq('user_id', userId)
    .single()

  if (fetchError) {
    console.error('Error fetching invoice for status update:', fetchError)
    throw new Error('Invoice not found or unauthorized')
  }

  const { data, error } = await supabase
    .from('invoices')
    .update({ 
      status,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .single()

  if (error) {
    console.error('Error updating invoice status:', error)
    throw new Error('Failed to update invoice status')
  }

  return convertToInvoiceData(data)
}

// Helper function to convert database row to InvoiceData
function convertToInvoiceData(row: any): SavedInvoice {
  return {
    id: row.id,
    created_at: row.created_at,
    updated_at: row.updated_at,
    invoiceNumber: row.invoice_number,
    invoiceDate: row.invoice_date,
    dueDate: row.due_date,
    senderName: row.sender_name,
    senderAddress: row.sender_address,
    senderEmail: row.sender_email,
    senderPhone: row.sender_phone,
    senderVatNumber: row.sender_vat_number,
    senderBankDetails: row.sender_bank_details,
    clientName: row.client_name,
    clientAddress: row.client_address,
    clientEmail: row.client_email,
    clientPhone: row.client_phone,
    clientVatNumber: row.client_vat_number,
    clientBankDetails: row.client_bank_details,
    clientContactPerson: row.client_contact_person,
    items: row.items,
    subtotal: row.subtotal,
    taxRate: row.tax_rate,
    taxAmount: row.tax_amount,
    discount: row.discount,
    total: row.total,
    currency: row.currency,
    notes: row.notes,
    paymentTerms: row.payment_terms,
    template: row.template,
    branding: row.branding,
    status: row.status
  }
}