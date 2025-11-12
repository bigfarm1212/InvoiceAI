'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Building2, Mail, Phone, MapPin, Hash, Save, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase-client'

export default function SettingsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  
  const [formData, setFormData] = useState({
    company_name: '',
    company_address: '',
    company_email: '',
    company_phone: '',
    vat_number: '',
    tax_id: '',
    website: '',
    bank_name: '',
    bank_account: '',
    bank_swift: '',
    default_tax_rate: ''
  })

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      const supabase = createClient()
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      
      if (userError || !user) {
        window.location.href = '/auth/signin'
        return
      }

      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        window.location.href = '/auth/signin'
        return
      }

      const response = await fetch('/api/settings', {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      })
      const result = await response.json()
      
      if (result.success && result.data) {
        setFormData(result.data)
      }
    } catch (err) {
      console.error('Error fetching settings:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess(false)

    try {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        setError('Session expired. Please sign in again.')
        setTimeout(() => window.location.href = '/auth/signin', 2000)
        return
      }

      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify(formData)
      })

      const result = await response.json()

      if (result.success) {
        setSuccess(true)
        setTimeout(() => setSuccess(false), 3000)
      } else {
        setError(result.error || 'Failed to save settings')
      }
    } catch (err) {
      setError('An error occurred while saving')
    } finally {
      setSaving(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#FAFBFC] to-[#F5F7FA] dark:from-[#0A0F2C] dark:to-[#1A1D2B]">
        <Loader2 className="w-8 h-8 animate-spin text-[#0A0F2C] dark:text-[#60A5FA]" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FAFBFC] to-[#F5F7FA] dark:from-[#0A0F2C] dark:to-[#1A1D2B] pt-32 pb-16 px-6">
      <div className="max-w-[800px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <h1 className="text-[40px] font-semibold text-[#1A1D2B] dark:text-white mb-2">Company Settings</h1>
          <p className="text-[16px] text-[#4A4F5C] dark:text-[#E8EAED] mb-8">
            Configure your company details to automatically populate invoices
          </p>

          {success && (
            <div className="mb-6 p-4 bg-[#0C4F3D]/10 border border-[#0C4F3D]/20 text-[#0C4F3D] rounded-lg">
              Settings saved successfully!
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Company Information */}
            <div className="bg-white dark:bg-[#1A1D2B] rounded-xl p-8 shadow-card border border-[#E8EAED] dark:border-[#2A2D3B]">
              <h2 className="text-[24px] font-semibold text-[#1A1D2B] dark:text-white mb-6 flex items-center gap-3">
                <Building2 className="w-6 h-6 dark:text-[#60A5FA]" />
                Company Information
              </h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[14px] font-medium text-[#1A1D2B] mb-2">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    name="company_name"
                    value={formData.company_name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-[#E8EAED] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A0F2C]/20 transition-all"
                    placeholder="Your Company Ltd."
                  />
                </div>

                <div>
                  <label className="block text-[14px] font-medium text-[#1A1D2B] mb-2">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#4A4F5C]" />
                    <input
                      type="email"
                      name="company_email"
                      value={formData.company_email}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 border border-[#E8EAED] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A0F2C]/20 transition-all"
                      placeholder="contact@company.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[14px] font-medium text-[#1A1D2B] mb-2">
                    Phone
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#4A4F5C]" />
                    <input
                      type="tel"
                      name="company_phone"
                      value={formData.company_phone}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 border border-[#E8EAED] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A0F2C]/20 transition-all"
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[14px] font-medium text-[#1A1D2B] mb-2">
                    Website
                  </label>
                  <input
                    type="url"
                    name="website"
                    value={formData.website}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-[#E8EAED] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A0F2C]/20 transition-all"
                    placeholder="https://company.com"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[14px] font-medium text-[#1A1D2B] mb-2">
                    Address
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 w-5 h-5 text-[#4A4F5C]" />
                    <input
                      type="text"
                      name="company_address"
                      value={formData.company_address}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3 border border-[#E8EAED] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A0F2C]/20 transition-all"
                      placeholder="123 Business St, City, Country, 12345"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Tax Information */}
            <div className="bg-white dark:bg-[#1A1D2B] rounded-xl p-8 shadow-card border border-[#E8EAED] dark:border-[#2A2D3B]">
              <h2 className="text-[24px] font-semibold text-[#1A1D2B] dark:text-white mb-6 flex items-center gap-3">
                <Hash className="w-6 h-6 dark:text-[#60A5FA]" />
                Tax Information
              </h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[14px] font-medium text-[#1A1D2B] mb-2">
                    VAT Number
                  </label>
                  <input
                    type="text"
                    name="vat_number"
                    value={formData.vat_number}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-[#E8EAED] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A0F2C]/20 transition-all"
                    placeholder="GB123456789"
                  />
                </div>

                <div>
                  <label className="block text-[14px] font-medium text-[#1A1D2B] mb-2">
                    Tax ID / EIN
                  </label>
                  <input
                    type="text"
                    name="tax_id"
                    value={formData.tax_id}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-[#E8EAED] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A0F2C]/20 transition-all"
                    placeholder="12-3456789"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[14px] font-medium text-[#1A1D2B] mb-2">
                    Default Tax Rate (%)
                  </label>
                  <input
                    type="number"
                    name="default_tax_rate"
                    value={formData.default_tax_rate}
                    onChange={handleChange}
                    min="0"
                    max="100"
                    step="0.01"
                    className="w-full px-4 py-3 border border-[#E8EAED] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A0F2C]/20 transition-all"
                    placeholder="e.g., 10 for 10%"
                  />
                  <p className="mt-2 text-[13px] text-[#4A4F5C] dark:text-[#E8EAED]">
                    This tax rate will be automatically applied to new invoices unless you specify a different rate in your input (e.g., "add 15% tax").
                  </p>
                </div>
              </div>
            </div>

            {/* Banking Information */}
            <div className="bg-white dark:bg-[#1A1D2B] rounded-xl p-8 shadow-card border border-[#E8EAED] dark:border-[#2A2D3B]">
              <h2 className="text-[24px] font-semibold text-[#1A1D2B] dark:text-white mb-6">
                Banking Information
              </h2>
              <p className="text-[14px] text-[#4A4F5C] dark:text-[#E8EAED] mb-6">
                Optional: Add bank details to include payment instructions on invoices
              </p>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[14px] font-medium text-[#1A1D2B] mb-2">
                    Bank Name
                  </label>
                  <input
                    type="text"
                    name="bank_name"
                    value={formData.bank_name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-[#E8EAED] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A0F2C]/20 transition-all"
                    placeholder="Bank of America"
                  />
                </div>

                <div>
                  <label className="block text-[14px] font-medium text-[#1A1D2B] mb-2">
                    Account Number / IBAN
                  </label>
                  <input
                    type="text"
                    name="bank_account"
                    value={formData.bank_account}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-[#E8EAED] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A0F2C]/20 transition-all"
                    placeholder="GB29 NWBK 6016 1331 9268 19"
                  />
                </div>

                <div>
                  <label className="block text-[14px] font-medium text-[#1A1D2B] mb-2">
                    SWIFT / BIC Code
                  </label>
                  <input
                    type="text"
                    name="bank_swift"
                    value={formData.bank_swift}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-[#E8EAED] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A0F2C]/20 transition-all"
                    placeholder="NWBKGB2L"
                  />
                </div>
              </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-8 py-4 bg-gradient-to-b from-[#0A0F2C] to-[#1A1D2B] text-white font-semibold rounded-lg shadow-card hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    Save Settings
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  )
}
