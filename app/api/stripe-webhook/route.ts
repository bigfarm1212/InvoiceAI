import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-10-29.clover',
})

// Initialize Supabase client for server-side operations
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(request: Request) {
  const payload = await request.text()
  const signature = request.headers.get('stripe-signature') as string

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      payload,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err) {
    console.error('Webhook signature verification failed.', err)
    return NextResponse.json({ error: 'Webhook Error' }, { status: 400 })
  }

  // Handle the event
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session
      
      // Get the user ID from the session metadata
      const userId = session.client_reference_id
      
      if (userId) {
        // Create or update subscription in database
        const { error } = await supabase
          .from('subscriptions')
          .upsert({
            user_id: userId,
            stripe_customer_id: session.customer as string,
            stripe_subscription_id: session.subscription as string,
            status: 'active',
            current_period_start: new Date(session.created * 1000),
            current_period_end: new Date(
              (session.created + 30 * 24 * 60 * 60) * 1000 // Approximate 30 days
            ),
            plan_name: 'pro',
            amount: 9.99,
            currency: 'usd',
            interval: 'month'
          }, {
            onConflict: 'user_id'
          })
        
        if (error) {
          console.error('Error updating subscription:', error)
          return NextResponse.json({ error: 'Database Error' }, { status: 500 })
        }
      }
      break
    }
    
    case 'customer.subscription.updated':
    case 'customer.subscription.created': {
      const subscription = event.data.object as Stripe.Subscription
      
      // Update subscription in database
      const { error } = await supabase
        .from('subscriptions')
        .update({
          status: subscription.status,
          current_period_start: new Date((subscription as any).current_period_start * 1000),
          current_period_end: new Date((subscription as any).current_period_end * 1000),
        })
        .eq('stripe_subscription_id', subscription.id)
      
      if (error) {
        console.error('Error updating subscription:', error)
        return NextResponse.json({ error: 'Database Error' }, { status: 500 })
      }
      break
    }
    
    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription
      
      // Cancel subscription in database
      const { error } = await supabase
        .from('subscriptions')
        .update({
          status: 'canceled'
        })
        .eq('stripe_subscription_id', subscription.id)
      
      if (error) {
        console.error('Error canceling subscription:', error)
        return NextResponse.json({ error: 'Database Error' }, { status: 500 })
      }
      break
    }
    
    default:
      console.log(`Unhandled event type ${event.type}`)
  }

  return NextResponse.json({ received: true })
}