'use client'

import { useState, useEffect, useRef } from 'react'
import { InvoiceData } from '@/types/invoice'
import { ModernTemplate, ClassicTemplate, MinimalTemplate, ProfessionalTemplate } from './InvoiceTemplates'

interface MultiPageInvoicePreviewProps {
  invoiceData: InvoiceData | null
}

export default function MultiPageInvoicePreview({ invoiceData }: MultiPageInvoicePreviewProps) {
  const [pages, setPages] = useState<JSX.Element[]>([])
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!invoiceData) {
      setPages([])
      return
    }

    // For now, we'll show the standard single page preview
    // In a more advanced implementation, we would dynamically split content
    let templateElement: JSX.Element
    
    switch (invoiceData.template) {
      case 'classic':
        templateElement = <ClassicTemplate data={invoiceData} />
        break
      case 'minimal':
        templateElement = <MinimalTemplate data={invoiceData} />
        break
      case 'professional':
        templateElement = <ProfessionalTemplate data={invoiceData} />
        break
      default:
        templateElement = <ModernTemplate data={invoiceData} />
    }
    
    setPages([templateElement])
  }, [invoiceData])

  if (!invoiceData) {
    return (
      <div className="flex items-center justify-center min-h-[600px]">
        <div className="text-center">
          <p className="text-body text-[#4A4F5C] dark:text-[#E8EAED] mb-1">Your invoice will appear here</p>
          <p className="text-caption text-[#4A4F5C] dark:text-[#E8EAED]">Enter details and click generate</p>
        </div>
      </div>
    )
  }

  return (
    <div ref={containerRef} className="space-y-8">
      {pages.map((page, index) => (
        <div 
          key={index} 
          className="border border-[#E8EAED] dark:border-[#2A2D3B] rounded-xl overflow-hidden bg-white dark:bg-[#1A1D2B]"
        >
          {page}
        </div>
      ))}
      
      {pages.length > 1 && (
        <div className="text-center text-sm text-gray-500 dark:text-gray-400">
          {pages.length} pages total
        </div>
      )}
    </div>
  )
}