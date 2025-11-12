'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Client } from '@/types/client'
import { Plus, Edit2, Trash2, Loader2, X, Save, Building2, User, Mail, MapPin, Phone, FileText, CreditCard } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase-client'

export default function ClientsPage() {
  const router = useRouter()
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingClient, setEditingClient] = useState<Client | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [formData, setFormData] = useState({
    company_name: '',
    contact_person: '',
    email: '',
    address: '',
    phone: '',
    vat_number: '',
    bank_details: '',
    notes: ''
  })

  useEffect(() => {
    loadClients()
  }, [])

  const loadClients = async () => {
    try {
      setLoading(true)
      
      // Get the Supabase session token
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        console.error('User not authenticated')
        return
      }
      
      const response = await fetch('/api/clients', {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      })
      const result = await response.json()
      
      if (result.success) {
        setClients(result.data)
      }
    } catch (error) {
      console.error('Error loading clients:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenModal = (client?: Client) => {
    if (client) {
      setEditingClient(client)
      setFormData({
        company_name: client.company_name,
        contact_person: client.contact_person,
        email: client.email,
        address: client.address,
        phone: client.phone || '',
        vat_number: client.vat_number || '',
        bank_details: client.bank_details || '',
        notes: client.notes || ''
      })
    } else {
      setEditingClient(null)
      setFormData({
        company_name: '',
        contact_person: '',
        email: '',
        address: '',
        phone: '',
        vat_number: '',
        bank_details: '',
        notes: ''
      })
    }
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingClient(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      setSaving(true)
      
      // Get the Supabase session token
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        alert('You must be logged in to save a client')
        return
      }
      
      const response = await fetch('/api/clients', {
        method: editingClient ? 'PUT' : 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify(editingClient ? { id: editingClient.id, ...formData } : formData)
      })
      
      const result = await response.json()
      
      if (result.success) {
        await loadClients()
        handleCloseModal()
      } else {
        alert('Failed to save client: ' + (result.error || 'Unknown error'))
      }
    } catch (error) {
      console.error('Error saving client:', error)
      alert('Failed to save client')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this client?')) return

    try {
      setDeleting(id)
      
      // Get the Supabase session token
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        alert('You must be logged in to delete a client')
        return
      }
      
      const response = await fetch(`/api/clients?id=${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      })
      
      const result = await response.json()
      
      if (result.success) {
        setClients(clients.filter(client => client.id !== id))
      } else {
        alert('Failed to delete client: ' + (result.error || 'Unknown error'))
      }
    } catch (error) {
      console.error('Error deleting client:', error)
      alert('Failed to delete client')
    } finally {
      setDeleting(null)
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
        <header className="mb-12 flex items-center justify-between">
          <div>
            <h1 className="text-display text-[#1A1D2B] dark:text-white mb-2">
              Client Management
            </h1>
            <p className="text-body text-[#4A4F5C] dark:text-[#E8EAED]">
              Manage your client database and streamline invoice creation
            </p>
          </div>
          <Button
            onClick={() => handleOpenModal()}
            variant="primary"
          >
            <Plus className="w-5 h-5" strokeWidth={1.5} />
            <span>Add Client</span>
          </Button>
        </header>

        {clients.length === 0 ? (
          <div className="card text-center py-16">
            <Building2 className="w-16 h-16 text-[#E8EAED] mx-auto mb-4" strokeWidth={1.5} />
            <p className="text-[#4A4F5C] text-lg mb-2">No clients yet</p>
            <p className="text-[#4A4F5C] text-sm mb-6">
              Add your first client to get started
            </p>
            <Button
              onClick={() => handleOpenModal()}
              variant="primary"
            >
              <Plus className="w-5 h-5" strokeWidth={1.5} />
              <span>Add Client</span>
            </Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {clients.map((client, index) => (
              <div
                key={client.id}
                className="card animate-stagger hover:shadow-elevated cursor-pointer"
                style={{ animationDelay: `${index * 80}ms` }}
                onClick={() => router.push(`/clients/${client.id}`)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-h3 text-[#1A1D2B] mb-1">{client.company_name}</h3>
                    <p className="text-[13px] text-[#4A4F5C]">{client.contact_person}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenModal(client);
                      }}
                      className="p-2 text-[#0A0F2C] hover:bg-[#0A0F2C]/5 rounded-lg transition-all duration-200"
                      title="Edit client"
                    >
                      <Edit2 className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(client.id!);
                      }}
                      disabled={deleting === client.id}
                      className="p-2 text-[#B02E26] hover:bg-[#B02E26]/5 rounded-lg transition-all duration-200 disabled:opacity-50"
                      title="Delete client"
                    >
                      {deleting === client.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                      ) : (
                        <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-2 text-[13px]">
                  <div className="flex items-start gap-2 text-[#4A4F5C]">
                    <Mail className="w-4 h-4 mt-0.5 flex-shrink-0" strokeWidth={1.5} />
                    <span className="break-all">{client.email}</span>
                  </div>
                  <div className="flex items-start gap-2 text-[#4A4F5C]">
                    <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" strokeWidth={1.5} />
                    <span>{client.address}</span>
                  </div>
                  {client.phone && (
                    <div className="flex items-center gap-2 text-[#4A4F5C]">
                      <Phone className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
                      <span>{client.phone}</span>
                    </div>
                  )}
                  {client.vat_number && (
                    <div className="flex items-center gap-2 text-[#4A4F5C]">
                      <FileText className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
                      <span>VAT: {client.vat_number}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add/Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-[#1A1D2B] rounded-xl shadow-elevated max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white dark:bg-[#1A1D2B] border-b border-[#E8EAED] dark:border-[#2A2D3B] p-6 flex items-center justify-between">
                <h2 className="text-h2 text-[#1A1D2B] dark:text-white">
                  {editingClient ? 'Edit Client' : 'Add New Client'}
                </h2>
                <button
                  onClick={handleCloseModal}
                  className="p-2 hover:bg-[#F0F2F5] dark:hover:bg-[#2A2D3B] rounded-lg transition-all duration-200"
                >
                  <X className="w-5 h-5 dark:text-white" strokeWidth={1.5} />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[13px] font-medium text-[#1A1D2B] mb-2">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      value={formData.company_name}
                      onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                      className="w-full px-4 py-3 border border-[#E8EAED] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A0F2C]/20 transition-all duration-200"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-[13px] font-medium text-[#1A1D2B] mb-2">
                      Contact Person *
                    </label>
                    <input
                      type="text"
                      value={formData.contact_person}
                      onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
                      className="w-full px-4 py-3 border border-[#E8EAED] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A0F2C]/20 transition-all duration-200"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-[#1A1D2B] mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 border border-[#E8EAED] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A0F2C]/20 transition-all duration-200"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-[#1A1D2B] mb-2">
                    Address *
                  </label>
                  <textarea
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 border border-[#E8EAED] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A0F2C]/20 transition-all duration-200"
                    required
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[13px] font-medium text-[#1A1D2B] mb-2">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-3 border border-[#E8EAED] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A0F2C]/20 transition-all duration-200"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-[13px] font-medium text-[#1A1D2B] mb-2">
                      VAT Number
                    </label>
                    <input
                      type="text"
                      value={formData.vat_number}
                      onChange={(e) => setFormData({ ...formData, vat_number: e.target.value })}
                      className="w-full px-4 py-3 border border-[#E8EAED] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A0F2C]/20 transition-all duration-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-[#1A1D2B] mb-2">
                    Bank Details
                  </label>
                  <textarea
                    value={formData.bank_details}
                    onChange={(e) => setFormData({ ...formData, bank_details: e.target.value })}
                    rows={2}
                    placeholder="IBAN, Bank name, etc."
                    className="w-full px-4 py-3 border border-[#E8EAED] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A0F2C]/20 transition-all duration-200"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-[#1A1D2B] mb-2">
                    Notes
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 border border-[#E8EAED] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A0F2C]/20 transition-all duration-200"
                  />
                </div>

                <div className="flex gap-3 pt-4 border-t border-[#E8EAED] dark:border-[#2A2D3B]">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="flex-1 px-6 py-3 border border-[#E8EAED] dark:border-[#2A2D3B] text-[#4A4F5C] dark:text-[#E8EAED] rounded-lg hover:bg-[#F0F2F5] dark:hover:bg-[#2A2D3B] transition-all duration-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 px-6 py-3 bg-gradient-to-b from-[#0A0F2C] to-[#1A1D2B] dark:from-[#60A5FA] dark:to-[#3B82F6] text-white rounded-lg font-medium transition-all duration-200 shadow-card hover:shadow-elevated hover:scale-[1.02]"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" strokeWidth={1.5} />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-5 h-5" strokeWidth={1.5} />
                        <span>{editingClient ? 'Update' : 'Create'} Client</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}