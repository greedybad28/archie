'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { getCardBackground } from '@/lib/utils'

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
          // If no session, redirect immediately
          router.push('/')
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
        router.push('/')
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

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut()
      router.push('/')
    } catch (err) {
      console.error('Logout error:', err)
    }
  }

  return (
    <div className="min-h-screen bg-background font-sans flex flex-col">

      {/* Header Card */}
      <div className="bg-card rounded-b-[40px] pt-4 pb-10 flex flex-col items-center shadow-sm relative">
        <button
          onClick={handleLogout}
          className="absolute top-6 left-8 p-3 bg-secondary rounded-2xl text-foreground hover:bg-red-500/10 hover:text-red-500 transition-all active:scale-95 group"
          title="Logout"
        >
          <svg viewBox="0 0 24 24" className="w-6 h-6 stroke-[2.5]" fill="none" stroke="currentColor">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </button>

        <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center text-2xl font-black text-foreground mb-4 shadow-inner">
          {initials}
        </div>
        <h1 className="text-3xl font-black tracking-tighter text-foreground uppercase">
          ARCHIE V1
        </h1>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 px-8 py-10 flex flex-col items-center gap-8">

        {/* Upload Card */}
        <Link href="/upload" className="w-full max-w-[320px] group transition-transform active:scale-95">
          <div 
            className="bg-secondary rounded-[40px] p-10 flex flex-col items-center justify-center gap-4 shadow-[0_20px_50px_rgba(0,0,0,0.3)] border-4 border-transparent group-hover:border-accent/40 relative overflow-hidden"
            style={{ 
              backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url(${getCardBackground('UPLOAD')})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          >
            <svg
              viewBox="0 0 24 24"
              className="w-20 h-20 text-white stroke-[2.5] relative z-10"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <span className="text-3xl font-black tracking-tighter text-white uppercase relative z-10">
              UPLOAD
            </span>
          </div>
        </Link>

        {/* Action Buttons */}
        <div className="w-full max-w-[320px] flex flex-col gap-6 mt-4">
          <Link href="/browse" className="w-full">
            <button 
              className="w-full bg-accent text-white py-8 rounded-[25px] text-2xl font-black tracking-tight uppercase shadow-[0_10px_0_0_rgba(59,48,209,1)] dark:shadow-[0_10px_0_0_rgba(93,82,255,1)] border-t border-white/20 active:shadow-none active:translate-y-[10px] transition-all relative overflow-hidden"
              style={{ 
                backgroundImage: `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url(${getCardBackground('BROWSE')})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}
            >
              <span className="relative z-10">BROWSE FILES</span>
            </button>
          </Link>

          <button className="w-full bg-accent text-accent-foreground py-5 rounded-[25px] text-lg font-black tracking-tight uppercase shadow-lg opacity-90 cursor-not-allowed">
            COMING SOON
          </button>
        </div>

      </div>
    </div>
  )
}

