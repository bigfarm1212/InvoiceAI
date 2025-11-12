'use client'

import { useState, useEffect } from 'react'
import TemplateCustomizer from '@/components/TemplateCustomizer'
import { InvoiceTemplate, BrandingOptions } from '@/types/invoice'
import { ModernTemplate, ClassicTemplate, MinimalTemplate, ProfessionalTemplate } from '@/components/InvoiceTemplates'
import { Save, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function TemplatesPage() {
  const [template, setTemplate] = useState<InvoiceTemplate>('modern')
  const [branding, setBranding] = useState<BrandingOptions>({
    primaryColor: '#0ea5e9',
    secondaryColor: '#0284c7',
    fontFamily: 'Inter'
  })
  const [saved, setSaved] = useState(false)

  // Load saved settings on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTemplate = localStorage.getItem('defaultTemplate') as InvoiceTemplate
      const savedBranding = localStorage.getItem('defaultBranding')
      
      if (savedTemplate) setTemplate(savedTemplate)
      if (savedBranding) setBranding(JSON.parse(savedBranding))
    }
  }, [])

  const handleSave = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('defaultTemplate', template)
      localStorage.setItem('defaultBranding', JSON.stringify(branding))
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    }
  }

  // Sample invoice data for preview
  const sampleInvoice = {
    invoiceNumber: 'INV-2024-001',
    invoiceDate: '2024-01-15',
    dueDate: '2024-02-14',
    senderName: 'Your Business Name',
    senderAddress: '123 Business St\nCity, State 12345',
    senderEmail: 'contact@yourbusiness.com',
    senderPhone: '+1 (555) 123-4567',
    clientName: 'Client Company Inc',
    clientAddress: '456 Client Ave\nCity, State 67890',
    clientEmail: 'client@company.com',
    items: [
      { description: 'Web Design Services', quantity: 1, price: 1200, amount: 1200 },
      { description: 'Logo Design', quantity: 1, price: 500, amount: 500 },
      { description: 'Branding Package', quantity: 1, price: 800, amount: 800 }
    ],
    subtotal: 2500,
    taxRate: 10,
    taxAmount: 250,
    discount: 0,
    total: 2750,
    currency: 'USD',
    notes: 'Thank you for your business!',
    paymentTerms: 'Payment due within 30 days',
    template,
    branding
  }

  return (
    <main className="min-h-screen bg-[#FAFBFC] dark:bg-[#0A0F2C] pt-24">
      <div className="max-w-[1400px] mx-auto px-16 py-16">
        <header className="mb-12">
          <h1 className="text-display text-[#1A1D2B] dark:text-white mb-2">
            Template Settings
          </h1>
          <p className="text-body text-[#4A4F5C] dark:text-[#E8EAED]">
            Customize your default invoice template and branding
          </p>
        </header>

        <div className="grid lg:grid-cols-4 gap-8">
          <div className="space-y-6">
            <div className="animate-stagger" style={{ animationDelay: '0ms' }}>
              <TemplateCustomizer
                template={template}
                branding={branding}
                onTemplateChange={setTemplate}
                onBrandingChange={setBranding}
              />
            </div>

            <div className="animate-stagger" style={{ animationDelay: '80ms' }}>
              <Button
                onClick={handleSave}
                variant="primary"
                className="w-full"
              >
                {saved ? (
                  <>
                    <Check className="w-5 h-5" strokeWidth={1.5} />
                    <span>Saved!</span>
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" strokeWidth={1.5} />
                    <span>Save as Default</span>
                  </>
                )}
              </Button>
            </div>

            <div className="animate-stagger" style={{ animationDelay: '160ms' }}>
              <div className="bg-[#0A0F2C]/5 border border-[#0A0F2C]/10 rounded-lg p-4">
                <p className="text-[13px] text-[#1A1D2B]">
                  <strong className="text-[#0A0F2C]">💡 Tip:</strong> These settings will be applied to all new invoices you create.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 animate-stagger" style={{ animationDelay: '240ms' }}>
            <div className="card">
              <h2 className="text-h2 text-[#1A1D2B] dark:text-white mb-6">Preview</h2>
              
              <div className="border border-[#E8EAED] dark:border-[#2A2D3B] rounded-xl overflow-hidden bg-white">
                {template === 'classic' && <ClassicTemplate data={sampleInvoice} />}
                {template === 'minimal' && <MinimalTemplate data={sampleInvoice} />}
                {template === 'professional' && <ProfessionalTemplate data={sampleInvoice} />}
                {template === 'modern' && <ModernTemplate data={sampleInvoice} />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
