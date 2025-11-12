import { NextResponse } from 'next/server';
import { saveInvoice, updateInvoice, getAllInvoices, getInvoiceById, deleteInvoice, updateInvoiceStatus } from '@/lib/db-service';
import { isInvoiceOverdue, updateInvoiceToOverdueIfNeeded } from '@/lib/invoice-utils';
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

// GET all invoices
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const clientName = searchParams.get('clientName');
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    
    // Get user ID from session
    const userId = await getUserId(request);
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    if (id) {
      const invoice = await getInvoiceById(id, userId);
      // Check if this specific invoice is overdue
      const updatedInvoice = updateInvoiceToOverdueIfNeeded(invoice);
      
      // If status changed, update in database
      if (updatedInvoice.status !== invoice.status) {
        await updateInvoiceStatus(invoice.id, updatedInvoice.status, userId);
      }
      
      return NextResponse.json({ success: true, data: updatedInvoice });
    } else {
      // Get all invoices with pagination and filtering
      const result = await getAllInvoices(userId, page, limit, status || undefined, clientName || undefined);
      
      // Only check for overdue invoices on the first page to avoid performance issues
      if (page === 1) {
        // Check for overdue invoices and update them asynchronously
        const updatedInvoices = result.data.map(invoice => {
          const updatedInvoice = updateInvoiceToOverdueIfNeeded(invoice);
          // If status changed, update in database asynchronously
          if (updatedInvoice.status !== invoice.status) {
            updateInvoiceStatus(invoice.id, updatedInvoice.status, userId).catch(error => {
              console.error(`Failed to update invoice ${invoice.id} to overdue:`, error);
            });
          }
          return updatedInvoice;
        });
        
        return NextResponse.json({ 
          success: true, 
          data: updatedInvoices,
          pagination: result.pagination
        });
      }
      
      return NextResponse.json({ 
        success: true, 
        data: result.data,
        pagination: result.pagination
      });
    }
  } catch (error) {
    console.error('GET invoice error:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// POST - Create new invoice
export async function POST(request: Request) {
  try {
    const invoiceData = await request.json();
    
    // Get user ID from session
    const userId = await getUserId(request);
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    const savedInvoice = await saveInvoice(invoiceData, userId);
    
    return NextResponse.json({ success: true, data: savedInvoice });
  } catch (error) {
    console.error('POST invoice error:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// PUT - Update invoice
export async function PUT(request: Request) {
  try {
    const { id, ...invoiceData } = await request.json();
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Invoice ID is required' },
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
    
    const updatedInvoice = await updateInvoice(id, invoiceData, userId);
    
    return NextResponse.json({ success: true, data: updatedInvoice });
  } catch (error) {
    console.error('PUT invoice error:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// DELETE - Delete invoice
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Invoice ID is required' },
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
    
    await deleteInvoice(id, userId);
    
    return NextResponse.json({ success: true, message: 'Invoice deleted successfully' });
  } catch (error) {
    console.error('DELETE invoice error:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}