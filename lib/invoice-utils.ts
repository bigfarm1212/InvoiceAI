import { SavedInvoice } from '@/lib/db-service';

/**
 * Check if an invoice is overdue based on its due date and current status
 * @param invoice The invoice to check
 * @returns True if the invoice is overdue, false otherwise
 */
export function isInvoiceOverdue(invoice: SavedInvoice): boolean {
  // Only check invoices that are not already paid or overdue
  if (invoice.status === 'paid' || invoice.status === 'overdue') {
    return false;
  }
  
  // Parse the due date
  const dueDate = new Date(invoice.dueDate);
  const today = new Date();
  
  // Reset time part for accurate date comparison
  dueDate.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  
  // Check if due date has passed
  return dueDate < today;
}

/**
 * Get all overdue invoices from a list
 * @param invoices List of invoices to check
 * @returns List of overdue invoices
 */
export function getOverdueInvoices(invoices: SavedInvoice[]): SavedInvoice[] {
  return invoices.filter(isInvoiceOverdue);
}

/**
 * Update invoice status to overdue if needed
 * @param invoice The invoice to potentially update
 * @returns Updated invoice with overdue status if applicable
 */
export function updateInvoiceToOverdueIfNeeded(invoice: SavedInvoice): SavedInvoice {
  if (isInvoiceOverdue(invoice)) {
    return {
      ...invoice,
      status: 'overdue'
    };
  }
  return invoice;
}