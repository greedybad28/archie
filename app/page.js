'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function AuthPage() {
  const router = useRouter()
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [checkingAuth, setCheckingAuth] = useState(true)

  useEffect(() => {
    const checkUser = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession()
        if (error) {
          setError('Failed to check authentication: ' + error.message)
          setCheckingAuth(false)
          return
        }
        if (session) {
          // You are already logged in, you can click dashboard below
          setCheckingAuth(false)
        } else {
          setCheckingAuth(false)
        }
      } catch (err) {
        setError('An unexpected error occurred.')
        setCheckingAuth(false)
      }
    }
    checkUser()
  }, [router])

  const isLogin = mode === 'login'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setError(error.message)
      } else {
        router.push('/dashboard')
      }
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { name } },
      })
      if (error) {
        setError(error.message)
      } else {
        setMessage('Check your email to confirm your account, then log in.')
      }
    }

    setLoading(false)
  }

  const toggleMode = () => {
    setMode(isLogin ? 'signup' : 'login')
    setError('')
    setMessage('')
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted animate-pulse">Checking authentication...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-6 transition-colors duration-300">
      <div className="bg-card p-10 rounded-[30px] shadow-xl w-full max-w-[400px] border border-border">
        <h1 className="mb-2 text-3xl font-black tracking-tighter text-foreground uppercase">
          {isLogin ? 'Welcome back' : 'Create account'}
        </h1>
        <p className="mb-8 text-sm text-muted font-bold uppercase tracking-tight">
          {isLogin ? 'Log in to continue' : 'Sign up to get started'}
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {!isLogin && (
            <div className="flex flex-col gap-2">
              <label className="text-xs font-black uppercase text-muted">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="YOUR NAME"
                required
                className="w-full bg-secondary py-4 px-6 rounded-[15px] text-foreground font-bold focus:outline-none border-2 border-transparent focus:border-accent/30 transition-all uppercase placeholder:text-muted/50"
              />
            </div>
          )}

          <div className="flex flex-col gap-2">
            <label className="text-xs font-black uppercase text-muted">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="YOU@EXAMPLE.COM"
              required
              className="w-full bg-secondary py-4 px-6 rounded-[15px] text-foreground font-bold focus:outline-none border-2 border-transparent focus:border-accent/30 transition-all uppercase placeholder:text-muted/50"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-black uppercase text-muted">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full bg-secondary py-4 px-6 rounded-[15px] text-foreground font-bold focus:outline-none border-2 border-transparent focus:border-accent/30 transition-all"
            />
          </div>

          {error && <p className="text-red-500 text-xs font-bold uppercase">{error}</p>}
          {message && <p className="text-green-500 text-xs font-bold uppercase">{message}</p>}

          <button 
            type="submit" 
            disabled={loading} 
            className={`w-full py-5 mt-4 rounded-[20px] font-black uppercase tracking-tighter text-lg shadow-lg active:scale-95 transition-all
              ${loading ? 'bg-muted cursor-not-allowed' : 'bg-accent text-accent-foreground hover:opacity-90'}`}
          >
            {loading ? 'Wait...' : isLogin ? 'Log in' : 'Sign up'}
          </button>
        </form>

        <p className="mt-8 text-center text-xs font-bold text-muted uppercase tracking-widest">
          {isLogin ? "No account?" : "Have an account?"}{' '}
          <span
            onClick={toggleMode}
            className="text-accent cursor-pointer hover:underline"
          >
            {isLogin ? 'Sign up' : 'Log in'}
          </span>
        </p>
      </div>
    </div>
  )
}
