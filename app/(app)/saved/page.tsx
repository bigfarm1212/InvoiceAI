'use client'

import { useState, useEffect, useRef } from 'react'
import { SavedInvoice } from '@/lib/db-service'
import { FileText, Download, Trash2, Eye, Calendar, DollarSign, Loader2, X, Copy, ChevronLeft, ChevronRight, Check } from 'lucide-react'
import { InvoiceData } from '@/types/invoice'
import { ModernTemplate, ClassicTemplate, MinimalTemplate, ProfessionalTemplate } from '@/components/InvoiceTemplates'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase-client'

interface PaginationData {
  currentPage: number
  totalPages: number
  totalItems: number
  itemsPerPage: number
}

export default function SavedInvoicesPage() {
  const router = useRouter()
  const [invoices, setInvoices] = useState<SavedInvoice[]>([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [selectedInvoice, setSelectedInvoice] = useState<SavedInvoice | null>(null)
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null)
  const [pagination, setPagination] = useState<PaginationData>({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10
  })
  
  // Bulk operation states
  const [selectedInvoices, setSelectedInvoices] = useState<Set<string>>(new Set())
  const [bulkAction, setBulkAction] = useState<string>('')
  const [bulkUpdating, setBulkUpdating] = useState(false)
  
  const invoiceRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    loadInvoices()
  }, [pagination.currentPage, filterStatus])

  const loadInvoices = async () => {
    try {
      setLoading(true)
      
      // Get the Supabase session token
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        console.error('User not authenticated')
        return
      }
      
      // Build query parameters
      const queryParams = new URLSearchParams({
        page: pagination.currentPage.toString(),
        limit: '10'
      })
      
      if (filterStatus !== 'all') {
        queryParams.append('status', filterStatus)
      }
      
      const response = await fetch(`/api/invoices?${queryParams.toString()}`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      })
      const result = await response.json()
      
      if (result.success) {
        setInvoices(result.data)
        setPagination(result.pagination)
      }
    } catch (error) {
      console.error('Error loading invoices:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setPagination(prev => ({ ...prev, currentPage: newPage }))
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this invoice?')) return

    try {
      setDeleting(id)
      
      // Get the Supabase session token
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        alert('You must be logged in to delete an invoice')
        return
      }
      
      const response = await fetch(`/api/invoices?id=${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      })
      
      const result = await response.json()
      
      if (result.success) {
        // Remove invoice from current page
        setInvoices(invoices.filter(inv => inv.id !== id))
        // Update pagination if needed
        if (invoices.length === 1 && pagination.currentPage > 1) {
          // If we deleted the last item on the page, go to previous page
          handlePageChange(pagination.currentPage - 1)
        } else {
          // Reload current page
          loadInvoices()
        }
        if (selectedInvoice?.id === id) {
          setSelectedInvoice(null)
        }
        
        // Remove from selected invoices if it was selected
        if (selectedInvoices.has(id)) {
          const newSelected = new Set(selectedInvoices)
          newSelected.delete(id)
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

  const handleDownload = async (invoice: SavedInvoice) => {
    try {
      // Use the new direct PDF generation approach
      const { exportToPDF } = await import('@/lib/export-service')
      await exportToPDF(invoice)
    } catch (error) {
      console.error('Download error:', error)
      alert('Failed to download invoice')
    }
  }

  const handleStatusChange = async (invoiceId: string, newStatus: 'draft' | 'sent' | 'paid' | 'overdue') => {
    try {
      setUpdatingStatus(invoiceId)
      
      // Get the Supabase session token
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        alert('You must be logged in to update invoice status')
        return
      }
      
      const response = await fetch('/api/invoices/status', {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ id: invoiceId, status: newStatus })
      })
      
      const result = await response.json()
      
      if (result.success) {
        // Update local state
        setInvoices(invoices.map(inv => 
          inv.id === invoiceId ? { ...inv, status: newStatus } : inv
        ))
        if (selectedInvoice?.id === invoiceId) {
          setSelectedInvoice({ ...selectedInvoice, status: newStatus })
        }
        
        // Update in selected invoices if it was selected
        if (selectedInvoices.has(invoiceId)) {
          const newSelected = new Set(selectedInvoices)
          setSelectedInvoices(newSelected)
        }
      } else {
        alert('Failed to update status: ' + (result.error || 'Unknown error'))
      }
    } catch (error) {
      console.error('Error updating status:', error)
      alert('Failed to update status')
    } finally {
      setUpdatingStatus(null)
    }
  }

  const handleRepeatInvoice = (invoice: SavedInvoice) => {
    // Store invoice data in localStorage for the create page to use
    const repeatData = {
      ...invoice,
      invoiceNumber: '', // Will be auto-generated
      invoiceDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    }
    localStorage.setItem('repeatInvoiceData', JSON.stringify(repeatData))
    router.push('/create')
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
        loadInvoices()
      } else {
        alert('Some invoices failed to delete. Please try again.')
      }
    } catch (error) {
      console.error('Error deleting invoices:', error)
      alert('Failed to delete invoices')
    } finally {
      setBulkUpdating(true)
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-[#0C4F3D]/10 text-[#0C4F3D] border-[#0C4F3D]/20'
      case 'sent':
        return 'bg-[#0A0F2C]/10 text-[#0A0F2C] border-[#0A0F2C]/20'
      case 'overdue':
        return 'bg-[#B02E26]/10 text-[#B02E26] border border-[#B02E26]/30'
      default:
        return 'bg-[#4A4F5C]/10 text-[#4A4F5C] border-[#4A4F5C]/20'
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

  return (
    <main className="min-h-screen bg-[#FAFBFC] dark:bg-[#0A0F2C] pt-24">
      <div className="max-w-[1400px] mx-auto px-16 py-16">
        <header className="mb-12">
          <h1 className="text-display text-[#1A1D2B] dark:text-white mb-2">
            Invoice Archive
          </h1>
          <p className="text-body text-[#4A4F5C] dark:text-[#E8EAED]">
            Manage and view all your saved invoices
          </p>
        </header>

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

        <div className="space-y-6">
          {/* Filters - Navigation Style */}
          <div className="flex items-center justify-center">
            <div className="flex items-center gap-3 bg-white/85 dark:bg-[#1A1D2B]/90 border border-[#F0F2F5] dark:border-[#2A2D3B] backdrop-blur-[24px] py-1 px-1 rounded-full shadow-card dark:shadow-[0_8px_16px_rgba(0,0,0,0.3)]">
              {['all', 'draft', 'sent', 'paid', 'overdue'].map((status) => (
                <button
                  key={status}
                  onClick={() => {
                    setFilterStatus(status)
                    setPagination(prev => ({ ...prev, currentPage: 1 }))
                  }}
                  className={`relative cursor-pointer text-[14px] font-medium px-6 py-2 rounded-full transition-all duration-200 ${
                    filterStatus === status
                      ? 'bg-gradient-to-b from-[#0A0F2C] to-[#1A1D2B] dark:from-[#60A5FA] dark:to-[#3B82F6] text-white shadow-card'
                      : 'text-[#4A4F5C] dark:text-[#E8EAED] hover:text-[#1A1D2B] dark:hover:text-white hover:bg-[#F8F9FA] dark:hover:bg-[#2A2D3B]'
                  }`}
                >
                  <span className="tracking-tight">{status.charAt(0).toUpperCase() + status.slice(1)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Invoice Count */}
          <div className="text-center">
            <span className="text-[13px] text-[#4A4F5C] dark:text-[#E8EAED]">
              {pagination.totalItems} invoice{pagination.totalItems !== 1 ? 's' : ''}
            </span>
          </div>

          {invoices.length === 0 ? (
            <div className="card text-center py-16">
              <FileText className="w-16 h-16 text-[#E8EAED] mx-auto mb-4" strokeWidth={1.5} />
              <p className="text-[#4A4F5C] text-lg mb-1">No {filterStatus !== 'all' ? filterStatus : ''} invoices found</p>
              <p className="text-[#4A4F5C] text-sm">
                {filterStatus === 'all' 
                  ? 'Create your first invoice to see it here' 
                  : 'Try selecting a different filter'}
              </p>
            </div>
          ) : (
            <div className="card">
              <div className="space-y-3">
                {invoices.map((invoice, index) => (
                  <div
                    key={invoice.id}
                    className={`border border-[#E8EAED] rounded-lg p-4 hover:border-[#0A0F2C]/20 hover:shadow-card transition-all duration-200 animate-stagger ${
                      selectedInvoices.has(invoice.id) ? 'bg-[#0A0F2C]/5 dark:bg-[#60A5FA]/10 border-[#0A0F2C] dark:border-[#60A5FA]' : ''
                    }`}
                    style={{ animationDelay: `${index * 80}ms` }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        {/* Checkbox for bulk selection */}
                        <div className="pt-1">
                          <button
                            onClick={() => toggleInvoiceSelection(invoice.id)}
                            className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all duration-200 ${
                              selectedInvoices.has(invoice.id)
                                ? 'bg-[#0A0F2C] dark:bg-[#60A5FA] border-[#0A0F2C] dark:border-[#60A5FA]'
                                : 'border-[#E8EAED] dark:border-[#3A3D4B] hover:border-[#0A0F2C] dark:hover:border-[#60A5FA]'
                            }`}
                          >
                            {selectedInvoices.has(invoice.id) && (
                              <Check className="w-3 h-3 text-white" strokeWidth={3} />
                            )}
                          </button>
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <h3 className="font-semibold text-[#1A1D2B] text-lg">#{invoice.invoiceNumber}</h3>
                            
                            {/* Editable Status Dropdown */}
                            <select
                              value={invoice.status}
                              onChange={(e) => handleStatusChange(invoice.id, e.target.value as any)}
                              disabled={updatingStatus === invoice.id}
                              className={`px-3 py-1 rounded-lg text-xs font-medium border cursor-pointer transition-all duration-200 ${
                                updatingStatus === invoice.id ? 'opacity-50' : ''
                              } ${getStatusColor(invoice.status)}`}
                            >
                              <option value="draft">Draft</option>
                              <option value="sent">Sent</option>
                              <option value="paid">Paid</option>
                              <option value="overdue">Overdue</option>
                            </select>
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-[13px]">
                            <div className="flex items-center gap-2 text-[#4A4F5C]">
                              <FileText className="w-4 h-4" strokeWidth={1.5} />
                              <span>{invoice.clientName}</span>
                            </div>
                            <div className="flex items-center gap-2 text-[#4A4F5C]">
                              <DollarSign className="w-4 h-4" strokeWidth={1.5} />
                              <span className="font-semibold text-[#1A1D2B]">{invoice.currency} {invoice.total.toFixed(2)}</span>
                            </div>
                            <div className="flex items-center gap-2 text-[#4A4F5C]">
                              <Calendar className="w-4 h-4" strokeWidth={1.5} />
                              <span>{invoice.invoiceDate}</span>
                            </div>
                            <div className="flex items-center gap-2 text-[#4A4F5C]">
                              <Calendar className="w-4 h-4" strokeWidth={1.5} />
                              <span className="text-xs">Due: {invoice.dueDate}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2 ml-4">
                        <button
                          onClick={() => handleRepeatInvoice(invoice)}
                          className="p-2 text-[#9333EA] hover:bg-[#9333EA]/5 rounded-lg transition-all duration-200"
                          title="Repeat invoice"
                        >
                          <Copy className="w-5 h-5" strokeWidth={1.5} />
                        </button>
                        <button
                          onClick={() => setSelectedInvoice(invoice)}
                          className="p-2 text-[#0A0F2C] hover:bg-[#0A0F2C]/5 rounded-lg transition-all duration-200"
                          title="View invoice"
                        >
                          <Eye className="w-5 h-5" strokeWidth={1.5} />
                        </button>
                        <button
                          onClick={() => handleDownload(invoice)}
                          className="p-2 text-[#0C4F3D] hover:bg-[#0C4F3D]/5 rounded-lg transition-all duration-200"
                          title="Download PDF"
                        >
                          <Download className="w-5 h-5" strokeWidth={1.5} />
                        </button>
                        <button
                          onClick={() => handleDelete(invoice.id)}
                          disabled={deleting === invoice.id}
                          className="p-2 text-[#B02E26] hover:bg-[#B02E26]/5 rounded-lg transition-all duration-200 disabled:opacity-50"
                          title="Delete invoice"
                        >
                          {deleting === invoice.id ? (
                            <Loader2 className="w-5 h-5 animate-spin" strokeWidth={1.5} />
                          ) : (
                            <Trash2 className="w-5 h-5" strokeWidth={1.5} />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 mt-6">
                  <button
                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                    disabled={pagination.currentPage === 1}
                    className="bg-white/85 dark:bg-[#1A1D2B]/90 border border-[#F0F2F5] dark:border-[#2A2D3B] backdrop-blur-[24px] py-1 px-1 rounded-full shadow-card dark:shadow-[0_8px_16px_rgba(0,0,0,0.3)] disabled:opacity-50"
                  >
                    <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
                  </button>
                  <span className="text-[#4A4F5C] dark:text-[#E8EAED]">
                    {pagination.currentPage} of {pagination.totalPages}
                  </span>
                  <button
                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                    disabled={pagination.currentPage === pagination.totalPages}
                    className="bg-white/85 dark:bg-[#1A1D2B]/90 border border-[#F0F2F5] dark:border-[#2A2D3B] backdrop-blur-[24px] py-1 px-1 rounded-full shadow-card dark:shadow-[0_8px_16px_rgba(0,0,0,0.3)] disabled:opacity-50"
                  >
                    <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
                  </button>
                </div>
              )}
            </div>
          )}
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
                  <X className="w-5 h-5" strokeWidth={1.5} />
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
      </div>
    </main>
  )
}