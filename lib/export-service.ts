import { InvoiceData } from '@/types/invoice'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

// Function to generate PDF with proper multi-page support
export async function exportToPDF(invoiceData: InvoiceData) {
  try {
    // Create a temporary element to render the invoice
    const tempContainer = document.createElement('div')
    tempContainer.style.position = 'absolute'
    tempContainer.style.left = '-9999px'
    tempContainer.style.top = '-9999px'
    tempContainer.style.width = '794px' // A4 width in pixels at 96 DPI
    tempContainer.style.minHeight = '1123px' // A4 height in pixels at 96 DPI
    tempContainer.style.backgroundColor = 'white'
    tempContainer.style.padding = '32px'
    tempContainer.style.margin = '0 auto' // Center the container
    tempContainer.style.boxSizing = 'border-box'
    
    // Render the appropriate template based on the selected template
    const templateElement = createTemplateElement(invoiceData)
    tempContainer.appendChild(templateElement)
    document.body.appendChild(tempContainer)
    
    // Wait a bit for fonts and images to load
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // Use html2canvas to capture the rendered element
    const canvas = await html2canvas(tempContainer, {
      scale: 2, // Higher scale for better quality
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff'
    })
    
    // Convert to image data
    const imgData = canvas.toDataURL('image/png')
    
    // Create PDF with proper A4 dimensions
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    })
    
    // Calculate dimensions for centered content
    const pdfWidth = 210 // A4 width in mm
    const imgWidth = pdfWidth - 20 // Leave 10mm margin on each side
    const imgHeight = (canvas.height * imgWidth) / canvas.width
    const xPosition = (pdfWidth - imgWidth) / 2 // Center horizontally
    
    // Handle multi-page invoices properly
    const pageHeight = 277 // A4 height minus margins (297mm - 20mm)
    let heightLeft = imgHeight
    let position = 0
    
    // Add first page
    const firstPageHeight = Math.min(heightLeft, pageHeight)
    pdf.addImage(imgData, 'PNG', xPosition, 10, imgWidth, firstPageHeight, undefined, 'FAST')
    heightLeft -= firstPageHeight
    position += firstPageHeight
    
    // Add additional pages if needed
    while (heightLeft > 0) {
      pdf.addPage()
      const currentPageHeight = Math.min(heightLeft, pageHeight)
      // For the next pages, we need to show the next portion of the image
      pdf.addImage(imgData, 'PNG', xPosition, 10, imgWidth, currentPageHeight, undefined, 'FAST', -position)
      heightLeft -= currentPageHeight
      position += currentPageHeight
    }
    
    // Remove temporary element
    document.body.removeChild(tempContainer)
    
    // Save the PDF
    pdf.save(`invoice-${invoiceData.invoiceNumber}.pdf`)
  } catch (error) {
    console.error('PDF export error:', error)
    // Clean up temporary element if it exists
    const tempElement = document.getElementById('temp-invoice-container')
    if (tempElement && tempElement.parentNode) {
      tempElement.parentNode.removeChild(tempElement)
    }
    throw new Error('Failed to export PDF: ' + (error instanceof Error ? error.message : 'Unknown error'))
  }
}

// Create template element based on the selected template
function createTemplateElement(data: InvoiceData): HTMLElement {
  const container = document.createElement('div')
  
  // Apply base styles for proper centering
  container.style.fontFamily = data.branding?.fontFamily || 'Arial, sans-serif'
  container.style.backgroundColor = 'white'
  container.style.color = 'black'
  container.style.width = '730px' // Reduced width to allow for proper margins
  container.style.minHeight = '1059px' // Reduced height to allow for proper margins
  container.style.padding = '32px'
  container.style.margin = '0 auto' // Center the content
  container.style.boxSizing = 'border-box'
  
  // Render the appropriate template
  switch (data.template) {
    case 'classic':
      renderClassicTemplate(container, data)
      break
    case 'minimal':
      renderMinimalTemplate(container, data)
      break
    case 'professional':
      renderProfessionalTemplate(container, data)
      break
    default:
      renderModernTemplate(container, data)
  }
  
  return container
}

