'use client'

import { useState, useEffect, useRef } from 'react'
import { X, ArrowLeft, ArrowRight, Edit3 } from 'lucide-react'
import { InvoiceData, InvoiceTemplate, BrandingOptions } from '@/types/invoice'
import { Client } from '@/types/client'
import { Button } from '@/components/ui/button'

interface ModalWizardProps {
  isOpen: boolean
  onClose: () => void
  onInvoiceGenerated: (invoice: InvoiceData) => void
  initialData?: InvoiceData | null
  template?: InvoiceTemplate
  branding?: BrandingOptions
}

export default function ModalWizard({ 
  isOpen, 
  onClose, 
  onInvoiceGenerated, 
  initialData,
  template = 'modern',
  branding = {
    primaryColor: '#0ea5e9',
    secondaryColor: '#0284c7',
    fontFamily: 'Inter'
  }
}: ModalWizardProps) {
  const [currentStep, setCurrentStep] = useState(1)
  const [clients, setClients] = useState<Client[]>([])
  const [selectedClient, setSelectedClient] = useState<string>('')
  const [searchQuery, setSearchQuery] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)
  const [manualInvoiceData, setManualInvoiceData] = useState<Partial<InvoiceData>>({
    invoiceNumber: '',
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    senderName: '',
    senderAddress: '',
    senderEmail: '',
    senderPhone: '',
    senderVatNumber: '',
    senderBankDetails: '',
    clientName: '',
    clientAddress: '',
    clientEmail: '',
    clientPhone: '',
    clientVatNumber: '',
    items: [{ description: '', quantity: 1, price: 0, amount: 0 }],
    subtotal: 0,
    taxRate: 0,
    taxAmount: 0,
    discount: 0,
    total: 0,
    currency: 'USD',
    notes: '',
    paymentTerms: '',
    template: 'modern'
  })
  
  const totalSteps = 4
  const modalRef = useRef<HTMLDivElement>(null)

  // Load user settings for sender information
  useEffect(() => {
    const loadUserSettings = async () => {
      try {
        // Get session token from Supabase
        const { createClient } = await import('@/lib/supabase-client')
        const supabase = createClient()
        const { data: { session } } = await supabase.auth.getSession()
        
        if (!session) {
          console.log('No session found, using default settings')
          return
        }
        
        const response = await fetch('/api/settings', {
          headers: {
            'Authorization': `Bearer ${session.access_token}`
          }
        })
        
        const result = await response.json()
        if (result.success && result.data) {
          const settings = result.data
          // Combine bank details into a single string
          const bankDetails = [settings.bank_name, settings.bank_account, settings.bank_swift]
            .filter(Boolean)
            .join('\n')
          
          setManualInvoiceData(prev => ({
            ...prev,
            senderName: settings.company_name || prev.senderName || '',
            senderAddress: settings.company_address || prev.senderAddress || '',
            senderEmail: settings.company_email || prev.senderEmail || '',
            senderPhone: settings.company_phone || prev.senderPhone || '',
            senderVatNumber: settings.vat_number || prev.senderVatNumber || '',
            senderBankDetails: bankDetails || prev.senderBankDetails || ''
          }))
        }
      } catch (error) {
        console.error('Error loading user settings:', error)
      }
    }
    
    if (isOpen) {
      loadUserSettings()
    }
  }, [isOpen])

  // Calculate financial summary when items change
  useEffect(() => {
    if (manualInvoiceData.items) {
      const subtotal = manualInvoiceData.items.reduce((sum, item) => sum + (item.amount || 0), 0)
      const taxAmount = subtotal * ((manualInvoiceData.taxRate || 0) / 100)
      const total = subtotal + taxAmount - (manualInvoiceData.discount || 0)
      
      setManualInvoiceData(prev => ({
        ...prev,
        subtotal,
        taxAmount,
        total
      }))
    }
  }, [manualInvoiceData.items, manualInvoiceData.taxRate, manualInvoiceData.discount])

  useEffect(() => {
    if (isOpen) {
      loadClients()
      
      // Initialize with repeated invoice data if available
      if (initialData) {
        setManualInvoiceData(prev => ({
          ...prev, // Preserve sender info from user settings
          ...initialData, // Apply all repeated invoice data
          // But ensure client data is properly handled
          clientName: initialData.clientName || prev.clientName || '',
          clientAddress: initialData.clientAddress || prev.clientAddress || '',
          clientEmail: initialData.clientEmail || prev.clientEmail || '',
          clientPhone: initialData.clientPhone || prev.clientPhone || '',
          clientVatNumber: initialData.clientVatNumber || prev.clientVatNumber || '',
          items: initialData.items && initialData.items.length > 0 
            ? initialData.items 
            : [{ description: '', quantity: 1, price: 0, amount: 0 }]
        }))
        
        // Set client search query if client data exists
        if (initialData.clientName) {
          setSearchQuery(initialData.clientName)
        }
      }
      
      // Reset to first step when modal opens
      setCurrentStep(1)
    }
  }, [isOpen, initialData])

  const loadClients = async () => {
    try {
      const response = await fetch('/api/clients')
      const result = await response.json()
      if (result.success) {
        setClients(result.data)
      }
    } catch (error) {
      console.error('Error loading clients:', error)
    }
  }

  // Filter clients based on search query
  const filteredClients = clients.filter(client => 
    client.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    client.contact_person.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleClientSelect = (clientId: string) => {
    setSelectedClient(clientId)
    const client = clients.find(c => c.id === clientId)
    if (client) {
      setSearchQuery(client.company_name)
      
      // Update manual invoice data with client information
      setManualInvoiceData({
        ...manualInvoiceData,
        clientName: client.company_name,
        clientAddress: client.address,
        clientEmail: client.email,
        clientPhone: client.phone,
        clientVatNumber: client.vat_number,
        clientBankDetails: client.bank_details,
        clientContactPerson: client.contact_person
      })
    }
    setShowDropdown(false)
  }

  // Wizard navigation functions
  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1)
    }
  }
  
  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }
  
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-h2 text-[#1A1D2B] dark:text-white mb-2">Sender Information</h2>
              <p className="text-body text-[#4A4F5C] dark:text-[#E8EAED]">
                This information is automatically populated from your settings
              </p>
            </div>
            
            {/* Sender Information (Non-editable) */}
            <div className="space-y-4">
              <div>
                <label className="block text-caption uppercase tracking-wider text-[#4A4F5C] dark:text-[#E8EAED] mb-2">
                  Business Name
                </label>
                <input
                  type="text"
                  value={manualInvoiceData.senderName || ''}
                  readOnly
                  className="w-full px-3 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-[#F8F9FA] dark:bg-[#2A2D3B] text-[14px] text-[#1A1D2B] dark:text-white focus:outline-none transition-all duration-200"
                />
              </div>
              <div>
                <label className="block text-caption uppercase tracking-wider text-[#4A4F5C] dark:text-[#E8EAED] mb-2">
                  Address
                </label>
                <textarea
                  value={manualInvoiceData.senderAddress || ''}
                  readOnly
                  className="w-full px-3 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-[#F8F9FA] dark:bg-[#2A2D3B] text-[14px] text-[#1A1D2B] dark:text-white focus:outline-none transition-all duration-200"
                  rows={2}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-caption uppercase tracking-wider text-[#4A4F5C] dark:text-[#E8EAED] mb-2">
                    Email
                  </label>
                  <input
                    type="text"
                    value={manualInvoiceData.senderEmail || ''}
                    readOnly
                    className="w-full px-3 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-[#F8F9FA] dark:bg-[#2A2D3B] text-[14px] text-[#1A1D2B] dark:text-white focus:outline-none transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="block text-caption uppercase tracking-wider text-[#4A4F5C] dark:text-[#E8EAED] mb-2">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={manualInvoiceData.senderPhone || ''}
                    readOnly
                    className="w-full px-3 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-[#F8F9FA] dark:bg-[#2A2D3B] text-[14px] text-[#1A1D2B] dark:text-white focus:outline-none transition-all duration-200"
                  />
                </div>
              </div>
              <div>
                <label className="block text-caption uppercase tracking-wider text-[#4A4F5C] dark:text-[#E8EAED] mb-2">
                  VAT Number
                </label>
                <input
                  type="text"
                  value={manualInvoiceData.senderVatNumber || ''}
                  readOnly
                  className="w-full px-3 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-[#F8F9FA] dark:bg-[#2A2D3B] text-[14px] text-[#1A1D2B] dark:text-white focus:outline-none transition-all duration-200"
                />
              </div>
              <div>
                <label className="block text-caption uppercase tracking-wider text-[#4A4F5C] dark:text-[#E8EAED] mb-2">
                  Bank Details
                </label>
                <textarea
                  value={manualInvoiceData.senderBankDetails || ''}
                  readOnly
                  className="w-full px-3 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-[#F8F9FA] dark:bg-[#2A2D3B] text-[14px] text-[#1A1D2B] dark:text-white focus:outline-none transition-all duration-200"
                  rows={3}
                />
              </div>
            </div>
            
            <div className="flex justify-between items-center mt-8">
              <div></div> {/* Empty div for spacing */}
              <Button
                onClick={nextStep}
                variant="primary"
                className="flex items-center gap-2"
              >
                <span>Next</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )
      
      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-h2 text-[#1A1D2B] dark:text-white mb-2">Client & Invoice Details</h2>
              <p className="text-body text-[#4A4F5C] dark:text-[#E8EAED]">
                Select a client or enter new client information
              </p>
            </div>
            
            {/* Client Selection */}
            {clients.length > 0 && (
              <div>
                <label htmlFor="client-select" className="block text-caption uppercase tracking-wider text-[#4A4F5C] dark:text-[#E8EAED] mb-3">
                  Select Client (Optional)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value)
                      setShowDropdown(true)
                      if (!e.target.value) setSelectedClient('')
                    }}
                    onFocus={() => setShowDropdown(true)}
                    placeholder="Search clients..."
                    className="w-full pl-4 pr-4 py-3 bg-transparent dark:bg-[#1A1D3B] border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg focus:outline-none focus:border-[#0A0F2C] dark:focus:border-[#60A5FA] focus:border-2 text-[14px] text-[#1A1D2B] dark:text-white transition-all duration-200"
                  />
                  {showDropdown && searchQuery && filteredClients.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-white dark:bg-[#1A1D2B] border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg shadow-elevated max-h-60 overflow-y-auto">
                      {filteredClients.map((client) => (
                        <button
                          key={client.id}
                          type="button"
                          onClick={() => handleClientSelect(client.id!)}
                          className="w-full text-left px-4 py-3 hover:bg-[#F8F9FA] dark:hover:bg-[#2A2D3B] transition-all duration-200 border-b border-[#F0F2F5] dark:border-[#2A2D3B] last:border-0"
                        >
                          <p className="text-[14px] font-medium text-[#1A1D2B] dark:text-white">{client.company_name}</p>
                          <p className="text-[12px] text-[#4A4F5C] dark:text-[#E8EAED]">{client.contact_person}</p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {selectedClient && (
                  <p className="mt-2 text-[12px] text-[#0C4F3D] dark:text-[#34D399]">
                    ✓ Client details will be auto-filled from database
                  </p>
                )}
              </div>
            )}
            
            {/* Client Information */}
            <div>
              <h3 className="text-[14px] font-semibold text-[#1A1D2B] dark:text-white mb-3">Client Information</h3>
              <div className="space-y-3">
                <input
                  type="text"
                  value={manualInvoiceData.clientName || ''}
                  onChange={(e) => setManualInvoiceData({...manualInvoiceData, clientName: e.target.value})}
                  placeholder="Client Name"
                  className="w-full px-3 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-transparent text-[14px] text-[#1A1D2B] dark:text-white focus:outline-none focus:border-[#0A0F2C] dark:focus:border-[#60A5FA] focus:border-2 transition-all duration-200"
                />
                <textarea
                  value={manualInvoiceData.clientAddress || ''}
                  onChange={(e) => setManualInvoiceData({...manualInvoiceData, clientAddress: e.target.value})}
                  placeholder="Client Address"
                  className="w-full px-3 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-transparent text-[14px] text-[#1A1D2B] dark:text-white focus:outline-none focus:border-[#0A0F2C] dark:focus:border-[#60A5FA] focus:border-2 transition-all duration-200"
                  rows={2}
                />
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    value={manualInvoiceData.clientEmail || ''}
                    onChange={(e) => setManualInvoiceData({...manualInvoiceData, clientEmail: e.target.value})}
                    placeholder="Client Email"
                    className="w-full px-3 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-transparent text-[14px] text-[#1A1D2B] dark:text-white focus:outline-none focus:border-[#0A0F2C] dark:focus:border-[#60A5FA] focus:border-2 transition-all duration-200"
                  />
                  <input
                    type="text"
                    value={manualInvoiceData.clientPhone || ''}
                    onChange={(e) => setManualInvoiceData({...manualInvoiceData, clientPhone: e.target.value})}
                    placeholder="Client Phone"
                    className="w-full px-3 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-transparent text-[14px] text-[#1A1D2B] dark:text-white focus:outline-none focus:border-[#0A0F2C] dark:focus:border-[#60A5FA] focus:border-2 transition-all duration-200"
                  />
                </div>
                <input
                  type="text"
                  value={manualInvoiceData.clientVatNumber || ''}
                  onChange={(e) => setManualInvoiceData({...manualInvoiceData, clientVatNumber: e.target.value})}
                  placeholder="Client VAT Number"
                  className="w-full px-3 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-transparent text-[14px] text-[#1A1D2B] dark:text-white focus:outline-none focus:border-[#0A0F2C] dark:focus:border-[#60A5FA] focus:border-2 transition-all duration-200"
                />
              </div>
            </div>
            
            {/* Invoice Header */}
            <div>
              <h3 className="text-[14px] font-semibold text-[#1A1D2B] dark:text-white mb-3">Invoice Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-caption uppercase tracking-wider text-[#4A4F5C] dark:text-[#E8EAED] mb-2">
                    Invoice Number
                  </label>
                  <input
                    type="text"
                    value={manualInvoiceData.invoiceNumber || ''}
                    onChange={(e) => setManualInvoiceData({...manualInvoiceData, invoiceNumber: e.target.value})}
                    className="w-full px-3 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-transparent text-[14px] text-[#1A1D2B] dark:text-white focus:outline-none focus:border-[#0A0F2C] dark:focus:border-[#60A5FA] focus:border-2 transition-all duration-200"
                    placeholder="INV-20230101-001"
                  />
                </div>
                <div>
                  <label className="block text-caption uppercase tracking-wider text-[#4A4F5C] dark:text-[#E8EAED] mb-2">
                    Currency
                  </label>
                  <select
                    value={manualInvoiceData.currency || 'USD'}
                    onChange={(e) => setManualInvoiceData({...manualInvoiceData, currency: e.target.value})}
                    className="w-full px-3 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-transparent text-[14px] text-[#1A1D2B] dark:text-white focus:outline-none focus:border-[#0A0F2C] dark:focus:border-[#60A5FA] focus:border-2 transition-all duration-200"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="CAD">CAD (C$)</option>
                  </select>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="block text-caption uppercase tracking-wider text-[#4A4F5C] dark:text-[#E8EAED] mb-2">
                    Invoice Date
                  </label>
                  <input
                    type="date"
                    value={manualInvoiceData.invoiceDate || ''}
                    onChange={(e) => setManualInvoiceData({...manualInvoiceData, invoiceDate: e.target.value})}
                    className="w-full px-3 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-transparent text-[14px] text-[#1A1D2B] dark:text-white focus:outline-none focus:border-[#0A0F2C] dark:focus:border-[#60A5FA] focus:border-2 transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="block text-caption uppercase tracking-wider text-[#4A4F5C] dark:text-[#E8EAED] mb-2">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={manualInvoiceData.dueDate || ''}
                    onChange={(e) => setManualInvoiceData({...manualInvoiceData, dueDate: e.target.value})}
                    className="w-full px-3 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-transparent text-[14px] text-[#1A1D2B] dark:text-white focus:outline-none focus:border-[#0A0F2C] dark:focus:border-[#60A5FA] focus:border-2 transition-all duration-200"
                  />
                </div>
              </div>
            </div>
            
            <div className="flex justify-between items-center mt-8">
              <Button
                onClick={prevStep}
                variant="outline"
                className="flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </Button>
              <Button
                onClick={nextStep}
                variant="primary"
                className="flex items-center gap-2"
              >
                <span>Next</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )
      
      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-h2 text-[#1A1D2B] dark:text-white mb-2">Line Items & Pricing</h2>
              <p className="text-body text-[#4A4F5C] dark:text-[#E8EAED]">
                Add items and set pricing for your invoice
              </p>
            </div>
            
            {/* Line Items */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[14px] font-semibold text-[#1A1D2B] dark:text-white">Line Items</h3>
                <button
                  type="button"
                  onClick={() => setManualInvoiceData({
                    ...manualInvoiceData,
                    items: [...(manualInvoiceData.items || []), { description: '', quantity: 1, price: 0, amount: 0 }]
                  })}
                  className="text-[12px] text-[#0A0F2C] dark:text-[#60A5FA] hover:underline"
                >
                  + Add Item
                </button>
              </div>
              
              <div className="space-y-3">
                {(manualInvoiceData.items || []).map((item, index) => (
                  <div key={index} className="grid grid-cols-12 gap-2 items-end">
                    <div className="col-span-5">
                      <textarea
                        value={item.description}
                        onChange={(e) => {
                          const newItems = [...(manualInvoiceData.items || [])]
                          newItems[index].description = e.target.value
                          setManualInvoiceData({
                            ...manualInvoiceData,
                            items: newItems.map(item => ({
                              ...item,
                              amount: item.quantity * item.price
                            }))
                          })
                        }}
                        placeholder="Description"
                        className="w-full px-3 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-transparent text-[14px] text-[#1A1D2B] dark:text-white focus:outline-none focus:border-[#0A0F2C] dark:focus:border-[#60A5FA] focus:border-2 transition-all duration-200 resize-none"
                        rows={Math.max(1, Math.ceil(item.description.length / 50) || 1)}
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => {
                          const newItems = [...(manualInvoiceData.items || [])]
                          newItems[index].quantity = parseFloat(e.target.value) || 0
                          newItems[index].amount = newItems[index].quantity * newItems[index].price
                          setManualInvoiceData({
                            ...manualInvoiceData,
                            items: newItems
                          })
                        }}
                        className="w-full px-3 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-transparent text-[14px] text-[#1A1D2B] dark:text-white focus:outline-none focus:border-[#0A0F2C] dark:focus:border-[#60A5FA] focus:border-2 transition-all duration-200"
                        min="0"
                        step="0.01"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        value={item.price}
                        onChange={(e) => {
                          const newItems = [...(manualInvoiceData.items || [])]
                          newItems[index].price = parseFloat(e.target.value) || 0
                          newItems[index].amount = newItems[index].quantity * newItems[index].price
                          setManualInvoiceData({
                            ...manualInvoiceData,
                            items: newItems
                          })
                        }}
                        className="w-full px-3 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-transparent text-[14px] text-[#1A1D2B] dark:text-white focus:outline-none focus:border-[#0A0F2C] dark:focus:border-[#60A5FA] focus:border-2 transition-all duration-200"
                        min="0"
                        step="0.01"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        value={item.amount}
                        readOnly
                        className="w-full px-3 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-[#F8F9FA] dark:bg-[#2A2D3B] text-[14px] text-[#1A1D2B] dark:text-white focus:outline-none transition-all duration-200 font-semibold"
                        step="0.01"
                      />
                    </div>
                    <div className="col-span-1">
                      <button
                        type="button"
                        onClick={() => {
                          const newItems = [...(manualInvoiceData.items || [])]
                          newItems.splice(index, 1)
                          setManualInvoiceData({
                            ...manualInvoiceData,
                            items: newItems
                          })
                        }}
                        className="p-2 text-[#B02E26] hover:bg-[#B02E26]/5 rounded-lg transition-all duration-200"
                      >
                        <X className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Financial Summary */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-caption uppercase tracking-wider text-[#4A4F5C] dark:text-[#E8EAED] mb-2">
                  Subtotal
                </label>
                <input
                  type="number"
                  value={manualInvoiceData.subtotal || 0}
                  readOnly
                  className="w-full px-3 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-[#F8F9FA] dark:bg-[#2A2D3B] text-[14px] text-[#1A1D2B] dark:text-white focus:outline-none transition-all duration-200"
                  step="0.01"
                />
              </div>
              <div>
                <label className="block text-caption uppercase tracking-wider text-[#4A4F5C] dark:text-[#E8EAED] mb-2">
                  Tax Rate (%)
                </label>
                <input
                  type="number"
                  value={manualInvoiceData.taxRate || 0}
                  onChange={(e) => {
                    const taxRate = parseFloat(e.target.value) || 0
                    const subtotal = manualInvoiceData.subtotal || 0
                    const taxAmount = subtotal * (taxRate / 100)
                    const total = subtotal + taxAmount - (manualInvoiceData.discount || 0)
                    setManualInvoiceData({
                      ...manualInvoiceData,
                      taxRate,
                      taxAmount,
                      total
                    })
                  }}
                  className="w-full px-3 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-transparent text-[14px] text-[#1A1D2B] dark:text-white focus:outline-none focus:border-[#0A0F2C] dark:focus:border-[#60A5FA] focus:border-2 transition-all duration-200"
                  min="0"
                  step="0.01"
                />
              </div>
              <div>
                <label className="block text-caption uppercase tracking-wider text-[#4A4F5C] dark:text-[#E8EAED] mb-2">
                  Tax Amount
                </label>
                <input
                  type="number"
                  value={manualInvoiceData.taxAmount || 0}
                  readOnly
                  className="w-full px-3 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-[#F8F9FA] dark:bg-[#2A2D3B] text-[14px] text-[#1A1D2B] dark:text-white focus:outline-none transition-all duration-200"
                  step="0.01"
                />
              </div>
              <div>
                <label className="block text-caption uppercase tracking-wider text-[#4A4F5C] dark:text-[#E8EAED] mb-2">
                  Discount
                </label>
                <input
                  type="number"
                  value={manualInvoiceData.discount || 0}
                  onChange={(e) => {
                    const discount = parseFloat(e.target.value) || 0
                    const subtotal = manualInvoiceData.subtotal || 0
                    const taxAmount = manualInvoiceData.taxAmount || 0
                    const total = subtotal + taxAmount - discount
                    setManualInvoiceData({
                      ...manualInvoiceData,
                      discount,
                      total
                    })
                  }}
                  className="w-full px-3 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-transparent text-[14px] text-[#1A1D2B] dark:text-white focus:outline-none focus:border-[#0A0F2C] dark:focus:border-[#60A5FA] focus:border-2 transition-all duration-200"
                  min="0"
                  step="0.01"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-caption uppercase tracking-wider text-[#4A4F5C] dark:text-[#E8EAED] mb-2">
                  Total
                </label>
                <input
                  type="number"
                  value={manualInvoiceData.total || 0}
                  readOnly
                  className="w-full px-3 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-[#F8F9FA] dark:bg-[#2A2D3B] text-[14px] text-[#1A1D2B] dark:text-white focus:outline-none transition-all duration-200 font-semibold"
                  step="0.01"
                />
              </div>
            </div>
            
            <div className="flex justify-between items-center mt-8">
              <Button
                onClick={prevStep}
                variant="outline"
                className="flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </Button>
              <Button
                onClick={nextStep}
                variant="primary"
                className="flex items-center gap-2"
              >
                <span>Next</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )
      
      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-h2 text-[#1A1D2B] dark:text-white mb-2">Additional Notes & Review</h2>
              <p className="text-body text-[#4A4F5C] dark:text-[#E8EAED]">
                Add final notes and review your invoice before creating it
              </p>
            </div>
            
            {/* Notes and Terms */}
            <div>
              <label className="block text-caption uppercase tracking-wider text-[#4A4F5C] dark:text-[#E8EAED] mb-2">
                Notes
              </label>
              <textarea
                value={manualInvoiceData.notes || ''}
                onChange={(e) => setManualInvoiceData({...manualInvoiceData, notes: e.target.value})}
                placeholder="Additional notes or instructions"
                className="w-full px-3 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-transparent text-[14px] text-[#1A1D2B] dark:text-white focus:outline-none focus:border-[#0A0F2C] dark:focus:border-[#60A5FA] focus:border-2 transition-all duration-200"
                rows={4}
              />
            </div>
            
            <div>
              <label className="block text-caption uppercase tracking-wider text-[#4A4F5C] dark:text-[#E8EAED] mb-2">
                Payment Terms
              </label>
              <textarea
                value={manualInvoiceData.paymentTerms || ''}
                onChange={(e) => setManualInvoiceData({...manualInvoiceData, paymentTerms: e.target.value})}
                placeholder="Payment terms and conditions"
                className="w-full px-3 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-transparent text-[14px] text-[#1A1D2B] dark:text-white focus:outline-none focus:border-[#0A0F2C] dark:focus:border-[#60A5FA] focus:border-2 transition-all duration-200"
                rows={3}
              />
            </div>
            
            {/* Invoice Preview Summary */}
            <div className="card">
              <h3 className="text-[14px] font-semibold text-[#1A1D2B] dark:text-white mb-4">Invoice Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-[#4A4F5C] dark:text-[#E8EAED]">Invoice Number:</span>
                  <span className="font-medium text-[#1A1D2B] dark:text-white">{manualInvoiceData.invoiceNumber || 'Auto-generated'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4A4F5C] dark:text-[#E8EAED]">Client:</span>
                  <span className="font-medium text-[#1A1D2B] dark:text-white">{manualInvoiceData.clientName || 'Not specified'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4A4F5C] dark:text-[#E8EAED]">Items:</span>
                  <span className="font-medium text-[#1A1D2B] dark:text-white">{manualInvoiceData.items?.length || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4A4F5C] dark:text-[#E8EAED]">Subtotal:</span>
                  <span className="font-medium text-[#1A1D2B] dark:text-white">{manualInvoiceData.currency} {manualInvoiceData.subtotal?.toFixed(2) || '0.00'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4A4F5C] dark:text-[#E8EAED]">Tax:</span>
                  <span className="font-medium text-[#1A1D2B] dark:text-white">{manualInvoiceData.currency} {manualInvoiceData.taxAmount?.toFixed(2) || '0.00'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4A4F5C] dark:text-[#E8EAED]">Discount:</span>
                  <span className="font-medium text-[#1A1D2B] dark:text-white">{manualInvoiceData.currency} {manualInvoiceData.discount?.toFixed(2) || '0.00'}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#F0F2F5] dark:border-[#2A2D3B]">
                  <span className="text-[#1A1D2B] dark:text-white font-semibold">Total:</span>
                  <span className="text-[#1A1D2B] dark:text-white font-semibold">{manualInvoiceData.currency} {manualInvoiceData.total?.toFixed(2) || '0.00'}</span>
                </div>
              </div>
            </div>
            
            <div className="flex justify-between items-center mt-8">
              <Button
                onClick={prevStep}
                variant="outline"
                className="flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </Button>
              <Button
                onClick={(e) => {
                  e.preventDefault()
                  const fullInvoiceData: InvoiceData = {
                    ...manualInvoiceData as InvoiceData,
                    invoiceNumber: manualInvoiceData.invoiceNumber || `INV-${new Date().toISOString().split('T')[0].replace(/-/g, '')}-${String(Date.now()).slice(-3)}`,
                    items: manualInvoiceData.items || [{ description: '', quantity: 1, price: 0, amount: 0 }]
                  } as InvoiceData
                  onInvoiceGenerated(fullInvoiceData)
                  onClose()
                }}
                variant="primary"
                className="flex items-center gap-2"
              >
                <Edit3 className="w-5 h-5" strokeWidth={1.5} />
                <span>Create Invoice</span>
              </Button>
            </div>
          </div>
        )
      
      default:
        return null
    }
  }
  
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div 
        ref={modalRef}
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white dark:bg-[#1A1D2B] rounded-2xl shadow-xl"
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-[#4A4F5C] dark:text-[#E8EAED] hover:bg-[#F0F2F5] dark:hover:bg-[#2A2D3B] rounded-lg transition-all duration-200"
        >
          <X className="w-5 h-5" />
        </button>
        
        <div className="p-8">
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex justify-between text-[12px] text-[#4A4F5C] dark:text-[#E8EAED] mb-2">
              <span>Step {currentStep} of {totalSteps}</span>
              <span>{Math.round((currentStep / totalSteps) * 100)}% Complete</span>
            </div>
            <div className="h-2 bg-[#F0F2F5] dark:bg-[#2A2D3B] rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-[#0A0F2C] to-[#1A1D2B] dark:from-[#60A5FA] dark:to-[#3B82F6] transition-all duration-300"
                style={{ width: `${(currentStep / totalSteps) * 100}%` }}
              />
            </div>
          </div>
          
          {/* Step Content */}
          {renderStepContent()}
        </div>
      </div>
    </div>
  )
}