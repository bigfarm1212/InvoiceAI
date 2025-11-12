import { NextResponse } from 'next/server';
import { updateInvoiceStatus } from '@/lib/db-service';
import { createClient } from '@/lib/supabase-server';
import { cookies } from 'next/headers';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';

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

// PATCH - Update invoice status
export async function PATCH(request: Request) {
  try {
    const { id, status } = await request.json();
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Invoice ID is required' },
        { status: 400 }
      );
    }
    
    if (!status || !['draft', 'sent', 'paid', 'overdue'].includes(status)) {
      return NextResponse.json(
        { success: false, error: 'Valid status is required (draft, sent, paid, overdue)' },
        { status: 400 }
      );
    }
    
    // Get user ID from session
    const userId = await getUserId(request);
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const updatedInvoice = await updateInvoiceStatus(id, status as 'draft' | 'sent' | 'paid' | 'overdue', userId);
    
    return NextResponse.json({ success: true, data: updatedInvoice });
  } catch (error) {
    console.error('PATCH invoice status error:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}