// Modern Template Rendering
function renderModernTemplate(container: HTMLElement, data: InvoiceData) {
  const primaryColor = data.branding?.primaryColor || '#0ea5e9'
  const secondaryColor = data.branding?.secondaryColor || '#0284c7'
  const fontFamily = data.branding?.fontFamily || 'Inter, Arial, sans-serif'
  
  container.style.fontFamily = fontFamily
  container.style.padding = '32px' // Add padding to prevent content from touching edges
  
  // Header with Logo
  const header = document.createElement('div')
  header.style.display = 'flex'
  header.style.justifyContent = 'space-between'
  header.style.alignItems = 'flex-start'
  header.style.marginBottom = '32px'
  header.style.paddingBottom = '24px'
  header.style.borderBottom = `2px solid ${primaryColor}`
  
  const headerLeft = document.createElement('div')
  
  // Logo
  if (data.branding?.logoUrl) {
    const logo = document.createElement('img')
    logo.src = data.branding.logoUrl
    logo.alt = 'Logo'
    logo.style.height = '64px'
    logo.style.marginBottom = '16px'
    logo.style.maxWidth = '100%'
    logo.style.objectFit = 'contain'
    logo.crossOrigin = 'anonymous'
    headerLeft.appendChild(logo)
  }
  
  const title = document.createElement('h1')
  title.textContent = 'INVOICE'
  title.style.fontSize = '28px'
  title.style.fontWeight = 'bold'
  title.style.marginBottom = '8px'
  title.style.color = primaryColor
  headerLeft.appendChild(title)
  
  const number = document.createElement('p')
  number.textContent = `#${data.invoiceNumber}`
  number.style.color = '#6b7280'
  headerLeft.appendChild(number)
  
  header.appendChild(headerLeft)
  
  const headerRight = document.createElement('div')
  headerRight.style.textAlign = 'right'
  
  const dateLabel = document.createElement('p')
  dateLabel.textContent = 'Invoice Date'
  dateLabel.style.fontSize = '12px'
  dateLabel.style.fontWeight = '600'
  dateLabel.style.color = secondaryColor
  headerRight.appendChild(dateLabel)
  
  const dateValue = document.createElement('p')
  dateValue.textContent = data.invoiceDate
  dateValue.style.fontWeight = '600'
  dateValue.style.color = '#111827'
  headerRight.appendChild(dateValue)
  
  const dueLabel = document.createElement('p')
  dueLabel.textContent = 'Due Date'
  dueLabel.style.fontSize = '12px'
  dueLabel.style.fontWeight = '600'
  dueLabel.style.marginTop = '8px'
  dueLabel.style.color = secondaryColor
  headerRight.appendChild(dueLabel)
  
  const dueValue = document.createElement('p')
  dueValue.textContent = data.dueDate
  dueValue.style.fontWeight = '600'
  dueValue.style.color = '#111827'
  headerRight.appendChild(dueValue)
  
  header.appendChild(headerRight)
  container.appendChild(header)
  
  // From & To
  const fromTo = document.createElement('div')
  fromTo.style.display = 'grid'
  fromTo.style.gridTemplateColumns = '1fr 1fr'
  fromTo.style.gap = '32px'
  fromTo.style.marginBottom = '32px'
  
  // From section
  const from = document.createElement('div')
  const fromTitle = document.createElement('p')
  fromTitle.textContent = 'From'
  fromTitle.style.fontSize = '12px'
  fromTitle.style.fontWeight = 'bold'
  fromTitle.style.textTransform = 'uppercase'
  fromTitle.style.marginBottom = '8px'
  fromTitle.style.color = primaryColor
  from.appendChild(fromTitle)
  
  const fromName = document.createElement('p')
  fromName.textContent = data.senderName
  fromName.style.fontWeight = 'bold'
  fromName.style.fontSize = '16px'
  fromName.style.color = '#111827'
  fromName.style.marginBottom = '4px'
  from.appendChild(fromName)
  
  const fromAddress = document.createElement('p')
  fromAddress.textContent = data.senderAddress
  fromAddress.style.fontSize = '14px'
  fromAddress.style.color = '#6b7280'
  fromAddress.style.whiteSpace = 'pre-line'
  from.appendChild(fromAddress)
  
  if (data.senderEmail) {
    const fromEmail = document.createElement('p')
    fromEmail.textContent = data.senderEmail
    fromEmail.style.fontSize = '14px'
    fromEmail.style.color = '#6b7280'
    fromEmail.style.marginTop = '4px'
    from.appendChild(fromEmail)
  }
  
  if (data.senderPhone) {
    const fromPhone = document.createElement('p')
    fromPhone.textContent = data.senderPhone
    fromPhone.style.fontSize = '14px'
    fromPhone.style.color = '#6b7280'
    from.appendChild(fromPhone)
  }
  
  if (data.senderVatNumber) {
    const fromVat = document.createElement('p')
    fromVat.innerHTML = `<span style="font-weight:600">VAT:</span> ${data.senderVatNumber}`
    fromVat.style.fontSize = '14px'
    fromVat.style.color = '#1f2937'
    fromVat.style.marginTop = '8px'
    from.appendChild(fromVat)
  }
  
  if (data.senderBankDetails) {
    const fromBank = document.createElement('p')
    fromBank.innerHTML = `<span style="font-weight:600">Bank:</span> ${data.senderBankDetails}`
    fromBank.style.fontSize = '12px'
    fromBank.style.color = '#6b7280'
    fromBank.style.marginTop = '8px'
    fromBank.style.whiteSpace = 'pre-line'
    from.appendChild(fromBank)
  }
  
  fromTo.appendChild(from)
  
  // To section
  const to = document.createElement('div')
  const toTitle = document.createElement('p')
  toTitle.textContent = 'Bill To'
  toTitle.style.fontSize = '12px'
  toTitle.style.fontWeight = 'bold'
  toTitle.style.textTransform = 'uppercase'
  toTitle.style.marginBottom = '8px'
  toTitle.style.color = primaryColor
  to.appendChild(toTitle)
  
  const toName = document.createElement('p')
  toName.textContent = data.clientName
  toName.style.fontWeight = 'bold'
  toName.style.fontSize = '16px'
  toName.style.color = '#111827'
  toName.style.marginBottom = '4px'
  to.appendChild(toName)
  
  if (data.clientContactPerson) {
    const toContact = document.createElement('p')
    toContact.textContent = `Attn: ${data.clientContactPerson}`
    toContact.style.fontSize = '14px'
    toContact.style.color = '#6b7280'
    to.appendChild(toContact)
  }
  
  const toAddress = document.createElement('p')
  toAddress.textContent = data.clientAddress
  toAddress.style.fontSize = '14px'
  toAddress.style.color = '#6b7280'
  toAddress.style.whiteSpace = 'pre-line'
  to.appendChild(toAddress)
  
  if (data.clientEmail) {
    const toEmail = document.createElement('p')
    toEmail.textContent = data.clientEmail
    toEmail.style.fontSize = '14px'
    toEmail.style.color = '#6b7280'
    toEmail.style.marginTop = '4px'
    to.appendChild(toEmail)
  }
  
  if (data.clientPhone) {
    const toPhone = document.createElement('p')
    toPhone.textContent = data.clientPhone
    toPhone.style.fontSize = '14px'
    toPhone.style.color = '#6b7280'
    to.appendChild(toPhone)
  }
  
  if (data.clientVatNumber) {
    const toVat = document.createElement('p')
    toVat.innerHTML = `<span style="font-weight:600">VAT:</span> ${data.clientVatNumber}`
    toVat.style.fontSize = '14px'
    toVat.style.color = '#1f2937'
    toVat.style.marginTop = '8px'
    to.appendChild(toVat)
  }
  
  if (data.clientBankDetails) {
    const toBank = document.createElement('p')
    toBank.innerHTML = `<span style="font-weight:600">Bank:</span> ${data.clientBankDetails}`
    toBank.style.fontSize = '12px'
    toBank.style.color = '#6b7280'
    toBank.style.marginTop = '8px'
    toBank.style.whiteSpace = 'pre-line'
    to.appendChild(toBank)
  }
  
  fromTo.appendChild(to)
  container.appendChild(fromTo)
  
  // Items Table
  const table = document.createElement('table')
  table.style.width = '100%'
  table.style.borderCollapse = 'collapse'
  table.style.marginBottom = '32px'
  
  // Table header
  const thead = document.createElement('thead')
  const headerRow = document.createElement('tr')
  headerRow.style.backgroundColor = primaryColor
  headerRow.style.color = 'white'
  
  const headers = ['Description', 'Qty', 'Price', 'Amount']
  headers.forEach(text => {
    const th = document.createElement('th')
    th.textContent = text
    th.style.textAlign = text === 'Description' ? 'left' : 'right'
    th.style.padding = '12px 16px'
    th.style.fontSize = '14px'
    th.style.fontWeight = '600'
    headerRow.appendChild(th)
  })
  
  thead.appendChild(headerRow)
  table.appendChild(thead)
  
  // Table body
  const tbody = document.createElement('tbody')
  data.items.forEach((item, index) => {
    const row = document.createElement('tr')
    row.style.borderBottom = '1px solid #e5e7eb'
    
    // Alternate row colors
    if (index % 2 === 0) {
      row.style.backgroundColor = '#f9fafb'
    }
    
    const description = document.createElement('td')
    description.textContent = item.description
    description.style.padding = '12px 16px'
    description.style.color = '#111827'
    row.appendChild(description)
    
    const quantity = document.createElement('td')
    quantity.textContent = item.quantity.toString()
    quantity.style.padding = '12px 16px'
    quantity.style.textAlign = 'right'
    quantity.style.color = '#111827'
    row.appendChild(quantity)
    
    const price = document.createElement('td')
    price.textContent = `${data.currency} ${item.price.toFixed(2)}`
    price.style.padding = '12px 16px'
    price.style.textAlign = 'right'
    price.style.color = '#111827'
    row.appendChild(price)
    
    const amount = document.createElement('td')
    amount.textContent = `${data.currency} ${item.amount.toFixed(2)}`
    amount.style.padding = '12px 16px'
    amount.style.textAlign = 'right'
    amount.style.color = '#111827'
    row.appendChild(amount)
    
    tbody.appendChild(row)
  })
  
  table.appendChild(tbody)
  container.appendChild(table)
  
  // Totals - Adjusted width and positioning
  const totals = document.createElement('div')
  totals.style.display = 'flex'
  totals.style.justifyContent = 'flex-end'
  
  const totalsBox = document.createElement('div')
  totalsBox.style.width = '280px' // Standardized width
  
  const subtotalRow = document.createElement('div')
  subtotalRow.style.display = 'flex'
  subtotalRow.style.justifyContent = 'space-between'
  subtotalRow.style.padding = '8px 0'
  subtotalRow.style.color = '#374151'
  
  const subtotalLabel = document.createElement('span')
  subtotalLabel.textContent = 'Subtotal:'
  subtotalRow.appendChild(subtotalLabel)
  
  const subtotalValue = document.createElement('span')
  subtotalValue.textContent = `${data.currency} ${data.subtotal.toFixed(2)}`
  subtotalRow.appendChild(subtotalValue)
  
  totalsBox.appendChild(subtotalRow)
  
  if (data.discount > 0) {
    const discountRow = document.createElement('div')
    discountRow.style.display = 'flex'
    discountRow.style.justifyContent = 'space-between'
    discountRow.style.padding = '8px 0'
    discountRow.style.color = '#374151'
    
    const discountLabel = document.createElement('span')
    discountLabel.textContent = 'Discount:'
    discountRow.appendChild(discountLabel)
    
    const discountValue = document.createElement('span')
    discountValue.textContent = `-${data.currency} ${data.discount.toFixed(2)}`
    discountRow.appendChild(discountValue)
    
    totalsBox.appendChild(discountRow)
  }
  
  if (data.taxRate > 0) {
    const taxRow = document.createElement('div')
    taxRow.style.display = 'flex'
    taxRow.style.justifyContent = 'space-between'
    taxRow.style.padding = '8px 0'
    taxRow.style.color = '#374151'
    
    const taxLabel = document.createElement('span')
    taxLabel.textContent = `Tax (${data.taxRate}%):`
    taxRow.appendChild(taxLabel)
    
    const taxValue = document.createElement('span')
    taxValue.textContent = `${data.currency} ${data.taxAmount.toFixed(2)}`
    taxRow.appendChild(taxValue)
    
    totalsBox.appendChild(taxRow)
  }
  
  const totalRow = document.createElement('div')
  totalRow.style.display = 'flex'
  totalRow.style.justifyContent = 'space-between'
  totalRow.style.padding = '12px 0'
  totalRow.style.borderTop = `2px solid ${primaryColor}`
  totalRow.style.fontWeight = 'bold'
  totalRow.style.fontSize = '18px'
  totalRow.style.color = primaryColor
  
  const totalLabel = document.createElement('span')
  totalLabel.textContent = 'Total:'
  totalRow.appendChild(totalLabel)
  
  const totalValue = document.createElement('span')
  totalValue.textContent = `${data.currency} ${data.total.toFixed(2)}`
  totalRow.appendChild(totalValue)
  
  totalsBox.appendChild(totalRow)
  totals.appendChild(totalsBox)
  container.appendChild(totals)
  
  // Footer
  if (data.notes || data.paymentTerms || data.branding?.footerMessage) {
    const footer = document.createElement('div')
    footer.style.borderTop = `2px solid ${primaryColor}`
    footer.style.paddingTop = '24px'
    
    if (data.paymentTerms) {
      const terms = document.createElement('div')
      terms.style.marginBottom = '12px'
      
      const termsLabel = document.createElement('p')
      termsLabel.textContent = 'Payment Terms'
      termsLabel.style.fontSize = '12px'
      termsLabel.style.fontWeight = 'bold'
      termsLabel.style.textTransform = 'uppercase'
      termsLabel.style.marginBottom = '4px'
      termsLabel.style.color = primaryColor
      terms.appendChild(termsLabel)
      
      const termsText = document.createElement('p')
      termsText.textContent = data.paymentTerms
      termsText.style.fontSize = '14px'
      termsText.style.color = '#374151'
      terms.appendChild(termsText)
      
      footer.appendChild(terms)
    }
    
    if (data.notes) {
      const notes = document.createElement('div')
      notes.style.marginBottom = '12px'
      
      const notesLabel = document.createElement('p')
      notesLabel.textContent = 'Notes'
      notesLabel.style.fontSize = '12px'
      notesLabel.style.fontWeight = 'bold'
      notesLabel.style.textTransform = 'uppercase'
      notesLabel.style.marginBottom = '4px'
      notesLabel.style.color = primaryColor
      notes.appendChild(notesLabel)
      
      const notesText = document.createElement('p')
      notesText.textContent = data.notes
      notesText.style.fontSize = '14px'
      notesText.style.color = '#374151'
      notes.appendChild(notesText)
      
      footer.appendChild(notes)
    }
    
    if (data.branding?.footerMessage) {
      const footerMessage = document.createElement('div')
      footerMessage.style.marginTop = '16px'
      footerMessage.style.textAlign = 'center'
      
      const message = document.createElement('p')
      message.textContent = data.branding.footerMessage
      message.style.fontSize = '14px'
      message.style.fontStyle = 'italic'
      message.style.color = secondaryColor
      footerMessage.appendChild(message)
      
      footer.appendChild(footerMessage)
    }
    
    container.appendChild(footer)
  }
}

