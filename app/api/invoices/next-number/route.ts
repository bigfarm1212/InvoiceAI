import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { createClient } from '@/lib/supabase-server'
import { cookies } from 'next/headers'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'

// Helper function to get user ID from request
async function getUserId(request: Request): Promise<string | null> {
  try {
    // First try to get user from cookies (server-side auth)
    const cookieStore = cookies();
    const supabase = createClient(cookieStore);
    const { data: { user: cookieUser }, error: cookieError } = await supabase.auth.getUser();
    
    if (!cookieError && cookieUser) {
      return cookieUser.id;
    }
    
    // If cookie auth fails, try to get user from Authorization header
    const authHeader = request.headers.get('Authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7); // Remove 'Bearer ' prefix
      
      // Create a new Supabase client with the token
      const clientSupabase = createSupabaseClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
          global: {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        }
      );
      
      const { data: { user: headerUser }, error: headerError } = await clientSupabase.auth.getUser();
      
      if (!headerError && headerUser) {
        return headerUser.id;
      }
    }
    
    return null;
  } catch (error) {
    console.error('Error getting user ID:', error);
    return null;
  }
}

export async function GET(request: Request) {
  try {
    // Get user ID from session
    const userId = await getUserId(request);
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const now = new Date()
    const dateStr = now.toISOString().split('T')[0].replace(/-/g, '') // YYYYMMDD
    
    // Fetch all invoices created today to get the highest counter for this user
    const { data: todayInvoices, error } = await supabase
      .from('invoices')
      .select('invoice_number')
      .eq('user_id', userId)
      .like('invoice_number', `INV-${dateStr}-%`)
      .order('invoice_number', { ascending: false })
    
    if (error) {
      console.error('Error fetching invoice numbers:', error)
      throw error
    }
    
    let counter = 1
    if (todayInvoices && todayInvoices.length > 0) {
      // Extract all counters and find the maximum
      const counters = todayInvoices
        .map(inv => {
          const parts = inv.invoice_number.split('-')
          return parts.length === 3 ? parseInt(parts[2]) : 0
        })
        .filter(num => !isNaN(num))
      
      if (counters.length > 0) {
        counter = Math.max(...counters) + 1
      }
    }
    
    const invoiceNumber = `INV-${dateStr}-${String(counter).padStart(3, '0')}`
    
    return NextResponse.json({ 
      success: true, 
      data: { 
        invoiceNumber,
        counter,
        date: dateStr
      } 
    })
  } catch (error) {
    console.error('GET /api/invoices/next-number error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}