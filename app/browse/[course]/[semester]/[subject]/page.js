'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export default function ModuleSelectionPage() {
  const { course, semester, subject } = useParams()
  const decodedSubject = decodeURIComponent(subject)
  const router = useRouter()
  const [modules, setModules] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchModules = async () => {
      const semInt = parseInt(semester.replace('S', ''))
      // First find the subject id
      const { data: subjectData, error: subjectError } = await supabase
        .from('subjects')
        .select('id')
        .eq('name', decodedSubject)
        .eq('course_id', course)
        .eq('semester', semInt)
        .single()

      if (subjectError || !subjectData) {
        console.error('Error finding subject:', subjectError)
        // Fallback mock
        setModules([
            { id: 'M1', name: 'Introduction', description: 'Core principles' },
            { id: 'M2', name: 'Intermediate', description: 'Deep dive' }
        ])
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('modules')
        .select('*')
        .eq('subject_id', subjectData.id)
        .order('id')
      
      if (error) {
        console.error('Error fetching modules:', error)
      } else {
        setModules(data || [])
      }
      setLoading(false)
    }

    fetchModules()
  }, [course, semester, decodedSubject])

  return (
    <div className="min-h-screen bg-background font-sans flex flex-col transition-colors duration-300">
      {/* Header */}
      <div className="px-8 pt-12 pb-6 flex items-center justify-between">
        <button onClick={() => router.back()} className="p-2 -ml-2">
          <svg viewBox="0 0 24 24" className="w-10 h-10 text-foreground" fill="none" stroke="currentColor" strokeWidth="3">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <span className="text-accent font-bold uppercase tracking-tight text-sm">Step 4/4</span>
      </div>

      <div className="px-8 mb-4">
        <div className="text-accent font-black uppercase tracking-tighter text-xs mb-1">
          {course?.toUpperCase()} • {semester} • {decodedSubject}
        </div>
        <h1 className="text-4xl font-black tracking-tighter text-foreground uppercase leading-none">
          SELECT MODULE
        </h1>
      </div>

      {/* Module List */}
      <div className="flex-1 px-6 pb-24 flex flex-col gap-6 overflow-y-auto mt-4">
        {loading ? (
             <div className="flex flex-col items-center justify-center py-20 gap-4">
                <div className="w-10 h-10 border-4 border-secondary border-t-accent rounded-full animate-spin"></div>
                <span className="font-black uppercase tracking-tighter text-muted">Loading...</span>
            </div>
        ) : modules.length === 0 ? (
            <div className="py-20 text-center">
                <p className="text-muted font-black uppercase tracking-tighter text-lg">No modules found</p>
            </div>
        ) : (
            modules.map((mod, index) => (
                <Link key={mod.id} href={`/browse/${course}/${semester}/${encodeURIComponent(decodedSubject)}/${mod.id}`}>
                    <div 
                    className="relative w-full h-[160px] rounded-[30px] overflow-hidden shadow-lg active:scale-[0.98] transition-all group border-4 border-transparent hover:border-accent/40"
                    style={{
                        backgroundImage: `url(${mod.bg || 'https://images.unsplash.com/photo-1510070112810-d4e9a46d9e91?auto=format&fit=crop&q=80&w=400'})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center'
                    }}
                    >
                    <div className="absolute inset-0 bg-black/60 group-hover:bg-black/40 transition-colors"></div>
                    
                    <div className="absolute inset-0 p-8 flex flex-col justify-center">
                        <div className="flex items-center gap-6">
                        <div className="flex flex-col items-center justify-center min-w-[60px]">
                            <span className="text-4xl font-black text-white/40">
                                {index + 1}
                            </span>
                            <span className="text-[10px] font-black text-white/30 uppercase tracking-tighter">MOD</span>
                        </div>
                        <div className="flex flex-col flex-1">
                            <h2 className="text-xl font-black text-white uppercase tracking-tighter leading-tight drop-shadow-md">
                            {mod.name.replace(/^MODULE \d+\s*-\s*/i, '')}
                            </h2>
                            <p className="text-white/70 text-[10px] font-bold uppercase tracking-wide mt-1 max-w-[90%] line-clamp-2">
                            {mod.description || 'No description available'}
                            </p>
                        </div>
                        </div>
                    </div>
                    
                    <div className="absolute bottom-6 right-8">
                        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white opacity-50" fill="none" stroke="currentColor" strokeWidth="3">
                            <path d="M9 18l6-6-6-6" />
                        </svg>
                    </div>
                    </div>
                </Link>
            ))
        )}
      </div>

      {/* Sticky Home Button */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-card rounded-full p-4 shadow-lg border border-border">
        <Link href="/dashboard">
          <svg viewBox="0 0 24 24" className="w-10 h-10 text-foreground fill-current">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        </Link>
      </div>
    </div>
  )
}