// Classic Template Rendering
function renderClassicTemplate(container: HTMLElement, data: InvoiceData) {
  const primaryColor = data.branding?.primaryColor || '#1f2937'
  const fontFamily = data.branding?.fontFamily || 'Georgia, serif'
  
  container.style.fontFamily = fontFamily
  container.style.border = '4px double'
  container.style.borderColor = primaryColor
  container.style.padding = '24px'
  
  // Header
  const header = document.createElement('div')
  header.style.textAlign = 'center'
  header.style.marginBottom = '24px'
  header.style.paddingBottom = '16px'
  header.style.borderBottom = `1px solid ${primaryColor}`
  
  // Logo
  if (data.branding?.logoUrl) {
    const logo = document.createElement('img')
    logo.src = data.branding.logoUrl
    logo.alt = 'Logo'
    logo.style.height = '80px'
    logo.style.marginBottom = '12px'
    logo.style.marginLeft = 'auto'
    logo.style.marginRight = 'auto'
    logo.style.display = 'block'
    logo.style.objectFit = 'contain'
    logo.crossOrigin = 'anonymous'
    header.appendChild(logo)
  }
  
  const title = document.createElement('h1')
  title.textContent = 'INVOICE'
  title.style.fontSize = '40px'
  title.style.fontFamily = 'Georgia, serif'
  title.style.marginBottom = '8px'
  title.style.color = primaryColor
  header.appendChild(title)
  
  const number = document.createElement('p')
  number.textContent = `No. ${data.invoiceNumber}`
  number.style.color = '#6b7280'
  number.style.fontSize = '18px'
  header.appendChild(number)
  
  container.appendChild(header)
  
  // Dates
  const dates = document.createElement('div')
  dates.style.display = 'flex'
  dates.style.justifyContent = 'space-between'
  dates.style.marginBottom = '24px'
  dates.style.fontSize = '14px'
  
  const dateLeft = document.createElement('div')
  dateLeft.innerHTML = `<span style="font-weight:600">Date: </span>${data.invoiceDate}`
  dates.appendChild(dateLeft)
  
  const dateRight = document.createElement('div')
  dateRight.innerHTML = `<span style="font-weight:600">Due: </span>${data.dueDate}`
  dates.appendChild(dateRight)
  
  container.appendChild(dates)
  
  // From & To
  const fromTo = document.createElement('div')
  fromTo.style.display = 'grid'
  fromTo.style.gridTemplateColumns = '1fr 1fr'
  fromTo.style.gap = '24px'
  fromTo.style.marginBottom = '32px'
  
  // From section
  const from = document.createElement('div')
  from.style.border = `1px solid ${primaryColor}`
  from.style.padding = '16px'
  
  const fromTitle = document.createElement('p')
  fromTitle.textContent = 'From:'
  fromTitle.style.fontSize = '12px'
  fromTitle.style.fontWeight = 'bold'
  fromTitle.style.textTransform = 'uppercase'
  fromTitle.style.marginBottom = '8px'
  fromTitle.style.color = primaryColor
  from.appendChild(fromTitle)
  
  const fromName = document.createElement('p')
  fromName.textContent = data.senderName
  fromName.style.fontWeight = 'bold'
  fromName.style.fontSize = '16px'
  fromName.style.marginBottom = '4px'
  from.appendChild(fromName)
  
  const fromAddress = document.createElement('p')
  fromAddress.textContent = data.senderAddress
  fromAddress.style.fontSize = '14px'
  fromAddress.style.color = '#374151'
  fromAddress.style.whiteSpace = 'pre-line'
  from.appendChild(fromAddress)
  
  if (data.senderEmail) {
    const fromEmail = document.createElement('p')
    fromEmail.textContent = data.senderEmail
    fromEmail.style.fontSize = '14px'
    fromEmail.style.color = '#374151'
    fromEmail.style.marginTop = '4px'
    from.appendChild(fromEmail)
  }
  
  if (data.senderPhone) {
    const fromPhone = document.createElement('p')
    fromPhone.textContent = data.senderPhone
    fromPhone.style.fontSize = '14px'
    fromPhone.style.color = '#374151'
    from.appendChild(fromPhone)
  }
  
  if (data.senderVatNumber) {
    const fromVat = document.createElement('p')
    fromVat.innerHTML = `<span style="font-weight:600">VAT:</span> ${data.senderVatNumber}`
    fromVat.style.fontSize = '14px'
    fromVat.style.color = '#1f2937'
    fromVat.style.marginTop = '8px'
    from.appendChild(fromVat)
  }
  
  if (data.senderBankDetails) {
    const fromBank = document.createElement('p')
    fromBank.innerHTML = `<span style="font-weight:600">Bank:</span> ${data.senderBankDetails}`
    fromBank.style.fontSize = '12px'
    fromBank.style.color = '#374151'
    fromBank.style.marginTop = '8px'
    fromBank.style.whiteSpace = 'pre-line'
    from.appendChild(fromBank)
  }
  
  fromTo.appendChild(from)
  
  // To section
  const to = document.createElement('div')
  to.style.border = `1px solid ${primaryColor}`
  to.style.padding = '16px'
  
  const toTitle = document.createElement('p')
  toTitle.textContent = 'To:'
  toTitle.style.fontSize = '12px'
  toTitle.style.fontWeight = 'bold'
  toTitle.style.textTransform = 'uppercase'
  toTitle.style.marginBottom = '8px'
  toTitle.style.color = primaryColor
  to.appendChild(toTitle)
  
  const toName = document.createElement('p')
  toName.textContent = data.clientName
  toName.style.fontWeight = 'bold'
  toName.style.fontSize = '16px'
  toName.style.marginBottom = '4px'
  to.appendChild(toName)
  
  if (data.clientContactPerson) {
    const toContact = document.createElement('p')
    toContact.textContent = `Attn: ${data.clientContactPerson}`
    toContact.style.fontSize = '14px'
    toContact.style.color = '#374151'
    to.appendChild(toContact)
  }
  
  const toAddress = document.createElement('p')
  toAddress.textContent = data.clientAddress
  toAddress.style.fontSize = '14px'
  toAddress.style.color = '#374151'
  toAddress.style.whiteSpace = 'pre-line'
  to.appendChild(toAddress)
  
  if (data.clientEmail) {
    const toEmail = document.createElement('p')
    toEmail.textContent = data.clientEmail
    toEmail.style.fontSize = '14px'
    toEmail.style.color = '#374151'
    toEmail.style.marginTop = '4px'
    to.appendChild(toEmail)
  }
  
  if (data.clientPhone) {
    const toPhone = document.createElement('p')
    toPhone.textContent = data.clientPhone
    toPhone.style.fontSize = '14px'
    toPhone.style.color = '#374151'
    to.appendChild(toPhone)
  }
  
  if (data.clientVatNumber) {
    const toVat = document.createElement('p')
    toVat.innerHTML = `<span style="font-weight:600">VAT:</span> ${data.clientVatNumber}`
    toVat.style.fontSize = '14px'
    toVat.style.color = '#1f2937'
    toVat.style.marginTop = '8px'
    to.appendChild(toVat)
  }
  
  if (data.clientBankDetails) {
    const toBank = document.createElement('p')
    toBank.innerHTML = `<span style="font-weight:600">Bank:</span> ${data.clientBankDetails}`
    toBank.style.fontSize = '12px'
    toBank.style.color = '#374151'
    toBank.style.marginTop = '8px'
    toBank.style.whiteSpace = 'pre-line'
    to.appendChild(toBank)
  }
  
  fromTo.appendChild(to)
  container.appendChild(fromTo)
  
  // Items Table
  const table = document.createElement('table')
  table.style.width = '100%'
  table.style.borderCollapse = 'collapse'
  table.style.marginBottom = '24px'
  
  // Table header
  const thead = document.createElement('thead')
  const headerRow = document.createElement('tr')
  headerRow.style.borderBottom = `2px solid ${primaryColor}`
  
  const headers = ['Description', 'Qty', 'Price', 'Amount']
  headers.forEach(text => {
    const th = document.createElement('th')
    th.textContent = text
    th.style.textAlign = text === 'Description' ? 'left' : 'center'
    th.style.padding = '8px 8px'
    th.style.fontWeight = '600'
    headerRow.appendChild(th)
  })
  
  thead.appendChild(headerRow)
  table.appendChild(thead)
  
  // Table body
  const tbody = document.createElement('tbody')
  data.items.forEach((item, index) => {
    const row = document.createElement('tr')
    row.style.borderBottom = '1px solid #e5e7eb'
    
    const description = document.createElement('td')
    description.textContent = item.description
    description.style.padding = '12px 8px'
    description.style.color = '#111827'
    row.appendChild(description)
    
    const quantity = document.createElement('td')
    quantity.textContent = item.quantity.toString()
    quantity.style.padding = '12px 8px'
    quantity.style.textAlign = 'center'
    quantity.style.color = '#111827'
    row.appendChild(quantity)
    
    const price = document.createElement('td')
    price.textContent = `${data.currency} ${item.price.toFixed(2)}`
    price.style.padding = '12px 8px'
    price.style.textAlign = 'right'
    price.style.color = '#111827'
    row.appendChild(price)
    
    const amount = document.createElement('td')
    amount.textContent = `${data.currency} ${item.amount.toFixed(2)}`
    amount.style.padding = '12px 8px'
    amount.style.textAlign = 'right'
    amount.style.color = '#111827'
    row.appendChild(amount)
    
    tbody.appendChild(row)
  })
  
  table.appendChild(tbody)
  container.appendChild(table)
  
  // Totals - Adjusted width and positioning
  const totals = document.createElement('div')
  totals.style.display = 'flex'
  totals.style.justifyContent = 'flex-end'
  
  const totalsBox = document.createElement('div')
  totalsBox.style.width = '280px' // Standardized width
  totalsBox.style.borderTop = `2px solid ${primaryColor}`
  totalsBox.style.paddingTop = '8px'
  
  const subtotalRow = document.createElement('div')
  subtotalRow.style.display = 'flex'
  subtotalRow.style.justifyContent = 'space-between'
  subtotalRow.style.padding = '4px 0'
  subtotalRow.style.color = '#374151'
  
  const subtotalLabel = document.createElement('span')
  subtotalLabel.textContent = 'Subtotal:'
  subtotalRow.appendChild(subtotalLabel)
  
  const subtotalValue = document.createElement('span')
  subtotalValue.textContent = `${data.currency} ${data.subtotal.toFixed(2)}`
  subtotalRow.appendChild(subtotalValue)
  
  totalsBox.appendChild(subtotalRow)
  
  if (data.discount > 0) {
    const discountRow = document.createElement('div')
    discountRow.style.display = 'flex'
    discountRow.style.justifyContent = 'space-between'
    discountRow.style.padding = '4px 0'
    discountRow.style.color = '#374151'
    
    const discountLabel = document.createElement('span')
    discountLabel.textContent = 'Discount:'
    discountRow.appendChild(discountLabel)
    
    const discountValue = document.createElement('span')
    discountValue.textContent = `-${data.currency} ${data.discount.toFixed(2)}`
    discountRow.appendChild(discountValue)
    
    totalsBox.appendChild(discountRow)
  }
  
  if (data.taxRate > 0) {
    const taxRow = document.createElement('div')
    taxRow.style.display = 'flex'
    taxRow.style.justifyContent = 'space-between'
    taxRow.style.padding = '4px 0'
    taxRow.style.color = '#374151'
    
    const taxLabel = document.createElement('span')
    taxLabel.textContent = `Tax (${data.taxRate}%):`
    taxRow.appendChild(taxLabel)
    
    const taxValue = document.createElement('span')
    taxValue.textContent = `${data.currency} ${data.taxAmount.toFixed(2)}`
    taxRow.appendChild(taxValue)
    
    totalsBox.appendChild(taxRow)
  }
  
  const totalRow = document.createElement('div')
  totalRow.style.display = 'flex'
  totalRow.style.justifyContent = 'space-between'
  totalRow.style.padding = '8px 0'
  totalRow.style.borderTop = `2px solid ${primaryColor}`
  totalRow.style.borderBottom = `2px solid ${primaryColor}`
  totalRow.style.fontWeight = 'bold'
  totalRow.style.fontSize = '18px'
  totalRow.style.color = primaryColor
  
  const totalLabel = document.createElement('span')
  totalLabel.textContent = 'TOTAL:'
  totalRow.appendChild(totalLabel)
  
  const totalValue = document.createElement('span')
  totalValue.textContent = `${data.currency} ${data.total.toFixed(2)}`
  totalRow.appendChild(totalValue)
  
  totalsBox.appendChild(totalRow)
  totals.appendChild(totalsBox)
  container.appendChild(totals)
  
  // Footer
  if (data.notes || data.paymentTerms || data.branding?.footerMessage) {
    const footer = document.createElement('div')
    footer.style.borderTop = `1px solid ${primaryColor}`
    footer.style.paddingTop = '16px'
    footer.style.marginTop = '32px'
    
    if (data.paymentTerms) {
      const terms = document.createElement('p')
      terms.innerHTML = `<strong>Payment Terms:</strong> ${data.paymentTerms}`
      terms.style.fontSize = '14px'
      terms.style.marginBottom = '8px'
      footer.appendChild(terms)
    }
    
    if (data.notes) {
      const notes = document.createElement('p')
      notes.innerHTML = `<strong>Notes:</strong> ${data.notes}`
      notes.style.fontSize = '14px'
      notes.style.marginBottom = '8px'
      footer.appendChild(notes)
    }
    
    if (data.branding?.footerMessage) {
      const footerMessage = document.createElement('p')
      footerMessage.textContent = data.branding.footerMessage
      footerMessage.style.textAlign = 'center'
      footerMessage.style.fontStyle = 'italic'
      footerMessage.style.marginTop = '16px'
      footerMessage.style.color = primaryColor
      footer.appendChild(footerMessage)
    }
    
    container.appendChild(footer)
  }
}

