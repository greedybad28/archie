'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export default function BrowsePage() {
  const router = useRouter()
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCourses = async () => {
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .order('name')
      
      if (error) {
        console.error('Error fetching courses:', error)
        // Fallback for demo if table doesn't exist yet
        setCourses([{ id: 'bca', name: 'BCA' }, { id: 'mca', name: 'MCA' }])
      } else {
        setCourses(data || [])
      }
      setLoading(false)
    }

    fetchCourses()
  }, [])

  return (
    <div className="min-h-screen bg-background font-sans flex flex-col transition-colors duration-300">
      {/* Header */}
      <div className="bg-card rounded-b-[40px] pt-12 pb-10 flex flex-col items-center shadow-sm relative">
        <Link href="/dashboard" className="absolute left-8 top-12 p-2">
            <svg viewBox="0 0 24 24" className="w-8 h-8 text-foreground" fill="none" stroke="currentColor" strokeWidth="3">
              <path d="M15 18l-6-6 6-6" />
            </svg>
        </Link>
        <h1 className="text-3xl font-black tracking-tighter text-foreground uppercase">
          SELECT COURSE
        </h1>
        <div className="mt-4 text-muted font-bold uppercase tracking-widest text-xs text-center border-t border-border pt-2 w-1/3">
          STEP 1/4
        </div>
      </div>

      {/* Courses Grid */}
      <div className="flex-1 px-8 py-12 flex flex-col items-center">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-10 h-10 border-4 border-secondary border-t-accent rounded-full animate-spin"></div>
            <span className="font-black uppercase tracking-tighter text-muted">Loading...</span>
          </div>
        ) : (
          <div className="w-full max-w-[400px] flex flex-col gap-8">
            {courses.map((course) => (
              <Link key={course.id} href={`/browse/${course.id}`} className="w-full">
                <button 
                  className="w-full bg-accent text-accent-foreground py-10 rounded-[40px] text-3xl font-black uppercase shadow-[0_12px_0_0_rgba(59,48,209,1)] dark:shadow-[0_12px_0_0_rgba(93,82,255,1)] border-t-2 border-white/20 active:shadow-none active:translate-y-[12px] transition-all"
                >
                  {course.name}
                </button>
              </Link>
            ))}
          </div>
        )}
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
