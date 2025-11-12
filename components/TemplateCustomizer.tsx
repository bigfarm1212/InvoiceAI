'use client'

import { useState } from 'react'
import { Palette, Upload, Type, MessageSquare } from 'lucide-react'
import { InvoiceTemplate, BrandingOptions } from '@/types/invoice'

interface TemplateCustomizerProps {
  template: InvoiceTemplate
  branding: BrandingOptions
  onTemplateChange: (template: InvoiceTemplate) => void
  onBrandingChange: (branding: BrandingOptions) => void
}

const templates: { id: InvoiceTemplate; name: string; description: string }[] = [
  { id: 'modern', name: 'Modern', description: 'Clean and contemporary design' },
  { id: 'classic', name: 'Classic', description: 'Traditional business style' },
  { id: 'minimal', name: 'Minimal', description: 'Simple and elegant' },
  { id: 'professional', name: 'Professional', description: 'Corporate and formal' }
]

const colorPresets = [
  { name: 'Banker Navy', primary: '#0A0F2C', secondary: '#1A1D2B' },
  { name: 'Emerald', primary: '#0C4F3D', secondary: '#0A4333' },
  { name: 'Royal Blue', primary: '#1e3a8a', secondary: '#1e40af' },
  { name: 'Crimson', primary: '#B02E26', secondary: '#991F18' },
  { name: 'Charcoal', primary: '#4A4F5C', secondary: '#1A1D2B' }
]

const fontOptions = [
  'Inter',
  'Roboto',
  'Arial',
  'Times New Roman',
  'Georgia',
  'Helvetica'
]

