'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase-client'
import Link from 'next/link'
import { CheckCircle, XCircle, User, Mail, Calendar } from 'lucide-react'

export default function AuthDebugPage() {
  const [authState, setAuthState] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkAuthStatus()
  }, [])

  const checkAuthStatus = async () => {
    try {
      const supabase = createClient()
      
      // Get current session
      const { data: { session }, error: sessionError } = await supabase.auth.getSession()
      
      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser()

      setAuthState({
        session: session,
        user: user,
        sessionError: sessionError?.message,
        userError: userError?.message,
        isAuthenticated: !!user && !!session
      })
    } catch (error: any) {
      console.error('Auth check error:', error)
      setAuthState({
        error: error.message,
        isAuthenticated: false
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    window.location.href = '/home'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#FAFBFC] to-[#F5F7FA] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0A0F2C] mx-auto mb-4"></div>
          <p className="text-[#4A4F5C]">Checking authentication status...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FAFBFC] to-[#F5F7FA] py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-xl p-8 shadow-card border border-[#F0F2F5]">
          <h1 className="text-[32px] font-semibold text-[#1A1D2B] mb-6">Authentication Status</h1>

          {/* Authentication Status */}
          <div className="mb-8">
            <div className={`flex items-center gap-3 p-4 rounded-lg ${
              authState?.isAuthenticated 
                ? 'bg-[#0C4F3D]/10 border border-[#0C4F3D]/20' 
                : 'bg-[#B02E26]/5 border border-[#B02E26]/20'
            }`}>
              {authState?.isAuthenticated ? (
                <>
                  <CheckCircle className="w-6 h-6 text-[#0C4F3D]" />
                  <span className="text-[#0C4F3D] font-medium">Authenticated</span>
                </>
              ) : (
                <>
                  <XCircle className="w-6 h-6 text-[#B02E26]" />
                  <span className="text-[#B02E26] font-medium">Not Authenticated</span>
                </>
              )}
            </div>
          </div>

          {/* User Information */}
          {authState?.user && (
            <div className="mb-8">
              <h2 className="text-[20px] font-semibold text-[#1A1D2B] mb-4">User Information</h2>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-[#F8F9FA] rounded-lg">
                  <User className="w-5 h-5 text-[#4A4F5C]" />
                  <div>
                    <p className="text-[12px] text-[#4A4F5C]">User ID</p>
                    <p className="text-[14px] text-[#1A1D2B] font-mono">{authState.user.id}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-[#F8F9FA] rounded-lg">
                  <Mail className="w-5 h-5 text-[#4A4F5C]" />
                  <div>
                    <p className="text-[12px] text-[#4A4F5C]">Email</p>
                    <p className="text-[14px] text-[#1A1D2B]">{authState.user.email}</p>
                  </div>
                </div>

                {authState.user.user_metadata?.full_name && (
                  <div className="flex items-center gap-3 p-3 bg-[#F8F9FA] rounded-lg">
                    <User className="w-5 h-5 text-[#4A4F5C]" />
                    <div>
                      <p className="text-[12px] text-[#4A4F5C]">Full Name</p>
                      <p className="text-[14px] text-[#1A1D2B]">{authState.user.user_metadata.full_name}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 p-3 bg-[#F8F9FA] rounded-lg">
                  <Calendar className="w-5 h-5 text-[#4A4F5C]" />
                  <div>
                    <p className="text-[12px] text-[#4A4F5C]">Created At</p>
                    <p className="text-[14px] text-[#1A1D2B]">
                      {new Date(authState.user.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Session Information */}
          {authState?.session && (
            <div className="mb-8">
              <h2 className="text-[20px] font-semibold text-[#1A1D2B] mb-4">Session Information</h2>
              <div className="space-y-3">
                <div className="p-3 bg-[#F8F9FA] rounded-lg">
                  <p className="text-[12px] text-[#4A4F5C] mb-1">Access Token (first 50 chars)</p>
                  <p className="text-[14px] text-[#1A1D2B] font-mono break-all">
                    {authState.session.access_token.substring(0, 50)}...
                  </p>
                </div>

                <div className="p-3 bg-[#F8F9FA] rounded-lg">
                  <p className="text-[12px] text-[#4A4F5C] mb-1">Expires At</p>
                  <p className="text-[14px] text-[#1A1D2B]">
                    {new Date(authState.session.expires_at! * 1000).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Error Information */}
          {(authState?.sessionError || authState?.userError || authState?.error) && (
            <div className="mb-8">
              <h2 className="text-[20px] font-semibold text-[#B02E26] mb-4">Errors</h2>
              <div className="p-4 bg-[#B02E26]/5 border border-[#B02E26]/20 rounded-lg">
                <p className="text-[14px] text-[#B02E26]">
                  {authState.sessionError || authState.userError || authState.error}
                </p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-4">
            {authState?.isAuthenticated ? (
              <>
                <Link
                  href="/create"
                  className="px-6 py-3 bg-gradient-to-b from-[#0A0F2C] to-[#1A1D2B] text-white rounded-lg font-medium hover:scale-[1.02] transition-all"
                >
                  Go to Dashboard
                </Link>
                <button
                  onClick={handleSignOut}
                  className="px-6 py-3 border border-[#E8EAED] text-[#1A1D2B] rounded-lg font-medium hover:bg-[#F8F9FA] transition-all"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/signin"
                  className="px-6 py-3 bg-gradient-to-b from-[#0A0F2C] to-[#1A1D2B] text-white rounded-lg font-medium hover:scale-[1.02] transition-all"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/signup"
                  className="px-6 py-3 border border-[#E8EAED] text-[#1A1D2B] rounded-lg font-medium hover:bg-[#F8F9FA] transition-all"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Refresh Button */}
          <div className="mt-6">
            <button
              onClick={checkAuthStatus}
              className="text-[14px] text-[#4A4F5C] hover:text-[#1A1D2B] underline"
            >
              Refresh Status
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
