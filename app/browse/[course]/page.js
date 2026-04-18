'use client'

import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'

const semesters = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8']

export default function SemesterSelectionPage() {
  const { course } = useParams()
  const router = useRouter()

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
                className="w-full bg-accent text-accent-foreground py-8 rounded-[30px] text-2xl font-black uppercase shadow-[0_12px_0_0_rgba(59,48,209,1)] dark:shadow-[0_12px_0_0_rgba(93,82,255,1)] border-t-2 border-white/20 active:shadow-none active:translate-y-[12px] transition-all"
              >
                {s}
              </button>
            </Link>
          ))}
        </div>
      </div>

       {/* Bottom Navigation */}
       <div className="bg-card border-t border-border flex justify-around items-center py-6 px-10">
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
              className="w-10 h-10 text-foreground fill-none stroke-[2.5] opacity-50" 
              stroke="currentColor"
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
        </Link>
      </div>
    </div>
  )
}
