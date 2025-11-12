'use client'

import { InvoiceData } from '@/types/invoice'

interface TemplateProps {
  data: InvoiceData
}

export function ModernTemplate({ data }: TemplateProps) {
  const primaryColor = data.branding?.primaryColor || '#0ea5e9'
  const secondaryColor = data.branding?.secondaryColor || '#0284c7'
  const fontFamily = data.branding?.fontFamily || 'Inter'

  return (
    <div 
      style={{ 
        fontFamily, 
        backgroundColor: 'white', 
        color: 'black',
        width: '794px', // A4 width at 96 DPI
        minHeight: '1123px' // A4 height at 96 DPI
      }} 
      className="p-8 bg-white"
    >
      {/* Header with Logo */}
      <div className="flex justify-between items-start mb-8 pb-6 border-b-2" style={{ borderColor: primaryColor }}>
        <div>
          {data.branding?.logoUrl && (
            <img 
              src={data.branding.logoUrl} 
              alt="Logo" 
              className="h-16 mb-4 object-contain"
              crossOrigin="anonymous"
              referrerPolicy="no-referrer"
              style={{ maxWidth: '100%', height: 'auto' }}
            />
          )}
          <h1 className="text-4xl font-bold mb-2" style={{ color: primaryColor }}>INVOICE</h1>
          <p className="text-gray-600">#{data.invoiceNumber}</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-semibold" style={{ color: secondaryColor }}>Invoice Date</p>
          <p className="font-semibold text-gray-900">{data.invoiceDate}</p>
          <p className="text-sm font-semibold mt-2" style={{ color: secondaryColor }}>Due Date</p>
          <p className="font-semibold text-gray-900">{data.dueDate}</p>
        </div>
      </div>

      {/* From & To */}
      <div className="grid grid-cols-2 gap-8 mb-8">
        <div>
          <p className="text-xs font-bold uppercase mb-2" style={{ color: primaryColor }}>From</p>
          <p className="font-bold text-gray-900 text-lg">{data.senderName}</p>
          <p className="text-gray-600 text-sm whitespace-pre-line">{data.senderAddress}</p>
          {data.senderEmail && <p className="text-gray-600 text-sm mt-1">{data.senderEmail}</p>}
          {data.senderPhone && <p className="text-gray-600 text-sm">{data.senderPhone}</p>}
          {data.senderVatNumber && (
            <p className="text-gray-800 text-sm mt-2">
              <span className="font-semibold">VAT:</span> {data.senderVatNumber}
            </p>
          )}
          {data.senderBankDetails && (
            <p className="text-gray-600 text-xs mt-2 whitespace-pre-line">
              <span className="font-semibold">Bank:</span> {data.senderBankDetails}
            </p>
          )}
        </div>
        <div>
          <p className="text-xs font-bold uppercase mb-2" style={{ color: primaryColor }}>Bill To</p>
          <p className="font-bold text-gray-900 text-lg">{data.clientName}</p>
          {data.clientContactPerson && (
            <p className="text-gray-600 text-sm">Attn: {data.clientContactPerson}</p>
          )}
          <p className="text-gray-600 text-sm whitespace-pre-line">{data.clientAddress}</p>
          {data.clientEmail && <p className="text-gray-600 text-sm mt-1">{data.clientEmail}</p>}
          {data.clientPhone && <p className="text-gray-600 text-sm">{data.clientPhone}</p>}
          {data.clientVatNumber && (
            <p className="text-gray-800 text-sm mt-2">
              <span className="font-semibold">VAT:</span> {data.clientVatNumber}
            </p>
          )}
          {data.clientBankDetails && (
            <p className="text-gray-600 text-xs mt-2 whitespace-pre-line">
              <span className="font-semibold">Bank:</span> {data.clientBankDetails}
            </p>
          )}
        </div>
      </div>

      {/* Items Table */}
      <div className="mb-8">
        <table className="w-full">
          <thead>
            <tr style={{ backgroundColor: primaryColor, color: 'white' }}>
              <th className="text-left py-3 px-4 text-sm font-semibold">Description</th>
              <th className="text-right py-3 px-4 text-sm font-semibold">Qty</th>
              <th className="text-right py-3 px-4 text-sm font-semibold">Price</th>
              <th className="text-right py-3 px-4 text-sm font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((item, index) => (
              <tr key={index} className="border-b border-gray-200">
                <td className="py-3 px-4 text-gray-900">{item.description}</td>
                <td className="text-right py-3 px-4 text-gray-900">{item.quantity}</td>
                <td className="text-right py-3 px-4 text-gray-900">{data.currency} {item.price.toFixed(2)}</td>
                <td className="text-right py-3 px-4 text-gray-900">{data.currency} {item.amount.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="flex justify-end mb-8">
        <div className="w-72">
          <div className="flex justify-between py-2 text-gray-700">
            <span>Subtotal:</span>
            <span>{data.currency} {data.subtotal.toFixed(2)}</span>
          </div>
          {data.discount > 0 && (
            <div className="flex justify-between py-2 text-gray-700">
              <span>Discount:</span>
              <span>-{data.currency} {data.discount.toFixed(2)}</span>
            </div>
          )}
          {data.taxRate > 0 && (
            <div className="flex justify-between py-2 text-gray-700">
              <span>Tax ({data.taxRate}%):</span>
              <span>{data.currency} {data.taxAmount.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between py-3 border-t-2 font-bold text-lg" style={{ borderColor: primaryColor, color: primaryColor }}>
            <span>Total:</span>
            <span>{data.currency} {data.total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      {(data.notes || data.paymentTerms || data.branding?.footerMessage) && (
        <div className="border-t-2 pt-6" style={{ borderColor: primaryColor }}>
          {data.paymentTerms && (
            <div className="mb-3">
              <p className="text-xs font-bold uppercase mb-1" style={{ color: primaryColor }}>Payment Terms</p>
              <p className="text-sm text-gray-700">{data.paymentTerms}</p>
            </div>
          )}
          {data.notes && (
            <div className="mb-3">
              <p className="text-xs font-bold uppercase mb-1" style={{ color: primaryColor }}>Notes</p>
              <p className="text-sm text-gray-700">{data.notes}</p>
            </div>
          )}
          {data.branding?.footerMessage && (
            <div className="mt-4 text-center">
              <p className="text-sm italic" style={{ color: secondaryColor }}>{data.branding.footerMessage}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export function ClassicTemplate({ data }: TemplateProps) {
  const primaryColor = data.branding?.primaryColor || '#1f2937'
  const fontFamily = data.branding?.fontFamily || 'Georgia'

  return (
    <div style={{ fontFamily }} className="bg-white p-8">
      {/* Decorative border */}
      <div className="border-4 border-double p-6" style={{ borderColor: primaryColor }}>
        {/* Header */}
        <div className="text-center mb-6 pb-4 border-b" style={{ borderColor: primaryColor }}>
          {data.branding?.logoUrl && (
            <img 
              src={data.branding.logoUrl} 
              alt="Logo" 
              className="h-20 mx-auto mb-3 object-contain"
              crossOrigin="anonymous"
              referrerPolicy="no-referrer"
            />
          )}
          <h1 className="text-5xl font-serif mb-2" style={{ color: primaryColor }}>INVOICE</h1>
          <p className="text-gray-600 text-lg">No. {data.invoiceNumber}</p>
        </div>

        {/* Dates */}
        <div className="flex justify-between mb-6 text-sm">
          <div>
            <span className="font-semibold">Date: </span>
            <span>{data.invoiceDate}</span>
          </div>
          <div>
            <span className="font-semibold">Due: </span>
            <span>{data.dueDate}</span>
          </div>
        </div>

        {/* From & To */}
        <div className="grid grid-cols-2 gap-6 mb-8">
          <div className="border p-4" style={{ borderColor: primaryColor }}>
            <p className="font-bold mb-2 uppercase text-sm" style={{ color: primaryColor }}>From:</p>
            <p className="font-bold text-lg">{data.senderName}</p>
            <p className="text-sm text-gray-700 whitespace-pre-line">{data.senderAddress}</p>
            {data.senderEmail && <p className="text-sm text-gray-700">{data.senderEmail}</p>}
            {data.senderPhone && <p className="text-sm text-gray-700">{data.senderPhone}</p>}
            {data.senderVatNumber && (
              <p className="text-sm text-gray-800 mt-1">
                <span className="font-semibold">VAT:</span> {data.senderVatNumber}
              </p>
            )}
            {data.senderBankDetails && (
              <p className="text-xs text-gray-700 mt-1 whitespace-pre-line">
                <span className="font-semibold">Bank:</span> {data.senderBankDetails}
              </p>
            )}
          </div>
          <div className="border p-4" style={{ borderColor: primaryColor }}>
            <p className="font-bold mb-2 uppercase text-sm" style={{ color: primaryColor }}>To:</p>
            <p className="font-bold text-lg">{data.clientName}</p>
            {data.clientContactPerson && (
              <p className="text-sm text-gray-700">Attn: {data.clientContactPerson}</p>
            )}
            <p className="text-sm text-gray-700 whitespace-pre-line">{data.clientAddress}</p>
            {data.clientEmail && <p className="text-sm text-gray-700">{data.clientEmail}</p>}
            {data.clientPhone && <p className="text-sm text-gray-700">{data.clientPhone}</p>}
            {data.clientVatNumber && (
              <p className="text-sm text-gray-800 mt-1">
                <span className="font-semibold">VAT:</span> {data.clientVatNumber}
              </p>
            )}
          </div>
        </div>

        {/* Items */}
        <table className="w-full mb-6">
          <thead>
            <tr className="border-b-2" style={{ borderColor: primaryColor }}>
              <th className="text-left py-2 px-2 font-semibold">Description</th>
              <th className="text-center py-2 px-2 font-semibold">Qty</th>
              <th className="text-right py-2 px-2 font-semibold">Price</th>
              <th className="text-right py-2 px-2 font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((item, index) => (
              <tr key={index} className="border-b">
                <td className="py-3 px-2">{item.description}</td>
                <td className="text-center py-3 px-2">{item.quantity}</td>
                <td className="text-right py-3 px-2">{data.currency} {item.price.toFixed(2)}</td>
                <td className="text-right py-3 px-2">{data.currency} {item.amount.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="flex justify-end">
          <div className="w-64 border-t-2 pt-2" style={{ borderColor: primaryColor }}>
            <div className="flex justify-between py-1">
              <span>Subtotal:</span>
              <span>{data.currency} {data.subtotal.toFixed(2)}</span>
            </div>
            {data.discount > 0 && (
              <div className="flex justify-between py-1">
                <span>Discount:</span>
                <span>-{data.currency} {data.discount.toFixed(2)}</span>
              </div>
            )}
            {data.taxRate > 0 && (
              <div className="flex justify-between py-1">
                <span>Tax ({data.taxRate}%):</span>
                <span>{data.currency} {data.taxAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between py-2 border-t-2 font-bold text-lg mt-2" style={{ borderColor: primaryColor }}>
              <span>TOTAL:</span>
              <span>{data.currency} {data.total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        {(data.notes || data.paymentTerms || data.branding?.footerMessage) && (
          <div className="mt-6 pt-4 border-t text-sm" style={{ borderColor: primaryColor }}>
            {data.paymentTerms && <p className="mb-2"><strong>Payment Terms:</strong> {data.paymentTerms}</p>}
            {data.notes && <p className="mb-2"><strong>Notes:</strong> {data.notes}</p>}
            {data.branding?.footerMessage && (
              <p className="text-center italic mt-4">{data.branding.footerMessage}</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export function MinimalTemplate({ data }: TemplateProps) {
  const primaryColor = data.branding?.primaryColor || '#000000'
  const fontFamily = data.branding?.fontFamily || 'Helvetica'

  return (
    <div style={{ fontFamily }} className="p-8 bg-white">
      {/* Header */}
      <div className="mb-12">
        {data.branding?.logoUrl && (
          <img 
            src={data.branding.logoUrl} 
            alt="Logo" 
            className="h-12 mb-6 object-contain"
            crossOrigin="anonymous"
            referrerPolicy="no-referrer"
          />
        )}
        <div className="flex justify-between items-end border-b pb-2" style={{ borderColor: primaryColor }}>
          <h1 className="text-3xl font-light" style={{ color: primaryColor }}>Invoice</h1>
          <span className="text-sm text-gray-500">#{data.invoiceNumber}</span>
        </div>
      </div>

      {/* Info Grid */}
      <div className="grid grid-cols-3 gap-8 mb-12 text-sm">
        <div>
          <p className="text-xs uppercase tracking-wide text-gray-400 mb-2">From</p>
          <p className="font-semibold">{data.senderName}</p>
          <p className="text-gray-600 text-xs whitespace-pre-line">{data.senderAddress}</p>
          {data.senderEmail && <p className="text-gray-600 text-xs mt-1">{data.senderEmail}</p>}
          {data.senderPhone && <p className="text-gray-600 text-xs">{data.senderPhone}</p>}
          {data.senderVatNumber && (
            <p className="text-gray-700 text-xs mt-1">
              <span className="font-semibold">VAT:</span> {data.senderVatNumber}
            </p>
          )}
          {data.senderBankDetails && (
            <p className="text-gray-600 text-xs mt-1 whitespace-pre-line">
              <span className="font-semibold">Bank:</span> {data.senderBankDetails}
            </p>
          )}
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-gray-400 mb-2">To</p>
          <p className="font-semibold">{data.clientName}</p>
          {data.clientContactPerson && (
            <p className="text-gray-600 text-xs">Attn: {data.clientContactPerson}</p>
          )}
          <p className="text-gray-600 text-xs whitespace-pre-line">{data.clientAddress}</p>
          {data.clientEmail && <p className="text-gray-600 text-xs mt-1">{data.clientEmail}</p>}
          {data.clientVatNumber && (
            <p className="text-gray-700 text-xs mt-1">
              <span className="font-semibold">VAT:</span> {data.clientVatNumber}
            </p>
          )}
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-gray-400 mb-2">Date</p>
          <p className="text-xs">{data.invoiceDate}</p>
          <p className="text-xs uppercase tracking-wide text-gray-400 mt-3 mb-2">Due</p>
          <p className="text-xs">{data.dueDate}</p>
        </div>
      </div>

      {/* Items */}
      <table className="w-full mb-8 text-sm">
        <thead>
          <tr className="border-b" style={{ borderColor: primaryColor }}>
            <th className="text-left py-2 font-normal text-xs uppercase tracking-wide text-gray-500">Item</th>
            <th className="text-right py-2 font-normal text-xs uppercase tracking-wide text-gray-500">Qty</th>
            <th className="text-right py-2 font-normal text-xs uppercase tracking-wide text-gray-500">Rate</th>
            <th className="text-right py-2 font-normal text-xs uppercase tracking-wide text-gray-500">Amount</th>
          </tr>
        </thead>
        <tbody>
          {data.items.map((item, index) => (
            <tr key={index} className="border-b border-gray-100">
              <td className="py-3">{item.description}</td>
              <td className="text-right py-3">{item.quantity}</td>
              <td className="text-right py-3">{data.currency} {item.price.toFixed(2)}</td>
              <td className="text-right py-3">{data.currency} {item.amount.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="flex justify-end mb-8">
        <div className="w-64 text-sm">
          <div className="flex justify-between py-1 text-gray-600">
            <span>Subtotal</span>
            <span>{data.currency} {data.subtotal.toFixed(2)}</span>
          </div>
          {data.discount > 0 && (
            <div className="flex justify-between py-1 text-gray-600">
              <span>Discount</span>
              <span>-{data.currency} {data.discount.toFixed(2)}</span>
            </div>
          )}
          {data.taxRate > 0 && (
            <div className="flex justify-between py-1 text-gray-600">
              <span>Tax ({data.taxRate}%)</span>
              <span>{data.currency} {data.taxAmount.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between py-3 border-t mt-2 font-semibold" style={{ borderColor: primaryColor }}>
            <span>Total</span>
            <span>{data.currency} {data.total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      {(data.notes || data.paymentTerms || data.branding?.footerMessage) && (
        <div className="text-xs text-gray-500 space-y-2">
          {data.paymentTerms && <p>{data.paymentTerms}</p>}
          {data.notes && <p>{data.notes}</p>}
          {data.branding?.footerMessage && (
            <p className="text-center mt-6 italic">{data.branding.footerMessage}</p>
          )}
        </div>
      )}
    </div>
  )
}

export function ProfessionalTemplate({ data }: TemplateProps) {
  const primaryColor = data.branding?.primaryColor || '#1e40af'
  const secondaryColor = data.branding?.secondaryColor || '#3b82f6'
  const fontFamily = data.branding?.fontFamily || 'Arial'

  return (
    <div style={{ fontFamily }} className="p-8 bg-white">
      {/* Header Bar */}
      <div className="p-6 text-white mb-8" style={{ background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)` }}>
        <div className="flex justify-between items-center">
          <div>
            {data.branding?.logoUrl && (
              <div className="bg-white p-2 rounded mb-2 inline-block">
                <img 
                  src={data.branding.logoUrl} 
                  alt="Logo" 
                  className="h-10 object-contain"
                  crossOrigin="anonymous"
                  referrerPolicy="no-referrer"
                />
              </div>
            )}
            <h1 className="text-3xl font-bold">INVOICE</h1>
          </div>
          <div className="text-right">
            <p className="text-xl font-bold">#{data.invoiceNumber}</p>
            <p className="text-sm opacity-90">Issued: {data.invoiceDate}</p>
            <p className="text-sm opacity-90">Due: {data.dueDate}</p>
          </div>
        </div>
      </div>

      {/* Business Info */}
      <div className="grid grid-cols-2 gap-8 mb-8 px-6">
        <div className="bg-gray-50 p-4 rounded">
          <p className="text-xs font-bold uppercase mb-2" style={{ color: primaryColor }}>Billed From</p>
          <p className="font-bold text-lg">{data.senderName}</p>
          <p className="text-sm text-gray-600 whitespace-pre-line">{data.senderAddress}</p>
          {data.senderEmail && <p className="text-sm text-gray-600 mt-1">{data.senderEmail}</p>}
          {data.senderPhone && <p className="text-sm text-gray-600">{data.senderPhone}</p>}
          {data.senderVatNumber && (
            <p className="text-sm text-gray-700 mt-2">
              <span className="font-semibold">VAT:</span> {data.senderVatNumber}
            </p>
          )}
          {data.senderBankDetails && (
            <p className="text-xs text-gray-600 mt-2 whitespace-pre-line">
              <span className="font-semibold">Bank:</span> {data.senderBankDetails}
            </p>
          )}
        </div>
        <div className="bg-gray-50 p-4 rounded">
          <p className="text-xs font-bold uppercase mb-2" style={{ color: primaryColor }}>Billed To</p>
          <p className="font-bold text-lg">{data.clientName}</p>
          {data.clientContactPerson && (
            <p className="text-sm text-gray-600">Attn: {data.clientContactPerson}</p>
          )}
          <p className="text-sm text-gray-600 whitespace-pre-line mt-1">{data.clientAddress}</p>
          {data.clientEmail && <p className="text-sm text-gray-600 mt-1">{data.clientEmail}</p>}
          {data.clientPhone && <p className="text-sm text-gray-600">{data.clientPhone}</p>}
          {data.clientVatNumber && (
            <p className="text-sm text-gray-700 mt-2">
              <span className="font-semibold">VAT:</span> {data.clientVatNumber}
            </p>
          )}
          {data.clientBankDetails && (
            <p className="text-xs text-gray-600 mt-2 whitespace-pre-line">
              <span className="font-semibold">Bank:</span> {data.clientBankDetails}
            </p>
          )}
        </div>
      </div>

      {/* Items */}
      <div className="px-6 mb-8">
        <table className="w-full">
          <thead>
            <tr className="text-white" style={{ backgroundColor: primaryColor }}>
              <th className="text-left py-3 px-4 font-semibold">Description</th>
              <th className="text-center py-3 px-4 font-semibold">Qty</th>
              <th className="text-right py-3 px-4 font-semibold">Rate</th>
              <th className="text-right py-3 px-4 font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((item, index) => (
              <tr key={index} className={index % 2 === 0 ? 'bg-gray-50' : ''}>
                <td className="py-3 px-4">{item.description}</td>
                <td className="text-center py-3 px-4">{item.quantity}</td>
                <td className="text-right py-3 px-4">{data.currency} {item.price.toFixed(2)}</td>
                <td className="text-right py-3 px-4 font-semibold">{data.currency} {item.amount.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="px-6 mb-8">
        <div className="flex justify-end">
          <div className="w-80 bg-gray-50 p-4 rounded">
            <div className="flex justify-between py-2 text-gray-700">
              <span>Subtotal:</span>
              <span className="font-semibold">{data.currency} {data.subtotal.toFixed(2)}</span>
            </div>
            {data.discount > 0 && (
              <div className="flex justify-between py-2 text-gray-700">
                <span>Discount:</span>
                <span className="font-semibold">-{data.currency} {data.discount.toFixed(2)}</span>
              </div>
            )}
            {data.taxRate > 0 && (
              <div className="flex justify-between py-2 text-gray-700">
                <span>Tax ({data.taxRate}%):</span>
                <span className="font-semibold">{data.currency} {data.taxAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between py-3 border-t-2 mt-2 text-xl font-bold text-white px-4 py-3 rounded" style={{ backgroundColor: primaryColor, borderColor: primaryColor }}>
              <span>Total Due:</span>
              <span>{data.currency} {data.total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      {(data.notes || data.paymentTerms || data.branding?.footerMessage) && (
        <div className="px-6 py-4 bg-gray-50 text-sm">
          {data.paymentTerms && (
            <p className="mb-2"><span className="font-semibold">Payment Terms:</span> {data.paymentTerms}</p>
          )}
          {data.notes && (
            <p className="mb-2"><span className="font-semibold">Notes:</span> {data.notes}</p>
          )}
          {data.branding?.footerMessage && (
            <p className="text-center mt-4 italic" style={{ color: primaryColor }}>{data.branding.footerMessage}</p>
          )}
        </div>
      )}
    </div>
  )
}
