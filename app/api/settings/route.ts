import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export async function GET(request: Request) {
  try {
    // Get authorization header from request
    const authHeader = request.headers.get('authorization')
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ success: false, error: 'Unauthorized - No token' }, { status: 401 })
    }

    const token = authHeader.replace('Bearer ', '')

    // Create client with service key for database operations
    const supabase = createClient(supabaseUrl, supabaseServiceKey)
    
    // Verify user with the access token
    const { data: { user }, error: authError } = await supabase.auth.getUser(token)
    
    if (authError || !user) {
      console.error('Auth error:', authError)
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch user settings
    const { data, error } = await supabase
      .from('user_settings')
      .select('*')
      .eq('user_id', user.id)
      .single()

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows found
      console.error('Error fetching settings:', error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ 
      success: true, 
      data: data || {
        company_name: '',
        company_address: '',
        company_email: '',
        company_phone: '',
        vat_number: '',
        tax_id: '',
        website: '',
        bank_name: '',
        bank_account: '',
        bank_swift: '',
        default_tax_rate: ''
      }
    })
  } catch (error: any) {
    console.error('Settings GET error:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    // Get authorization header from request
    const authHeader = request.headers.get('authorization')
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ success: false, error: 'Unauthorized - No token' }, { status: 401 })
    }

    const token = authHeader.replace('Bearer ', '')

    // Create client with service key for database operations
    const supabase = createClient(supabaseUrl, supabaseServiceKey)
    
    // Verify user with the access token
    const { data: { user }, error: authError } = await supabase.auth.getUser(token)
    
    if (authError || !user) {
      console.error('Auth error:', authError)
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    // Upsert settings (insert or update)
    const { data, error } = await supabase
      .from('user_settings')
      .upsert({
        user_id: user.id,
        company_name: body.company_name,
        company_address: body.company_address,
        company_email: body.company_email,
        company_phone: body.company_phone,
        vat_number: body.vat_number,
        tax_id: body.tax_id,
        website: body.website,
        bank_name: body.bank_name,
        bank_account: body.bank_account,
        bank_swift: body.bank_swift,
        default_tax_rate: body.default_tax_rate ? parseFloat(body.default_tax_rate) : 0,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'user_id' // Specify which column to check for conflicts
      })
      .select()
      .single()

    if (error) {
      console.error('Error saving settings:', error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })
  } catch (error: any) {
    console.error('Settings POST error:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
