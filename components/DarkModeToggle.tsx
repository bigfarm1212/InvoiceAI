'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Moon, Sun } from 'lucide-react'

export default function DarkModeToggle() {
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    // Check localStorage and system preference on mount
    const stored = localStorage.getItem('darkMode')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const initialDark = stored ? stored === 'true' : prefersDark
    
    setIsDark(initialDark)
    if (initialDark) {
      document.documentElement.classList.add('dark')
    }
  }, [])

  const toggleDarkMode = () => {
    const newDarkMode = !isDark
    setIsDark(newDarkMode)
    
    if (newDarkMode) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('darkMode', 'true')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('darkMode', 'false')
    }
  }

  return (
    <button
      onClick={toggleDarkMode}
      className="relative flex items-center justify-between w-[64px] h-[32px] bg-gradient-to-br from-[#E8EAED] to-[#F0F2F5] dark:from-[#1A1D2B] dark:to-[#0A0F2C] rounded-full p-1 shadow-card hover:shadow-elevated transition-all duration-200 border border-[#E8EAED] dark:border-[#2A2D3B] overflow-hidden group"
      aria-label="Toggle dark mode"
    >
      {/* Background glow effect */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-[#0ea5e9]/10 to-[#0284c7]/10 dark:from-[#0ea5e9]/20 dark:to-[#0284c7]/20 opacity-0 group-hover:opacity-100"
        initial={false}
        transition={{ duration: 0.3 }}
      />

      {/* Sun icon */}
      <motion.div
        className="relative z-10 flex items-center justify-center w-6 h-6"
        animate={{
          scale: isDark ? 0.8 : 1,
          opacity: isDark ? 0.3 : 1,
          rotate: isDark ? -90 : 0
        }}
        transition={{
          type: 'spring',
          stiffness: 300,
          damping: 25
        }}
      >
        <Sun 
          className="w-4 h-4 text-[#F59E0B] dark:text-[#F59E0B]/50" 
          strokeWidth={2}
          fill={isDark ? 'none' : 'currentColor'}
        />
      </motion.div>

      {/* Moon icon */}
      <motion.div
        className="relative z-10 flex items-center justify-center w-6 h-6"
        animate={{
          scale: isDark ? 1 : 0.8,
          opacity: isDark ? 1 : 0.3,
          rotate: isDark ? 0 : 90
        }}
        transition={{
          type: 'spring',
          stiffness: 300,
          damping: 25
        }}
      >
        <Moon 
          className="w-4 h-4 text-[#4A4F5C] dark:text-[#60A5FA]" 
          strokeWidth={2}
          fill={isDark ? 'currentColor' : 'none'}
        />
      </motion.div>

      {/* Sliding toggle indicator */}
      <motion.div
        className="absolute top-1 left-1 w-[24px] h-[24px] bg-white dark:bg-[#0A0F2C] rounded-full shadow-[0_2px_8px_rgba(10,15,44,0.15)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.4)] border border-[#F0F2F5] dark:border-[#1A1D2B]"
        animate={{
          x: isDark ? 32 : 0,
        }}
        transition={{
          type: 'spring',
          stiffness: 400,
          damping: 30,
          mass: 0.8
        }}
        style={{
          boxShadow: isDark 
            ? '0 0 20px rgba(96, 165, 250, 0.3), 0 2px 12px rgba(0,0,0,0.4)' 
            : '0 2px 8px rgba(10, 15, 44, 0.15)'
        }}
      >
        {/* Inner glow for active state */}
        <motion.div
          className="absolute inset-0 rounded-full bg-gradient-to-br from-[#60A5FA]/20 to-[#3B82F6]/20 dark:from-[#60A5FA]/40 dark:to-[#3B82F6]/40"
          animate={{
            opacity: isDark ? 1 : 0,
            scale: isDark ? 1 : 0.8
          }}
          transition={{ duration: 0.2 }}
        />
      </motion.div>

      {/* Ripple effect on toggle */}
      <motion.div
        className="absolute inset-0 rounded-full"
        initial={false}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0, 0.2, 0]
        }}
        transition={{
          duration: 0.4,
          ease: 'easeOut'
        }}
        key={isDark ? 'dark' : 'light'}
      />
    </button>
  )
}
