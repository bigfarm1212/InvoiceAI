# Deployment Guide

## Prerequisites

1. Git installed on your system
2. A GitHub, GitLab, or Bitbucket account
3. A Vercel account

## Steps to Deploy to Vercel

1. **Initialize Git Repository** (if not already done):
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   ```

2. **Push to Git Provider**:
   - Create a new repository on GitHub, GitLab, or Bitbucket
   - Follow the instructions to push your local repository to the remote

3. **Deploy to Vercel**:
   - Go to [vercel.com](https://vercel.com) and sign in/up
   - Click "New Project"
   - Import your Git repository
   - Configure the project:
     - Framework Preset: Next.js
     - Root Directory: ./
     - Build Command: `npm run build`
     - Output Directory: `.next`
   - Add Environment Variables (see below)
   - Click "Deploy"

## Environment Variables

You must configure the following environment variables in your Vercel project settings:

| Variable | Description | Example Value |
|----------|-------------|---------------|
| `NEXT_PUBLIC_OPENROUTER_API_KEY` | Your OpenRouter API key | `sk-or-v1-...` |
| `NEXT_PUBLIC_SITE_URL` | Your deployed site URL | `https://your-app.vercel.app` |
| `NEXT_PUBLIC_SITE_NAME` | Your site name | `InvoiceAI` |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | `https://your-project.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon key | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase service role key | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Your Stripe publishable key | `pk_test_...` |
| `STRIPE_SECRET_KEY` | Your Stripe secret key | `sk_test_...` |
| `STRIPE_WEBHOOK_SECRET` | Your Stripe webhook secret | `whsec_...` |

## Supabase Database Setup

After deploying to Vercel, make sure to:

1. Run the SQL schema from `supabase-schema.sql` in your Supabase SQL editor
2. Update your Supabase environment variables in Vercel with the correct values

## Stripe Webhook Configuration

1. In your Stripe Dashboard, go to Developers > Webhooks
2. Add a new endpoint with the URL: `https://your-deployed-app.vercel.app/api/stripe-webhook`
3. Select the following events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.created`
   - `customer.subscription.deleted`
4. Copy the webhook signing secret and update the `STRIPE_WEBHOOK_SECRET` environment variable in Vercel

## Redeployment

After making changes to your code:

1. Commit and push your changes to your Git repository
2. Vercel will automatically deploy the new changes
3. Or manually trigger a deployment from your Vercel dashboard