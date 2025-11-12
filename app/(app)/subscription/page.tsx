'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase-client'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'

export default function SubscriptionPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const fetchUser = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        setUser(user)
        // Check if user has active subscription
        const { data: subscription, error } = await supabase
          .from('subscriptions')
          .select('*')
          .eq('user_id', user.id)
          .single()
        
        if (subscription && (subscription as any).status === 'active') {
          // User is already subscribed, redirect to manage subscription page
          router.push('/subscription/manage')
        }
      }
      
      setLoading(false)
    }
    
    fetchUser()
  }, [router])

  const handleCheckout = async () => {
    // Redirect to the Stripe payment link directly
    window.location.href = 'https://buy.stripe.com/test_7sY5kwf5J7NFf7obiVd7q02'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#FAFBFC] to-[#F0F2F5] dark:from-[#0A0F2C] dark:to-[#1A1D2B] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0A0F2C] dark:border-[#60A5FA] mx-auto"></div>
          <p className="mt-4 text-[#4A4F5C] dark:text-[#E8EAED]">Loading subscription details...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FAFBFC] to-[#F0F2F5] dark:from-[#0A0F2C] dark:to-[#1A1D2B] py-12 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-[#1A1D2B] dark:text-white mb-4">Choose Your Plan</h1>
          <p className="text-lg text-[#4A4F5C] dark:text-[#E8EAED] max-w-2xl mx-auto">
            Unlock premium features with our Pro plan and take your invoicing to the next level.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {/* Free Plan */}
          <div className="bg-white dark:bg-[#1A1D2B] rounded-2xl border border-[#E8EAED] dark:border-[#2A2D3B] p-8 shadow-lg">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-[#1A1D2B] dark:text-white mb-2">Free</h2>
              <p className="text-[#4A4F5C] dark:text-[#E8EAED]">Perfect for getting started</p>
            </div>
            
            <div className="mb-8">
              <div className="flex items-baseline">
                <span className="text-4xl font-bold text-[#1A1D2B] dark:text-white">$0</span>
                <span className="text-[#4A4F5C] dark:text-[#E8EAED] ml-2">/month</span>
              </div>
              <p className="text-[#4A4F5C] dark:text-[#E8EAED] mt-2">Free manual generation all the time!</p>
            </div>
            
            <ul className="space-y-4 mb-8">
              <li className="flex items-center">
                <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-[#1A1D2B] dark:text-[#E8EAED]">Basic invoice templates</span>
              </li>
              <li className="flex items-center">
                <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-[#1A1D2B] dark:text-[#E8EAED]">PDF, DOCX, XLSX export</span>
              </li>
              <li className="flex items-center">
                <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-[#1A1D2B] dark:text-[#E8EAED]">Client management</span>
              </li>
              <li className="flex items-center">
                <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-[#1A1D2B] dark:text-[#E8EAED]">AI invoice generation (limited)</span>
              </li>
            </ul>
            
            <Button 
              variant="outline" 
              className="w-full py-3 text-[16px] font-medium"
              disabled
            >
              Current Plan
            </Button>
          </div>

          {/* Pro Plan */}
          <div className="bg-white dark:bg-[#1A1D2B] rounded-2xl border border-[#E8EAED] dark:border-[#2A2D3B] p-8 shadow-lg relative">
            <div className="absolute top-0 right-0 bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-white text-xs font-bold px-4 py-1 rounded-bl-lg rounded-tr-lg">
              POPULAR
            </div>
            
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-[#1A1D2B] dark:text-white mb-2">Pro</h2>
              <p className="text-[#4A4F5C] dark:text-[#E8EAED]">For professionals and businesses</p>
            </div>
            
            <div className="mb-8">
              <div className="flex items-baseline">
                <span className="text-4xl font-bold text-[#1A1D2B] dark:text-white">$9.99</span>
                <span className="text-[#4A4F5C] dark:text-[#E8EAED] ml-2">/month</span>
              </div>
              <p className="text-[#4A4F5C] dark:text-[#E8EAED] mt-2">Free manual generation all the time!</p>
            </div>
            
            <ul className="space-y-4 mb-8">
              <li className="flex items-center">
                <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-[#1A1D2B] dark:text-[#E8EAED]">All free features</span>
              </li>
              <li className="flex items-center">
                <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-[#1A1D2B] dark:text-[#E8EAED]">Unlimited AI invoice generation</span>
              </li>
              <li className="flex items-center">
                <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-[#1A1D2B] dark:text-[#E8EAED]">Advanced templates</span>
              </li>
              <li className="flex items-center">
                <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-[#1A1D2B] dark:text-[#E8EAED]">Priority support</span>
              </li>
              <li className="flex items-center">
                <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-[#1A1D2B] dark:text-[#E8EAED]">Custom branding</span>
              </li>
            </ul>
            
            <Button 
              onClick={handleCheckout}
              className="w-full py-3 text-[16px] font-medium bg-gradient-to-r from-[#0A0F2C] to-[#1A1D2B] dark:from-[#60A5FA] dark:to-[#3B82F6] hover:from-[#1A1D2B] hover:to-[#0A0F2C] dark:hover:from-[#3B82F6] dark:hover:to-[#60A5FA] text-white"
            >
              Get Pro
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}