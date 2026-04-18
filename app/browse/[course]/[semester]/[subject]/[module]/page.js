'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export default function NotesDisplayPage() {
  const params = useParams()
  const course = params.course
  const semester = params.semester
  const subject = decodeURIComponent(params.subject)
  const initialModule = params.module
  const router = useRouter()

  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedModule, setSelectedModule] = useState(initialModule)
  const [modulesList, setModulesList] = useState([])

  useEffect(() => {
    const fetchContext = async () => {
        // Fetch modules for this subject to fill the dropdown
        const { data: subData } = await supabase
            .from('subjects')
            .select('id')
            .eq('name', subject)
            .eq('course_id', course)
            .single()
        
        if (subData) {
            const { data: modData } = await supabase
                .from('modules')
                .select('*')
                .eq('subject_id', subData.id)
            
            if (modData) setModulesList(modData)
        }
    }
    fetchContext()
  }, [course, subject])

  useEffect(() => {
    const fetchNotes = async () => {
      setLoading(true)
      const semInt = parseInt(semester.replace('S', ''))
      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .eq('course_id', course)
        .eq('semester', semInt)
        .eq('module_id', selectedModule)
      
      if (error) {
        console.error('Error fetching notes:', error)
      } else {
        setNotes(data || [])
      }
      setLoading(false)
    }

    fetchNotes()
  }, [course, semester, subject, selectedModule])

  const filteredNotes = notes.filter(note => 
    note.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-background font-sans flex flex-col transition-colors duration-300">
      {/* Top Status Bar & Title */}
      <div className="px-8 pt-12 pb-4 flex items-center gap-12 relative border-b border-gray-100">
        <button onClick={() => router.back()} className="p-2 -ml-2">
            <svg viewBox="0 0 24 24" className="w-10 h-10 text-foreground" fill="none" stroke="currentColor" strokeWidth="3">
              <path d="M15 18l-6-6 6-6" />
            </svg>
        </button>
        <h1 className="text-4xl font-black tracking-tighter text-foreground uppercase">
            NOTES
        </h1>
      </div>

      {/* Breadcrumbs / Context */}
      <div className="px-8 mt-4">
        <div className="text-accent font-black uppercase tracking-tighter text-xs">
            {course?.toUpperCase()} • {semester}
        </div>
        <h2 className="text-4xl font-black tracking-tighter text-foreground leading-tight max-w-[90%] uppercase mt-1">
          {subject}
        </h2>
      </div>

      {/* Filters & Search */}
      <div className="px-8 flex flex-col gap-4 mt-6">
        <div className="flex items-center gap-4">
            <span className="font-black uppercase tracking-tighter text-2xl text-foreground">MODULE</span>
            <div className="relative flex-1 max-w-[120px]">
                <select 
                    value={selectedModule}
                    onChange={(e) => {
                      const newMod = e.target.value;
                      setSelectedModule(newMod);
                      router.push(`/browse/${course}/${semester}/${encodeURIComponent(subject)}/${newMod}`);
                    }}
                    className="w-full bg-secondary rounded-full py-2 px-6 font-black uppercase text-sm appearance-none focus:outline-none text-foreground border border-border"
                >
                    {modulesList.map(m => (
                        <option key={m.id} value={m.id}>
                            {m.name.replace(/^MODULE \d+\s*-\s*/i, 'M' + (modulesList.indexOf(m) + 1) + ': ')}
                        </option>
                    ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg viewBox="0 0 24 24" className="w-4 h-4 text-foreground" fill="none" stroke="currentColor" strokeWidth="3">
                        <path d="M19 9l-7 7-7-7" />
                    </svg>
                </div>
            </div>
        </div>

        {/* Search Bar */}
        <div className="relative w-full">
            <input 
                type="text"
                placeholder="Search notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-card border border-border rounded-full py-4 px-8 text-lg font-black placeholder:text-muted placeholder:uppercase focus:outline-none focus:border-accent transition-colors text-foreground shadow-sm"
            />
        </div>
      </div>

      {/* Notes Grid */}
      <div className="flex-1 px-8 py-6 pb-32">
        {loading ? (
             <div className="flex flex-col items-center justify-center py-20 gap-4">
                <div className="w-10 h-10 border-4 border-secondary border-t-accent rounded-full animate-spin"></div>
                <span className="font-black uppercase tracking-tighter text-muted">Loading...</span>
            </div>
        ) : filteredNotes.length === 0 ? (
            <div className="py-20 text-center bg-card rounded-[30px] border border-dashed border-border">
                <p className="text-muted font-black uppercase tracking-tighter text-lg">
                    No notes found for {modulesList.find(m => m.id === selectedModule)?.name.replace(/^MODULE \d+\s*-\s*/i, '') || 'this module'}
                </p>
                <p className="text-xs text-muted uppercase tracking-widest mt-2">Try selecting another module</p>
            </div>
        ) : (
            <div className="grid grid-cols-2 gap-6">
                {filteredNotes.map((note) => (
                    <a 
                      key={note.id} 
                      href={note.file_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="group"
                    >
                        <div className="bg-card aspect-square rounded-[30px] overflow-hidden shadow-md active:scale-95 transition-all relative border-4 border-transparent hover:border-accent/40 flex flex-col items-center justify-center p-6">
                            <svg viewBox="0 0 24 24" className="w-16 h-16 text-accent mb-4" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                    <polyline points="14 2 14 8 20 8" />
                            </svg>
                            
                            <p className="text-[10px] font-black uppercase tracking-tighter text-foreground text-center line-clamp-2">
                                {note.title}
                            </p>

                            <div className="mt-2 text-[8px] font-bold text-muted uppercase">
                                {(note.file_size / 1024 / 1024).toFixed(1)} MB • PDF
                            </div>
                        </div>
                    </a>
                ))}
            </div>
        )}
      </div>

      {/* Sticky Bottom Nav */}
      <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border flex justify-around items-center py-6 px-10 transition-colors shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
        <Link href="/dashboard" className="p-2 text-foreground">
            <svg 
              viewBox="0 0 24 24" 
              className="w-10 h-10 fill-current" 
            >
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
        </Link>
        <Link href="/upload" className="p-2 text-foreground opacity-30">
            <svg 
              viewBox="0 0 24 24" 
              className="w-10 h-10 fill-none stroke-[2.5]" 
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
