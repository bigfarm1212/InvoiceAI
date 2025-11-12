import { supabase } from './supabase'
import { Client, ClientFormData } from '@/types/client'

// Get all clients
export async function getAllClients(userId: string): Promise<Client[]> {
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .eq('user_id', userId)
    .order('company_name', { ascending: true })

  if (error) {
    console.error('Error fetching clients:', error)
    throw new Error('Failed to fetch clients')
  }

  return data
}

// Get a single client by ID
export async function getClientById(id: string, userId: string): Promise<Client> {
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .eq('id', id)
    .eq('user_id', userId)
    .single()

  if (error) {
    console.error('Error fetching client:', error)
    throw new Error('Failed to fetch client')
  }

  return data
}

// Create a new client
export async function createClient(clientData: ClientFormData, userId: string): Promise<Client> {
  const { data, error } = await supabase
    .from('clients')
    .insert({
      company_name: clientData.company_name,
      contact_person: clientData.contact_person,
      email: clientData.email,
      address: clientData.address,
      phone: clientData.phone || null,
      vat_number: clientData.vat_number || null,
      bank_details: clientData.bank_details || null,
      notes: clientData.notes || null,
      user_id: userId
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating client:', error)
    throw new Error('Failed to create client')
  }

  return data
}

// Update an existing client
export async function updateClient(id: string, clientData: Partial<ClientFormData>, userId: string): Promise<Client> {
  const updateData: any = {
    updated_at: new Date().toISOString()
  }

  if (clientData.company_name !== undefined) updateData.company_name = clientData.company_name
  if (clientData.contact_person !== undefined) updateData.contact_person = clientData.contact_person
  if (clientData.email !== undefined) updateData.email = clientData.email
  if (clientData.address !== undefined) updateData.address = clientData.address
  if (clientData.phone !== undefined) updateData.phone = clientData.phone
  if (clientData.vat_number !== undefined) updateData.vat_number = clientData.vat_number
  if (clientData.bank_details !== undefined) updateData.bank_details = clientData.bank_details
  if (clientData.notes !== undefined) updateData.notes = clientData.notes

  const { data, error } = await supabase
    .from('clients')
    .update(updateData)
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .single()

  if (error) {
    console.error('Error updating client:', error)
    throw new Error('Failed to update client')
  }

  return data
}

// Delete a client
export async function deleteClient(id: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('clients')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)

  if (error) {
    console.error('Error deleting client:', error)
    throw new Error('Failed to delete client')
  }
}