#!/usr/bin/env node

/**
 * Script to check for overdue invoices and update their status
 * This script can be run periodically via cron job or task scheduler
 */

async function checkOverdueInvoices() {
  try {
    console.log('Checking for overdue invoices...');
    
    // Call the API endpoint to check for overdue invoices
    // Note: This assumes the server is running on localhost:3000
    const response = await fetch('http://localhost:3000/api/invoices/overdue');
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    
    if (result.success) {
      console.log(result.message);
      if (result.updatedInvoices && result.updatedInvoices.length > 0) {
        console.log(`Updated ${result.updatedInvoices.length} invoices to overdue status`);
      }
    } else {
      console.error('Error checking overdue invoices:', result.error);
    }
  } catch (error) {
    console.error('Error checking overdue invoices:', error);
    process.exit(1);
  }
}

// Run the script if called directly
if (require.main === module) {
  checkOverdueInvoices().then(() => {
    console.log('Overdue invoice check completed.');
    process.exit(0);
  }).catch((error) => {
    console.error('Overdue invoice check failed:', error);
    process.exit(1);
  });
}

export default checkOverdueInvoices;