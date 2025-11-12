'use client'

import { useState, useEffect, useRef } from 'react'

interface PromptSuggestionsProps {
  inputValue: string
  onSelect: (prompt: string) => void
  visible: boolean
  onClose: () => void
}

export default function PromptSuggestions({ 
  inputValue, 
  onSelect, 
  visible, 
  onClose 
}: PromptSuggestionsProps) {
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [filteredSuggestions, setFilteredSuggestions] = useState<string[]>([])
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Load suggestions from localStorage on mount
  useEffect(() => {
    const loadSuggestions = () => {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('invoicePromptSuggestions')
        if (saved) {
          try {
            const parsed = JSON.parse(saved)
            setSuggestions(Array.isArray(parsed) ? parsed : [])
          } catch (e) {
            console.error('Error parsing saved suggestions:', e)
            setSuggestions([])
          }
        }
      }
    }
    
    loadSuggestions()
  }, [])

  // Filter suggestions based on input
  useEffect(() => {
    if (inputValue.trim() === '') {
      setFilteredSuggestions([])
    } else {
      const filtered = suggestions.filter(suggestion => 
        suggestion.toLowerCase().includes(inputValue.toLowerCase())
      )
      setFilteredSuggestions(filtered.slice(0, 5)) // Show max 5 suggestions
    }
  }, [inputValue, suggestions])

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        onClose()
      }
    }

    if (visible) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [visible, onClose])

  if (!visible || filteredSuggestions.length === 0) {
    return null
  }

  return (
    <div 
      ref={dropdownRef}
      className="absolute z-20 w-full mt-1 bg-white dark:bg-[#1A1D2B] border border-[#E8EAED] dark:border-[#2A2D3B] rounded-lg shadow-elevated max-h-60 overflow-y-auto"
      style={{ top: '100%' }}
    >
      {filteredSuggestions.map((suggestion, index) => (
        <button
          key={index}
          type="button"
          onClick={() => {
            onSelect(suggestion)
            onClose()
          }}
          className="w-full text-left px-4 py-3 hover:bg-[#F8F9FA] dark:hover:bg-[#2A2D3B] transition-all duration-200 border-b border-[#F0F2F5] dark:border-[#2A2D3B] last:border-0"
        >
          <p className="text-[14px] text-[#1A1D2B] dark:text-white truncate">
            {suggestion}
          </p>
        </button>
      ))}
    </div>
  )
}