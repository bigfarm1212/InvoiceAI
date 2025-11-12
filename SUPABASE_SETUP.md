# Supabase Setup Guide

## Step 1: Create the Database Table

1. Go to your Supabase project dashboard
2. Click on "SQL Editor" in the left sidebar
3. Click "New Query"
4. Copy and paste the contents of `supabase-schema.sql`
5. Click "Run" to execute the SQL

This will create:
- The `invoices` table with all necessary columns
- Indexes for better query performance
- Row Level Security policies
- Auto-update trigger for `updated_at` field

## Step 2: Verify the Table

1. Go to "Table Editor" in Supabase
2. You should see the `invoices` table
3. Click on it to see the schema

## Environment Variables

The following environment variables are already configured in `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://sb_publishable_yV9Utvw9m0Nqf_Q37rE5iQ_OymPpMau.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_yV9Utvw9m0Nqf_Q37rE5iQ_OymPpMau
SUPABASE_SERVICE_ROLE_KEY=sb_secret_g_hP2Ruy1bMBW1EMbM-y_Q_ndFSiWG5
```

## Testing

After running the SQL migration:

1. Restart the dev server: `npm run dev`
2. Create an invoice using the AI
3. Click "Save Invoice" button
4. Check the "Saved Invoices" section
5. Verify in Supabase Table Editor that the invoice was saved

## Features Now Available

- ✅ Save invoices to database
- ✅ Load saved invoices
- ✅ Update existing invoices
- ✅ Delete invoices
- ✅ View all saved invoices
- ✅ Invoice status tracking (draft, sent, paid, overdue)
