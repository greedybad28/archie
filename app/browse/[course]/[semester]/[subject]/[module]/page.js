'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { formatFileSize, getCardBackground } from '@/lib/utils'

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
    setSelectedModule(params.module)
  }, [params.module])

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
                .order('name')
            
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

  const filteredNotes = (notes || []).filter(note => 
    note.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const [selectedNote, setSelectedNote] = useState(null)
  const [showModal, setShowModal] = useState(false)

  const handleDownloadClick = (e, note) => {
    e.preventDefault()
    setSelectedNote(note)
    setShowModal(true)
  }

  const confirmDownload = () => {
    if (selectedNote) {
      window.open(selectedNote.file_url, '_blank')
    }
    setShowModal(false)
  }

  if (checkingAuth) return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-10 h-10 border-4 border-secondary border-t-accent rounded-full animate-spin"></div>
    </div>
  )

  return (
    <>
      <div className={`min-h-screen bg-background font-sans flex flex-col transition-all duration-500 ${showModal ? 'blur-md brightness-50 scale-[0.98] pointer-events-none' : ''}`}>
        {/* Top Status Bar & Title */}
        <div className="px-8 pt-12 pb-4 flex items-center gap-12 relative border-b border-gray-100 dark:border-white/5">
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
              <div className="relative w-fit">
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
                              M{modulesList.indexOf(m) + 1}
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
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                  {filteredNotes.map((note) => (
                      <div 
                        key={note.id} 
                        onClick={(e) => handleDownloadClick(e, note)}
                        className="group cursor-pointer"
                      >
                          <div 
                            className="bg-card aspect-square rounded-[35px] overflow-hidden shadow-md group-active:scale-95 transition-all relative border-4 border-transparent group-hover:border-accent/40 group-hover:shadow-2xl flex flex-col items-center justify-center p-6"
                            style={{
                                backgroundImage: `linear-gradient(rgba(0,0,0,0.2), rgba(0,0,0,0.5)), url(${getCardBackground(subject)})`,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center'
                            }}
                          >
                              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <div className="bg-accent p-2 rounded-full shadow-lg">
                                      <svg viewBox="0 0 24 24" className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="4">
                                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                          <polyline points="7 10 12 15 17 10" />
                                          <line x1="12" y1="15" x2="12" y2="3" />
                                      </svg>
                                  </div>
                              </div>

                              <svg viewBox="0 0 24 24" className="w-16 h-16 text-white mb-4 group-hover:scale-110 transition-transform duration-500 drop-shadow-lg" fill="none" stroke="currentColor" strokeWidth="2">
                                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                  <polyline points="14 2 14 8 20 8" />
                              </svg>
                              
                              <p className="text-[10px] font-black uppercase tracking-tighter text-white text-center line-clamp-2 px-2 drop-shadow-md">
                                  {note.title}
                              </p>
                              <div className="mt-2 text-[8px] font-bold text-white/70 uppercase tracking-widest drop-shadow-md">
                                  {formatFileSize(note.file_size)} • PDF
                              </div>
                          </div>
                      </div>
                  ))}
              </div>
          )}
        </div>

      </div>

      {/* Download Confirmation Modal - MOVED OUTSIDE BORDER */}
      {showModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-8 transition-all duration-300">
              <div 
                className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
                onClick={() => setShowModal(false)}
              ></div>
              <div className="bg-card w-full max-w-[340px] rounded-[40px] p-10 flex flex-col items-center gap-8 shadow-[0_30px_100px_rgba(0,0,0,0.5)] relative border border-white/10">
                  <div className="w-20 h-20 bg-accent/10 rounded-full flex items-center justify-center">
                    <svg viewBox="0 0 24 24" className="w-10 h-10 text-accent stroke-[3]" fill="none" stroke="currentColor">
                         <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                         <polyline points="7 10 12 15 17 10" />
                         <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                  </div>
                  <div className="text-center">
                      <h3 className="text-2xl font-black uppercase tracking-tighter text-foreground mb-2">View File?</h3>
                      <p className="text-xs text-muted font-bold uppercase tracking-widest leading-relaxed">
                          {selectedNote?.title}<br/>
                          Are you sure you want to open this PDF in a new tab?
                      </p>
                  </div>
                  <div className="flex flex-col w-full gap-4">
                      <button 
                        onClick={confirmDownload}
                        className="w-full bg-accent text-accent-foreground py-5 rounded-[20px] font-black uppercase tracking-tighter shadow-lg active:scale-95 transition-all"
                      >
                        Yes, View
                      </button>
                      <button 
                        onClick={() => setShowModal(false)}
                        className="w-full bg-secondary text-foreground py-4 rounded-[20px] font-black uppercase tracking-tighter text-xs active:scale-95 transition-all"
                      >
                        Cancel
                      </button>
                  </div>
              </div>
          </div>
      )}
    </>
  )
}
