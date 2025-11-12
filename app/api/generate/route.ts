import { NextResponse } from 'next/server'
import { InvoiceData } from '@/types/invoice'

export async function POST(request: Request) {
  try {
    const { userInput, currentInvoice, isModification, nextInvoiceNumber, companySettings, template, branding } = await request.json()

    // Build context about company settings for the AI
    let companyContext = ''
    if (companySettings && companySettings.company_name) {
      companyContext = `\n\nUse the following company information for the sender/business details:
- Business Name: ${companySettings.company_name}
- Address: ${companySettings.company_address || 'Not provided'}
- Email: ${companySettings.company_email || 'Not provided'}
- Phone: ${companySettings.company_phone || 'Not provided'}
- VAT Number: ${companySettings.vat_number || 'Not provided'}`
      
      // Add default tax rate instruction if set
      if (companySettings.default_tax_rate && companySettings.default_tax_rate > 0) {
        companyContext += `\n- Default Tax Rate: ${companySettings.default_tax_rate}% (apply this unless the user explicitly specifies a different tax rate)`
      }
    }

    // Add template and branding context if provided
    let templateContext = ''
    if (template) {
      templateContext = `\n\nTemplate to use: ${template}`
    }
    if (branding) {
      // Simplify branding information to avoid making the prompt too large
      const simplifiedBranding = {
        primaryColor: branding.primaryColor,
        secondaryColor: branding.secondaryColor,
        fontFamily: branding.fontFamily
      };
      templateContext += `\nBranding preferences: ${JSON.stringify(simplifiedBranding)}`
    }

    const systemPrompt = isModification 
      ? `You are an AI assistant that modifies invoice data based on user requests.
Current invoice data is provided. Apply the requested modifications and return the updated JSON object.
Maintain all existing fields unless specifically asked to change them.
Return ONLY the complete updated JSON object.`
      : `You are an AI assistant that extracts invoice information from natural language text.
Extract the following information and return it as a valid JSON object:

- invoiceNumber: Generate a unique invoice number (format: INV-YYYYMMDD-XXX)
- invoiceDate: MUST be today's actual date in YYYY-MM-DD format (${new Date().toISOString().split('T')[0]})
- dueDate: Calculate based on payment terms mentioned or default to 30 days from invoice date (YYYY-MM-DD format)
- senderName: The sender's/business name (if not provided, use "Your Business Name")
- senderAddress: The sender's address (if not provided, use "123 Business St, City, Country")
- senderEmail: The sender's email (optional)
- senderPhone: The sender's phone (optional)
- clientName: The client/customer name
- clientAddress: The client's address
- clientEmail: The client's email (optional)
- items: Array of invoice items with:
  - description: Item/service description
  - quantity: Quantity (number)
  - price: Unit price (number)
  - amount: Total amount (quantity * price)
- subtotal: Sum of all item amounts
- taxRate: Tax percentage (default 0 if not mentioned)
- taxAmount: Calculated tax amount
- discount: Discount amount (default 0)
- total: Final total (subtotal + taxAmount - discount)
- currency: Currency code (USD, EUR, etc.)
- notes: Any additional notes or thank you message
- paymentTerms: Payment terms/instructions
- template: The template to use for this invoice (if provided)
- branding: The branding preferences for this invoice (if provided)

IMPORTANT: Use today's date (${new Date().toISOString().split('T')[0]}) for invoiceDate. Calculate dueDate as a future date from invoiceDate.
Return ONLY the JSON object, no additional text. Ensure all numbers are valid and calculations are correct.${companyContext}${templateContext}`

    const userMessage = isModification
      ? `Current invoice:\n${JSON.stringify(currentInvoice, null, 2)}\n\nModification request: ${userInput}`
      : userInput

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.NEXT_PUBLIC_OPENROUTER_API_KEY}`,
        'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
        'X-Title': process.env.NEXT_PUBLIC_SITE_NAME || 'InvoiceAI',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'meta-llama/llama-4-scout:free',
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: userMessage
          }
        ],
        temperature: 0.3,
        max_tokens: 2000
      })
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(`API Error: ${errorData.error?.message || response.statusText}`)
    }

    const data = await response.json()
    const aiResponse = data.choices[0]?.message?.content

    if (!aiResponse) {
      throw new Error('No response from AI')
    }

    // Extract JSON from response
    let jsonText = aiResponse.trim()
    
    const jsonMatch = jsonText.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/)
    if (jsonMatch) {
      jsonText = jsonMatch[1]
    }
    
    const jsonStart = jsonText.indexOf('{')
    const jsonEnd = jsonText.lastIndexOf('}')
    if (jsonStart !== -1 && jsonEnd !== -1) {
      jsonText = jsonText.substring(jsonStart, jsonEnd + 1)
    }

    const invoiceData: InvoiceData = JSON.parse(jsonText)
    
    // Apply template and branding if provided
    if (template) {
      invoiceData.template = template
    }
    if (branding) {
      invoiceData.branding = branding
    }
    
    // Get current date
    const now = new Date()
    const todayStr = now.toISOString().split('T')[0] // YYYY-MM-DD format
    
    // Validate and fix dates
    if (!invoiceData.invoiceDate || invoiceData.invoiceDate < todayStr) {
      invoiceData.invoiceDate = todayStr
    }
    
    // Fix due date if it's before today or invoice date
    if (!invoiceData.dueDate || invoiceData.dueDate < invoiceData.invoiceDate) {
      const dueDate = new Date(invoiceData.invoiceDate)
      dueDate.setDate(dueDate.getDate() + 30) // Default 30 days from invoice date
      invoiceData.dueDate = dueDate.toISOString().split('T')[0]
    }
    
    // Generate sequential invoice number with transaction safety
    if (!invoiceData.invoiceNumber || !invoiceData.invoiceNumber.startsWith('INV-')) {
      const dateStr = now.toISOString().split('T')[0].replace(/-/g, '') // YYYYMMDD
      
      try {
        // Always query database for the latest counter to avoid race conditions
        const { createClient } = await import('@supabase/supabase-js')
        const supabase = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        )
        
        const { data: todayInvoices, error: queryError } = await supabase
          .from('invoices')
          .select('invoice_number')
          .like('invoice_number', `INV-${dateStr}-%`)
          .order('created_at', { ascending: false })
          .limit(100)
        
        if (queryError) {
          console.error('Error querying invoices:', queryError)
          throw queryError
        }
        
        let counter = 1
        if (todayInvoices && todayInvoices.length > 0) {
          // Extract all counters and find the maximum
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
        
        invoiceData.invoiceNumber = `INV-${dateStr}-${String(counter).padStart(3, '0')}`
      } catch (error) {
        console.error('Error generating invoice number:', error)
        // Fallback to timestamp-based to ensure uniqueness
        const timestamp = now.getTime()
        const counter = String(timestamp).slice(-3).padStart(3, '0')
        invoiceData.invoiceNumber = `INV-${dateStr}-${counter}`
      }
    }
    
    if (!invoiceData.currency) {
      invoiceData.currency = 'USD'
    }

    return NextResponse.json({ success: true, data: invoiceData })

  } catch (error) {
    console.error('API route error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
