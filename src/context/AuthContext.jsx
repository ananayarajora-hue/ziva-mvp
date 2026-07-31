import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { isDemoMode, isSupabaseConfigured, supabase } from '../lib/supabase'

const AuthContext = createContext(null)
const DEMO_SESSION_KEY = 'ziva-demo-session'
const useDemoAuth = isDemoMode || !isSupabaseConfigured

const demoUsers = [
  {
    id: 'demo-manager',
    email: 'manager@ziva.demo',
    password: 'ZivaDemo123!',
    profile: {
      id: 'demo-manager',
      full_name: 'Operations Manager',
      role: 'operations_manager',
      organisation_id: 'org-ziva-desk',
    },
  },
  {
    id: 'demo-reporter',
    email: 'reporter@ziva.demo',
    password: 'ZivaDemo123!',
    profile: {
      id: 'demo-reporter',
      full_name: 'Field Reporter',
      role: 'field_reporter',
      organisation_id: 'org-ziva-team',
    },
  },
]

function readDemoSession() {
  const stored = localStorage.getItem(DEMO_SESSION_KEY)
  if (!stored) return null
  try {
    return JSON.parse(stored)
  } catch {
    return null
  }
}

async function fetchProfile(userId) {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw error
  return data
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    async function loadSession() {
      if (useDemoAuth) {
        const session = readDemoSession() || {
          id: demoUsers[0].id,
          email: demoUsers[0].email,
          profile: demoUsers[0].profile,
        }
        localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session))
        if (mounted) {
          setUser({ id: session.id, email: session.email })
          setProfile(session.profile)
          setLoading(false)
        }
        return
      }

      const { data } = await supabase.auth.getSession()
      const authUser = data.session?.user || null
      const nextProfile = authUser ? await fetchProfile(authUser.id) : null
      if (mounted) {
        setUser(authUser)
        setProfile(nextProfile)
        setLoading(false)
      }
    }

    loadSession()
    if (useDemoAuth) return () => { mounted = false }

    const { data: subscription } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        const authUser = session?.user || null
        setUser(authUser)
        setProfile(authUser ? await fetchProfile(authUser.id) : null)
        setLoading(false)
      },
    )

    return () => {
      mounted = false
      subscription.subscription.unsubscribe()
    }
  }, [])

  async function signIn(email, password) {
    if (useDemoAuth) {
      const demoUser =
        demoUsers.find(
          (candidate) =>
            candidate.email.toLowerCase() === email.toLowerCase() &&
            candidate.password === password,
        ) || demoUsers[0]
      const session = {
        id: demoUser.id,
        email: demoUser.email,
        profile: demoUser.profile,
      }
      localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session))
      setUser({ id: session.id, email: session.email })
      setProfile(session.profile)
      return
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }

  async function signUp({ email, password, fullName }) {
    if (useDemoAuth) {
      const id = `demo-${Date.now()}`
      const session = {
        id,
        email,
        profile: {
          id,
          full_name: fullName,
          role: 'field_reporter',
          organisation_id: 'org-ziva-team',
        },
      }
      localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session))
      setUser({ id: session.id, email })
      setProfile(session.profile)
      return
    }

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    })
    if (error) throw error
  }

  async function signOut() {
    if (useDemoAuth) {
      localStorage.removeItem(DEMO_SESSION_KEY)
      setUser(null)
      setProfile(null)
      return
    }
    await supabase.auth.signOut()
  }

  const value = useMemo(
    () => ({
      user,
      profile,
      loading,
      signIn,
      signUp,
      signOut,
      useDemoAuth,
      isManager: profile?.role === 'operations_manager',
      isPartner: profile?.role === 'partner',
      isFieldReporter: profile?.role === 'field_reporter',
    }),
    [user, profile, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
