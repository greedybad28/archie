'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { getCardBackground } from '@/lib/utils'

const semesters = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8']

export default function SemesterSelectionPage() {
  const { course } = useParams()
  const router = useRouter()
  const [checkingAuth, setCheckingAuth] = useState(true)

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        router.push('/')
      } else {
        setCheckingAuth(false)
      }
    }
    checkUser()
  }, [router])

  if (checkingAuth) return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-10 h-10 border-4 border-secondary border-t-accent rounded-full animate-spin"></div>
    </div>
  )
  return (
    <div className="min-h-screen bg-background font-sans flex flex-col transition-colors duration-300">
      {/* Header */}
      <div className="bg-card rounded-b-[40px] pt-12 pb-10 flex flex-col items-center shadow-sm relative">
        <button onClick={() => router.back()} className="absolute left-8 top-12 p-2">
            <svg viewBox="0 0 24 24" className="w-8 h-8 text-foreground" fill="none" stroke="currentColor" strokeWidth="3">
              <path d="M15 18l-6-6 6-6" />
            </svg>
        </button>
        <div className="text-accent font-black uppercase tracking-tighter text-xs mb-1">
          COURSE: {course?.toUpperCase()}
        </div>
        <h1 className="text-3xl font-black tracking-tighter text-foreground uppercase">
          SELECT SEMESTER
        </h1>
        <div className="mt-4 text-muted font-bold uppercase tracking-widest text-xs text-center border-t border-border pt-2 w-1/3">
          STEP 2/4
        </div>
      </div>

      {/* Semester Grid */}
      <div className="flex-1 px-8 py-12 flex flex-col items-center">
        <div className="w-full max-w-[400px] grid grid-cols-2 gap-x-4 gap-y-8">
          {semesters.map((s) => (
            <Link key={s} href={`/browse/${course}/${s}`} className="w-full">
              <button 
                className="w-full bg-accent text-white py-10 rounded-[30px] text-2xl font-black uppercase shadow-[0_12px_0_0_rgba(59,48,209,1)] dark:shadow-[0_12px_0_0_rgba(93,82,255,1)] border-t-2 border-white/20 active:shadow-none active:translate-y-[12px] transition-all relative overflow-hidden"
                style={{ 
                  backgroundImage: `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url(${getCardBackground(s)})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center'
                }}
              >
                <span className="relative z-10">{s}</span>
              </button>
            </Link>
          ))}
        </div>
      </div>

    </div>
  )
}
