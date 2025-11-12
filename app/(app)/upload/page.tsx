'use client'

import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Upload, FileText, Image, Loader2, CheckCircle, X, AlertCircle, Edit3 } from 'lucide-react'
import { InvoiceData } from '@/types/invoice'
import InvoicePreview from '@/components/InvoicePreview'

export default function UploadInvoicePage() {
  const [uploading, setUploading] = useState(false)
  const [extracting, setExtracting] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [extractedData, setExtractedData] = useState<InvoiceData | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [savedInvoiceId, setSavedInvoiceId] = useState<string | null>(null)
  const [editingInvoiceNumber, setEditingInvoiceNumber] = useState(false)
  const [manualInvoiceNumber, setManualInvoiceNumber] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    const validTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    if (!validTypes.includes(file.type)) {
      setError('Please upload a PDF or image file (JPG, PNG, WEBP)')
      return
    }

    // Validate file size (max 20MB)
    if (file.size > 20 * 1024 * 1024) {
      setError('File size must be less than 20MB')
      return
    }

    setError('')
    setUploadedFile(file)
    setExtractedData(null)
    setSavedInvoiceId(null)

    // Create preview URL for images
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
    } else {
      setPreviewUrl(null)
    }

    // Auto-extract data
    await handleExtract(file)
  }

  const handleExtract = async (file: File) => {
    try {
      setExtracting(true)
      setError('')

      // Convert file to base64
      const base64 = await fileToBase64(file)

      // Call extraction API
      const response = await fetch('/api/extract', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          file: base64,
          fileType: file.type,
          fileName: file.name
        })
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to extract invoice data. The AI model may not support this file type or the file may be too large.')
      }

      console.log('Extracted data received:', result.data)
      setExtractedData(result.data)
    } catch (err) {
      console.error('Extraction error:', err)
      setError(err instanceof Error ? `Extraction failed: ${err.message}` : 'Failed to extract invoice data. Please try another image or PDF.')
    } finally {
      setExtracting(false)
    }
  }

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => {
        const result = reader.result as string
        // Remove data URL prefix
        const base64 = result.split(',')[1]
        resolve(base64)
      }
      reader.onerror = reject
    })
  }

  // Sync manual invoice number with extracted data only if not already set
  useEffect(() => {
    console.log('useEffect triggered:', { extractedData, manualInvoiceNumber })
    if (extractedData && extractedData.invoiceNumber && (!manualInvoiceNumber || !manualInvoiceNumber.startsWith('reupload'))) {
      console.log('Setting manual invoice number to:', extractedData.invoiceNumber)
      setManualInvoiceNumber(extractedData.invoiceNumber)
    } else if (extractedData && extractedData.invoiceNumber && manualInvoiceNumber && manualInvoiceNumber.startsWith('reupload')) {
      console.log('Keeping existing reupload invoice number:', manualInvoiceNumber)
    }
  }, [extractedData, manualInvoiceNumber])

  const handleSave = async () => {
    if (!extractedData) return

    // Always use the current manual invoice number if it exists
    const dataToSave = extractedData 
      ? { ...extractedData, invoiceNumber: manualInvoiceNumber || extractedData.invoiceNumber }
      : null
      
    if (!dataToSave) return

    try {
      setSaving(true)
      const response = await fetch('/api/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataToSave)
      })

      const result = await response.json()

      if (result.success) {
        setSavedInvoiceId(result.data.id)
        alert('Invoice saved successfully!')
        setEditingInvoiceNumber(false)
      } else {
        throw new Error(result.error || 'Failed to save invoice')
      }
    } catch (err) {
      console.error('Save error:', err)
      setError(err instanceof Error ? err.message : 'Failed to save invoice')
    } finally {
      setSaving(false)
    }
  }

  const handleReset = () => {
    setUploadedFile(null)
    setExtractedData(null)
    setPreviewUrl(null)
    setError('')
    setSavedInvoiceId(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <main className="min-h-screen bg-[#FAFBFC] dark:bg-[#0A0F2C] pt-24">
      <div className="max-w-[1400px] mx-auto px-16 py-16">
        {/* Header */}
        <header className="mb-12">
          <h1 className="text-display text-[#1A1D2B] dark:text-white mb-2">
            Upload Invoice
          </h1>
          <p className="text-body text-[#4A4F5C] dark:text-[#E8EAED]">
            Upload an existing invoice (PDF or image) and AI will extract the data for you
          </p>
        </header>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Upload Section */}
          <div className="space-y-6">
            {/* Upload Area */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="card"
            >
              <div className="mb-6">
                <div className="flex items-center gap-3 mb-2">
                  <Upload className="w-5 h-5 text-[#0A0F2C] dark:text-[#60A5FA]" strokeWidth={1.5} />
                  <h2 className="text-h2 text-[#1A1D2B] dark:text-white">Upload File</h2>
                </div>
                <p className="text-caption text-[#4A4F5C] dark:text-[#E8EAED]">PDF or image (JPG, PNG, WEBP)</p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                onChange={handleFileSelect}
                className="hidden"
                id="file-upload"
              />

              <label
                htmlFor="file-upload"
                className={`flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer transition-all duration-200 ${
                  uploadedFile
                    ? 'border-[#0C4F3D] bg-[#0C4F3D]/5 dark:bg-[#0C4F3D]/10'
                    : 'border-[#E8EAED] dark:border-[#2A2D3B] hover:border-[#0A0F2C] dark:hover:border-[#60A5FA] hover:bg-[#F8F9FA] dark:hover:bg-[#2A2D3B]'
                }`}
              >
                {uploadedFile ? (
                  <div className="flex flex-col items-center text-center p-4">
                    {uploadedFile.type === 'application/pdf' ? (
                      <FileText className="w-12 h-12 text-[#0C4F3D] mb-3" strokeWidth={1.5} />
                    ) : (
                      <Image className="w-12 h-12 text-[#0C4F3D] mb-3" strokeWidth={1.5} />
                    )}
                    <p className="text-[14px] font-medium text-[#1A1D2B] dark:text-white mb-1">
                      {uploadedFile.name}
                    </p>
                    <p className="text-[12px] text-[#4A4F5C] dark:text-[#E8EAED]">
                      {(uploadedFile.size / 1024).toFixed(2)} KB
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault()
                        handleReset()
                      }}
                      className="mt-3 text-[13px] text-[#B02E26] hover:underline"
                    >
                      Remove file
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center text-center p-4">
                    <Upload className="w-12 h-12 text-[#4A4F5C]/40 dark:text-[#E8EAED]/40 mb-3" strokeWidth={1.5} />
                    <p className="text-[14px] font-medium text-[#1A1D2B] dark:text-white mb-1">
                      Click to upload
                    </p>
                    <p className="text-[12px] text-[#4A4F5C] dark:text-[#E8EAED]">
                      PDF, JPG, PNG, or WEBP (max 20MB)
                    </p>
                  </div>
                )}
              </label>

              {error && (
                <div className="mt-4 p-3 bg-[#B02E26]/5 border border-[#B02E26]/20 text-[#B02E26] rounded-lg text-[13px] flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" strokeWidth={1.5} />
                  <span>{error}</span>
                </div>
              )}

              {extracting && (
                <div className="mt-4 p-3 bg-[#0A0F2C]/5 dark:bg-[#60A5FA]/10 border border-[#0A0F2C]/20 dark:border-[#60A5FA]/20 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Loader2 className="w-5 h-5 text-[#0A0F2C] dark:text-[#60A5FA] animate-spin" strokeWidth={1.5} />
                    <span className="text-[13px] text-[#1A1D2B] dark:text-white">
                      Extracting invoice data...
                    </span>
                  </div>
                </div>
              )}

              {extractedData && !extracting && (
                <div className="mt-4 p-3 bg-[#0C4F3D]/5 border border-[#0C4F3D]/20 rounded-lg">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-[#0C4F3D]" strokeWidth={1.5} />
                    <span className="text-[13px] text-[#0C4F3D]">
                      Invoice data extracted successfully!
                    </span>
                  </div>
                </div>
              )}
            </motion.div>

            {/* File Preview (for images) */}
            {previewUrl && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
                className="card"
              >
                <h3 className="text-[14px] font-medium text-[#1A1D2B] dark:text-white mb-3 uppercase tracking-wider">
                  Uploaded Image
                </h3>
                <div className="border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg overflow-hidden">
                  <img
                    src={previewUrl}
                    alt="Uploaded invoice"
                    className="w-full h-auto"
                  />
                </div>
              </motion.div>
            )}
          </div>

          {/* Preview Section */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
            >
              <div className="card mb-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-[14px] font-medium text-[#1A1D2B] dark:text-white uppercase tracking-wider">
                    Invoice Number
                  </h3>
                  <button
                    onClick={() => setEditingInvoiceNumber(!editingInvoiceNumber)}
                    className="flex items-center gap-1 text-[12px] text-[#0A0F2C] dark:text-[#60A5FA] hover:underline"
                  >
                    <Edit3 className="w-3 h-3" strokeWidth={1.5} />
                    {editingInvoiceNumber ? 'Cancel' : 'Edit'}
                  </button>
                </div>
                
                {editingInvoiceNumber ? (
                  <input
                    type="text"
                    value={manualInvoiceNumber}
                    onChange={(e) => setManualInvoiceNumber(e.target.value)}
                    className="w-full px-3 py-2 border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg bg-white dark:bg-[#1A1D2B] text-[#1A1D2B] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0A0F2C]/20"
                    placeholder="Enter invoice number"
                  />
                ) : (
                  <p className="text-[16px] font-semibold text-[#1A1D2B] dark:text-white">
                    {manualInvoiceNumber || extractedData?.invoiceNumber || 'Not extracted'}
                  </p>
                )}
              </div>
              
              <InvoicePreview
                invoiceData={extractedData ? { ...extractedData, invoiceNumber: manualInvoiceNumber || extractedData.invoiceNumber } : null}
                loading={extracting}
                saving={saving}
                savedInvoiceId={savedInvoiceId}
                onSave={handleSave}
              />
            </motion.div>
          </div>
        </div>
      </div>
    </main>
  )
}
