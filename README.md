# Invoice AI

An AI-powered invoice generator that allows users to create professional invoices using natural language input.

## Features

- **AI-Powered Generation**: Powered by Qwen 2.5 VL via OpenRouter
- **Natural Language Input**: Describe invoice details in plain text
- **Real-Time Preview**: Instant rendering of generated invoices
- **Multi-Format Export**: PDF, DOCX, XLSX
- **Customizable Templates**: Edit and save templates
- **Client Management**: Save clients and reuse data
- **Stripe Payments**: Subscription-based Pro features

## Deployment to Vercel

1. Push your code to a Git repository (GitHub, GitLab, or Bitbucket)
2. Sign up for a Vercel account at [vercel.com](https://vercel.com)
3. Create a new project and import your repository
4. Configure the following environment variables in your Vercel project settings:

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_OPENROUTER_API_KEY` | Your OpenRouter API key |
| `NEXT_PUBLIC_SITE_URL` | Your site URL (e.g., https://your-app.vercel.app) |
| `NEXT_PUBLIC_SITE_NAME` | Your site name |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase service role key |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Your Stripe publishable key |
| `STRIPE_SECRET_KEY` | Your Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Your Stripe webhook secret |

5. Deploy your project

## Supabase Setup

1. Create a Supabase account at [supabase.com](https://supabase.com)
2. Create a new project
3. Run the SQL schema from `supabase-schema.sql` in your Supabase SQL editor
4. Update the environment variables with your Supabase credentials

## Stripe Setup

1. Create a Stripe account at [stripe.com](https://stripe.com)
2. Get your API keys from the Stripe dashboard
3. Update the environment variables with your Stripe credentials
4. Set up webhooks in your Stripe dashboard to point to your deployed app's `/api/stripe-webhook` endpoint
5. Update the `STRIPE_WEBHOOK_SECRET` environment variable with the webhook secret from Stripe

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.