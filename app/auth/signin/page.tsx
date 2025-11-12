'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Mail, Lock, ArrowRight, Sparkles, MailOpen } from 'lucide-react'
import { createClient } from '@/lib/supabase-client'

export default function SignInPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess(false)
    setLoading(true)

    try {
      const supabase = createClient()
      
      // Sign in with Supabase Auth
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      })

      if (signInError) {
        throw signInError
      }

      if (data.user) {
        setSuccess(true)
        
        // Redirect to dashboard after a short delay
        setTimeout(() => {
          router.push('/create')
        }, 1000)
      }
    } catch (err: any) {
      console.error('Sign in error:', err)
      
      // Provide user-friendly error messages
      if (err.message?.includes('Invalid login credentials')) {
        setError('Invalid email or password. Please try again.')
      } else if (err.message?.includes('Email not confirmed')) {
        setError('Please confirm your email address before signing in.')
      } else {
        setError(err.message || 'Failed to sign in. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    setError('')
    setGoogleLoading(true)
    
    try {
      const supabase = createClient()
      
      // Sign in with Google OAuth
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (error) {
        throw error
      }
    } catch (err: any) {
      console.error('Google sign in error:', err)
      setError(err.message || 'Failed to sign in with Google. Please try again.')
      setGoogleLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FAFBFC] to-[#F5F7FA] flex items-center justify-center p-4">
      <div className="w-full max-w-[480px]">
        {/* Logo */}
        <Link href="/home" className="flex items-center justify-center gap-2 mb-8">
          <Sparkles className="w-8 h-8 text-[#0A0F2C]" />
          <span className="text-[32px] font-semibold text-[#0A0F2C]">InvoiceAI</span>
        </Link>

        {/* Card */}
        <div className="bg-white rounded-xl p-8 shadow-card border border-[#F0F2F5]">
          <div className="mb-8">
            <h1 className="text-[32px] font-semibold text-[#1A1D2B] mb-2">Welcome back</h1>
            <p className="text-[14px] text-[#4A4F5C]">
              Sign in to your account to continue
            </p>
          </div>

          {/* Google Sign In Button */}
          <button
            onClick={handleGoogleSignIn}
            disabled={googleLoading}
            className="w-full flex items-center justify-center gap-3 h-[56px] bg-white border border-[#E8EAED] text-[#1A1D2B] text-[16px] font-medium rounded-lg shadow-card hover:scale-[1.02] hover:shadow-elevated transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed mb-6"
          >
            {googleLoading ? (
              <>Signing in with Google...</>
            ) : (
              <>
                <MailOpen className="w-5 h-5 text-[#DB4437]" />
                Sign in with Gmail
              </>
            )}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex-1 border-t border-[#F0F2F5]"></div>
            <span className="text-[13px] text-[#4A4F5C]">OR</span>
            <div className="flex-1 border-t border-[#F0F2F5]"></div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-[13px] font-medium text-[#1A1D2B] mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#4A4F5C]/40" strokeWidth={1.5} />
                <input
                  id="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full pl-11 pr-4 py-3 border border-[#E8EAED] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A0F2C]/20 transition-all duration-200"
                  placeholder="john@company.com"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="password" className="block text-[13px] font-medium text-[#1A1D2B]">
                  Password
                </label>
                <Link href="/auth/forgot-password" className="text-[13px] text-[#0A0F2C] hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#4A4F5C]/40" strokeWidth={1.5} />
                <input
                  id="password"
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-11 pr-4 py-3 border border-[#E8EAED] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0A0F2C]/20 transition-all duration-200"
                  placeholder="Enter your password"
                />
              </div>
            </div>

            {/* Success Message */}
            {success && (
              <div className="bg-[#0C4F3D]/10 border border-[#0C4F3D]/20 text-[#0C4F3D] px-4 py-3 rounded-lg text-[13px]">
                Successfully signed in! Redirecting...
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="bg-[#B02E26]/5 border border-[#B02E26]/20 text-[#B02E26] px-4 py-3 rounded-lg text-[13px]">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 h-[56px] bg-gradient-to-b from-[#0A0F2C] to-[#1A1D2B] text-white text-[16px] font-medium rounded-lg shadow-card hover:scale-[1.02] hover:shadow-elevated transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>Signing in...</>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="w-5 h-5" strokeWidth={1.5} />
                </>
              )}
            </button>
          </form>

          {/* Sign Up Link */}
          <div className="mt-6 pt-6 border-t border-[#F0F2F5] text-center">
            <p className="text-[14px] text-[#4A4F5C]">
              Don't have an account?{' '}
              <Link href="/auth/signup" className="text-[#0A0F2C] font-medium hover:underline">
                Get started free
              </Link>
            </p>
          </div>
        </div>

        {/* Trust Badges */}
        <div className="mt-8 flex items-center justify-center gap-6 text-[12px] text-[#4A4F5C]/60">
          <span>🔒 256-bit SSL encryption</span>
          <span>•</span>
          <span>Your data is secure</span>
        </div>
      </div>
    </div>
  )
}