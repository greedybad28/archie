'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { getCardBackground } from '@/lib/utils'

export default function BrowsePage() {
  const router = useRouter()
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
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
        <div className="w-full max-w-[400px] flex flex-col gap-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4 opacity-50">
              <div className="w-8 h-8 border-4 border-secondary border-t-accent rounded-full animate-spin"></div>
            </div>
          ) : (
            courses.map((course) => (
              <Link key={course.id} href={`/browse/${course.id}`} className="w-full transition-transform active:scale-95">
                <button 
                  className="w-full py-12 rounded-[40px] text-4xl font-black uppercase shadow-[0_12px_0_0_rgba(59,48,209,1)] dark:shadow-[0_12px_0_0_rgba(93,82,255,1)] border-t-2 border-white/20 hover:opacity-90 transition-all text-white relative overflow-hidden"
                  style={{ 
                    backgroundImage: `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url(${getCardBackground(course.name)})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                  }}
                >
                  <span className="relative z-10">{course.name}</span>
                </button>
              </Link>
            ))
          )}
        </div>
      </div>

    </div>
  )
}
