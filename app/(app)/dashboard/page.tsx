'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FileText, TrendingUp, Users, DollarSign, Download, Calendar, Clock, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'
import { SavedInvoice } from '@/lib/db-service'
import { createClient } from '@/lib/supabase-client'
import { Button } from '@/components/ui/button'

interface DashboardStats {
  totalInvoices: number
  drafts: number
  sent: number
  paid: number
  overdue: number
  totalRevenue: number
  unpaidAmount: number
  monthlyIncome: { month: string; amount: number }[]
  topClients: { name: string; total: number; count: number }[]
}

export default function DashboardPage() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<DashboardStats>({
    totalInvoices: 0,
    drafts: 0,
    sent: 0,
    paid: 0,
    overdue: 0,
    totalRevenue: 0,
    unpaidAmount: 0,
    monthlyIncome: [],
    topClients: []
  })
  const [invoices, setInvoices] = useState<SavedInvoice[]>([])
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      
      // Get the Supabase session token
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        console.error('User not authenticated')
        return
      }
      
      // Fetch all invoices by requesting a large limit
      const response = await fetch('/api/invoices?limit=10000', {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      })
      const result = await response.json()
      
      if (result.success) {
        const data: SavedInvoice[] = result.data
        setInvoices(data)
        calculateStats(data)
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const calculateStats = (data: SavedInvoice[]) => {
    const drafts = data.filter(inv => inv.status === 'draft').length
    const sent = data.filter(inv => inv.status === 'sent').length
    const paid = data.filter(inv => inv.status === 'paid').length
    const overdue = data.filter(inv => inv.status === 'overdue').length

    const totalRevenue = data.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + inv.total, 0)
    const unpaidAmount = data.filter(inv => inv.status !== 'paid').reduce((sum, inv) => sum + inv.total, 0)

    // Calculate monthly income
    const monthlyData: { [key: string]: number } = {}
    data.filter(inv => inv.status === 'paid').forEach(inv => {
      const month = new Date(inv.invoiceDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short' })
      monthlyData[month] = (monthlyData[month] || 0) + inv.total
    })
    const monthlyIncome = Object.entries(monthlyData)
      .map(([month, amount]) => ({ month, amount }))
      .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime())
      .slice(-6) // Last 6 months

    // Calculate top clients
    const clientData: { [key: string]: { total: number; count: number } } = {}
    data.forEach(inv => {
      if (!clientData[inv.clientName]) {
        clientData[inv.clientName] = { total: 0, count: 0 }
      }
      clientData[inv.clientName].total += inv.total
      clientData[inv.clientName].count += 1
    })
    const topClients = Object.entries(clientData)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5)

    setStats({
      totalInvoices: data.length,
      drafts,
      sent,
      paid,
      overdue,
      totalRevenue,
      unpaidAmount,
      monthlyIncome,
      topClients
    })
  }

  const handleExport = async () => {
    try {
      setExporting(true)
      
      // Generate CSV content
      const headers = ['Invoice Number', 'Date', 'Client', 'Amount', 'Status', 'Due Date']
      const rows = invoices.map(inv => [
        inv.invoiceNumber,
        inv.invoiceDate,
        inv.clientName,
        `${inv.currency} ${inv.total.toFixed(2)}`,
        inv.status,
        inv.dueDate
      ])
      
      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n')
      
      // Download CSV
      const blob = new Blob([csvContent], { type: 'text/csv' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `invoice-report-${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Export error:', error)
      alert('Failed to export report')
    } finally {
      setExporting(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="w-5 h-5 text-[#0C4F3D]" strokeWidth={1.5} />
      case 'sent':
        return <Clock className="w-5 h-5 text-[#0A0F2C] dark:text-[#60A5FA]" strokeWidth={1.5} />
      case 'overdue':
        return <AlertCircle className="w-5 h-5 text-[#B02E26]" strokeWidth={1.5} />
      default:
        return <FileText className="w-5 h-5 text-[#4A4F5C]" strokeWidth={1.5} />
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
        {/* Header */}
        <header className="mb-12 flex items-center justify-between">
          <div>
            <h1 className="text-display text-[#1A1D2B] dark:text-white mb-2">
              Dashboard
            </h1>
            <p className="text-body text-[#4A4F5C] dark:text-[#E8EAED]">
              Overview of your invoicing activity and financial metrics
            </p>
          </div>
          <Button
            onClick={handleExport}
            disabled={exporting || invoices.length === 0}
            variant="primary"
          >
            {exporting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                <span>Exporting...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" strokeWidth={1.5} />
                <span>Export Report</span>
              </>
            )}
          </Button>
        </header>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {[
            { label: 'Total Invoices', value: stats.totalInvoices, icon: FileText, color: 'text-[#0A0F2C] dark:text-[#60A5FA]' },
            { label: 'Total Revenue', value: `$${stats.totalRevenue.toFixed(2)}`, icon: DollarSign, color: 'text-[#0C4F3D]' },
            { label: 'Unpaid Amount', value: `$${stats.unpaidAmount.toFixed(2)}`, icon: TrendingUp, color: 'text-[#B02E26]' },
            { label: 'Clients', value: stats.topClients.length, icon: Users, color: 'text-[#4A4F5C] dark:text-[#E8EAED]' }
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-3">
                <stat.icon className={`w-6 h-6 ${stat.color}`} strokeWidth={1.5} />
              </div>
              <p className="text-[32px] font-semibold text-[#1A1D2B] dark:text-white mb-1">{stat.value}</p>
              <p className="text-[13px] text-[#4A4F5C] dark:text-[#E8EAED] uppercase tracking-wider">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Invoice Status Overview */}
        <div className="grid lg:grid-cols-4 gap-6 mb-12">
          {[
            { label: 'Drafts', count: stats.drafts, status: 'draft', color: 'bg-[#4A4F5C]/10 dark:bg-[#4A4F5C]/20' },
            { label: 'Sent', count: stats.sent, status: 'sent', color: 'bg-[#0A0F2C]/10 dark:bg-[#60A5FA]/20' },
            { label: 'Paid', count: stats.paid, status: 'paid', color: 'bg-[#0C4F3D]/10 dark:bg-[#0C4F3D]/20' },
            { label: 'Overdue', count: stats.overdue, status: 'overdue', color: 'bg-[#B02E26]/10 dark:bg-[#B02E26]/20' }
          ].map((item, index) => (
            <motion.div
              key={item.status}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.2 + index * 0.05 }}
              className="card"
            >
              <div className="flex items-center gap-3 mb-3">
                {getStatusIcon(item.status)}
                <p className="text-[14px] font-medium text-[#1A1D2B] dark:text-white uppercase tracking-wider">{item.label}</p>
              </div>
              <p className="text-[28px] font-semibold text-[#1A1D2B] dark:text-white">{item.count}</p>
              <div className={`mt-3 h-2 rounded-full ${item.color}`}>
                <div 
                  className="h-full rounded-full bg-[#0A0F2C] dark:bg-[#60A5FA]"
                  style={{ width: `${stats.totalInvoices > 0 ? (item.count / stats.totalInvoices) * 100 : 0}%` }}
                />
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Monthly Income Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.4 }}
            className="card"
          >
            <div className="flex items-center gap-3 mb-6">
              <TrendingUp className="w-6 h-6 text-[#0A0F2C] dark:text-[#60A5FA]" strokeWidth={1.5} />
              <h2 className="text-h2 text-[#1A1D2B] dark:text-white">Monthly Income</h2>
            </div>
            
            {stats.monthlyIncome.length > 0 ? (
              <div className="space-y-4">
                {stats.monthlyIncome.map((month, index) => {
                  const maxAmount = Math.max(...stats.monthlyIncome.map(m => m.amount))
                  const percentage = maxAmount > 0 ? (month.amount / maxAmount) * 100 : 0
                  
                  return (
                    <div key={month.month}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[13px] text-[#4A4F5C] dark:text-[#E8EAED]">{month.month}</span>
                        <span className="text-[14px] font-semibold text-[#1A1D2B] dark:text-white">${month.amount.toFixed(2)}</span>
                      </div>
                      <div className="h-2 bg-[#E8EAED] dark:bg-[#2A2D3B] rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${percentage}%` }}
                          transition={{ duration: 0.5, delay: 0.5 + index * 0.1 }}
                          className="h-full bg-gradient-to-r from-[#0A0F2C] to-[#1A1D2B] dark:from-[#60A5FA] dark:to-[#3B82F6]"
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <Calendar className="w-12 h-12 text-[#E8EAED] dark:text-[#2A2D3B] mx-auto mb-3" strokeWidth={1.5} />
                <p className="text-[14px] text-[#4A4F5C] dark:text-[#E8EAED]">No paid invoices yet</p>
              </div>
            )}
          </motion.div>

          {/* Top Clients */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.5 }}
            className="card"
          >
            <div className="flex items-center gap-3 mb-6">
              <Users className="w-6 h-6 text-[#0A0F2C] dark:text-[#60A5FA]" strokeWidth={1.5} />
              <h2 className="text-h2 text-[#1A1D2B] dark:text-white">Top Clients</h2>
            </div>
            
            {stats.topClients.length > 0 ? (
              <div className="space-y-4">
                {stats.topClients.map((client, index) => (
                  <div 
                    key={client.name}
                    className="flex items-center justify-between p-4 bg-[#F8F9FA] dark:bg-[#2A2D3B] rounded-lg hover:bg-[#F0F2F5] dark:hover:bg-[#3A3D4B] transition-all duration-200"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0A0F2C] to-[#1A1D2B] dark:from-[#60A5FA] dark:to-[#3B82F6] flex items-center justify-center">
                        <span className="text-white font-semibold text-[14px]">{index + 1}</span>
                      </div>
                      <div>
                        <p className="text-[14px] font-medium text-[#1A1D2B] dark:text-white">{client.name}</p>
                        <p className="text-[12px] text-[#4A4F5C] dark:text-[#E8EAED]">{client.count} invoice{client.count !== 1 ? 's' : ''}</p>
                      </div>
                    </div>
                    <p className="text-[16px] font-semibold text-[#0A0F2C] dark:text-[#60A5FA]">${client.total.toFixed(2)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-[#E8EAED] dark:text-[#2A2D3B] mx-auto mb-3" strokeWidth={1.5} />
                <p className="text-[14px] text-[#4A4F5C] dark:text-[#E8EAED]">No clients yet</p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </main>
  )
}