// Minimal Template Rendering
function renderMinimalTemplate(container: HTMLElement, data: InvoiceData) {
  const primaryColor = data.branding?.primaryColor || '#000000'
  const fontFamily = data.branding?.fontFamily || 'Helvetica, Arial, sans-serif'
  
  container.style.fontFamily = fontFamily
  container.style.padding = '32px' // Add padding to prevent content from touching edges
  
  // Header
  const header = document.createElement('div')
  header.style.marginBottom = '48px'
  
  // Logo
  if (data.branding?.logoUrl) {
    const logo = document.createElement('img')
    logo.src = data.branding.logoUrl
    logo.alt = 'Logo'
    logo.style.height = '48px'
    logo.style.marginBottom = '24px'
    logo.style.objectFit = 'contain'
    logo.crossOrigin = 'anonymous'
    header.appendChild(logo)
  }
  
  const headerBottom = document.createElement('div')
  headerBottom.style.display = 'flex'
  headerBottom.style.justifyContent = 'space-between'
  headerBottom.style.alignItems = 'flex-end'
  headerBottom.style.borderBottom = `1px solid ${primaryColor}`
  headerBottom.style.paddingBottom = '8px'
  
  const title = document.createElement('h1')
  title.textContent = 'Invoice'
  title.style.fontSize = '24px'
  title.style.fontWeight = '300'
  title.style.color = primaryColor
  headerBottom.appendChild(title)
  
  const number = document.createElement('span')
  number.textContent = `#${data.invoiceNumber}`
  number.style.fontSize = '12px'
  number.style.color = '#9ca3af'
  headerBottom.appendChild(number)
  
  header.appendChild(headerBottom)
  container.appendChild(header)
  
  // Info Grid
  const infoGrid = document.createElement('div')
  infoGrid.style.display = 'grid'
  infoGrid.style.gridTemplateColumns = '1fr 1fr 1fr'
  infoGrid.style.gap = '32px'
  infoGrid.style.marginBottom = '48px'
  
  // From section
  const from = document.createElement('div')
  
  const fromLabel = document.createElement('p')
  fromLabel.textContent = 'From'
  fromLabel.style.fontSize = '10px'
  fromLabel.style.textTransform = 'uppercase'
  fromLabel.style.letterSpacing = '0.05em'
  fromLabel.style.color = '#9ca3af'
  fromLabel.style.marginBottom = '8px'
  from.appendChild(fromLabel)
  
  const fromName = document.createElement('p')
  fromName.textContent = data.senderName
  fromName.style.fontWeight = '600'
  fromName.style.marginBottom = '4px'
  from.appendChild(fromName)
  
  const fromAddress = document.createElement('p')
  fromAddress.textContent = data.senderAddress
  fromAddress.style.fontSize = '12px'
  fromAddress.style.color = '#4b5563'
  fromAddress.style.whiteSpace = 'pre-line'
  from.appendChild(fromAddress)
  
  if (data.senderEmail) {
    const fromEmail = document.createElement('p')
    fromEmail.textContent = data.senderEmail
    fromEmail.style.fontSize = '12px'
    fromEmail.style.color = '#4b5563'
    fromEmail.style.marginTop = '4px'
    from.appendChild(fromEmail)
  }
  
  if (data.senderPhone) {
    const fromPhone = document.createElement('p')
    fromPhone.textContent = data.senderPhone
    fromPhone.style.fontSize = '12px'
    fromPhone.style.color = '#4b5563'
    from.appendChild(fromPhone)
  }
  
  if (data.senderVatNumber) {
    const fromVat = document.createElement('p')
    fromVat.innerHTML = `<span style="font-weight:600">VAT:</span> ${data.senderVatNumber}`
    fromVat.style.fontSize = '12px'
    fromVat.style.color = '#1f2937'
    fromVat.style.marginTop = '4px'
    from.appendChild(fromVat)
  }
  
  if (data.senderBankDetails) {
    const fromBank = document.createElement('p')
    fromBank.innerHTML = `<span style="font-weight:600">Bank:</span> ${data.senderBankDetails}`
    fromBank.style.fontSize = '12px'
    fromBank.style.color = '#4b5563'
    fromBank.style.marginTop = '4px'
    fromBank.style.whiteSpace = 'pre-line'
    from.appendChild(fromBank)
  }
  
  infoGrid.appendChild(from)
  
  // To section
  const to = document.createElement('div')
  
  const toLabel = document.createElement('p')
  toLabel.textContent = 'To'
  toLabel.style.fontSize = '10px'
  toLabel.style.textTransform = 'uppercase'
  toLabel.style.letterSpacing = '0.05em'
  toLabel.style.color = '#9ca3af'
  toLabel.style.marginBottom = '8px'
  to.appendChild(toLabel)
  
  const toName = document.createElement('p')
  toName.textContent = data.clientName
  toName.style.fontWeight = '600'
  toName.style.marginBottom = '4px'
  to.appendChild(toName)
  
  if (data.clientContactPerson) {
    const toContact = document.createElement('p')
    toContact.textContent = `Attn: ${data.clientContactPerson}`
    toContact.style.fontSize = '12px'
    toContact.style.color = '#4b5563'
    to.appendChild(toContact)
  }
  
  const toAddress = document.createElement('p')
  toAddress.textContent = data.clientAddress
  toAddress.style.fontSize = '12px'
  toAddress.style.color = '#4b5563'
  toAddress.style.whiteSpace = 'pre-line'
  to.appendChild(toAddress)
  
  if (data.clientEmail) {
    const toEmail = document.createElement('p')
    toEmail.textContent = data.clientEmail
    toEmail.style.fontSize = '12px'
    toEmail.style.color = '#4b5563'
    toEmail.style.marginTop = '4px'
    to.appendChild(toEmail)
  }
  
  if (data.clientPhone) {
    const toPhone = document.createElement('p')
    toPhone.textContent = data.clientPhone
    toPhone.style.fontSize = '12px'
    toPhone.style.color = '#4b5563'
    to.appendChild(toPhone)
  }
  
  if (data.clientVatNumber) {
    const toVat = document.createElement('p')
    toVat.innerHTML = `<span style="font-weight:600">VAT:</span> ${data.clientVatNumber}`
    toVat.style.fontSize = '12px'
    toVat.style.color = '#1f2937'
    toVat.style.marginTop = '4px'
    to.appendChild(toVat)
  }
  
  if (data.clientBankDetails) {
    const toBank = document.createElement('p')
    toBank.innerHTML = `<span style="font-weight:600">Bank:</span> ${data.clientBankDetails}`
    toBank.style.fontSize = '12px'
    toBank.style.color = '#4b5563'
    toBank.style.marginTop = '4px'
    toBank.style.whiteSpace = 'pre-line'
    to.appendChild(toBank)
  }
  
  infoGrid.appendChild(to)
  
  // Date section
  const dates = document.createElement('div')
  
  const dateLabel = document.createElement('p')
  dateLabel.textContent = 'Date'
  dateLabel.style.fontSize = '10px'
  dateLabel.style.textTransform = 'uppercase'
  dateLabel.style.letterSpacing = '0.05em'
  dateLabel.style.color = '#9ca3af'
  dateLabel.style.marginBottom = '8px'
  dates.appendChild(dateLabel)
  
  const dateValue = document.createElement('p')
  dateValue.textContent = data.invoiceDate
  dateValue.style.fontSize = '12px'
  dateValue.style.color = '#000000'
  dates.appendChild(dateValue)
  
  const dueLabel = document.createElement('p')
  dueLabel.textContent = 'Due'
  dueLabel.style.fontSize = '10px'
  dueLabel.style.textTransform = 'uppercase'
  dueLabel.style.letterSpacing = '0.05em'
  dueLabel.style.color = '#9ca3af'
  dueLabel.style.marginTop = '8px'
  dates.appendChild(dueLabel)
  
  const dueValue = document.createElement('p')
  dueValue.textContent = data.dueDate
  dueValue.style.fontSize = '12px'
  dueValue.style.color = '#000000'
  dueValue.style.marginTop = '4px'
  dates.appendChild(dueValue)
  
  infoGrid.appendChild(dates)
  container.appendChild(infoGrid)
  
  // Items Table
  const table = document.createElement('table')
  table.style.width = '100%'
  table.style.borderCollapse = 'collapse'
  table.style.marginBottom = '32px'
  
  // Table header
  const thead = document.createElement('thead')
  const headerRow = document.createElement('tr')
  
  const headers = [
    { text: 'Item', align: 'left' },
    { text: 'Qty', align: 'right' },
    { text: 'Rate', align: 'right' },
    { text: 'Amount', align: 'right' }
  ]
  
  headers.forEach(item => {
    const th = document.createElement('th')
    th.textContent = item.text
    th.style.textAlign = item.align as any
    th.style.paddingBottom = '8px'
    th.style.fontSize = '12px'
    th.style.fontWeight = '600'
    th.style.color = '#6b7280'
    headerRow.appendChild(th)
  })
  
  thead.appendChild(headerRow)
  table.appendChild(thead)
  
  // Table body
  const tbody = document.createElement('tbody')
  data.items.forEach((item, index) => {
    const row = document.createElement('tr')
    row.style.borderBottom = '1px solid #e5e7eb'
    
    const description = document.createElement('td')
    description.textContent = item.description
    description.style.padding = '6px 0'
    description.style.fontSize = '14px'
    description.style.color = '#000000'
    row.appendChild(description)
    
    const quantity = document.createElement('td')
    quantity.textContent = item.quantity.toString()
    quantity.style.padding = '6px 0'
    quantity.style.textAlign = 'right'
    quantity.style.fontSize = '14px'
    quantity.style.color = '#000000'
    row.appendChild(quantity)
    
    const price = document.createElement('td')
    price.textContent = `${data.currency} ${item.price.toFixed(2)}`
    price.style.padding = '6px 0'
    price.style.textAlign = 'right'
    price.style.fontSize = '14px'
    price.style.color = '#000000'
    row.appendChild(price)
    
    const amount = document.createElement('td')
    amount.textContent = `${data.currency} ${item.amount.toFixed(2)}`
    amount.style.padding = '6px 0'
    amount.style.textAlign = 'right'
    amount.style.fontSize = '14px'
    amount.style.color = '#000000'
    row.appendChild(amount)
    
    tbody.appendChild(row)
  })
  
  table.appendChild(tbody)
  container.appendChild(table)
  
  // Totals - Adjusted width and positioning
  const totals = document.createElement('div')
  totals.style.display = 'flex'
  totals.style.justifyContent = 'flex-end'
  
  const totalsBox = document.createElement('div')
  totalsBox.style.width = '280px' // Increased width to prevent content from being too far right
  
  const subtotalRow = document.createElement('div')
  subtotalRow.style.display = 'flex'
  subtotalRow.style.justifyContent = 'space-between'
  subtotalRow.style.padding = '4px 0'
  subtotalRow.style.color = '#6b7280'
  
  const subtotalLabel = document.createElement('span')
  subtotalLabel.textContent = 'Subtotal'
  subtotalLabel.style.fontSize = '12px'
  subtotalRow.appendChild(subtotalLabel)
  
  const subtotalValue = document.createElement('span')
  subtotalValue.textContent = `${data.currency} ${data.subtotal.toFixed(2)}`
  subtotalValue.style.fontSize = '12px'
  subtotalValue.style.textAlign = 'right'
  subtotalRow.appendChild(subtotalValue)
  
  totalsBox.appendChild(subtotalRow)
  
  if (data.discount > 0) {
    const discountRow = document.createElement('div')
    discountRow.style.display = 'flex'
    discountRow.style.justifyContent = 'space-between'
    discountRow.style.padding = '4px 0'
    discountRow.style.color = '#6b7280'
    
    const discountLabel = document.createElement('span')
    discountLabel.textContent = 'Discount'
    discountLabel.style.fontSize = '12px'
    discountRow.appendChild(discountLabel)
    
    const discountValue = document.createElement('span')
    discountValue.textContent = `-${data.currency} ${data.discount.toFixed(2)}`
    discountValue.style.fontSize = '12px'
    discountValue.style.textAlign = 'right'
    discountRow.appendChild(discountValue)
    
    totalsBox.appendChild(discountRow)
  }
  
  if (data.taxRate > 0) {
    const taxRow = document.createElement('div')
    taxRow.style.display = 'flex'
    taxRow.style.justifyContent = 'space-between'
    taxRow.style.padding = '4px 0'
    taxRow.style.color = '#6b7280'
    
    const taxLabel = document.createElement('span')
    taxLabel.textContent = `Tax (${data.taxRate}%)`
    taxLabel.style.fontSize = '12px'
    taxRow.appendChild(taxLabel)
    
    const taxValue = document.createElement('span')
    taxValue.textContent = `${data.currency} ${data.taxAmount.toFixed(2)}`
    taxValue.style.fontSize = '12px'
    taxValue.style.textAlign = 'right'
    taxRow.appendChild(taxValue)
    
    totalsBox.appendChild(taxRow)
  }
  
  // Add border line between tax and total for Minimal template
  const borderLine = document.createElement('div')
  borderLine.style.borderTop = '1px solid #e5e7eb'
  borderLine.style.margin = '8px 0'
  totalsBox.appendChild(borderLine)
  
  const totalRow = document.createElement('div')
  totalRow.style.display = 'flex'
  totalRow.style.justifyContent = 'space-between'
  totalRow.style.padding = '8px 0'
  totalRow.style.fontWeight = '600'
  totalRow.style.color = primaryColor
  
  const totalLabel = document.createElement('span')
  totalLabel.textContent = 'Total'
  totalLabel.style.fontSize = '12px'
  totalRow.appendChild(totalLabel)
  
  const totalValue = document.createElement('span')
  totalValue.textContent = `${data.currency} ${data.total.toFixed(2)}`
  totalValue.style.fontSize = '12px'
  totalValue.style.textAlign = 'right'
  totalRow.appendChild(totalValue)
  
  totalsBox.appendChild(totalRow)
  totals.appendChild(totalsBox)
  container.appendChild(totals)
  
  // Footer
  const footer = document.createElement('div')
  
  if (data.paymentTerms) {
    const terms = document.createElement('p')
    terms.textContent = data.paymentTerms
    terms.style.fontSize = '12px'
    terms.style.color = '#6b7280'
    footer.appendChild(terms)
  }
  
  if (data.notes) {
    const notes = document.createElement('p')
    notes.textContent = data.notes
    notes.style.fontSize = '12px'
    notes.style.color = '#6b7280'
    notes.style.marginTop = '8px'
    footer.appendChild(notes)
  }
  
  if (data.branding?.footerMessage) {
    const footerMessage = document.createElement('p')
    footerMessage.textContent = data.branding.footerMessage
    footerMessage.style.textAlign = 'center'
    footerMessage.style.fontStyle = 'italic'
    footerMessage.style.fontSize = '12px'
    footerMessage.style.color = '#6b7280'
    footerMessage.style.marginTop = '16px'
    footer.appendChild(footerMessage)
  }
  
  if (footer.children.length > 0) {
    container.appendChild(footer)
  }
}

