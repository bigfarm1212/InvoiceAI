import { NextResponse } from 'next/server'
import { getAllClients, getClientById, createClient, updateClient, deleteClient } from '@/lib/client-service'
import { createClient as createSupabaseClient } from '@/lib/supabase-server'
import { cookies } from 'next/headers'
import { createClient as createSupabaseJSClient } from '@supabase/supabase-js'

// Helper function to get user ID from request
async function getUserId(request: Request): Promise<string | null> {
  try {
    // First try to get user from cookies (server-side auth)
    const cookieStore = cookies();
    const supabase = createSupabaseClient(cookieStore);
    const { data: { user: cookieUser }, error: cookieError } = await supabase.auth.getUser();
    
    if (!cookieError && cookieUser) {
      return cookieUser.id;
    }
    
    // If cookie auth fails, try to get user from Authorization header
    const authHeader = request.headers.get('Authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7); // Remove 'Bearer ' prefix
      
      // Create a new Supabase client with the token
      const clientSupabase = createSupabaseJSClient(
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

// GET - Fetch all clients or a specific client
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
    
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (id) {
      const client = await getClientById(id, userId)
      return NextResponse.json({ success: true, data: client })
    } else {
      const clients = await getAllClients(userId)
      return NextResponse.json({ success: true, data: clients })
    }
  } catch (error) {
    console.error('GET /api/clients error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

// POST - Create a new client
export async function POST(request: Request) {
  try {
    const clientData = await request.json()
    
    // Get user ID from session
    const userId = await getUserId(request);
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const client = await createClient(clientData, userId)
    return NextResponse.json({ success: true, data: client })
  } catch (error) {
    console.error('POST /api/clients error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

// PUT - Update an existing client
export async function PUT(request: Request) {
  try {
    const { id, ...clientData } = await request.json()
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Client ID is required' },
        { status: 400 }
      )
    }
    
    // Get user ID from session
    const userId = await getUserId(request);
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const client = await updateClient(id, clientData, userId)
    return NextResponse.json({ success: true, data: client })
  } catch (error) {
    console.error('PUT /api/clients error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

// DELETE - Delete a client
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Client ID is required' },
        { status: 400 }
      )
    }
    
    // Get user ID from session
    const userId = await getUserId(request);
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    await deleteClient(id, userId)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('DELETE /api/clients error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}