export default function TemplateCustomizer({
  template,
  branding,
  onTemplateChange,
  onBrandingChange
}: TemplateCustomizerProps) {
  const [logoFile, setLogoFile] = useState<File | null>(null)

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setLogoFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        onBrandingChange({
          ...branding,
          logoUrl: reader.result as string
        })
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className="card space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Palette className="w-[18px] h-[18px] text-[#0A0F2C] dark:text-[#60A5FA]" strokeWidth={1.5} />
          <h3 className="text-h2 text-[#1A1D2B] dark:text-white">Branding</h3>
        </div>
        <p className="text-caption text-[#4A4F5C] dark:text-[#E8EAED]">Customize your invoice appearance</p>
      </div>

      {/* Template Selection */}
      <div>
        <label className="block text-caption uppercase tracking-wider text-[#4A4F5C] dark:text-[#E8EAED] mb-3">
          Template Style
        </label>
        <div className="grid grid-cols-2 gap-2">
          {templates.map((t) => (
            <button
              key={t.id}
              onClick={() => onTemplateChange(t.id)}
              className={`p-3 border rounded-lg text-left transition-all duration-200 ${
                template === t.id
                  ? 'border-[#0A0F2C] dark:border-[#60A5FA] bg-[#0A0F2C]/5 dark:bg-[#60A5FA]/10'
                  : 'border-[#E8EAED] dark:border-[#2A2D3B] hover:border-[#D1D5DB] dark:hover:border-[#3A3D4B] hover:bg-[#F8F9FA] dark:hover:bg-[#2A2D3B]'
              }`}
            >
              <div className="font-medium text-[#1A1D2B] dark:text-white text-[13px]">{t.name}</div>
              <div className="text-[11px] text-[#4A4F5C] dark:text-[#E8EAED] mt-0.5 opacity-70">{t.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Logo Upload */}
      <div>
        <label className="block text-caption uppercase tracking-wider text-[#4A4F5C] dark:text-[#E8EAED] mb-2">
          <Upload className="w-3 h-3 inline mr-1" strokeWidth={1.5} />
          Company Logo
        </label>
        <input
          type="file"
          accept="image/*"
          onChange={handleLogoUpload}
          className="block w-full text-[13px] text-[#4A4F5C] dark:text-[#E8EAED] file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-[13px] file:font-medium file:bg-[#0A0F2C]/5 dark:file:bg-[#60A5FA]/10 file:text-[#0A0F2C] dark:file:text-[#60A5FA] hover:file:bg-[#0A0F2C]/10 dark:hover:file:bg-[#60A5FA]/20 file:transition-colors"
        />
        {branding.logoUrl && (
          <div className="mt-3 p-3 bg-[#F8F9FA] dark:bg-[#2A2D3B] rounded-lg">
            <img src={branding.logoUrl} alt="Logo preview" className="h-12 object-contain" />
          </div>
        )}
      </div>

      {/* Color Palette */}
      <div>
        <label className="block text-caption uppercase tracking-wider text-[#4A4F5C] dark:text-[#E8EAED] mb-2">
          Color Palette
        </label>
        <div className="grid grid-cols-5 gap-2 mb-3">
          {colorPresets.map((preset) => (
            <button
              key={preset.name}
              onClick={() => onBrandingChange({
                ...branding,
                primaryColor: preset.primary,
                secondaryColor: preset.secondary
              })}
              className={`p-1.5 rounded-lg border-2 transition-all duration-200 ${
                branding.primaryColor === preset.primary
                  ? 'border-[#0A0F2C] dark:border-[#60A5FA] scale-105'
                  : 'border-[#E8EAED] dark:border-[#2A2D3B] hover:border-[#D1D5DB] dark:hover:border-[#3A3D4B]'
              }`}
              title={preset.name}
            >
              <div className="h-6 rounded overflow-hidden flex">
                <div className="w-1/2" style={{ backgroundColor: preset.primary }} />
                <div className="w-1/2" style={{ backgroundColor: preset.secondary }} />
              </div>
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] text-[#4A4F5C] dark:text-[#E8EAED] mb-1.5 opacity-70">Primary</label>
            <input
              type="color"
              value={branding.primaryColor}
              onChange={(e) => onBrandingChange({ ...branding, primaryColor: e.target.value })}
              className="w-full h-10 rounded-lg border border-[#E8EAED] dark:border-[#2A2D3B] cursor-pointer"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[#4A4F5C] dark:text-[#E8EAED] mb-1.5 opacity-70">Secondary</label>
            <input
              type="color"
              value={branding.secondaryColor}
              onChange={(e) => onBrandingChange({ ...branding, secondaryColor: e.target.value })}
              className="w-full h-10 rounded-lg border border-[#E8EAED] dark:border-[#2A2D3B] cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Font Selection */}
      <div>
        <label className="block text-caption uppercase tracking-wider text-[#4A4F5C] mb-2">
          <Type className="w-3 h-3 inline mr-1" strokeWidth={1.5} />
          Font Family
        </label>
        <select
          value={branding.fontFamily}
          onChange={(e) => onBrandingChange({ ...branding, fontFamily: e.target.value })}
          className="w-full h-12 px-4 bg-transparent border border-[#E8EAED] rounded-lg focus:outline-none focus:border-[#0A0F2C] focus:border-2 text-[14px] text-[#1A1D2B] transition-all duration-200"
        >
          {fontOptions.map((font) => (
            <option key={font} value={font} style={{ fontFamily: font }}>
              {font}
            </option>
          ))}
        </select>
      </div>

      {/* Footer Message */}
      <div>
        <label className="block text-caption uppercase tracking-wider text-[#4A4F5C] mb-2">
          <MessageSquare className="w-3 h-3 inline mr-1" strokeWidth={1.5} />
          Footer Message
        </label>
        <textarea
          value={branding.footerMessage || ''}
          onChange={(e) => onBrandingChange({ ...branding, footerMessage: e.target.value })}
          placeholder="e.g., Thank you for your business!"
          className="w-full px-4 py-3 bg-transparent border border-[#E8EAED] rounded-lg focus:outline-none focus:border-[#0A0F2C] focus:border-2 resize-none text-[14px] text-[#1A1D2B] placeholder:text-[#4A4F5C]/40 transition-all duration-200"
          rows={3}
        />
      </div>
    </div>
  )
}