// Professional Template Rendering
function renderProfessionalTemplate(container: HTMLElement, data: InvoiceData) {
  const primaryColor = data.branding?.primaryColor || '#1e40af'
  const secondaryColor = data.branding?.secondaryColor || '#3b82f6'
  const fontFamily = data.branding?.fontFamily || 'Arial, sans-serif'
  
  container.style.fontFamily = fontFamily
  container.style.padding = '0 32px 32px 32px' // Add padding to prevent content from touching edges
  
  // Header with gradient background
  const header = document.createElement('div')
  header.style.background = primaryColor
  header.style.padding = '20px 32px'
  header.style.marginBottom = '32px'
  header.style.color = 'white'
  
  // Logo
  if (data.branding?.logoUrl) {
    const logo = document.createElement('img')
    logo.src = data.branding.logoUrl
    logo.alt = 'Logo'
    logo.style.height = '40px'
    logo.style.marginBottom = '16px'
    logo.style.objectFit = 'contain'
    logo.crossOrigin = 'anonymous'
    header.appendChild(logo)
  }
  
  const headerTop = document.createElement('div')
  headerTop.style.display = 'flex'
  headerTop.style.justifyContent = 'space-between'
  
  const title = document.createElement('h1')
  title.textContent = 'INVOICE'
  title.style.fontSize = '24px'
  title.style.fontWeight = 'bold'
  headerTop.appendChild(title)
  
  const number = document.createElement('span')
  number.textContent = `#${data.invoiceNumber}`
  number.style.fontSize = '14px'
  headerTop.appendChild(number)
  
  header.appendChild(headerTop)
  
  const headerBottom = document.createElement('div')
  headerBottom.style.display = 'flex'
  headerBottom.style.justifyContent = 'flex-end'
  headerBottom.style.marginTop = '8px'
  
  const dateInfo = document.createElement('div')
  dateInfo.style.textAlign = 'right'
  dateInfo.style.fontSize = '10px'
  
  const issued = document.createElement('div')
  issued.textContent = `Issued: ${data.invoiceDate}`
  dateInfo.appendChild(issued)
  
  const due = document.createElement('div')
  due.textContent = `Due: ${data.dueDate}`
  due.style.marginTop = '4px'
  dateInfo.appendChild(due)
  
  headerBottom.appendChild(dateInfo)
  header.appendChild(headerBottom)
  
  container.appendChild(header)
  
  // Business Info
  const businessInfo = document.createElement('div')
  businessInfo.style.display = 'grid'
  businessInfo.style.gridTemplateColumns = '1fr 1fr'
  businessInfo.style.gap = '40px'
  businessInfo.style.marginBottom = '40px'
  
  // Billed From
  const from = document.createElement('div')
  
  const fromLabel = document.createElement('p')
  fromLabel.textContent = 'Billed From'
  fromLabel.style.fontSize = '12px'
  fromLabel.style.color = primaryColor
  fromLabel.style.marginBottom = '12px'
  from.appendChild(fromLabel)
  
  const fromName = document.createElement('p')
  fromName.textContent = data.senderName
  fromName.style.fontWeight = 'bold'
  fromName.style.fontSize = '14px'
  fromName.style.marginBottom = '4px'
  from.appendChild(fromName)
  
  const fromAddress = document.createElement('p')
  fromAddress.textContent = data.senderAddress
  fromAddress.style.fontSize = '12px'
  fromAddress.style.color = '#000000'
  fromAddress.style.whiteSpace = 'pre-line'
  from.appendChild(fromAddress)
  
  if (data.senderEmail) {
    const fromEmail = document.createElement('p')
    fromEmail.textContent = data.senderEmail
    fromEmail.style.fontSize = '12px'
    fromEmail.style.color = '#000000'
    fromEmail.style.marginTop = '4px'
    from.appendChild(fromEmail)
  }
  
  if (data.senderPhone) {
    const fromPhone = document.createElement('p')
    fromPhone.textContent = data.senderPhone
    fromPhone.style.fontSize = '12px'
    fromPhone.style.color = '#000000'
    from.appendChild(fromPhone)
  }
  
  if (data.senderVatNumber) {
    const fromVat = document.createElement('p')
    fromVat.innerHTML = `<span style="font-weight:600">VAT:</span> ${data.senderVatNumber}`
    fromVat.style.fontSize = '12px'
    fromVat.style.color = '#1f2937'
    fromVat.style.marginTop = '8px'
    from.appendChild(fromVat)
  }
  
  if (data.senderBankDetails) {
    const fromBank = document.createElement('p')
    fromBank.innerHTML = `<span style="font-weight:600">Bank:</span> ${data.senderBankDetails}`
    fromBank.style.fontSize = '10px'
    fromBank.style.color = '#000000'
    fromBank.style.marginTop = '8px'
    fromBank.style.whiteSpace = 'pre-line'
    from.appendChild(fromBank)
  }
  
  businessInfo.appendChild(from)
  
  // Billed To
  const to = document.createElement('div')
  
  const toLabel = document.createElement('p')
  toLabel.textContent = 'Billed To'
  toLabel.style.fontSize = '12px'
  toLabel.style.color = primaryColor
  toLabel.style.marginBottom = '12px'
  to.appendChild(toLabel)
  
  const toName = document.createElement('p')
  toName.textContent = data.clientName
  toName.style.fontWeight = 'bold'
  toName.style.fontSize = '14px'
  toName.style.marginBottom = '4px'
  to.appendChild(toName)
  
  if (data.clientContactPerson) {
    const toContact = document.createElement('p')
    toContact.textContent = `Attn: ${data.clientContactPerson}`
    toContact.style.fontSize = '12px'
    toContact.style.color = '#000000'
    to.appendChild(toContact)
  }
  
  const toAddress = document.createElement('p')
  toAddress.textContent = data.clientAddress
  toAddress.style.fontSize = '12px'
  toAddress.style.color = '#000000'
  toAddress.style.whiteSpace = 'pre-line'
  to.appendChild(toAddress)
  
  if (data.clientEmail) {
    const toEmail = document.createElement('p')
    toEmail.textContent = data.clientEmail
    toEmail.style.fontSize = '12px'
    toEmail.style.color = '#000000'
    toEmail.style.marginTop = '4px'
    to.appendChild(toEmail)
  }
  
  if (data.clientPhone) {
    const toPhone = document.createElement('p')
    toPhone.textContent = data.clientPhone
    toPhone.style.fontSize = '12px'
    toPhone.style.color = '#000000'
    to.appendChild(toPhone)
  }
  
  if (data.clientVatNumber) {
    const toVat = document.createElement('p')
    toVat.innerHTML = `<span style="font-weight:600">VAT:</span> ${data.clientVatNumber}`
    toVat.style.fontSize = '12px'
    toVat.style.color = '#1f2937'
    toVat.style.marginTop = '8px'
    to.appendChild(toVat)
  }
  
  if (data.clientBankDetails) {
    const toBank = document.createElement('p')
    toBank.innerHTML = `<span style="font-weight:600">Bank:</span> ${data.clientBankDetails}`
    toBank.style.fontSize = '10px'
    toBank.style.color = '#000000'
    toBank.style.marginTop = '8px'
    toBank.style.whiteSpace = 'pre-line'
    to.appendChild(toBank)
  }
  
  businessInfo.appendChild(to)
  container.appendChild(businessInfo)
  
  // Items Table
  const table = document.createElement('table')
  table.style.width = '100%'
  table.style.borderCollapse = 'collapse'
  table.style.marginBottom = '32px'
  
  // Table header
  const thead = document.createElement('thead')
  const headerRow = document.createElement('tr')
  headerRow.style.backgroundColor = primaryColor
  headerRow.style.color = 'white'
  
  const headers = ['Description', 'Qty', 'Rate', 'Amount']
  headers.forEach(text => {
    const th = document.createElement('th')
    th.textContent = text
    th.style.textAlign = text === 'Description' ? 'left' : 'center'
    th.style.padding = '8px 16px'
    th.style.fontSize = '12px'
    th.style.fontWeight = '600'
    headerRow.appendChild(th)
  })
  
  thead.appendChild(headerRow)
  table.appendChild(thead)
  
  // Table body
  const tbody = document.createElement('tbody')
  data.items.forEach((item, index) => {
    const row = document.createElement('tr')
    
    // Alternate row colors
    if (index % 2 === 0) {
      row.style.backgroundColor = '#f9fafb'
    }
    
    const description = document.createElement('td')
    description.textContent = item.description
    description.style.padding = '8px 16px'
    description.style.fontSize = '14px'
    description.style.color = '#000000'
    row.appendChild(description)
    
    const quantity = document.createElement('td')
    quantity.textContent = item.quantity.toString()
    quantity.style.padding = '8px 16px'
    quantity.style.textAlign = 'center'
    quantity.style.fontSize = '14px'
    quantity.style.color = '#000000'
    row.appendChild(quantity)
    
    const price = document.createElement('td')
    price.textContent = `${data.currency} ${item.price.toFixed(2)}`
    price.style.padding = '8px 16px'
    price.style.textAlign = 'right'
    price.style.fontSize = '14px'
    price.style.color = '#000000'
    row.appendChild(price)
    
    const amount = document.createElement('td')
    amount.textContent = `${data.currency} ${item.amount.toFixed(2)}`
    amount.style.padding = '8px 16px'
    amount.style.textAlign = 'right'
    amount.style.fontSize = '14px'
    amount.style.color = '#000000'
    row.appendChild(amount)
    
    tbody.appendChild(row)
  })
  
  table.appendChild(tbody)
  container.appendChild(table)
  
  // Totals - Adjusted width and positioning
  const totals = document.createElement('div')
  totals.style.display = 'flex'
  totals.style.justifyContent = 'flex-end'
  
  const totalsBox = document.createElement('div')
  totalsBox.style.width = '280px' // Standardized width
  totalsBox.style.backgroundColor = '#f9fafb'
  totalsBox.style.padding = '0 20px 20px 20px'
  
  const subtotalRow = document.createElement('div')
  subtotalRow.style.display = 'flex'
  subtotalRow.style.justifyContent = 'space-between'
  subtotalRow.style.padding = '8px 0'
  subtotalRow.style.color = '#000000'
  
  const subtotalLabel = document.createElement('span')
  subtotalLabel.textContent = 'Subtotal:'
  subtotalRow.appendChild(subtotalLabel)
  
  const subtotalValue = document.createElement('span')
  subtotalValue.textContent = `${data.currency} ${data.subtotal.toFixed(2)}`
  subtotalRow.appendChild(subtotalValue)
  
  totalsBox.appendChild(subtotalRow)
  
  if (data.discount > 0) {
    const discountRow = document.createElement('div')
    discountRow.style.display = 'flex'
    discountRow.style.justifyContent = 'space-between'
    discountRow.style.padding = '8px 0'
    discountRow.style.color = '#000000'
    
    const discountLabel = document.createElement('span')
    discountLabel.textContent = 'Discount:'
    discountRow.appendChild(discountLabel)
    
    const discountValue = document.createElement('span')
    discountValue.textContent = `-${data.currency} ${data.discount.toFixed(2)}`
    discountRow.appendChild(discountValue)
    
    totalsBox.appendChild(discountRow)
  }
  
  if (data.taxRate > 0) {
    const taxRow = document.createElement('div')
    taxRow.style.display = 'flex'
    taxRow.style.justifyContent = 'space-between'
    taxRow.style.padding = '8px 0'
    taxRow.style.color = '#000000'
    
    const taxLabel = document.createElement('span')
    taxLabel.textContent = `Tax (${data.taxRate}%):`
    taxRow.appendChild(taxLabel)
    
    const taxValue = document.createElement('span')
    taxValue.textContent = `${data.currency} ${data.taxAmount.toFixed(2)}`
    taxRow.appendChild(taxValue)
    
    totalsBox.appendChild(taxRow)
  }
  
  const totalDueRow = document.createElement('div')
  totalDueRow.style.display = 'flex'
  totalDueRow.style.justifyContent = 'space-between'
  totalDueRow.style.padding = '16px 0'
  totalDueRow.style.backgroundColor = primaryColor
  totalDueRow.style.color = 'white'
  totalDueRow.style.fontWeight = 'bold'
  totalDueRow.style.marginTop = '20px'
  
  const totalDueLabel = document.createElement('span')
  totalDueLabel.textContent = 'Total Due:'
  totalDueRow.appendChild(totalDueLabel)
  
  const totalDueValue = document.createElement('span')
  totalDueValue.textContent = `${data.currency} ${data.total.toFixed(2)}`
  totalDueRow.appendChild(totalDueValue)
  
  totalsBox.appendChild(totalDueRow)
  totals.appendChild(totalsBox)
  container.appendChild(totals)
  
  // Footer
  const footer = document.createElement('div')
  
  if (data.paymentTerms) {
    const terms = document.createElement('div')
    terms.style.marginBottom = '20px'
    
    const termsLabel = document.createElement('p')
    termsLabel.textContent = 'Payment Terms:'
    termsLabel.style.fontSize = '14px'
    termsLabel.style.fontWeight = 'bold'
    termsLabel.style.color = primaryColor
    termsLabel.style.marginBottom = '8px'
    terms.appendChild(termsLabel)
    
    const termsText = document.createElement('p')
    termsText.textContent = data.paymentTerms
    termsText.style.fontSize = '12px'
    termsText.style.color = '#000000'
    terms.appendChild(termsText)
    
    footer.appendChild(terms)
  }
  
  if (data.notes) {
    const notes = document.createElement('div')
    notes.style.marginBottom = '20px'
    
    const notesLabel = document.createElement('p')
    notesLabel.textContent = 'Notes:'
    notesLabel.style.fontSize = '14px'
    notesLabel.style.fontWeight = 'bold'
    notesLabel.style.color = primaryColor
    notesLabel.style.marginBottom = '8px'
    notes.appendChild(notesLabel)
    
    const notesText = document.createElement('p')
    notesText.textContent = data.notes
    notesText.style.fontSize = '12px'
    notesText.style.color = '#000000'
    notes.appendChild(notesText)
    
    footer.appendChild(notes)
  }
  
  if (data.branding?.footerMessage) {
    const footerMessage = document.createElement('p')
    footerMessage.textContent = data.branding.footerMessage
    footerMessage.style.textAlign = 'center'
    footerMessage.style.fontStyle = 'italic'
    footerMessage.style.fontSize = '12px'
    footerMessage.style.color = primaryColor
    footer.appendChild(footerMessage)
  }
  
  if (footer.children.length > 0) {
    container.appendChild(footer)
  }
}

// Keep the old function for backward compatibility but don't use it
export async function exportToPDFFromElement(invoiceData: InvoiceData, element: HTMLElement) {
  try {
    // This function is deprecated and should not be used
    // We're now using the direct PDF generation approach
    await exportToPDF(invoiceData)
  } catch (error) {
    console.error('PDF export error:', error)
    throw new Error('Failed to export PDF: ' + (error instanceof Error ? error.message : 'Unknown error'))
  }
}