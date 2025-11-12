"use client"

import React, { useEffect, useState } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import { LucideIcon } from "lucide-react"

interface NavItem {
  name: string
  url: string
  icon: LucideIcon
}

interface NavBarProps {
  items: NavItem[]
  className?: string
}

export function TubelightNavbar({ items, className }: NavBarProps) {
  const [activeTab, setActiveTab] = useState(items[0].name)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768)
    }

    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  return (
    <div
      className={`fixed top-0 left-1/2 -translate-x-1/2 z-50 pt-6 ${className || ''}`}
    >
      <div className="flex items-center gap-3 bg-white/85 border border-[#F0F2F5] backdrop-blur-[24px] py-1 px-1 rounded-full shadow-card">
        {items.map((item) => {
          const Icon = item.icon
          const isActive = activeTab === item.name

          return (
            <Link
              key={item.name}
              href={item.url}
              onClick={() => setActiveTab(item.name)}
              className={`relative cursor-pointer text-[14px] font-medium px-6 py-2 rounded-full transition-all duration-200 ${
                isActive 
                  ? 'bg-gradient-to-b from-[#0A0F2C] to-[#1A1D2B] text-white shadow-card' 
                  : 'text-[#4A4F5C] hover:text-[#1A1D2B] hover:bg-[#F8F9FA]'
              }`}
            >
              <span className="hidden md:inline tracking-tight">{item.name}</span>
              <span className="md:hidden">
                <Icon size={18} strokeWidth={1.5} />
              </span>
              {isActive && (
                <motion.div
                  layoutId="lamp"
                  className="absolute inset-0 w-full bg-gradient-to-b from-[#0A0F2C] to-[#1A1D2B] rounded-full -z-10"
                  initial={false}
                  transition={{
                    type: "spring",
                    stiffness: 300,
                    damping: 30,
                  }}
                >
                  <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-8 h-1 bg-[#0A0F2C] rounded-t-full">
                    <div className="absolute w-12 h-6 bg-[#0A0F2C]/20 rounded-full blur-md -top-2 -left-2" />
                    <div className="absolute w-8 h-6 bg-[#0A0F2C]/20 rounded-full blur-md -top-1" />
                    <div className="absolute w-4 h-4 bg-[#0A0F2C]/20 rounded-full blur-sm top-0 left-2" />
                  </div>
                </motion.div>
              )}
            </Link>
          )
        })}
      </div>
    </div>
  )
}
