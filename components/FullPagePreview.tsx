'use client'

import { useState, useEffect } from 'react'
import InvoicePreview from '@/components/InvoicePreview'
import { InvoiceData } from '@/types/invoice'
import { Button } from '@/components/ui/button'
import { X } from 'lucide-react'

interface FullPagePreviewProps {
  invoiceData: InvoiceData
  onEdit: () => void
  saving?: boolean
  savedInvoiceId?: string | null
  onSave?: (data: InvoiceData) => void
}

export default function FullPagePreview({ 
  invoiceData, 
  onEdit,
  saving = false,
  savedInvoiceId = null,
  onSave
}: FullPagePreviewProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Trigger entrance animation
    const timer = setTimeout(() => {
      setIsVisible(true)
    }, 10)
    
    return () => clearTimeout(timer)
  }, [])

  const handleDismiss = () => {
    setIsVisible(false)
    // Wait for animation to complete before calling onEdit
    setTimeout(() => {
      onEdit()
    }, 350)
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop with fade animation */}
      <div 
        className={`fixed inset-0 bg-[rgba(10,15,44,0.40)] backdrop-blur-sm transition-opacity duration-150 ease-linear ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
      />
      
      {/* Preview Container with pop-in animation */}
      <div className="relative min-h-full flex items-center justify-center p-4">
        <div 
          className={`relative w-full max-w-4xl bg-white dark:bg-[#1A1D2B] rounded-2xl shadow-[0px_8px_32px_rgba(10,15,44,0.12),0px_2px_8px_rgba(10,15,44,0.08)] overflow-hidden transition-all duration-280 ${
            isVisible 
              ? 'scale-100 opacity-100 translate-y-0' 
              : 'scale-85 opacity-0 translate-y-10'
          }`}
          style={{
            transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)'
          }}
        >
          {/* Close Button (X) in top right corner */}
          <button
            onClick={handleDismiss}
            className="absolute top-4 right-4 p-2 text-[#4A4F5C] dark:text-[#E8EAED] hover:bg-[#F0F2F5] dark:hover:bg-[#2A2D3B] rounded-lg transition-all duration-200 z-20"
            aria-label="Close preview"
          >
            <X className="w-5 h-5" />
          </button>
          
          {/* Preview Content */}
          <div className="p-8">
            <InvoicePreview 
              invoiceData={invoiceData}
              loading={false}
              saving={saving}
              savedInvoiceId={savedInvoiceId}
              onSave={onSave}
              onEdit={handleDismiss} // Pass the handleDismiss function as onEdit prop
            />
          </div>
        </div>
      </div>
      
      {/* Animation Styles */}
      <style jsx global>{`
        @keyframes modalPopIn {
          0% {
            opacity: 0;
            transform: scale(0.85) translateY(40px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        
        @keyframes modalPopOut {
          0% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
          100% {
            opacity: 0;
            transform: scale(0.88) translateY(24px);
          }
        }
      `}</style>
    </div>
  )
}