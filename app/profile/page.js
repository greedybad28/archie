'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { formatFileSize, getCardBackground } from '@/lib/utils'

export default function ProfilePage() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [myNotes, setMyNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [checkingAuth, setCheckingAuth] = useState(true)

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        router.push('/')
      } else {
        setUser(session.user)
        setCheckingAuth(false)
        fetchMyNotes(session.user.id)
      }
    }
    checkUser()
  }, [router])

  const fetchMyNotes = async (userId) => {
    setLoading(true)
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .eq('uploaded_by', userId)
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching my notes:', error)
    } else {
      setMyNotes(data || [])
    }
    setLoading(false)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  if (checkingAuth) return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-10 h-10 border-4 border-secondary border-t-accent rounded-full animate-spin"></div>
    </div>
  )

  const initials = user?.email?.split('@')[0].substring(0, 2).toUpperCase() || 'U'

  return (
    <div className="min-h-screen bg-background font-sans flex flex-col transition-colors duration-300">
      
      {/* Profile Header */}
      <div className="bg-card rounded-b-[50px] pt-16 pb-12 px-8 flex flex-col items-center shadow-sm relative">
        <button 
          onClick={handleLogout}
          className="absolute top-8 left-8 p-3 bg-secondary rounded-2xl text-foreground active:scale-90 transition-all"
        >
          <svg viewBox="0 0 24 24" className="w-6 h-6 stroke-[2.5]" fill="none" stroke="currentColor">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </button>

        <div className="w-24 h-24 bg-accent/10 border-4 border-white dark:border-white/5 rounded-full flex items-center justify-center text-3xl font-black text-accent mb-6 shadow-xl">
          {initials}
        </div>
        
        <h1 className="text-3xl font-black tracking-tighter text-foreground uppercase text-center leading-none">
          {user?.email?.split('@')[0]}
        </h1>
        <p className="text-[10px] font-bold text-muted uppercase tracking-[0.2em] mt-3 opacity-60">
          Archie Contributor
        </p>

        <div className="flex gap-10 mt-8 w-full max-w-[280px]">
            <div className="flex-1 flex flex-col items-center pb-2 border-b-4 border-accent">
                <span className="text-2xl font-black text-foreground">{myNotes.length}</span>
                <span className="text-[8px] font-black text-muted uppercase tracking-widest">Uploads</span>
            </div>
            <div className="flex-1 flex flex-col items-center pb-2 opacity-30">
                <span className="text-2xl font-black text-foreground">0</span>
                <span className="text-[8px] font-black text-muted uppercase tracking-widest">Karma</span>
            </div>
        </div>
      </div>

      {/* Uploaded Notes Section */}
      <div className="flex-1 px-8 py-10 pb-32">
        <h2 className="text-xl font-black uppercase tracking-tighter text-foreground mb-8 flex items-center gap-3">
            <span className="w-2 h-8 bg-accent rounded-full"></span>
            MY UPLOADS
        </h2>

        {loading ? (
             <div className="flex flex-col items-center justify-center py-20">
                <div className="w-8 h-8 border-4 border-secondary border-t-accent rounded-full animate-spin"></div>
            </div>
        ) : myNotes.length === 0 ? (
            <div className="py-16 text-center bg-card rounded-[40px] border border-dashed border-border flex flex-col items-center gap-4">
                <p className="text-muted font-black uppercase tracking-tighter">No uploads yet</p>
                <Link href="/upload">
                    <button className="bg-accent text-accent-foreground px-8 py-3 rounded-full font-black text-xs uppercase shadow-lg">Start Uploading</button>
                </Link>
            </div>
        ) : (
            <div className="grid grid-cols-1 gap-6">
                {myNotes.map((note) => (
                    <a 
                      key={note.id} 
                      href={note.file_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="group"
                    >
                        <div 
                          className="bg-card rounded-[30px] p-6 flex items-center gap-6 shadow-sm border border-transparent group-hover:border-accent/20 group-hover:shadow-md transition-all relative overflow-hidden"
                          style={{
                              backgroundImage: `linear-gradient(to right, rgba(0,0,0,0.8), rgba(0,0,0,0.4)), url(${getCardBackground(note.title)})`,
                              backgroundSize: 'cover',
                              backgroundPosition: 'center'
                          }}
                        >
                            <div className="bg-secondary p-4 rounded-2xl group-hover:bg-accent/10 transition-colors">
                                <svg viewBox="0 0 24 24" className="w-10 h-10 text-accent" fill="none" stroke="currentColor" strokeWidth="2.5">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                    <polyline points="14 2 14 8 20 8" />
                                </svg>
                            </div>
                            <div className="flex-1 overflow-hidden">
                                <h3 className="font-black uppercase tracking-tight text-white truncate drop-shadow-md">
                                    {note.title}
                                </h3>
                                <div className="flex gap-3 items-center mt-1">
                                    <span className="text-[9px] font-bold text-white/90 bg-white/10 backdrop-blur-md px-2 py-0.5 rounded-full uppercase">
                                        {formatFileSize(note.file_size)}
                                    </span>
                                    <span className="text-[9px] font-bold text-white/60 uppercase tracking-tighter drop-shadow-md">
                                        {new Date(note.created_at).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>
                            <div className="w-10 h-10 flex items-center justify-center opacity-40 group-hover:opacity-100 transition-opacity">
                                <svg viewBox="0 0 24 24" className="w-6 h-6 text-white" fill="none" stroke="currentColor" strokeWidth="3">
                                    <path d="M9 18l6-6-6-6" />
                                </svg>
                            </div>
                        </div>
                    </a>
                ))}
            </div>
        )}
      </div>
    </div>
  )
}
