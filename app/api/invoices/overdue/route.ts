import { NextResponse } from 'next/server';
import { getAllInvoices, updateInvoiceStatus } from '@/lib/db-service';
import { isInvoiceOverdue } from '@/lib/invoice-utils';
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

// GET - Check for overdue invoices and update their status
export async function GET(request: Request) {
  try {
    // Get user ID from session (admin check or any authenticated user)
    const userId = await getUserId(request);
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    console.log('Checking for overdue invoices...');
    
    // Note: This route currently checks all invoices regardless of user
    // In a production environment, you might want to run this as a background task
    // that checks all users' invoices, not tied to a specific user session
    const result = await getAllInvoices(userId, 1, 10000);
    const invoices = result.data;
    
    // Find invoices that are overdue
    const overdueInvoices = invoices.filter(isInvoiceOverdue);
    
    if (overdueInvoices.length === 0) {
      return NextResponse.json({ 
        success: true, 
        message: 'No overdue invoices found.',
        updatedInvoices: [] 
      });
    }
    
    console.log(`Found ${overdueInvoices.length} overdue invoices. Updating statuses...`);
    
    // Update each overdue invoice status
    const updatedInvoices = [];
    for (const invoice of overdueInvoices) {
      try {
        const updatedInvoice = await updateInvoiceStatus(invoice.id, 'overdue', userId);
        console.log(`Updated invoice ${invoice.invoiceNumber} to overdue status`);
        updatedInvoices.push(updatedInvoice);
      } catch (error) {
        console.error(`Failed to update invoice ${invoice.invoiceNumber} (${invoice.id}):`, error);
      }
    }
    
    return NextResponse.json({ 
      success: true, 
      message: `Updated ${updatedInvoices.length} invoices to overdue status`,
      updatedInvoices 
    });
  } catch (error) {
    console.error('Error checking overdue invoices:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}