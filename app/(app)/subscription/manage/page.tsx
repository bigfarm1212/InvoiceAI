'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase-client'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'

export default function ManageSubscriptionPage() {
  const [user, setUser] = useState<any>(null)
  const [subscription, setSubscription] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const fetchSubscription = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        router.push('/auth/signin')
        return
      }
      
      setUser(user)
      
      // Fetch user's subscription
      const { data: subscription, error } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .single()
      
      if (error) {
        console.error('Error fetching subscription:', error)
        router.push('/subscription')
        return
      }
      
      setSubscription(subscription)
      setLoading(false)
    }
    
    fetchSubscription()
  }, [router])

  const handleCancelSubscription = async () => {
    // In a real implementation, you would call your backend to cancel the subscription
    // For now, we'll just show an alert
    alert('In a real implementation, this would cancel your subscription. For now, please manage your subscription directly through Stripe.')
    
    // Redirect to Stripe customer portal
    window.location.href = 'https://billing.stripe.com/p/login/test_28EeV6f5J6JBaR8gDfd7q00'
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
          <h1 className="text-3xl font-bold text-[#1A1D2B] dark:text-white mb-4">Manage Subscription</h1>
          <p className="text-lg text-[#4A4F5C] dark:text-[#E8EAED] max-w-2xl mx-auto">
            View and manage your subscription details
          </p>
        </div>

        <div className="bg-white dark:bg-[#1A1D2B] rounded-2xl border border-[#E8EAED] dark:border-[#2A2D3B] p-8 shadow-lg max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-[#1A1D2B] dark:text-white mb-2">Pro Plan</h2>
              <p className="text-[#4A4F5C] dark:text-[#E8EAED]">Your subscription is active</p>
            </div>
            <div className="bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-white text-xs font-bold px-4 py-1 rounded-full">
              PROFESSIONAL
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div>
              <p className="text-[#4A4F5C] dark:text-[#E8EAED] text-sm mb-2">Status</p>
              <p className="text-[#1A1D2B] dark:text-white font-medium capitalize">{subscription?.status || 'active'}</p>
            </div>
            
            <div>
              <p className="text-[#4A4F5C] dark:text-[#E8EAED] text-sm mb-2">Billing Cycle</p>
              <p className="text-[#1A1D2B] dark:text-white font-medium">Monthly</p>
            </div>
            
            <div>
              <p className="text-[#4A4F5C] dark:text-[#E8EAED] text-sm mb-2">Next Billing Date</p>
              <p className="text-[#1A1D2B] dark:text-white font-medium">
                {subscription?.current_period_end 
                  ? new Date(subscription.current_period_end * 1000).toLocaleDateString() 
                  : 'N/A'}
              </p>
            </div>
            
            <div>
              <p className="text-[#4A4F5C] dark:text-[#E8EAED] text-sm mb-2">Amount</p>
              <p className="text-[#1A1D2B] dark:text-white font-medium">$9.99/month</p>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <Button 
              onClick={() => window.open('https://billing.stripe.com/p/login/test_28EeV6f5J6JBaR8gDfd7q00', '_blank')}
              className="flex-1 py-3 text-[16px] font-medium bg-white dark:bg-[#1A1D2B] border border-[#E8EAED] dark:border-[#2A2D3B] text-[#1A1D2B] dark:text-white hover:bg-[#F8F9FA] dark:hover:bg-[#2A2D3B]"
            >
              Update Payment Method
            </Button>
            
            <Button 
              onClick={handleCancelSubscription}
              variant="outline"
              className="flex-1 py-3 text-[16px] font-medium border-[#B02E26] text-[#B02E26] hover:bg-[#B02E26]/5"
            >
              Cancel Subscription
            </Button>
          </div>
          
          <div className="mt-8 pt-6 border-t border-[#F0F2F5] dark:border-[#2A2D3B]">
            <p className="text-[#4A4F5C] dark:text-[#E8EAED] text-sm">
              Need help? Contact support at support@invoiceai.com
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}