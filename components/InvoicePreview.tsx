'use client'

import { useRef } from 'react'
import { Download, FileText, Loader2, Save } from 'lucide-react'
import { InvoiceData } from '@/types/invoice'
import { exportToPDF } from '@/lib/export-service'
import { Button } from '@/components/ui/button'
import MultiPageInvoicePreview from './MultiPageInvoicePreview'

interface InvoicePreviewProps {
  invoiceData: InvoiceData | null
  loading: boolean
  saving?: boolean
  savedInvoiceId?: string | null
  onSave?: (data: InvoiceData) => void
  onEdit?: () => void // Add onEdit prop
}

export default function InvoicePreview({ 
  invoiceData, 
  loading, 
  saving = false,
  savedInvoiceId = null,
  onSave,
  onEdit // Destructure onEdit prop
}: InvoicePreviewProps) {
  const invoiceRef = useRef<HTMLDivElement>(null)

  const handleExport = async () => {
    if (!invoiceData) {
      alert('No invoice data to export')
      return
    }

    try {
      // Show loading state
      const originalText = document.body.style.cursor
      document.body.style.cursor = 'wait'
      
      // Use the improved PDF generation approach with proper multi-page support
      const { exportToPDF } = await import('@/lib/export-service')
      await exportToPDF(invoiceData)
      
      // Restore cursor
      document.body.style.cursor = originalText
    } catch (error) {
      console.error('Export error:', error)
      document.body.style.cursor = 'default'
      alert('Failed to export invoice: ' + (error instanceof Error ? error.message : 'Unknown error'))
    }
  }

  if (loading) {
    return (
      <div className="card flex items-center justify-center min-h-[600px]">
        <div className="text-center">
          <div className="skeleton w-12 h-12 rounded-lg mx-auto mb-4 bg-[#E8EAED] dark:bg-[#2A2D3B]" />
          <p className="text-caption text-[#4A4F5C] dark:text-[#E8EAED]">Generating your invoice...</p>
        </div>
      </div>
    )
  }

  if (!invoiceData) {
    return (
      <div className="card flex items-center justify-center min-h-[600px]">
        <div className="text-center">
          <FileText className="w-16 h-16 text-[#E8EAED] dark:text-[#2A2D3B] mx-auto mb-4" strokeWidth={1} />
          <p className="text-body text-[#4A4F5C] dark:text-[#E8EAED] mb-1">Your invoice will appear here</p>
          <p className="text-caption text-[#4A4F5C] dark:text-[#E8EAED]">Enter details and click generate</p>
        </div>
      </div>
    )
  }

  return (
    <div className="card">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-h2 text-[#1A1D2B] dark:text-white">Preview</h2>
        <div className="flex gap-2">
          {onSave && (
            <Button
              onClick={() => onSave(invoiceData)}
              disabled={saving}
              variant="secondary"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" strokeWidth={1.5} />
                  <span>{savedInvoiceId ? 'Update' : 'Save'}</span>
                </>
              )}
            </Button>
          )}
          <Button
            onClick={handleExport}
            variant="primary"
          >
            <Download className="w-4 h-4" strokeWidth={1.5} />
            <span>PDF</span>
          </Button>
          {/* Edit Invoice button - only shown when onEdit prop is provided */}
          {onEdit && (
            <Button
              onClick={onEdit}
              variant="outline"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
              <span>Edit Invoice</span>
            </Button>
          )}
        </div>
      </div>

      <MultiPageInvoicePreview invoiceData={invoiceData} />
    </div>
  )
}