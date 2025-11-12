'use client'

import { useState, useRef, useEffect } from 'react'
import { X, Sparkles, Users, Loader2, FileText, Edit3, Mic, MicOff } from 'lucide-react'
import { generateInvoiceFromText } from '@/lib/ai-service'
import { InvoiceData, InvoiceTemplate, BrandingOptions } from '@/types/invoice'
import { Client } from '@/types/client'
import PromptSuggestions from '@/components/PromptSuggestions'
import { Button } from '@/components/ui/button'

interface AIWizardModalProps {
  isOpen: boolean
  onClose: () => void
  onInvoiceGenerated: (invoice: InvoiceData) => void
  onOpenManualInvoice: () => void // Add this prop
  template?: InvoiceTemplate
  branding?: BrandingOptions
}

export default function AIWizardModal({ 
  isOpen, 
  onClose, 
  onInvoiceGenerated,
  onOpenManualInvoice, // Destructure the new prop
  template = 'modern',
  branding = {
    primaryColor: '#0ea5e9',
    secondaryColor: '#0284c7',
    fontFamily: 'Inter'
  }
}: AIWizardModalProps) {
  const [step, setStep] = useState(1)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [clients, setClients] = useState<Client[]>([])
  const [selectedClient, setSelectedClient] = useState<string>('')
  const [searchQuery, setSearchQuery] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [recognition, setRecognition] = useState<any>(null)
  const generateButtonRef = useRef<HTMLButtonElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Load clients
  useEffect(() => {
    if (isOpen) {
      loadClients()
      // Reset form when modal opens
      setStep(1)
      setInput('')
      setError('')
      setSelectedClient('')
      setSearchQuery('')
    }
  }, [isOpen])

  const loadClients = async () => {
    try {
      // Get session token from Supabase
      const { createClient } = await import('@/lib/supabase-client')
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      const headers: HeadersInit = {
        'Content-Type': 'application/json'
      }
      
      if (session?.access_token) {
        headers['Authorization'] = `Bearer ${session.access_token}`
      }
      
      const response = await fetch('/api/clients', { headers })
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
    }
    setShowDropdown(false)
  }

  // Save prompt to suggestions
  const savePromptToSuggestions = (prompt: string) => {
    if (typeof window !== 'undefined' && prompt.trim() !== '') {
      try {
        const saved = localStorage.getItem('invoicePromptSuggestions')
        let suggestions: string[] = []
        
        if (saved) {
          suggestions = JSON.parse(saved)
        }
        
        // Add new prompt to the beginning of the array
        suggestions.unshift(prompt)
        
        // Remove duplicates
        suggestions = Array.from(new Set(suggestions))
        
        // Keep only the last 20 suggestions
        if (suggestions.length > 20) {
          suggestions = suggestions.slice(0, 20)
        }
        
        localStorage.setItem('invoicePromptSuggestions', JSON.stringify(suggestions))
      } catch (e) {
        console.error('Error saving prompt suggestion:', e)
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!input.trim()) {
      setError('Please enter invoice details')
      return
    }

    // Save the prompt for future suggestions
    savePromptToSuggestions(input)

    setError('')
    setLoading(true)

    // Add button animation effects
    if (generateButtonRef.current) {
      const button = generateButtonRef.current
      button.style.transform = 'scale(0.98)'
      button.style.boxShadow = '0px 2px 10px rgba(10,15,44,0.12)'
      button.style.backgroundColor = '#090d27' // 5% darker than #0A0F2C
      
      setTimeout(() => {
        button.style.transform = 'scale(1.03)'
        // Simulate ink sound
        try {
          const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
          const oscillator = audioContext.createOscillator()
          const gainNode = audioContext.createGain()
          
          oscillator.connect(gainNode)
          gainNode.connect(audioContext.destination)
          
          oscillator.frequency.value = 440
          oscillator.type = 'sine'
          
          gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.06)
          
          oscillator.start(audioContext.currentTime)
          oscillator.stop(audioContext.currentTime + 0.06)
        } catch (err) {
          // Audio not supported, silently fail
        }
      }, 80)
      
      setTimeout(() => {
        button.style.transform = 'scale(1.0)'
        button.style.boxShadow = '0px 4px 12px rgba(10,15,44,0.12)'
        button.style.backgroundColor = ''
      }, 120)
    }

    try {
      let invoice = await generateInvoiceFromText(input, template, branding)
      
      // Apply user settings
      invoice = await applyUserSettingsToInvoice(invoice)
      
      // If a client is selected, override client details
      if (selectedClient) {
        invoice = applyClientToInvoice(invoice, selectedClient)
      }
      
      onInvoiceGenerated(invoice)
      onClose()
      setInput('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate invoice')
    } finally {
      setLoading(false)
    }
  }

  // Add this function to apply client data to AI generated invoices
  const applyClientToInvoice = (invoice: InvoiceData, clientId: string): InvoiceData => {
    const client = clients.find(c => c.id === clientId)
    if (client) {
      return {
        ...invoice,
        clientName: client.company_name,
        clientAddress: client.address,
        clientEmail: client.email,
        clientPhone: client.phone,
        clientVatNumber: client.vat_number,
        clientBankDetails: client.bank_details,
        clientContactPerson: client.contact_person
      }
    }
    return invoice
  }

  // Add this function to apply user settings to AI generated invoices
  const applyUserSettingsToInvoice = async (invoice: InvoiceData): Promise<InvoiceData> => {
    try {
      // Get session token from Supabase
      const { createClient } = await import('@/lib/supabase-client')
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        console.log('No session found, returning invoice as is')
        return invoice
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
        
        return {
          ...invoice,
          senderName: settings.company_name || invoice.senderName || '',
          senderAddress: settings.company_address || invoice.senderAddress || '',
          senderEmail: settings.company_email || invoice.senderEmail || '',
          senderPhone: settings.company_phone || invoice.senderPhone || '',
          senderVatNumber: settings.vat_number || invoice.senderVatNumber || '',
          senderBankDetails: bankDetails || invoice.senderBankDetails || ''
        }
      }
    } catch (error) {
      console.error('Error applying user settings to invoice:', error)
    }
    
    return invoice
  }

  const examplePrompts = [
    "Create an invoice for web design services for Acme Corp, $1200 total, due in 14 days.",
    "Invoice for 5 hours of consulting at $150/hour for Tech Solutions Inc, payment due in 30 days.",
    "Bill ABC Company for logo design $800 and branding package $1500, add 10% tax."
  ]

  const handleExampleClick = (example: string) => {
    setInput(example)
  }

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = true;  // Changed from false to true for continuous listening
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      
      recognition.onresult = (event: any) => {
        // Process only final results to avoid duplication
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          if (result.isFinal) {
            finalTranscript += result[0].transcript;
          }
        }
        
        // Append final transcript to existing text
        if (finalTranscript) {
          setInput(prevInput => prevInput + (prevInput ? ' ' : '') + finalTranscript);
        }
      };
      
      recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
      };
      
      recognition.onend = () => {
        // Automatically restart recognition if still in listening mode
        if (isListening) {
          try {
            recognition.start();
          } catch (error) {
            console.error('Error restarting speech recognition:', error);
            setIsListening(false);
          }
        }
      };
      
      setRecognition(recognition);
    }
  }, [isListening]);  // Added isListening as dependency

  const toggleListening = () => {
    if (!recognition) {
      setError('Speech recognition is not supported in your browser. Please try Chrome or Edge.');
      return;
    }
    
    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      recognition.start();
      setIsListening(true);
    }
  };

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl bg-white dark:bg-[#1A1D2B] rounded-2xl shadow-xl overflow-hidden">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-[#4A4F5C] dark:text-[#E8EAED] hover:bg-[#F0F2F5] dark:hover:bg-[#2A2D3B] rounded-lg transition-all duration-200 z-10"
          aria-label="Close wizard"
        >
          <X className="w-5 h-5" />
        </button>
        
        <div className="p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#0A0F2C] dark:bg-[#60A5FA] mb-4">
              <Sparkles className="w-6 h-6 text-white" strokeWidth={1.5} />
            </div>
            <h2 className="text-h2 text-[#1A1D2B] dark:text-white mb-2">Create Invoice</h2>
            <p className="text-body text-[#4A4F5C] dark:text-[#E8EAED]">
              Describe what you need in natural language
            </p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Client Selection */}
            {clients.length > 0 && (
              <div>
                <label htmlFor="client-select" className="block text-caption uppercase tracking-wider text-[#4A4F5C] dark:text-[#E8EAED] mb-3">
                  Select Client (Optional)
                </label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#4A4F5C]/40 dark:text-[#E8EAED]/40" strokeWidth={1.5} />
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
                    className="w-full pl-11 pr-4 py-3 bg-transparent dark:bg-[#1A1D2B] border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg focus:outline-none focus:border-[#0A0F2C] dark:focus:border-[#60A5FA] focus:border-2 text-[14px] text-[#1A1D2B] dark:text-white transition-all duration-200"
                    disabled={loading}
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

            <div className="relative">
              <label htmlFor="invoice-input" className="block text-caption uppercase tracking-wider text-[#4A4F5C] dark:text-[#E8EAED] mb-3">
                Invoice Details
              </label>
              <div className="relative">
                <textarea
                  ref={textareaRef}
                  id="invoice-input"
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value)
                    setShowSuggestions(e.target.value.trim() !== '')
                  }}
                  onFocus={() => setShowSuggestions(input.trim() !== '')}
                  onBlur={() => {
                    // Delay closing to allow click events on suggestions
                    setTimeout(() => setShowSuggestions(false), 150)
                  }}
                  placeholder="e.g., Create an invoice for web design services for Acme Corp, $1200 total, due in 14 days..."
                  className="w-full h-32 px-4 py-3 bg-transparent border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg focus:outline-none focus:border-[#0A0F2C] dark:focus:border-[#60A5FA] focus:border-2 resize-none text-[14px] text-[#1A1D2B] dark:text-white placeholder:text-[#4A4F5C]/40 dark:placeholder:text-[#E8EAED]/40 transition-all duration-200"
                  disabled={loading}
                />
                {/* Microphone button for speech-to-text */}
                <button
                  type="button"
                  onClick={toggleListening}
                  disabled={loading}
                  className={`absolute right-3 bottom-3 p-2 rounded-full ${
                    isListening 
                      ? 'bg-red-500 text-white' 
                      : 'bg-[#F0F2F5] dark:bg-[#2A2D3B] text-[#4A4F5C] dark:text-[#E8EAED] hover:bg-[#E8EAED] dark:hover:bg-[#3A3D4B]'
                  } transition-colors duration-200`}
                  aria-label={isListening ? "Stop listening" : "Start voice input"}
                >
                  {isListening ? (
                    <MicOff className="w-5 h-5" strokeWidth={1.5} />
                  ) : (
                    <Mic className="w-5 h-5" strokeWidth={1.5} />
                  )}
                </button>
                <PromptSuggestions
                  inputValue={input}
                  onSelect={(suggestion) => setInput(suggestion)}
                  visible={showSuggestions}
                  onClose={() => setShowSuggestions(false)}
                />
              </div>
              {isListening && (
                <div className="mt-2 text-[12px] text-[#0C4F3D] dark:text-[#34D399] flex items-center">
                  <span className="flex h-2 w-2 mr-2">
                    <span className="animate-ping absolute h-2 w-2 rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative h-2 w-2 rounded-full bg-green-500"></span>
                  </span>
                  Listening... Speak now
                </div>
              )}
            </div>

            {error && (
              <div className="bg-[#B02E26]/5 border border-[#B02E26]/20 text-[#B02E26] px-4 py-3 rounded-lg text-[13px]">
                {error}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                type="button"
                onClick={onClose}
                variant="outline"
                className="flex-1"
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={onOpenManualInvoice}
                variant="secondary"
                className="flex-1 flex items-center justify-center gap-2"
                disabled={loading}
              >
                <Edit3 className="w-4 h-4" strokeWidth={1.5} />
                <span>Create Manual Invoice</span>
              </Button>
              <Button
                ref={generateButtonRef}
                type="submit"
                disabled={loading}
                variant="primary"
                className="flex-1 relative overflow-hidden"
                style={{
                  transform: 'scale(1)',
                  boxShadow: '0px 4px 12px rgba(10,15,44,0.12)',
                  transition: 'all 8ms ease-in-out'
                }}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" strokeWidth={1.5} />
                    <span>Thinking...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" strokeWidth={1.5} />
                    <span>Generate with AI</span>
                  </>
                )}
                {loading && (
                  <span 
                    className="absolute inset-0 bg-white rounded-lg opacity-0 pointer-events-none"
                    style={{
                      animation: 'rippleEffect 180ms ease-out forwards'
                    }}
                  />
                )}
              </Button>
            </div>
          </form>

          <div className="mt-8 pt-6 border-t border-[#F0F2F5] dark:border-[#2A2D3B]">
            <p className="text-caption uppercase tracking-wider text-[#4A4F5C] dark:text-[#E8EAED] mb-3">Examples</p>
            <div className="space-y-2">
              {examplePrompts.map((example, index) => (
                <button
                  key={index}
                  onClick={() => handleExampleClick(example)}
                  disabled={loading}
                  className="w-full text-left text-[13px] text-[#4A4F5C] dark:text-[#E8EAED] hover:text-[#1A1D2B] dark:hover:text-white hover:bg-[#F8F9FA] dark:hover:bg-[#2A2D3B] px-4 py-3 rounded-lg transition-all duration-200 disabled:opacity-50"
                >
                  <span className="opacity-40">"</span>{example}<span className="opacity-40">"</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}