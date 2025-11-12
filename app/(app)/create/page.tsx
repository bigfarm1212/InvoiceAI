'use client'

import { useState, useEffect } from 'react'
import InvoiceForm from '@/components/InvoiceForm'
import InvoicePreview from '@/components/InvoicePreview'
import FullPagePreview from '@/components/FullPagePreview'
import ModalWizard from '@/components/ModalWizard'
import { Button } from '@/components/ui/button'
import { Edit3 } from 'lucide-react'
import { InvoiceData, InvoiceTemplate, BrandingOptions } from '@/types/invoice'
import { createClient } from '@/lib/supabase-client'

export default function CreateInvoicePage() {
  const [invoiceData, setInvoiceData] = useState<InvoiceData | null>(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [savedInvoiceId, setSavedInvoiceId] = useState<string | null>(null)
  const [showFullPreview, setShowFullPreview] = useState(false)
  const [showModalWizard, setShowModalWizard] = useState(false)
  const [template, setTemplate] = useState<InvoiceTemplate>('modern')
  const [branding, setBranding] = useState<BrandingOptions>({
    primaryColor: '#0ea5e9',
    secondaryColor: '#0284c7',
    fontFamily: 'Inter'
  })

  // Get default template and branding from localStorage if available
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTemplate = localStorage.getItem('defaultTemplate') as InvoiceTemplate
      if (savedTemplate) {
        setTemplate(savedTemplate)
      }
      
      const savedBranding = localStorage.getItem('defaultBranding')
      if (savedBranding) {
        setBranding(JSON.parse(savedBranding))
      }
    }
  }, [])

  // Check for generated invoice from AI wizard or repeated invoice data on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Check for AI generated invoice
      const generatedInvoice = localStorage.getItem('generatedInvoice')
      if (generatedInvoice) {
        const data = JSON.parse(generatedInvoice)
        setInvoiceData({
          ...data,
          template,
          branding
        })
        localStorage.removeItem('generatedInvoice')
        // Show full preview for AI generated invoices
        setShowFullPreview(true)
        return
      }
      
      // Check for repeated invoice data
      const repeatData = localStorage.getItem('repeatInvoiceData')
      if (repeatData) {
        const data = JSON.parse(repeatData)
        setInvoiceData({
          ...data,
          template,
          branding
        })
        localStorage.removeItem('repeatInvoiceData')
      }
    }
  }, [])

  const handleInvoiceGenerated = (data: InvoiceData) => {
    setInvoiceData({
      ...data,
      template,
      branding
    })
    setSavedInvoiceId(null)
    // Switch to full preview mode when invoice is generated
    setShowFullPreview(true)
  }

  // Function to switch back to edit mode
  const handleEditInvoice = () => {
    setShowFullPreview(false)
  }

  const handleSaveInvoice = async (data: InvoiceData) => {
    try {
      setSaving(true)
      
      // Get the Supabase session token
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        alert('You must be logged in to save an invoice')
        return
      }
      
      const response = await fetch('/api/invoices', {
        method: savedInvoiceId ? 'PUT' : 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify(savedInvoiceId ? { id: savedInvoiceId, ...data } : data)
      })
      
      const result = await response.json()
      if (result.success) {
        setSavedInvoiceId(result.data.id)
        // Update the invoice data with the saved version (which has the correct invoice number)
        setInvoiceData({
          ...result.data,
          template,
          branding
        })
        alert('Invoice saved successfully!')
      } else {
        alert('Failed to save invoice: ' + (result.error || 'Unknown error'))
      }
    } catch (error) {
      console.error('Save error:', error)
      alert('Failed to save invoice')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#FAFBFC] dark:bg-[#0A0F2C] pt-24">
      <div className="max-w-[1400px] mx-auto px-16 py-16">
        {/* Header */}
        <header className="mb-12">
          <h1 className="text-display text-[#1A1D2B] dark:text-white mb-2">
            Create Invoice
          </h1>
          <p className="text-body text-[#4A4F5C] dark:text-[#E8EAED]">
            Describe your invoice in plain language, and AI will generate it for you.
          </p>
        </header>

        {/* Modal Wizard */}
        <ModalWizard
          isOpen={showModalWizard}
          onClose={() => setShowModalWizard(false)}
          onInvoiceGenerated={handleInvoiceGenerated}
          initialData={invoiceData}
          template={template}
          branding={branding}
        />

        {/* Full Page Preview Mode - Completely replaces the grid view */}
        {showFullPreview && invoiceData && (
          <FullPagePreview
            invoiceData={invoiceData}
            onEdit={handleEditInvoice}
            saving={saving}
            savedInvoiceId={savedInvoiceId}
            onSave={handleSaveInvoice}
          />
        )}

        {/* Main Grid - Only show when not in full preview mode */}
        {!showFullPreview && (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="animate-stagger" style={{ animationDelay: '0ms' }}>
              <div className="card mb-6">
                <Button
                  onClick={() => setShowModalWizard(true)}
                  variant="primary"
                  className="w-full flex items-center justify-center gap-2"
                >
                  <Edit3 className="w-5 h-5" strokeWidth={1.5} />
                  <span>Create Manual Invoice</span>
                </Button>
              </div>
              <InvoiceForm 
                onInvoiceGenerated={handleInvoiceGenerated}
                loading={loading}
                setLoading={setLoading}
                initialData={invoiceData}
                template={template}
                branding={branding}
              />
            </div>
            
            <div className="lg:col-span-2 animate-stagger" style={{ animationDelay: '80ms' }}>
              <InvoicePreview 
                invoiceData={invoiceData}
                loading={loading}
                saving={saving}
                savedInvoiceId={savedInvoiceId}
                onSave={handleSaveInvoice}
              />
            </div>
          </div>
        )}
      </div>
    </main>
  )
}