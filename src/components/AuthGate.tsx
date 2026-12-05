import { useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { GraduationCap } from 'lucide-react'
import { supabase, supabaseConfigured } from '../lib/supabase'

type Props = { children: ReactNode }

export function AuthGate({ children }: Props) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [mode, setMode] = useState<'login' | 'signup'>('login')

  useEffect(() => {
    if (!supabase) { setLoading(false); return }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) return
    setBusy(true); setError('')
    const { data, error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (authError) {
      setError(authError.message)
    } else if (data.user) {
      const { data: profile } = await supabase.from('profiles').select('id').eq('id', data.user.id).maybeSingle()
      if (!profile) {
        const { error: profileError } = await supabase.from('profiles').insert({
          id: data.user.id,
          full_name: data.user.user_metadata?.full_name || data.user.email?.split('@')[0] || '',
          email: data.user.email || null,
        })
        if (profileError) setError('Вход выполнен, но профиль не создан. Обратитесь к администратору.')
      }
    }
    setBusy(false)
  }

  async function signUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) return
    setBusy(true); setError('')
    const { data, error: authError } = await supabase.auth.signUp({ email: email.trim(), password, options: { data: { full_name: email.trim().split('@')[0] } } })
    if (authError) setError(authError.message)
    else if (data.session && data.user) {
      const { error: profileError } = await supabase.from('profiles').upsert({ id: data.user.id, full_name: data.user.user_metadata?.full_name || '', email: data.user.email || null })
      if (profileError) setError('Аккаунт создан, но профиль не создан. Обратитесь к администратору.')
    } else {
      setError('Аккаунт создан. Проверьте почту и подтвердите адрес, затем войдите.')
      setMode('login')
    }
    setBusy(false)
  }

  if (!supabaseConfigured || !supabase) return <div className="auth-shell"><div className="auth-setup">
    <div className="auth-brand"><div className="auth-brand-mark"><GraduationCap/></div><div><b>Dnevnik</b><span>School590</span></div></div>
    <h1>Подключение базы данных</h1>
    <p>Добавьте переменные окружения в настройки сборки сайта:</p>
    <code>VITE_SUPABASE_URL=https://toxwajjrvjdnieiheppp.supabase.co</code>
    <code>VITE_SUPABASE_PUBLISHABLE_KEY=ваш_publishable_key</code>
    <p className="auth-note">Публичный ключ предназначен для браузера. Никогда не добавляйте сюда service_role или secret key.</p>
  </div></div>

  if (loading) return <div className="auth-shell"><div className="auth-card">Загрузка...</div></div>

  if (!session) return <div className="auth-shell"><div className="auth-card">
    <div className="auth-brand"><div className="auth-brand-mark"><GraduationCap/></div><div><b>Dnevnik</b><span>School590</span></div></div>
    <h1>{mode === 'login' ? 'С возвращением' : 'Создать аккаунт'}</h1><p>{mode === 'login' ? 'Войдите в электронный школьный дневник.' : 'Зарегистрируйте аккаунт для входа в дневник.'}</p>
    <form className="auth-form" onSubmit={mode === 'login' ? signIn : signUp}>
      <label htmlFor="school-email">Электронная почта</label>
      <input id="school-email" type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/>
      <label htmlFor="school-password">Пароль</label>
      <input id="school-password" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={6} required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Ваш пароль"/>
      {error && <div className="auth-error">{error}</div>}
      <button disabled={busy}>{busy ? 'Подождите...' : mode === 'login' ? 'Войти' : 'Создать аккаунт'}</button>
    </form>
    <button className="auth-switch" type="button" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError('') }}>{mode === 'login' ? 'Создать новый аккаунт' : 'Уже есть аккаунт? Войти'}</button>
    <p className="auth-note">Для доступа к панели администратора аккаунту потребуется назначить роль.</p>
  </div></div>

  return <>{children}</>
}
