'use client'

import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { FileText, Palette, Archive, Sparkles, Users, Settings, LogOut, LayoutDashboard, Upload, CreditCard } from 'lucide-react'
import { createClient } from '@/lib/supabase-client'
import DarkModeToggle from './DarkModeToggle'
import AIWizardModal from './AIWizardModal'
import { InvoiceData, InvoiceTemplate, BrandingOptions } from '@/types/invoice'

export default function Navigation() {
  const pathname = usePathname()
  const router = useRouter()
  const [isMobile, setIsMobile] = useState(false)
  const [userName, setUserName] = useState('')
  const [userEmail, setUserEmail] = useState('')
  const [showEmailTooltip, setShowEmailTooltip] = useState(false)
  const [showAIWizard, setShowAIWizard] = useState(false)
  const [template, setTemplate] = useState<InvoiceTemplate>('modern')
  const [branding, setBranding] = useState<BrandingOptions>({
    primaryColor: '#0ea5e9',
    secondaryColor: '#0284c7',
    fontFamily: 'Inter'
  })
  const [isProUser, setIsProUser] = useState(false)

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/create', label: 'Create', icon: Sparkles },
    { href: '/upload', label: 'Upload', icon: Upload },
    { href: '/clients', label: 'Clients', icon: Users },
    { href: '/templates', label: 'Templates', icon: Palette },
    { href: '/saved', label: 'Archive', icon: Archive },
    { href: '/subscription', label: 'Subscription', icon: CreditCard },
    { href: '/settings', label: 'Settings', icon: Settings }
  ]

  useEffect(() => {
    const fetchUserNameAndSubscription = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setUserName(user.user_metadata?.full_name || user.email?.split('@')[0] || 'User')
        setUserEmail(user.email || '')
        
        // Check if user has active subscription
        const { data: subscription, error } = await supabase
          .from('subscriptions')
          .select('*')
          .eq('user_id', user.id)
          .single()
        
        if (subscription && (subscription as any).status === 'active') {
          setIsProUser(true)
        }
      }
    }
    fetchUserNameAndSubscription()
  }, [])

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

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth/signin')
  }

  const handleInvoiceGenerated = (invoice: InvoiceData) => {
    // Store the generated invoice in localStorage to be used on the create page
    localStorage.setItem('generatedInvoice', JSON.stringify(invoice))
    // Navigate to the create page to show the generated invoice
    router.push('/create')
  }

  const handleOpenManualInvoice = () => {
    setShowAIWizard(false)
    router.push('/create')
  }

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768)
    }

    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <>
      <div className="fixed top-0 left-0 right-0 z-50 pt-6 px-6">
        <div className="max-w-[1400px] mx-auto flex items-center justify-center">
          {/* Centered Navigation Items */}
          <div className="flex items-center gap-3 bg-white/85 dark:bg-[#1A1D2B]/90 border border-[#F0F2F5] dark:border-[#2A2D3B] backdrop-blur-[24px] py-1 px-1 rounded-full shadow-card dark:shadow-[0_8px_16px_rgba(0,0,0,0.3)]">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href

            // Special handling for the Create button
            if (item.href === '/create') {
              return (
                <button
                  key={item.href}
                  onClick={() => setShowAIWizard(true)}
                  className={`relative cursor-pointer text-[14px] font-medium px-6 py-2 rounded-full transition-all duration-200 ${
                    isActive 
                      ? 'bg-gradient-to-b from-[#0A0F2C] to-[#1A1D2B] dark:from-[#60A5FA] dark:to-[#3B82F6] text-white shadow-card' 
                      : 'text-[#4A4F5C] dark:text-[#E8EAED] hover:text-[#1A1D2B] dark:hover:text-white hover:bg-[#F8F9FA] dark:hover:bg-[#2A2D3B]'
                  }`}
                >
                  <span className="hidden md:inline tracking-tight">{item.label}</span>
                  <span className="md:hidden">
                    <Icon size={18} strokeWidth={1.5} />
                  </span>
                  {isActive && (
                    <motion.div
                      layoutId="lamp"
                      className="absolute inset-0 w-full bg-gradient-to-b from-[#0A0F2C] to-[#1A1D2B] dark:from-[#60A5FA] dark:to-[#3B82F6] rounded-full -z-10"
                      initial={false}
                      transition={{
                        type: 'spring',
                        stiffness: 300,
                        damping: 30,
                      }}
                    >
                      <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-8 h-1 bg-[#0A0F2C] dark:bg-[#60A5FA] rounded-t-full">
                        <div className="absolute w-12 h-6 bg-[#0A0F2C]/20 dark:bg-[#60A5FA]/30 rounded-full blur-md -top-2 -left-2" />
                        <div className="absolute w-8 h-6 bg-[#0A0F2C]/20 dark:bg-[#60A5FA]/30 rounded-full blur-md -top-1" />
                        <div className="absolute w-4 h-4 bg-[#0A0F2C]/20 dark:bg-[#60A5FA]/30 rounded-full blur-sm top-0 left-2" />
                      </div>
                    </motion.div>
                  )}
                </button>
              )
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative cursor-pointer text-[14px] font-medium px-6 py-2 rounded-full transition-all duration-200 ${
                  isActive 
                    ? 'bg-gradient-to-b from-[#0A0F2C] to-[#1A1D2B] dark:from-[#60A5FA] dark:to-[#3B82F6] text-white shadow-card' 
                    : 'text-[#4A4F5C] dark:text-[#E8EAED] hover:text-[#1A1D2B] dark:hover:text-white hover:bg-[#F8F9FA] dark:hover:bg-[#2A2D3B]'
                }`}
              >
                <span className="hidden md:inline tracking-tight">{item.label}</span>
                <span className="md:hidden">
                  <Icon size={18} strokeWidth={1.5} />
                </span>
                {isActive && (
                  <motion.div
                    layoutId="lamp"
                    className="absolute inset-0 w-full bg-gradient-to-b from-[#0A0F2C] to-[#1A1D2B] dark:from-[#60A5FA] dark:to-[#3B82F6] rounded-full -z-10"
                    initial={false}
                    transition={{
                      type: 'spring',
                      stiffness: 300,
                      damping: 30,
                    }}
                  >
                    <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-8 h-1 bg-[#0A0F2C] dark:bg-[#60A5FA] rounded-t-full">
                      <div className="absolute w-12 h-6 bg-[#0A0F2C]/20 dark:bg-[#60A5FA]/30 rounded-full blur-md -top-2 -left-2" />
                      <div className="absolute w-8 h-6 bg-[#0A0F2C]/20 dark:bg-[#60A5FA]/30 rounded-full blur-md -top-1" />
                      <div className="absolute w-4 h-4 bg-[#0A0F2C]/20 dark:bg-[#60A5FA]/30 rounded-full blur-sm top-0 left-2" />
                    </div>
                  </motion.div>
                )}
              </Link>
            )
          })}
          </div>
          
          {/* User Info & Sign Out - Positioned Absolutely on Right */}
          <div className="absolute right-6 flex items-center gap-3">
            <DarkModeToggle />
            {userName && (
              <div className="relative">
                <button
                  onMouseEnter={() => setShowEmailTooltip(true)}
                  onMouseLeave={() => setShowEmailTooltip(false)}
                  className="text-[14px] font-medium text-[#1A1D2B] dark:text-white hidden md:inline bg-white/85 dark:bg-[#1A1D2B]/85 border border-[#F0F2F5] dark:border-[#2A2D3B] backdrop-blur-[24px] px-4 py-2 rounded-full shadow-card hover:bg-[#F8F9FA] dark:hover:bg-[#2A2D3B] transition-all duration-200 flex items-center gap-2"
                >
                  {userName}
                  {isProUser && (
                    <span className="bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-white text-xs font-bold px-2 py-0.5 rounded-full">
                      PROFESSIONAL
                    </span>
                  )}
                </button>
                {showEmailTooltip && userEmail && (
                  <div className="absolute right-0 top-full mt-2 w-64 p-3 bg-white dark:bg-[#1A1D2B] border border-[#F0F2F5] dark:border-[#2A2D3B] rounded-lg shadow-lg z-50">
                    <p className="text-[12px] text-[#4A4F5C] dark:text-[#E8EAED] truncate">
                      Signed in as: {userEmail}
                    </p>
                  </div>
                )}
              </div>
            )}
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 bg-white/85 dark:bg-[#1A1D2B]/85 border border-[#F0F2F5] dark:border-[#2A2D3B] backdrop-blur-[24px] px-4 py-2 rounded-full shadow-card text-[#4A4F5C] dark:text-[#E8EAED] hover:text-[#1A1D2B] dark:hover:text-white hover:bg-[#F8F9FA] dark:hover:bg-[#2A2D3B] transition-all duration-200"
            >
              <LogOut size={18} strokeWidth={1.5} />
              <span className="hidden md:inline text-[14px] font-medium">Sign Out</span>
            </button>
          </div>
        </div>
      </div>
      
      {/* AI Wizard Modal */}
      <AIWizardModal
        isOpen={showAIWizard}
        onClose={() => setShowAIWizard(false)}
        onInvoiceGenerated={handleInvoiceGenerated}
        onOpenManualInvoice={handleOpenManualInvoice}
        template={template}
        branding={branding}
      />
    </>
  )
}