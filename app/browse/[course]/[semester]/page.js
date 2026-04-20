'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { getCardBackground } from '@/lib/utils'

export default function SubjectSelectionPage() {
  const { course, semester } = useParams()
  const router = useRouter()
  const [subjects, setSubjects] = useState([])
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
    const fetchSubjects = async () => {
      setLoading(true)
      const semInt = parseInt(semester.replace('S', ''))
      const { data: subData, error } = await supabase
        .from('subjects')
        .select('*')
        .eq('course_id', course)
        .eq('semester', semInt)
      
      if (error) {
        console.error('Error fetching subjects:', error)
      } else if (subData) {
        // Fetch note counts for each subject
        const subjectsWithCounts = await Promise.all(subData.map(async (sub) => {
            const { count } = await supabase
                .from('notes')
                .select('*', { count: 'exact', head: true })
                .eq('subject_id', sub.id)
            
            return { ...sub, docs: count || 0 }
        }))
        setSubjects(subjectsWithCounts)
      }
      setLoading(false)
    }

    fetchSubjects()
  }, [course, semester])

  if (checkingAuth) return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-10 h-10 border-4 border-secondary border-t-accent rounded-full animate-spin"></div>
    </div>
  )

  return (
    <div className="min-h-screen bg-background font-sans flex flex-col transition-colors duration-300">
      {/* Header / Status Bar */}
      <div className="px-8 pt-12 pb-6 flex items-center justify-between">
        <button onClick={() => router.back()} className="p-2 -ml-2">
          <svg viewBox="0 0 24 24" className="w-10 h-10 text-foreground" fill="none" stroke="currentColor" strokeWidth="3">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <span className="text-accent font-bold uppercase tracking-tight text-sm">Step 3/4</span>
      </div>

      <div className="px-8 text-center">
        <div className="text-accent font-black uppercase tracking-tighter text-xs mb-1">
          {course?.toUpperCase()} • {semester}
        </div>
        <h1 className="text-4xl font-black tracking-tighter text-foreground uppercase mt-1 mb-8">
          SELECT SUBJECT
        </h1>
      </div>

      {/* Subject List */}
      <div className="flex-1 px-6 pb-24 flex flex-col gap-6 overflow-y-auto">
        {loading ? (
             <div className="flex flex-col items-center justify-center py-20 gap-4">
                <div className="w-10 h-10 border-4 border-secondary border-t-accent rounded-full animate-spin"></div>
                <span className="font-black uppercase tracking-tighter text-muted">Loading...</span>
            </div>
        ) : subjects.length === 0 ? (
            <div className="py-20 text-center">
                <p className="text-muted font-black uppercase tracking-tighter text-lg">No subjects found</p>
            </div>
        ) : (
            subjects.map((sub, idx) => (
            <Link key={idx} href={`/browse/${course}/${semester}/${encodeURIComponent(sub.name)}`}>
                <div 
                className="relative w-full h-[220px] rounded-[30px] overflow-hidden shadow-xl active:scale-[0.98] transition-all group border-4 border-transparent hover:border-accent/40"
                style={{
                    backgroundImage: `url(${getCardBackground(sub.name)})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                }}
                >
                <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-colors"></div>
                
                <div className="absolute inset-0 p-8 flex flex-col justify-end">
                    <span className="absolute top-6 right-8 text-[#FF8282] font-black uppercase tracking-tight text-xs drop-shadow-md">
                    {sub.type || 'Verified'}
                    </span>
                    
                    <h2 className="text-3xl font-black leading-tight text-white uppercase tracking-tighter drop-shadow-lg max-w-[90%]">
                    {sub.name}
                    </h2>
                    
                    <div className="mt-2 flex flex-col gap-0.5">
                    <span className="text-[#6C7BFF] font-black text-sm drop-shadow-md">
                        Available docs : {sub.docs || 0} Verified
                    </span>
                    </div>
                </div>
                </div>
            </Link>
            ))
        )}
      </div>

    </div>
  )
}
