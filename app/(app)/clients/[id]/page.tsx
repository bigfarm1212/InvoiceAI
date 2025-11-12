'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { ArrowLeft, FileText, DollarSign, Calendar, CheckCircle, Clock, AlertCircle, Trash2, Edit3, Loader2, Mail, MapPin, Phone, CreditCard, ChevronLeft, ChevronRight, X, Check } from 'lucide-react'
import { SavedInvoice } from '@/lib/db-service'
import { Client } from '@/types/client'
import { Button } from '@/components/ui/button'
import { ModernTemplate, ClassicTemplate, MinimalTemplate, ProfessionalTemplate } from '@/components/InvoiceTemplates'
import { createClient } from '@/lib/supabase-client'

interface PaginationData {
  currentPage: number
  totalPages: number
  totalItems: number
  itemsPerPage: number
}

export default function ClientDetailsPage() {
  const router = useRouter()
  const params = useParams()
  const clientId = params.id as string
  const invoiceRef = useRef<HTMLDivElement>(null)
  
  const [client, setClient] = useState<Client | null>(null)
  const [invoices, setInvoices] = useState<SavedInvoice[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [pagination, setPagination] = useState<PaginationData>({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10
  })
  const [selectedInvoice, setSelectedInvoice] = useState<SavedInvoice | null>(null)
  
  // Bulk operation states
  const [selectedInvoices, setSelectedInvoices] = useState<Set<string>>(new Set())
  const [bulkAction, setBulkAction] = useState<string>('')
  const [bulkUpdating, setBulkUpdating] = useState(false)
  
  useEffect(() => {
    if (clientId) {
      loadClientAndInvoices()
    }
  }, [clientId, pagination.currentPage])
  
  const loadClientAndInvoices = async () => {
    try {
      setLoading(true)
      
      // Get the Supabase session token
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        console.error('User not authenticated')
        return
      }
      
      // Load client details
      const clientResponse = await fetch(`/api/clients?id=${clientId}`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      })
      const clientResult = await clientResponse.json()
      
      if (clientResult.success) {
        setClient(clientResult.data)
      }
      
      // Load invoices for this client with pagination
      const invoicesResponse = await fetch(`/api/invoices?clientName=${encodeURIComponent(clientResult.data.company_name)}&page=${pagination.currentPage}&limit=10`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      })
      const invoicesResult = await invoicesResponse.json()
      
      if (invoicesResult.success) {
        setInvoices(invoicesResult.data)
        setPagination(invoicesResult.pagination)
      }
    } catch (error) {
      console.error('Error loading client and invoices:', error)
    } finally {
      setLoading(false)
    }
  }
  
  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setPagination(prev => ({ ...prev, currentPage: newPage }))
    }
  }
  
  const handleStatusUpdate = async (invoiceId: string, newStatus: string) => {
    try {
      setUpdating(invoiceId)
      
      // Get the Supabase session token
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        alert('You must be logged in to update invoice status')
        return
      }
      
      const response = await fetch('/api/invoices', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ id: invoiceId, status: newStatus })
      })
      
      const result = await response.json()
      
      if (result.success) {
        // Update the invoice in the local state
        setInvoices(invoices.map(invoice => 
          invoice.id === invoiceId ? { ...invoice, status: newStatus as 'draft' | 'sent' | 'paid' | 'overdue' } : invoice
        ))
        
        // Update in selected invoices if it was selected
        if (selectedInvoices.has(invoiceId)) {
          const newSelected = new Set(selectedInvoices)
          setSelectedInvoices(newSelected)
        }
      } else {
        alert('Failed to update invoice status: ' + (result.error || 'Unknown error'))
      }
    } catch (error) {
      console.error('Error updating invoice status:', error)
      alert('Failed to update invoice status')
    } finally {
      setUpdating(null)
    }
  }
  
  const handleDeleteInvoice = async (invoiceId: string) => {
    if (!confirm('Are you sure you want to delete this invoice? This action cannot be undone.')) {
      return
    }
    
    try {
      setDeleting(invoiceId)
      
      // Get the Supabase session token
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        alert('You must be logged in to delete an invoice')
        return
      }
      
      const response = await fetch(`/api/invoices?id=${invoiceId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      })
      
      const result = await response.json()
      
      if (result.success) {
        // Remove the invoice from the local state
        setInvoices(invoices.filter(invoice => invoice.id !== invoiceId))
        // Update pagination if needed
        if (invoices.length === 1 && pagination.currentPage > 1) {
          // If we deleted the last item on the page, go to previous page
          handlePageChange(pagination.currentPage - 1)
        } else {
          // Reload current page
          loadClientAndInvoices()
        }
        
        // Remove from selected invoices if it was selected
        if (selectedInvoices.has(invoiceId)) {
          const newSelected = new Set(selectedInvoices)
          newSelected.delete(invoiceId)
          setSelectedInvoices(newSelected)
        }
      } else {
        alert('Failed to delete invoice: ' + (result.error || 'Unknown error'))
      }
    } catch (error) {
      console.error('Error deleting invoice:', error)
      alert('Failed to delete invoice')
    } finally {
      setDeleting(null)
    }
  }
  
  // Bulk operation functions
  const toggleInvoiceSelection = (id: string) => {
    const newSelected = new Set(selectedInvoices)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelectedInvoices(newSelected)
  }

  const selectAllInvoices = () => {
    if (selectedInvoices.size === invoices.length) {
      // If all are selected, deselect all
      setSelectedInvoices(new Set())
    } else {
      // Select all invoices on current page
      const newSelected = new Set(invoices.map(invoice => invoice.id))
      setSelectedInvoices(newSelected)
    }
  }

  const handleBulkDelete = async () => {
    if (selectedInvoices.size === 0) return
    
    if (!confirm(`Are you sure you want to delete ${selectedInvoices.size} invoice(s)? This action cannot be undone.`)) {
      return
    }

    try {
      setBulkUpdating(true)
      const invoiceIds = Array.from(selectedInvoices)
      
      // Get the Supabase session token
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        alert('You must be logged in to delete invoices')
        return
      }
      
      // Delete each invoice
      const deletePromises = invoiceIds.map(id => 
        fetch(`/api/invoices?id=${id}`, { 
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${session.access_token}`
          }
        })
      )
      
      const responses = await Promise.all(deletePromises)
      const results = await Promise.all(responses.map(res => res.json()))
      
      // Check if all deletions were successful
      const allSuccessful = results.every(result => result.success)
      
      if (allSuccessful) {
        // Remove deleted invoices from state
        setInvoices(prev => prev.filter(inv => !selectedInvoices.has(inv.id)))
        
        // Clear selection
        setSelectedInvoices(new Set())
        setBulkAction('')
        
        // Reload current page if needed
        loadClientAndInvoices()
      } else {
        alert('Some invoices failed to delete. Please try again.')
      }
    } catch (error) {
      console.error('Error deleting invoices:', error)
      alert('Failed to delete invoices')
    } finally {
      setBulkUpdating(false)
    }
  }

  const handleBulkStatusChange = async (newStatus: 'draft' | 'sent' | 'paid' | 'overdue') => {
    if (selectedInvoices.size === 0) return

    try {
      setBulkUpdating(true)
      const invoiceIds = Array.from(selectedInvoices)
      
      // Get the Supabase session token
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        alert('You must be logged in to update invoice statuses')
        return
      }
      
      // Update status for each invoice
      const updatePromises = invoiceIds.map(id => 
        fetch('/api/invoices/status', {
          method: 'PATCH',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`
          },
          body: JSON.stringify({ id, status: newStatus })
        })
      )
      
      const responses = await Promise.all(updatePromises)
      const results = await Promise.all(responses.map(res => res.json()))
      
      // Check if all updates were successful
      const allSuccessful = results.every(result => result.success)
      
      if (allSuccessful) {
        // Update local state
        setInvoices(prev => 
          prev.map(inv => 
            selectedInvoices.has(inv.id) ? { ...inv, status: newStatus } : inv
          )
        )
        
        // Clear selection
        setSelectedInvoices(new Set())
        setBulkAction('')
      } else {
        alert('Some invoices failed to update. Please try again.')
      }
    } catch (error) {
      console.error('Error updating invoice statuses:', error)
      alert('Failed to update invoice statuses')
    } finally {
      setBulkUpdating(false)
    }
  }
  
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'draft':
        return <Edit3 className="w-4 h-4 text-[#4A4F5C]" />
      case 'sent':
        return <Clock className="w-4 h-4 text-[#0A0F2C] dark:text-[#60A5FA]" />
      case 'paid':
        return <CheckCircle className="w-4 h-4 text-[#0C4F3D]" />
      case 'overdue':
        return <AlertCircle className="w-4 h-4 text-[#B02E26]" />
      default:
        return <FileText className="w-4 h-4 text-[#4A4F5C]" />
    }
  }
  
  const getStatusClass = (status: string) => {
    switch (status) {
      case 'draft':
        return 'bg-[#4A4F5C]/10 text-[#4A4F5C]'
      case 'sent':
        return 'bg-[#0A0F2C]/10 dark:bg-[#60A5FA]/20 text-[#0A0F2C] dark:text-[#60A5FA]'
      case 'paid':
        return 'bg-[#0C4F3D]/10 text-[#0C4F3D]'
      case 'overdue':
        return 'bg-[#B02E26]/10 text-[#B02E26] border border-[#B02E26]/30'
      default:
        return 'bg-[#4A4F5C]/10 text-[#4A4F5C]'
    }
  }
  
  if (loading) {
    return (
      <main className="min-h-screen bg-[#FAFBFC] dark:bg-[#0A0F2C] pt-24">
        <div className="max-w-[1400px] mx-auto px-16 py-16">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-[#0A0F2C] dark:text-[#60A5FA] animate-spin" />
          </div>
        </div>
      </main>
    )
  }
  
  if (!client) {
    return (
      <main className="min-h-screen bg-[#FAFBFC] dark:bg-[#0A0F2C] pt-24">
        <div className="max-w-[1400px] mx-auto px-16 py-16">
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-[#E8EAED] dark:text-[#2A2D3B] mx-auto mb-3" />
            <p className="text-[14px] text-[#4A4F5C] dark:text-[#E8EAED]">Client not found</p>
          </div>
        </div>
      </main>
    )
  }
  
  // Calculate financial summaries
  const totalInvoices = pagination.totalItems
  const totalIncome = invoices.reduce((sum, invoice) => sum + invoice.total, 0)
  const paidInvoices = invoices.filter(invoice => invoice.status === 'paid').length
  const unpaidAmount = invoices
    .filter(invoice => invoice.status !== 'paid')
    .reduce((sum, invoice) => sum + invoice.total, 0)
  
  return (
    <main className="min-h-screen bg-[#FAFBFC] dark:bg-[#0A0F2C] pt-24">
      <div className="max-w-[1400px] mx-auto px-16 py-16">
        <div className="mb-8">
          <Button 
            onClick={() => router.back()} 
            variant="outline" 
            className="mb-6 flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Clients
          </Button>
          
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <h1 className="text-display text-[#1A1D2B] dark:text-white mb-2">
                {client.company_name}
              </h1>
              <p className="text-body text-[#4A4F5C] dark:text-[#E8EAED]">
                {client.contact_person} • {client.email}
              </p>
            </div>
            
            <div className="flex gap-4">
              <Button 
                onClick={() => router.push(`/create?clientId=${clientId}`)}
                variant="primary"
              >
                <FileText className="w-4 h-4 mr-2" />
                New Invoice
              </Button>
            </div>
          </div>
        </div>
        
        {/* Bulk Action Toolbar */}
        {selectedInvoices.size > 0 && (
          <div className="mb-6 p-4 bg-white dark:bg-[#1A1D2B] rounded-lg shadow-card border border-[#E8EAED] dark:border-[#2A2D3B]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="text-[14px] text-[#1A1D2B] dark:text-white">
                  {selectedInvoices.size} invoice{selectedInvoices.size !== 1 ? 's' : ''} selected
                </span>
                <button
                  onClick={selectAllInvoices}
                  className="text-[12px] text-[#0A0F2C] dark:text-[#60A5FA] hover:underline"
                >
                  {selectedInvoices.size === invoices.length ? 'Deselect all' : 'Select all'}
                </button>
              </div>
              
              <div className="flex items-center gap-3">
                <select
                  value={bulkAction}
                  onChange={(e) => setBulkAction(e.target.value)}
                  className="text-[14px] bg-white dark:bg-[#2A2D3B] border border-[#E8EAED] dark:border-[#3A3D4B] rounded px-3 py-1.5 text-[#1A1D2B] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#0A0F2C] dark:focus:ring-[#60A5FA]"
                >
                  <option value="">Choose action...</option>
                  <option value="paid">Mark as Paid</option>
                  <option value="sent">Mark as Sent</option>
                  <option value="overdue">Mark as Overdue</option>
                  <option value="draft">Mark as Draft</option>
                  <option value="delete">Delete</option>
                </select>
                
                {bulkAction && (
                  <button
                    onClick={() => {
                      if (bulkAction === 'delete') {
                        handleBulkDelete()
                      } else {
                        handleBulkStatusChange(bulkAction as 'draft' | 'sent' | 'paid' | 'overdue')
                      }
                    }}
                    disabled={bulkUpdating}
                    className="px-4 py-1.5 bg-[#0A0F2C] dark:bg-[#60A5FA] text-white text-[14px] rounded-lg hover:opacity-90 disabled:opacity-50 transition-all duration-200"
                  >
                    {bulkUpdating ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      'Apply'
                    )}
                  </button>
                )}
                
                <button
                  onClick={() => {
                    setSelectedInvoices(new Set())
                    setBulkAction('')
                  }}
                  className="p-1.5 text-[#4A4F5C] hover:text-[#1A1D2B] dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* Client Info Card */}
        <div className="card mb-8">
          <h2 className="text-h2 text-[#1A1D2B] dark:text-white mb-6">Client Information</h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-[14px] font-semibold text-[#1A1D2B] dark:text-white mb-3">Contact Details</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#4A4F5C] mt-0.5" />
                  <div>
                    <p className="text-[14px] text-[#1A1D2B] dark:text-white">{client.email}</p>
                    <p className="text-[12px] text-[#4A4F5C]">Email</p>
                  </div>
                </div>
                
                {client.phone && (
                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-[#4A4F5C] mt-0.5" />
                    <div>
                      <p className="text-[14px] text-[#1A1D2B] dark:text-white">{client.phone}</p>
                      <p className="text-[12px] text-[#4A4F5C]">Phone</p>
                    </div>
                  </div>
                )}
                
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#4A4F5C] mt-0.5" />
                  <div>
                    <p className="text-[14px] text-[#1A1D2B] dark:text-white">{client.address}</p>
                    <p className="text-[12px] text-[#4A4F5C]">Address</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="text-[14px] font-semibold text-[#1A1D2B] dark:text-white mb-3">Business Details</h3>
              <div className="space-y-3">
                {client.vat_number && (
                  <div className="flex items-start gap-3">
                    <FileText className="w-5 h-5 text-[#4A4F5C] mt-0.5" />
                    <div>
                      <p className="text-[14px] text-[#1A1D2B] dark:text-white">{client.vat_number}</p>
                      <p className="text-[12px] text-[#4A4F5C]">VAT Number</p>
                    </div>
                  </div>
                )}
                
                {client.bank_details && (
                  <div className="flex items-start gap-3">
                    <CreditCard className="w-5 h-5 text-[#4A4F5C] mt-0.5" />
                    <div>
                      <p className="text-[14px] text-[#1A1D2B] dark:text-white">{client.bank_details}</p>
                      <p className="text-[12px] text-[#4A4F5C]">Bank Details</p>
                    </div>
                  </div>
                )}
                
                {client.notes && (
                  <div className="flex items-start gap-3">
                    <Edit3 className="w-5 h-5 text-[#4A4F5C] mt-0.5" />
                    <div>
                      <p className="text-[14px] text-[#1A1D2B] dark:text-white">{client.notes}</p>
                      <p className="text-[12px] text-[#4A4F5C]">Notes</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        
        {/* Financial Summary */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <FileText className="w-6 h-6 text-[#0A0F2C] dark:text-[#60A5FA]" />
            </div>
            <p className="text-[28px] font-semibold text-[#1A1D2B] dark:text-white mb-1">{totalInvoices}</p>
            <p className="text-[13px] text-[#4A4F5C] dark:text-[#E8EAED] uppercase tracking-wider">Total Invoices</p>
          </div>
          
          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <DollarSign className="w-6 h-6 text-[#0C4F3D]" />
            </div>
            <p className="text-[28px] font-semibold text-[#1A1D2B] dark:text-white mb-1">${totalIncome.toFixed(2)}</p>
            <p className="text-[13px] text-[#4A4F5C] dark:text-[#E8EAED] uppercase tracking-wider">Total Income</p>
          </div>
          
          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <CheckCircle className="w-6 h-6 text-[#0C4F3D]" />
            </div>
            <p className="text-[28px] font-semibold text-[#1A1D2B] dark:text-white mb-1">{paidInvoices}</p>
            <p className="text-[13px] text-[#4A4F5C] dark:text-[#E8EAED] uppercase tracking-wider">Paid Invoices</p>
          </div>
          
          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <AlertCircle className="w-6 h-6 text-[#B02E26]" />
            </div>
            <p className="text-[28px] font-semibold text-[#1A1D2B] dark:text-white mb-1">${unpaidAmount.toFixed(2)}</p>
            <p className="text-[13px] text-[#4A4F5C] dark:text-[#E8EAED] uppercase tracking-wider">Unpaid Amount</p>
          </div>
        </div>
        
        {/* Invoices List */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-h2 text-[#1A1D2B] dark:text-white">Invoices</h2>
            <p className="text-[14px] text-[#4A4F5C] dark:text-[#E8EAED]">
              {pagination.totalItems} invoice{pagination.totalItems !== 1 ? 's' : ''}
            </p>
          </div>
          
          {invoices.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-[#E8EAED] dark:text-[#2A2D3B] mx-auto mb-4" />
              <p className="text-[#4A4F5C] text-lg mb-2">No invoices yet</p>
              <p className="text-[#4A4F5C] text-sm mb-6">
                Create your first invoice for this client
              </p>
              <Button 
                onClick={() => router.push(`/create?clientId=${clientId}`)}
                variant="primary"
              >
                <FileText className="w-4 h-4 mr-2" />
                Create Invoice
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#F0F2F5] dark:border-[#2A2D3B]">
                    <th className="py-4 px-4 text-[12px] font-medium text-[#4A4F5C] dark:text-[#E8EAED] uppercase tracking-wider text-left">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={selectAllInvoices}
                          className={`w-4 h-4 rounded border flex items-center justify-center ${
                            selectedInvoices.size > 0
                              ? 'bg-[#0A0F2C] dark:bg-[#60A5FA] border-[#0A0F2C] dark:border-[#60A5FA]'
                              : 'border-[#E8EAED] dark:border-[#3A3D4B]'
                          }`}
                        >
                          {selectedInvoices.size > 0 && (
                            <Check className="w-3 h-3 text-white" strokeWidth={3} />
                          )}
                        </button>
                      </div>
                    </th>
                    <th className="text-left py-4 px-4 text-[12px] font-medium text-[#4A4F5C] dark:text-[#E8EAED] uppercase tracking-wider">Invoice</th>
                    <th className="text-left py-4 px-4 text-[12px] font-medium text-[#4A4F5C] dark:text-[#E8EAED] uppercase tracking-wider">Date</th>
                    <th className="text-left py-4 px-4 text-[12px] font-medium text-[#4A4F5C] dark:text-[#E8EAED] uppercase tracking-wider">Amount</th>
                    <th className="text-left py-4 px-4 text-[12px] font-medium text-[#4A4F5C] dark:text-[#E8EAED] uppercase tracking-wider">Status</th>
                    <th className="text-right py-4 px-4 text-[12px] font-medium text-[#4A4F5C] dark:text-[#E8EAED] uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((invoice) => (
                    <tr 
                      key={invoice.id} 
                      className={`border-b border-[#F0F2F5] dark:border-[#2A2D3B] hover:bg-[#F8F9FA] dark:hover:bg-[#2A2D3B] transition-colors ${
                        selectedInvoices.has(invoice.id) ? 'bg-[#0A0F2C]/5 dark:bg-[#60A5FA]/10' : ''
                      }`}
                    >
                      <td className="py-4 px-4">
                        <button
                          onClick={() => toggleInvoiceSelection(invoice.id)}
                          className={`w-4 h-4 rounded border flex items-center justify-center ${
                            selectedInvoices.has(invoice.id)
                              ? 'bg-[#0A0F2C] dark:bg-[#60A5FA] border-[#0A0F2C] dark:border-[#60A5FA]'
                              : 'border-[#E8EAED] dark:border-[#3A3D4B] hover:border-[#0A0F2C] dark:hover:border-[#60A5FA]'
                          }`}
                        >
                          {selectedInvoices.has(invoice.id) && (
                            <Check className="w-3 h-3 text-white" strokeWidth={3} />
                          )}
                        </button>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-[#4A4F5C]" />
                          <div>
                            <p className="text-[14px] font-medium text-[#1A1D2B] dark:text-white">
                              {invoice.invoiceNumber}
                            </p>
                            <p className="text-[12px] text-[#4A4F5C] dark:text-[#E8EAED]">
                              {invoice.template}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <p className="text-[14px] text-[#1A1D2B] dark:text-white">
                          {new Date(invoice.invoiceDate).toLocaleDateString()}
                        </p>
                        <p className="text-[12px] text-[#4A4F5C] dark:text-[#E8EAED]">
                          Due: {new Date(invoice.dueDate).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="py-4 px-4">
                        <p className="text-[14px] font-medium text-[#1A1D2B] dark:text-white">
                          {invoice.currency} {invoice.total.toFixed(2)}
                        </p>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-medium ${getStatusClass(invoice.status)}`}>
                          {getStatusIcon(invoice.status)}
                          {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <select
                            value={invoice.status}
                            onChange={(e) => handleStatusUpdate(invoice.id, e.target.value)}
                            disabled={updating === invoice.id}
                            className="text-[12px] bg-white dark:bg-[#1A1D2B] border border-[#E8EAED] dark:border-[#2A2D3B] rounded px-2 py-1 text-[#1A1D2B] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#0A0F2C] dark:focus:ring-[#60A5FA]"
                          >
                            <option value="draft">Draft</option>
                            <option value="sent">Sent</option>
                            <option value="paid">Paid</option>
                            <option value="overdue">Overdue</option>
                          </select>
                          
                          <button
                            onClick={() => setSelectedInvoice(invoice)}
                            className="p-2 text-[#0A0F2C] dark:text-[#60A5FA] hover:bg-[#0A0F2C]/5 dark:hover:bg-[#60A5FA]/10 rounded-lg transition-all duration-200"
                            title="View invoice"
                          >
                            <FileText className="w-4 h-4" />
                          </button>
                          
                          <button
                            onClick={() => handleDeleteInvoice(invoice.id)}
                            disabled={deleting === invoice.id}
                            className="p-2 text-[#B02E26] hover:bg-[#B02E26]/5 rounded-lg transition-all duration-200 disabled:opacity-50"
                            title="Delete invoice"
                          >
                            {deleting === invoice.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between mt-6">
                  <button
                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                    disabled={pagination.currentPage === 1}
                    className="text-[#0A0F2C] dark:text-[#60A5FA] hover:bg-[#0A0F2C]/5 dark:hover:bg-[#60A5FA]/10 rounded-lg transition-all duration-200 disabled:opacity-50"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <p className="text-[#4A4F5C] dark:text-[#E8EAED]">
                    Page {pagination.currentPage} of {pagination.totalPages}
                  </p>
                  <button
                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                    disabled={pagination.currentPage === pagination.totalPages}
                    className="text-[#0A0F2C] dark:text-[#60A5FA] hover:bg-[#0A0F2C]/5 dark:hover:bg-[#60A5FA]/10 rounded-lg transition-all duration-200 disabled:opacity-50"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      {/* Preview Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-elevated max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-[#E8EAED] p-6 flex items-center justify-between">
              <h2 className="text-h2 text-[#1A1D2B]">Invoice Preview</h2>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="p-2 hover:bg-[#F0F2F5] rounded-lg transition-all duration-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6">
              <div ref={invoiceRef} className="border border-[#E8EAED] rounded-xl overflow-hidden">
                {selectedInvoice.template === 'classic' && <ClassicTemplate data={selectedInvoice} />}
                {selectedInvoice.template === 'minimal' && <MinimalTemplate data={selectedInvoice} />}
                {selectedInvoice.template === 'professional' && <ProfessionalTemplate data={selectedInvoice} />}
                {(!selectedInvoice.template || selectedInvoice.template === 'modern') && <ModernTemplate data={selectedInvoice} />}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}