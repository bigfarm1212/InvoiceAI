import { InvoiceData, InvoiceTemplate, BrandingOptions } from '@/types/invoice'
import { createClient } from './supabase-client'

export async function generateInvoiceFromText(
  userInput: string, 
  template?: InvoiceTemplate, 
  branding?: BrandingOptions
): Promise<InvoiceData> {
  try {
    // Get user session for authenticated API calls
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json'
    }
    
    if (session?.access_token) {
      headers['Authorization'] = `Bearer ${session.access_token}`
    }

    // Fetch user's company settings
    const settingsResponse = await fetch('/api/settings', { headers })
    let companySettings = null
    
    if (settingsResponse.ok) {
      const settingsResult = await settingsResponse.json()
      if (settingsResult.success && settingsResult.data) {
        companySettings = settingsResult.data
      }
    }

    // Get the next invoice number from the database
    const numberResponse = await fetch('/api/invoices/next-number', { headers })
    let nextInvoiceNumber = ''
    
    if (numberResponse.ok) {
      const numberResult = await numberResponse.json()
      if (numberResult.success) {
        nextInvoiceNumber = numberResult.data.invoiceNumber
      }
    }

    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        userInput,
        isModification: false,
        nextInvoiceNumber,
        companySettings, // Pass company settings to AI
        template, // Pass template to AI
        branding // Pass branding to AI
      })
    })

    if (!response.ok) {
      throw new Error('Failed to generate invoice')
    }

    const result = await response.json()
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to generate invoice')
    }

    // Override invoice number with the sequential one
    if (nextInvoiceNumber) {
      result.data.invoiceNumber = nextInvoiceNumber
    }

    // Apply template and branding if provided
    if (template) {
      result.data.template = template
    }
    if (branding) {
      result.data.branding = branding
    }

    // Override sender details with company settings if available
    if (companySettings && companySettings.company_name) {
      result.data.senderName = companySettings.company_name
      result.data.senderAddress = companySettings.company_address || result.data.senderAddress
      result.data.senderEmail = companySettings.company_email || result.data.senderEmail
      result.data.senderPhone = companySettings.company_phone || result.data.senderPhone
      result.data.senderVatNumber = companySettings.vat_number || result.data.senderVatNumber
      result.data.senderBankDetails = companySettings.bank_account ? 
        `${companySettings.bank_name || 'Bank'}: ${companySettings.bank_account}${companySettings.bank_swift ? ` (${companySettings.bank_swift})` : ''}` 
        : result.data.senderBankDetails
    }

    return result.data

  } catch (error) {
    console.error('Error generating invoice:', error)
    throw error
  }
}

export async function modifyInvoice(
  currentInvoice: InvoiceData,
  modificationRequest: string
): Promise<InvoiceData> {
  try {
    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        userInput: modificationRequest,
        currentInvoice,
        isModification: true
      })
    })

    if (!response.ok) {
      throw new Error('Failed to modify invoice')
    }

    const result = await response.json()
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to modify invoice')
    }

    return result.data

  } catch (error) {
    console.error('Error modifying invoice:', error)
    throw error
  }
}
