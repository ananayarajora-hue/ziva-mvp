import { ArrowRight, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function AuthPage({ mode }) {
  const isSignup = mode === 'signup'
  const navigate = useNavigate()
  const { signIn, signUp, useDemoAuth } = useAuth()
  const [form, setForm] = useState({
    fullName: '',
    email: 'manager@ziva.demo',
    password: 'ZivaDemo123!',
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (isSignup) await signUp(form)
      else await signIn(form.email, form.password)
      navigate('/dashboard')
    } catch (authError) {
      setError(authError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <div className="brand-block auth-brand">
          <div className="brand-mark">Z</div>
          <div>
            <strong>Ziva</strong>
            <span>Disaster coordination</span>
          </div>
        </div>
        <h1>{isSignup ? 'Create account' : 'Sign in'}</h1>
        <form onSubmit={handleSubmit} className="auth-form">
          {isSignup && (
            <label>
              Full name
              <input
                required
                value={form.fullName}
                onChange={(event) =>
                  setForm((current) => ({ ...current, fullName: event.target.value }))
                }
              />
            </label>
          )}
          <label>
            Email
            <input
              type="email"
              required
              value={form.email}
              onChange={(event) =>
                setForm((current) => ({ ...current, email: event.target.value }))
              }
            />
          </label>
          <label>
            Password
            <input
              type="password"
              required
              minLength={8}
              value={form.password}
              onChange={(event) =>
                setForm((current) => ({ ...current, password: event.target.value }))
              }
            />
          </label>
          {error && <p className="form-error">{error}</p>}
          <button className="primary full" disabled={busy}>
            {busy ? 'Working...' : isSignup ? 'Create account' : 'Sign in'}
            <ArrowRight size={18} />
          </button>
        </form>
        <p className="switch-auth">
          {isSignup ? 'Already have access?' : 'Need an account?'}{' '}
          <Link to={isSignup ? '/login' : '/signup'}>
            {isSignup ? 'Sign in' : 'Create one'}
          </Link>
        </p>
      </section>
      <section className="auth-aside">
        <ShieldCheck size={36} />
        <h2>Human-controlled response support</h2>
        <p>
          Reports, routes, stock levels, partner requests, and approvals are all held in
          one shared workspace.
        </p>
        {useDemoAuth && (
          <div className="demo-credentials">
            Demo login: <strong>manager@ziva.demo</strong> / <strong>ZivaDemo123!</strong>
          </div>
        )}
      </section>
    </main>
  )
}
