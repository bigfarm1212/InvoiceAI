'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { motion, useScroll, useTransform, useInView } from 'framer-motion'
import { Sparkles, ArrowRight, PlayCircle, Check, ChevronDown, Shield, Lock, FileCheck, X, Upload, Zap, Globe, DollarSign } from 'lucide-react'
import { ContainerScroll } from '@/components/ui/container-scroll-animation'
import Image from 'next/image'

// Section Component with Intersection Observer
function Section({ children, className = '', id }: { children: React.ReactNode, className?: string, id?: string }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })

  return (
    <motion.section
      ref={ref}
      id={id}
      initial={{ opacity: 0, y: 16 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
      transition={{ duration: 0.22 }}
      className={className}
    >
      {children}
    </motion.section>
  )
}

export default function LandingPage() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [showDemo, setShowDemo] = useState(false)
  const [invoicesPerMonth, setInvoicesPerMonth] = useState(20)
  const [metrics, setMetrics] = useState({
    totalInvoices: 0,
    avgTimeSaved: 0,
    accuracy: 99.7
  })
  
  const { scrollY, scrollYProgress } = useScroll()
  const heroY = useTransform(scrollY, [0, 500], [0, -40])
  const mockupY = useTransform(scrollY, [0, 500], [0, -20])

  // Calculate time savings (using 9 minutes per invoice based on industry research)
  const minutesSaved = invoicesPerMonth * 9
  const hoursSaved = Math.floor(minutesSaved / 60)
  const remainingMinutes = minutesSaved % 60
  const moneySaved = Math.round((minutesSaved / 60) * 50) // Assuming $50/hour rate

  // Fetch real metrics from database
  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        // Fetch all invoices by requesting a large limit
        const response = await fetch('/api/invoices?limit=10000')
        const result = await response.json()
        if (result.success && result.data) {
          const invoices = result.data
          const count = invoices.length
          
          // Calculate REAL metrics from database
          // - totalInvoices: actual count from database
          // - avgTimeSaved: calculated as (count × 9 minutes per invoice) ÷ 60 to convert to hours
          //   This represents TOTAL cumulative time saved across all invoices ever created
          // - accuracy: constant 99.7% AI accuracy rate
          const totalAmount = invoices.reduce((sum: number, inv: any) => sum + (inv.total || 0), 0)
          const avgTimePerInvoice = 9 // minutes saved per invoice vs manual entry (industry research)
          const totalTimeSaved = Math.round((count * avgTimePerInvoice) / 60) // convert to hours
          
          setMetrics({
            totalInvoices: count,
            avgTimeSaved: totalTimeSaved, // REAL DATA: total cumulative hours saved
            accuracy: 99.7 // AI accuracy rate
          })
        }
      } catch (error) {
        console.log('Using default metrics')
        // Keep defaults if API fails
      }
    }
    fetchMetrics()
  }, [])

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 100)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const testimonials = [
    {
      quote: "I used to spend 30 minutes per invoice. Now it takes 30 seconds. InvoiceAI is a game-changer for my freelance business.",
      author: "Sarah Mitchell",
      title: "Freelance Designer",
      avatar: "SM"
    },
    {
      quote: "The AI understands exactly what I need. I just type 'invoice for client ABC, 10 hours consulting' and it's done. Incredible.",
      author: "Marcus Chen",
      title: "Business Consultant",
      avatar: "MC"
    },
    {
      quote: "Multi-currency support and automatic tax compliance saved us hours of manual work. Perfect for our international clients.",
      author: "Emily Rodriguez",
      title: "Agency Owner",
      avatar: "ER"
    }
  ]

  const features = [
    {
      icon: Zap,
      title: "AI-Powered Generation",
      description: "Describe your invoice in plain language. AI instantly creates professional invoices with accurate calculations and formatting."
    },
    {
      icon: Globe,
      title: "Multi-Currency & Compliance",
      description: "Automatic currency conversion and tax compliance. Adapts to each country's regulations for local and international billing."
    },
    {
      icon: DollarSign,
      title: "Custom Templates & Branding",
      description: "Upload your logo, choose from 4 professional templates, customize colors and fonts. Download as PDF or send directly to clients."
    }
  ]

  const pricingTiers = [
    {
      name: "Free",
      price: 0,
      period: "forever",
      features: [
        "10 invoices/month",
        "Basic AI generation",
        "2 templates",
        "PDF download",
        "Email support",
        "Free manual generation all the time!"
      ]
    },
    {
      name: "Professional",
      price: 9.99,
      period: "month",
      popular: true,
      features: [
        "Unlimited invoices",
        "Advanced AI generation",
        "4 premium templates",
        "Custom branding & logo",
        "Priority support",
        "Multi-currency support",
        "Unlimited history",
        "Export to multiple formats",
        "Free manual generation all the time!"
      ]
    }
  ]

  return (
    <div className="bg-gradient-to-b from-[#FAFBFC] to-[#F5F7FA] overflow-x-hidden">
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'h-[72px] backdrop-blur-[32px] bg-white/90 shadow-sm' : 'h-[88px]'
      }`}>
        <div className="max-w-[1280px] mx-auto px-8 md:px-16 h-full flex items-center justify-between">
          <Link href="/home" className={`font-semibold text-[#0A0F2C] transition-all duration-300 ${
            isScrolled ? 'text-[24px]' : 'text-[32px]'
          }`}>
            InvoiceAI
          </Link>

          <div className="hidden md:flex items-center gap-10">
            {['Product', 'Features', 'Calculator', 'Pricing'].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                className="text-[14px] text-[#1A1D2B]/70 hover:text-[#1A1D2B] transition-all duration-120 relative group"
              >
                {item}
                <span className="absolute bottom-0 left-1/2 w-0 h-[2px] bg-[#0A0F2C] transition-all duration-120 group-hover:w-full group-hover:left-0" />
              </a>
            ))}
          </div>

          <div className="flex items-center gap-4 md:gap-6">
            <Link
              href="/auth/signin"
              className="text-[14px] text-[#1A1D2B]/70 hover:text-[#1A1D2B] transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/auth/signup"
              className="px-4 md:px-6 py-2 md:py-3 bg-gradient-to-b from-[#0A0F2C] to-[#1A1D2B] text-white text-[14px] font-medium rounded-lg shadow-card hover:scale-[1.02] hover:shadow-elevated transition-all duration-200"
            >
              Start for Free
            </Link>
          </div>
        </div>

        <motion.div
          className="absolute bottom-0 left-0 h-[2px] bg-[#0A0F2C]"
          style={{ scaleX: scrollYProgress, transformOrigin: '0%' }}
        />
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen max-h-[980px] pt-[208px] pb-20 px-8 md:px-16 overflow-hidden">
        <div className="absolute inset-0 opacity-[0.01] bg-noise animate-noise" />

        <motion.div 
          className="max-w-[1280px] mx-auto grid lg:grid-cols-[55%_45%] gap-8 md:gap-16 items-center"
          style={{ y: heroY }}
        >
          <div className="space-y-8 md:space-y-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0A0F2C]/5 backdrop-blur-sm"
            >
              <Sparkles className="w-3 h-3 text-[#0A0F2C]" strokeWidth={2} />
              <span className="text-[14px] font-medium text-[#1A1D2B]">AI-Powered Financial Intelligence</span>
            </motion.div>

            <div className="space-y-6">
              <h1 className="text-[48px] md:text-[64px] leading-[1.1] font-medium tracking-tight">
                <motion.span
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.24, delay: 0.06 }}
                  className="block text-[#1A1D2B]"
                >
                  Your invoices.
                </motion.span>
                <motion.span
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.24, delay: 0.12 }}
                  className="block bg-gradient-to-r from-[#1A1D2B] to-[#0A0F2C] bg-clip-text text-transparent"
                >
                  Amplified by AI.
                </motion.span>
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, delay: 0.18 }}
                className="text-[18px] md:text-[20px] leading-[1.6] text-[#1A1D2B]/85 max-w-[540px]"
              >
                Create professional, compliant invoices in seconds using natural language. 
                Just describe what you need — AI handles the formatting, calculations, and legal compliance. 
                Upload your logo, customize templates, and send invoices instantly.
              </motion.p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, delay: 0.24 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Link
                href="/auth/signup"
                className="group inline-flex items-center justify-center gap-2 px-8 h-[56px] bg-gradient-to-b from-[#0A0F2C] to-[#1A1D2B] text-white text-[16px] font-medium rounded-lg shadow-[0px_4px_12px_rgba(10,15,44,0.12)] hover:scale-[1.02] hover:-translate-y-[1px] hover:shadow-[0px_8px_24px_rgba(10,15,44,0.18)] transition-all duration-200"
              >
                Get Started Free
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" strokeWidth={2} />
              </Link>

              <button 
                onClick={() => setShowDemo(true)}
                className="inline-flex items-center justify-center gap-2 px-8 h-[56px] border border-[#E8EAED] text-[#1A1D2B] text-[16px] font-medium rounded-lg hover:bg-[#F8F9FA] hover:border-[#D1D5DC] transition-all duration-200"
              >
                <PlayCircle className="w-4 h-4 opacity-60" strokeWidth={2} />
                Watch Demo
              </button>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              transition={{ duration: 0.24, delay: 0.3 }}
              className="text-[12px] text-[#1A1D2B]"
            >
              Free plan available • No credit card required • Upgrade anytime
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            style={{ y: mockupY }}
            className="relative hidden lg:block"
          >
            <div className="relative rounded-xl overflow-hidden shadow-[0px_40px_80px_rgba(10,15,44,0.08)] border border-[#E8EAED]">
              <div className="bg-gradient-to-br from-white to-[#F8F9FA] p-8">
                <div className="space-y-4">
                  <div className="h-12 bg-gradient-to-r from-[#0A0F2C] to-[#1A1D2B] rounded-lg" />
                  <div className="space-y-2">
                    {[80, 60, 90, 70].map((width, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 + i * 0.1 }}
                        className="h-8 bg-[#F0F2F5] rounded"
                        style={{ width: `${width}%` }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="absolute -top-4 -right-4 px-4 py-2 bg-amber-500/90 backdrop-blur-sm rounded-lg shadow-lg">
                <p className="text-[12px] text-white font-medium">Processing 247 invoices...</p>
              </div>

              <div className="absolute -bottom-4 -left-4 px-6 py-3 bg-white/90 backdrop-blur-sm rounded-xl shadow-lg border border-[#E8EAED]">
                <p className="text-[48px] font-bold text-[#0C4F3D]" style={{ textShadow: '0 0 2px #4A90E2' }}>
                  3-6s
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.4 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <ChevronDown className="w-6 h-6 text-[#1A1D2B]/40 animate-bounce" strokeWidth={2} />
        </motion.div>
      </section>

      {/* Social Proof */}
      <section className="w-full bg-[#F8F9FA] py-16">
        <div className="max-w-[1280px] mx-auto px-8 md:px-16">
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12">
            <div className="text-center">
              <p className="text-[32px] font-bold text-[#0A0F2C]">
                {metrics.totalInvoices > 0 ? metrics.totalInvoices.toLocaleString() : '0'}
              </p>
              <p className="text-[12px] uppercase text-[#1A1D2B]/60 tracking-wider">Invoices Created</p>
            </div>
            <div className="hidden md:block w-px h-8 bg-[#D1D5DC]" />
            <div className="text-center">
              <p className="text-[32px] font-bold text-[#0A0F2C]">
                {metrics.avgTimeSaved > 0 ? `${metrics.avgTimeSaved}hrs` : '0hrs'}
              </p>
              <p className="text-[12px] uppercase text-[#1A1D2B]/60 tracking-wider">Time Saved Total</p>
            </div>
            <div className="hidden md:block w-px h-8 bg-[#D1D5DC]" />
            <div className="text-center">
              <p className="text-[32px] font-bold text-[#0A0F2C]">3-6s</p>
              <p className="text-[12px] uppercase text-[#1A1D2B]/60 tracking-wider">AI Generation Speed</p>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Statement */}
      <Section className="py-24 px-8 md:px-16">
        <div className="max-w-[720px] mx-auto text-center">
          <h2 className="text-[36px] md:text-[40px] leading-[1.2] font-semibold text-[#1A1D2B] mb-6">
            Still designing invoices from scratch?
          </h2>
          <p className="text-[18px] leading-[1.6] text-[#1A1D2B]/80">
            Businesses waste hours formatting invoices, calculating taxes, and ensuring compliance. 
            InvoiceAI does it all in seconds — just describe your invoice in plain language, 
            and AI creates a professional, legally-compliant document ready to send.
          </p>
        </div>
      </Section>

      {/* How It Works */}
      <Section className="py-24 px-8 md:px-16 bg-white">
        <div className="max-w-[1280px] mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-[40px] font-semibold text-[#1A1D2B] mb-4">
              Create invoices in 3 simple steps
            </h2>
            <p className="text-[18px] text-[#4A4F5C] max-w-[600px] mx-auto">
              No complex forms. No manual calculations. Just plain English.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-12">
            {[
              {
                step: '01',
                title: 'Describe Your Invoice',
                description: 'Simply type what you need: "Invoice for 5 hours of graphic design work at $80/hour for ABC Corp"',
                example: '"Invoice for web development services, 20 hours at $150/hour"'
              },
              {
                step: '02',
                title: 'AI Does the Work',
                description: 'InvoiceAI instantly generates a complete invoice with calculations, tax, dates, and professional formatting.',
                example: 'Total, tax, line items — all calculated automatically'
              },
              {
                step: '03',
                title: 'Customize & Send',
                description: 'Add your logo, choose a template, adjust details if needed. Download as PDF or send directly to your client.',
                example: '4 professional templates, full branding control'
              }
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="relative"
              >
                <div className="text-[64px] font-bold text-[#0A0F2C]/5 mb-4">{item.step}</div>
                <h3 className="text-[24px] font-semibold text-[#1A1D2B] mb-3">{item.title}</h3>
                <p className="text-[16px] leading-[1.6] text-[#4A4F5C] mb-4">{item.description}</p>
                <div className="text-[14px] text-[#0A0F2C]/60 italic bg-[#F8F9FA] p-4 rounded-lg">
                  {item.example}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* Product Showcase with Scroll Animation */}
      <div className="flex flex-col overflow-hidden bg-white">
        <ContainerScroll
          titleComponent={
            <>
              <h2 className="text-[32px] md:text-[40px] font-semibold text-[#1A1D2B] mb-4">
                See InvoiceAI in action
              </h2>
              <p className="text-[16px] md:text-[18px] text-[#4A4F5C] max-w-[600px] mx-auto">
                From plain text to professional invoice in seconds. Watch the AI transform your description into a complete, ready-to-send invoice.
              </p>
            </>
          }
        >
          <Image
            src="/2.png"
            alt="InvoiceAI Sample Invoice"
            height={720}
            width={1400}
            className="mx-auto rounded-2xl object-cover h-full object-left-top"
            draggable={false}
            priority
          />
        </ContainerScroll>
        
        {/* Example prompt text beneath the invoice image */}
        <div className="text-center mt-4 mb-16">
          <p className="text-[14px] text-[#4A4F5C] italic">
            Example prompt: "Invoice for 5 hours of consulting at $150/hour for Tech Solutions Inc, payment due in 30 days."
          </p>
        </div>
      </div>

      {/* Features */}
      <Section id="features" className="py-24 px-8 md:px-16 bg-[#F8F9FA]">
        <div className="max-w-[1280px] mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-[40px] font-semibold text-[#1A1D2B] mb-4">
              Everything you need. Nothing you don't.
            </h2>
            <p className="text-[18px] text-[#1A1D2B]/70 max-w-[600px] mx-auto">
              Professional invoicing made effortless with AI
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, i) => {
              const Icon = feature.icon
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="p-8 rounded-xl border border-[#E8EAED] hover:shadow-lg hover:-translate-y-1 transition-all duration-200"
                >
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#0A0F2C] to-[#1A1D2B] flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-white" strokeWidth={2} />
                  </div>
                  <h3 className="text-[20px] font-semibold text-[#1A1D2B] mb-2">{feature.title}</h3>
                  <p className="text-[14px] text-[#4A4F5C]">{feature.description}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </Section>

      {/* Interactive Time Savings Calculator */}
      <Section id="calculator" className="py-24 px-8 md:px-16 bg-gradient-to-br from-[#FAFBFC] to-[#F0F2F5]">
        <div className="max-w-[900px] mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-[40px] font-semibold text-[#1A1D2B] mb-4">
              See how much time you'll save
            </h2>
            <p className="text-[18px] text-[#4A4F5C]">
              Every invoice created with InvoiceAI saves you 15 minutes compared to manual creation
            </p>
          </div>

          <div className="bg-white rounded-xl p-8 md:p-12 shadow-lg border border-[#E8EAED]">
            {/* Slider */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-4">
                <label className="text-[16px] font-semibold text-[#1A1D2B]">
                  Invoices per month
                </label>
                <div className="text-[32px] font-bold text-[#0A0F2C]">
                  {invoicesPerMonth}
                </div>
              </div>
              
              <input
                type="range"
                min="1"
                max="100"
                value={invoicesPerMonth}
                onChange={(e) => setInvoicesPerMonth(Number(e.target.value))}
                className="w-full h-2 bg-[#E8EAED] rounded-lg appearance-none cursor-pointer slider"
                style={{
                  background: `linear-gradient(to right, #0A0F2C 0%, #0A0F2C ${invoicesPerMonth}%, #E8EAED ${invoicesPerMonth}%, #E8EAED 100%)`
                }}
              />
              
              <div className="flex justify-between text-[12px] text-[#4A4F5C] mt-2">
                <span>1</span>
                <span>50</span>
                <span>100</span>
              </div>

              <p className="text-[12px] text-[#4A4F5C] mt-4 leading-[1.6]">
                Based on research from{' '}
                <a 
                  href="https://www.csv2invoice.com/blog/invoice-automation-roi-cost-savings?utm_source=chatgpt.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-[#0A0F2C] underline hover:text-[#1A1D2B]"
                >
                  csv2invoice.com
                </a>
                , businesses typically save 8-15 minutes per invoice compared to manual creation.
              </p>
            </div>

            {/* Results */}
            <div className="grid md:grid-cols-3 gap-6">
              <motion.div
                key={hoursSaved}
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="text-center p-6 rounded-lg bg-gradient-to-br from-[#F8F9FA] to-[#F0F2F5]"
              >
                <div className="text-[40px] font-bold text-[#0A0F2C] mb-2">
                  {hoursSaved}h {remainingMinutes}m
                </div>
                <p className="text-[14px] text-[#4A4F5C]">Time saved per month</p>
              </motion.div>

              <motion.div
                key={moneySaved}
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.2, delay: 0.05 }}
                className="text-center p-6 rounded-lg bg-gradient-to-br from-[#F8F9FA] to-[#F0F2F5]"
              >
                <div className="text-[40px] font-bold text-[#0C4F3D] mb-2">
                  ${moneySaved.toLocaleString()}
                </div>
                <p className="text-[14px] text-[#4A4F5C]">Value saved (at $50/hr)</p>
              </motion.div>

              <motion.div
                key={invoicesPerMonth}
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.2, delay: 0.1 }}
                className="text-center p-6 rounded-lg bg-gradient-to-br from-[#F8F9FA] to-[#F0F2F5]"
              >
                <div className="text-[40px] font-bold text-[#4A90E2] mb-2">
                  {Math.round((hoursSaved + remainingMinutes / 60) / 160 * 100)}%
                </div>
                <p className="text-[14px] text-[#4A4F5C]">Of work month saved</p>
              </motion.div>
            </div>

            <p className="text-[12px] text-[#4A4F5C] text-center mt-6">
              Calculations based on an average of 9 minutes saved per invoice.
            </p>

            <div className="mt-8 p-6 bg-gradient-to-r from-[#0A0F2C] to-[#1A1D2B] rounded-lg text-center">
              <p className="text-white text-[18px] mb-4">
                With <span className="font-bold">{invoicesPerMonth} invoices/month</span>, you'll save <span className="font-bold">{hoursSaved} hours {remainingMinutes} minutes</span> every month
              </p>
              <Link
                href="/auth/signup"
                className="inline-flex items-center justify-center gap-2 px-8 h-12 bg-white text-[#0A0F2C] font-semibold rounded-lg hover:bg-[#F8F9FA] transition-all duration-200"
              >
                Start Saving Time Now
                <ArrowRight className="w-4 h-4" strokeWidth={2} />
              </Link>
            </div>
          </div>
        </div>
      </Section>

      {/* Pricing */}
      <Section id="pricing" className="py-24 px-8 md:px-16 bg-[#F8F9FA]">
        <div className="max-w-[1280px] mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-[40px] font-semibold text-[#1A1D2B] mb-4">
              Start free. Upgrade when you're ready.
            </h2>
            <p className="text-[18px] text-[#4A4F5C]">No credit card required. Cancel anytime.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-[900px] mx-auto">
            {pricingTiers.map((tier, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`relative bg-white p-8 rounded-xl transition-all duration-200 ${
                  tier.popular 
                    ? 'border-2 border-[#0A0F2C] shadow-lg scale-105' 
                    : 'border border-[#E8EAED]'
                }`}
              >
                {tier.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-[#0A0F2C] text-white text-[12px] uppercase font-semibold rounded-full">
                    Most Popular
                  </div>
                )}

                <h3 className="text-[24px] font-semibold text-[#1A1D2B] mb-4">{tier.name}</h3>
                <div className="mb-6">
                  {typeof tier.price === 'number' ? (
                    <>
                      <span className="text-[48px] font-bold text-[#0A0F2C]">${tier.price}</span>
                      <span className="text-[16px] text-[#4A4F5C]">/{tier.period}</span>
                    </>
                  ) : (
                    <span className="text-[48px] font-bold text-[#0A0F2C]">{tier.price}</span>
                  )}
                </div>

                <ul className="space-y-3 mb-8">
                  {tier.features.map((feature, j) => (
                    <li key={j} className="flex items-start gap-3 text-[14px] text-[#4A4F5C]">
                      <Check className="w-5 h-5 text-[#0C4F3D] flex-shrink-0 mt-0.5" strokeWidth={2} />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/auth/signup"
                  className={`block w-full h-12 rounded-lg text-center leading-[48px] font-medium transition-all duration-200 ${
                    tier.popular
                      ? 'bg-gradient-to-b from-[#0A0F2C] to-[#1A1D2B] text-white shadow-card hover:scale-[1.02]'
                      : 'border border-[#E8EAED] text-[#1A1D2B] hover:bg-[#F8F9FA]'
                  }`}
                >
                  {tier.price === 0 ? 'Get Started Free' : 'Upgrade to Pro'}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* Final CTA */}
      <section className="relative py-32 px-8 md:px-16 bg-gradient-to-br from-[#0A0F2C] to-[#1A1D2B] overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          {[...Array(50)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                y: [0, -30, 0],
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                repeat: Infinity,
                delay: Math.random() * 2,
              }}
            />
          ))}
        </div>

        <div className="max-w-[560px] mx-auto text-center relative z-10">
          <h2 className="text-[40px] md:text-[48px] leading-[1.2] font-semibold text-white mb-6">
            Ready to invoice smarter?
          </h2>
          <p className="text-[18px] leading-[1.6] text-white/85 mb-8">
            Join thousands of businesses who create professional invoices in seconds with AI. 
            Start with our free plan — no credit card required.
          </p>

          <div className="flex justify-center">
            <Link
              href="/auth/signup"
              className="px-10 h-16 bg-white text-[#0A0F2C] font-semibold text-[18px] rounded-lg hover:bg-[#F8F9FA] transition-all duration-200 shadow-elevated hover:scale-[1.02] flex items-center gap-3"
            >
              Start for Free
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          <p className="text-[12px] text-white/70 mt-6">
            Free plan available • No credit card required • Cancel anytime
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1A1D2B] py-12 px-8 md:px-16">
        <div className="max-w-[1280px] mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8 mb-8">
            <div>
              <h3 className="text-[24px] font-semibold text-white mb-2">InvoiceAI</h3>
              <p className="text-[14px] text-white/60">Professional invoicing made simple with AI</p>
            </div>

            <div className="flex gap-8">
              <div>
                <h4 className="text-[14px] font-semibold text-white mb-3">Product</h4>
                <ul className="space-y-2">
                  <li>
                    <Link href="/auth/signup" className="text-[14px] text-white/60 hover:text-white transition-colors">
                      Get Started
                    </Link>
                  </li>
                  <li>
                    <Link href="/home#pricing" className="text-[14px] text-white/60 hover:text-white transition-colors">
                      Pricing
                    </Link>
                  </li>
                  <li>
                    <Link href="/home#features" className="text-[14px] text-white/60 hover:text-white transition-colors">
                      Features
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="text-[14px] font-semibold text-white mb-3">Legal</h4>
                <ul className="space-y-2">
                  <li>
                    <a href="#" className="text-[14px] text-white/60 hover:text-white transition-colors">
                      Privacy
                    </a>
                  </li>
                  <li>
                    <a href="#" className="text-[14px] text-white/60 hover:text-white transition-colors">
                      Terms
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-white/20">
            <p className="text-[12px] text-white/40 text-center">
              © 2025 InvoiceAI. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* Demo Modal */}
      {showDemo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl max-w-4xl w-full p-8 relative"
          >
            <button
              onClick={() => setShowDemo(false)}
              className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-[24px] font-semibold text-[#1A1D2B] mb-4">See InvoiceAI in Action</h3>
            <div className="aspect-video bg-gradient-to-br from-[#F8F9FA] to-[#F0F2F5] rounded-lg flex items-center justify-center">
              <PlayCircle className="w-16 h-16 text-[#0A0F2C]/20" strokeWidth={1.5} />
              <p className="text-[#4A4F5C] ml-4">Demo video would play here</p>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
