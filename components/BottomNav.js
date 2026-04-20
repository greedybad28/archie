'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function BottomNav() {
  const pathname = usePathname()

  if (pathname === '/') return null

  const navItems = [
    {
      href: '/dashboard',
      icon: (
        <svg viewBox="0 0 24 24" className="w-10 h-10 fill-current">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      ),
    },
    {
      href: '/upload',
      icon: (
        <svg viewBox="0 0 24 24" className="w-10 h-10 fill-none stroke-[2.5]" stroke="currentColor">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
      ),
    },
    {
      href: '/profile',
      icon: (
        <svg viewBox="0 0 24 24" className="w-10 h-10 fill-current">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
        </svg>
      ),
    },
  ]

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-card/80 backdrop-blur-xl border-t border-border flex justify-between items-center py-6 px-14 transition-colors shadow-[0_-10px_30px_rgba(0,0,0,0.05)] z-[90]">
      {navItems.map((item) => {
        const isActive = pathname === item.href
        return (
          <Link 
            key={item.href} 
            href={item.href} 
            className={`p-2 transition-all active:scale-90 ${isActive ? 'text-foreground opacity-100 scale-110' : 'text-foreground opacity-30 hover:opacity-100'}`}
          >
            {item.icon}
          </Link>
        )
      })}
    </div>
  )
}
