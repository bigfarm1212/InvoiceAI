import { NextResponse } from 'next/server'
import { InvoiceData } from '@/types/invoice'

export async function POST(request: Request) {
  try {
    const { file, fileType, fileName } = await request.json()

    if (!file) {
      return NextResponse.json({ success: false, error: 'No file provided' }, { status: 400 })
    }

    if (!process.env.NEXT_PUBLIC_OPENROUTER_API_KEY) {
      return NextResponse.json({ success: false, error: 'API key not configured' }, { status: 500 })
    }

    // Prepare the image URL for the vision model
    const imageUrl = `data:${fileType};base64,${file}`

    const systemPrompt = `You are an AI assistant that extracts invoice information from images and PDFs.
Analyze the uploaded invoice document and extract ALL the following information in a structured JSON format:

- invoiceNumber: The invoice number/ID
- invoiceDate: Invoice date in YYYY-MM-DD format
- dueDate: Due date in YYYY-MM-DD format (if not found, calculate as 30 days from invoice date)
- senderName: The seller's/business name (who issued the invoice)
- senderAddress: The seller's address
- senderEmail: The seller's email (if available)
- senderPhone: The seller's phone (if available)
- senderVatNumber: VAT/Tax number of the seller (if available)
- senderBankDetails: Bank account details of the seller (if available)
- clientName: The buyer's/customer name (who will pay)
- clientAddress: The buyer's address
- clientEmail: The buyer's email (if available)
- clientPhone: The buyer's phone (if available)
- clientVatNumber: VAT/Tax number of the buyer (if available)
- items: Array of invoice line items, each with:
  - description: Item/service description
  - quantity: Quantity (number)
  - price: Unit price (number)
  - amount: Total amount (quantity * price)
- subtotal: Sum of all item amounts
- taxRate: Tax percentage (extract from document, default 0 if not found)
- taxAmount: Tax amount in currency
- discount: Discount amount (default 0 if not found)
- total: Final total amount
- currency: Currency code (USD, EUR, GBP, etc.)
- notes: Any additional notes or payment instructions
- paymentTerms: Payment terms/conditions

IMPORTANT: 
- Extract ALL text carefully from the invoice image
- Ensure all monetary values are accurate numbers
- Calculate totals correctly
- Use today's date (${new Date().toISOString().split('T')[0]}) for invoiceDate if not clearly visible
- Return ONLY valid JSON, no additional text`

    // Log the request for debugging
    console.log('Sending request to OpenRouter with image of size:', file.length, 'characters')
    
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
            role: 'user',
            content: [
              {
                type: 'text',
                text: systemPrompt
              },
              {
                type: 'image_url',
                image_url: {
                  url: imageUrl
                }
              }
            ]
          }
        ],
        temperature: 0.1,
        max_tokens: 3000
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('OpenRouter API error response:', errorText)
      throw new Error(`AI API Error: ${response.status} ${response.statusText} - ${errorText}`)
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

    let invoiceData: InvoiceData;
    try {
      invoiceData = JSON.parse(jsonText)
    } catch (parseError) {
      console.error('JSON parsing error:', parseError)
      console.error('Raw AI response:', aiResponse)
      throw new Error(`Failed to parse AI response as JSON. Raw response: ${aiResponse.substring(0, 200)}...`)
    }
    
    // Validate and set defaults
    if (!invoiceData.currency) {
      invoiceData.currency = 'USD'
    }
    
    if (!invoiceData.template) {
      invoiceData.template = 'modern'
    }

    // Generate a unique identifier for reuploaded invoices
    if (!invoiceData.invoiceNumber || !invoiceData.invoiceNumber.startsWith('INV-')) {
      // Use a timestamp-based identifier to ensure uniqueness
      const timestamp = Date.now().toString(36)
      const randomSuffix = Math.random().toString(36).substring(2, 8)
      invoiceData.invoiceNumber = `reupload-${timestamp}-${randomSuffix}`
      console.log('Generated reupload invoice number:', invoiceData.invoiceNumber)
    }

    return NextResponse.json({ success: true, data: invoiceData })

  } catch (error) {
    console.error('Extract API error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
