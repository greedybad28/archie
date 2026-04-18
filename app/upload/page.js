'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

const steps = ['file', 'course', 'semester', 'subject', 'module', 'uploading', 'success']
const semesters = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8']
const modulesList = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6']

export default function UploadPage() {
  const router = useRouter()
  const fileInputRef = useRef(null)

  const [user, setUser] = useState(null)
  const [checkingAuth, setCheckingAuth] = useState(true)

  // Custom Flow State
  const [currentStep, setCurrentStep] = useState('file')
  const [file, setFile] = useState(null)
  const [course, setCourse] = useState(null) // Stores full course object {id, name}
  const [semester, setSemester] = useState('')
  const [subject, setSubject] = useState(null) // Stores full subject object {id, name}
  const [module, setModule] = useState(null) // Stores full module object {id, name}

  // Data fetching state
  const [courses, setCourses] = useState([])
  const [subjects, setSubjects] = useState([])
  const [modules, setModules] = useState([])
  const [loadingData, setLoadingData] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        router.push('/')
      } else {
        setUser(session.user)
        setCheckingAuth(false)
      }
    }
    checkUser()
  }, [router])

  // Fetch courses when step is 'course'
  useEffect(() => {
    if (currentStep === 'course') {
        const fetchCourses = async () => {
            setLoadingData(true)
            const { data, error } = await supabase.from('courses').select('*')
            if (error) {
                console.error(error)
                setCourses([{ id: 'bca', name: 'BCA' }]) // Fallback
            } else {
                setCourses(data || [])
            }
            setLoadingData(false)
        }
        fetchCourses()
    }
  }, [currentStep])

  // Fetch subjects when course and semester are selected
  useEffect(() => {
    if (currentStep === 'subject' && course && semester) {
        const fetchSubjects = async () => {
            setLoadingData(true)
            const semInt = parseInt(semester.replace('S', ''))
            const { data, error } = await supabase
                .from('subjects')
                .select('*')
                .eq('course_id', course.id)
                .eq('semester', semInt)
            
            if (error) {
                console.error(error)
                setSubjects([])
            } else {
                setSubjects(data || [])
            }
            setLoadingData(false)
        }
        fetchSubjects()
    }
  }, [currentStep, course, semester])

  // Fetch modules when subject is selected
  useEffect(() => {
    if (currentStep === 'module' && subject) {
        const fetchModules = async () => {
            setLoadingData(true)
            const { data, error } = await supabase
                .from('modules')
                .select('*')
                .eq('subject_id', subject.id)
            
            if (error) {
                console.error(error)
            } else {
                setModules(data || [])
            }
            setLoadingData(false)
        }
        fetchModules()
    }
  }, [currentStep, subject])

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile)
      setCurrentStep('course')
      setError('')
    } else {
      setError('Please select a valid PDF file.')
    }
  }

  const triggerFileUpload = () => {
    fileInputRef.current?.click()
  }

  const handleFinalUpload = async (selectedMod) => {
    setCurrentStep('uploading')
    setError('')

    try {
      const filePath = `${user.id}/${Date.now()}-${file.name}`

      const { error: uploadError } = await supabase.storage
        .from('notes-pdfs')
        .upload(filePath, file)

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('notes-pdfs')
        .getPublicUrl(filePath)

      const semInt = parseInt(semester.replace('S', ''))

      const { error: insertError } = await supabase.from('notes').insert([
        {
          title: file.name.replace('.pdf', ''),
          course_id: course.id,
          subject_id: subject.id,
          module_id: selectedMod.id,
          semester: semInt,
          file_url: publicUrl,
          file_name: file.name,
          file_size: file.size,
          uploaded_by: user.id,
        },
      ])

      if (insertError) throw insertError

      setCurrentStep('success')
    } catch (err) {
      console.error(err)
      setError(err.message)
      setCurrentStep('module') // Go back to allow retry
    }
  }

  if (checkingAuth) return null

  return (
    <div className="min-h-screen bg-background font-sans flex flex-col p-8 transition-colors duration-300">

      {/* Header Card */}
      <div className="bg-card rounded-[40px] pt-8 pb-8 flex flex-col items-center shadow-sm mb-10 transition-colors duration-300">
        <h1 className="text-3xl font-black tracking-tighter text-foreground uppercase">
          {currentStep === 'success' ? 'DONE' : currentStep.toUpperCase()}
        </h1>
        {currentStep !== 'file' && currentStep !== 'success' && currentStep !== 'uploading' && (
            <div className="mt-2 text-[10px] font-black uppercase text-accent tracking-widest px-8 text-center line-clamp-1">
                {course?.name} • {semester} {subject ? `• ${subject.name}` : ''}
            </div>
        )}
      </div>

      <div className="flex-1 flex flex-col items-center justify-center max-w-[400px] mx-auto w-full">

        {/* Step 1: File Selection */}
        {currentStep === 'file' && (
          <div
            onClick={triggerFileUpload}
            className="w-full bg-secondary rounded-[40px] p-20 flex flex-col items-center justify-center gap-6 shadow-[0_20px_50px_rgba(0,0,0,0.1)] cursor-pointer active:scale-95 transition-all group border-4 border-transparent hover:border-accent/20"
          >
            <svg viewBox="0 0 24 24" className="w-24 h-24 text-foreground stroke-[2.5] group-hover:text-accent transition-colors" fill="none" stroke="currentColor">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <span className="text-2xl font-black tracking-tighter text-foreground uppercase text-center group-hover:text-accent transition-colors">
              SELECT PDF
            </span>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="application/pdf"
            />
          </div>
        )}

        {/* Step: Course */}
        {currentStep === 'course' && (
          <div className="w-full flex flex-col gap-6">
            {loadingData ? (
                 <div className="w-10 h-10 border-4 border-secondary border-t-accent rounded-full animate-spin mx-auto"></div>
            ) : (
                courses.map((c) => (
                    <button
                        key={c.id}
                        onClick={() => { setCourse(c); setCurrentStep('semester'); }}
                        className="bg-accent text-accent-foreground py-8 rounded-[30px] text-2xl font-black uppercase shadow-[0_12px_0_0_rgba(59,48,209,1)] dark:shadow-[0_12px_0_0_rgba(93,82,255,1)] border-t-2 border-white/20 active:shadow-none active:translate-y-[12px] transition-all"
                    >
                        {c.name}
                    </button>
                ))
            )}
            <button onClick={() => setCurrentStep('file')} className="mt-4 text-muted font-bold uppercase text-xs">← Back to File</button>
          </div>
        )}

        {/* Step: Semester */}
        {currentStep === 'semester' && (
          <div className="w-full grid grid-cols-2 gap-x-4 gap-y-8">
            {semesters.map((s) => (
              <button
                key={s}
                onClick={() => { setSemester(s); setCurrentStep('subject'); }}
                className="bg-accent text-accent-foreground py-6 rounded-[25px] text-xl font-black uppercase shadow-[0_10px_0_0_rgba(59,48,209,1)] dark:shadow-[0_10px_0_0_rgba(93,82,255,1)] border-t border-white/20 active:shadow-none active:translate-y-[10px] transition-all"
              >
                {s}
              </button>
            ))}
            <button onClick={() => setCurrentStep('course')} className="col-span-2 mt-4 text-muted font-bold uppercase text-xs">← Change Course</button>
          </div>
        )}

        {/* Step: Subject */}
        {currentStep === 'subject' && (
          <div className="w-full flex-1 flex flex-col gap-6 overflow-y-auto max-h-[400px] scrollbar-hide py-4">
            {loadingData ? (
                 <div className="w-10 h-10 border-4 border-secondary border-t-accent rounded-full animate-spin mx-auto my-auto"></div>
            ) : subjects.length === 0 ? (
                <div className="text-center py-10 opacity-50 font-black uppercase">No subjects found</div>
            ) : (
                subjects.map((sub) => (
                    <button
                        key={sub.id}
                        onClick={() => { setSubject(sub); setCurrentStep('module'); }}
                        className="bg-accent text-accent-foreground py-5 rounded-[25px] text-lg font-black uppercase shadow-[0_10px_0_0_rgba(59,48,209,1)] dark:shadow-[0_10px_0_0_rgba(93,82,255,1)] border-t border-white/20 active:shadow-none active:translate-y-[10px] transition-all w-full leading-tight"
                    >
                        {sub.name}
                    </button>
                ))
            )}
            <button
              onClick={() => setCurrentStep('semester')}
              className="mt-4 text-muted font-bold uppercase tracking-tight text-xs text-center -order-last"
            >
              ← Change Semester
            </button>
          </div>
        )}

        {/* Step: Module */}
        {currentStep === 'module' && (
          <div className="w-full flex flex-col items-center">
             <div className="w-full flex-1 flex flex-col gap-6 overflow-y-auto max-h-[400px] scrollbar-hide py-4">
              {loadingData ? (
                   <div className="w-10 h-10 border-4 border-secondary border-t-accent rounded-full animate-spin mx-auto my-auto"></div>
              ) : modules.length === 0 ? (
                  <div className="text-center py-10 opacity-50 font-black uppercase">No modules found</div>
              ) : (
                modules.map((m, index) => (
                    <button
                        key={m.id}
                        onClick={() => handleFinalUpload(m)}
                        className="bg-accent text-accent-foreground py-6 rounded-[25px] text-xl font-black uppercase shadow-[0_10px_0_0_rgba(59,48,209,1)] dark:shadow-[0_10px_0_0_rgba(93,82,255,1)] border-t border-white/20 active:shadow-none active:translate-y-[10px] transition-all w-full flex items-center px-8 gap-6"
                    >
                        <span className="text-3xl opacity-40">{(index + 1).toString().padStart(2, '0')}</span>
                        <span className="text-left leading-tight text-lg">
                            {m.name.replace(/^MODULE \d+\s*-\s*/i, '')}
                        </span>
                    </button>
                ))
              )}
            </div>
            <button
              onClick={() => setCurrentStep('subject')}
              className="mt-8 text-muted font-bold uppercase tracking-tight text-xs"
            >
              ← Change Subject
            </button>
          </div>
        )}

        {/* Step: Uploading */}
        {currentStep === 'uploading' && (
          <div className="flex flex-col items-center gap-6">
            <div className="w-16 h-16 border-8 border-secondary border-t-accent rounded-full animate-spin"></div>
            <p className="text-xl font-black uppercase tracking-tighter text-foreground">Uploading...</p>
          </div>
        )}

        {/* Step: Success */}
        {currentStep === 'success' && (
          <div className="flex flex-col items-center gap-8 text-center">
            <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
              <svg viewBox="0 0 24 24" className="w-14 h-14 text-white stroke-[3px]" fill="none" stroke="currentColor">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h2 className="text-3xl font-black uppercase tracking-tighter text-foreground">Success!</h2>
            <Link href="/dashboard" className="w-full">
              <button className="bg-foreground text-background px-10 py-5 rounded-[25px] font-black uppercase shadow-xl active:scale-95 transition-all">
                Back to Dashboard
              </button>
            </Link>
          </div>
        )}

        {error && <p className="mt-6 text-red-600 font-bold uppercase text-xs text-center">{error}</p>}
      </div>

      {/* Footer Navigation */}
      {currentStep !== 'uploading' && currentStep !== 'success' && (
        <div className="mt-auto flex justify-around items-center pt-8">
          <Link href="/dashboard" className="p-2">
            <svg viewBox="0 0 24 24" className="w-10 h-10 text-foreground fill-current opacity-50">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            </svg>
          </Link>
          <div className="p-2 scale-110">
            <svg viewBox="0 0 24 24" className="w-10 h-10 text-foreground fill-none stroke-[2.5]" stroke="currentColor">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
        </div>
      )}
    </div>
  )
}
