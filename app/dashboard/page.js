'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export default function Dashboard() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    const checkUser = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (!isMounted) return

        if (session) {
          setUser(session.user)
          setLoading(false)
        } else {
          // Secondary check to be absolutely sure
          const { data: { user } } = await supabase.auth.getUser()
          if (!isMounted) return

        if (user) {
            setUser(user)
            setLoading(false)
          } else {
            setLoading(false)
          }
        }
      } catch (err) {
        console.error('Auth check error:', err)
        if (isMounted) router.push('/')
      }
    }

    checkUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return
      
      if (!session) {
        // Handled via UI state
        setLoading(false)
      } else {
        setUser(session.user)
        setLoading(false)
      }
    })

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted animate-pulse">Loading...</p>
      </div>
    )
  }

  // Extract initials for the avatar
  const fullName = user?.user_metadata?.name || user?.email || 'User'
  const initials = fullName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <div className="min-h-screen bg-background font-sans flex flex-col">


      {/* Header Card */}
      <div className="bg-card rounded-b-[40px] pt-4 pb-10 flex flex-col items-center shadow-sm">
        <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center text-2xl font-black text-foreground mb-4 shadow-inner">
          A
        </div>
        <h1 className="text-3xl font-black tracking-tighter text-foreground uppercase">
          ARCHIE V1
        </h1>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 px-8 py-10 flex flex-col items-center gap-8">
        
        {/* Upload Card */}
        <Link href="/upload" className="w-full max-w-[320px] group transition-transform active:scale-95">
          <div className="bg-secondary rounded-[40px] p-10 flex flex-col items-center justify-center gap-4 shadow-[0_20px_50px_rgba(0,0,0,0.3)] border-4 border-transparent group-hover:border-accent/20">
            <svg 
              viewBox="0 0 24 24" 
              className="w-24 h-24 text-foreground stroke-[2.5]" 
              fill="none" 
              stroke="currentColor" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <span className="text-3xl font-black tracking-tighter text-foreground uppercase">
              UPLOAD
            </span>
          </div>
        </Link>

        {/* Action Buttons */}
        <div className="w-full max-w-[320px] flex flex-col gap-6 mt-4">
          <Link href="/browse" className="w-full">
            <button className="w-full bg-accent text-accent-foreground py-5 rounded-[25px] text-lg font-black tracking-tight uppercase shadow-[0_10px_0_0_rgba(59,48,209,1)] dark:shadow-[0_10px_0_0_rgba(93,82,255,1)] border-t border-white/20 active:shadow-none active:translate-y-[10px] transition-all">
              BROWSE COURSES
            </button>
          </Link>
          
          <button className="w-full bg-accent text-accent-foreground py-5 rounded-[25px] text-lg font-black tracking-tight uppercase shadow-lg opacity-90 cursor-not-allowed">
            COMING SOON
          </button>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="bg-card border-t border-border flex justify-around items-center py-4 px-10">
        <Link href="/dashboard" className="p-2">
            <svg 
              viewBox="0 0 24 24" 
              className="w-10 h-10 text-foreground fill-current" 
            >
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
        </Link>
        <Link href="/upload" className="p-2">
            <svg 
              viewBox="0 0 24 24" 
              className="w-10 h-10 text-foreground fill-none stroke-[2.5]" 
              stroke="currentColor"
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
        </Link>
        <div className="absolute bottom-1 w-1/3 h-1.5 bg-foreground rounded-full left-1/2 -translate-x-1/2 opacity-0"></div>
      </div>
    </div>
  )
}

