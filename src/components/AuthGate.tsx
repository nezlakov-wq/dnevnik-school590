import { useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { GraduationCap } from 'lucide-react'
import { supabase, supabaseConfigured } from '../lib/supabase'

type Props = { children: ReactNode }
type Mode = 'login' | 'signup' | 'forgot' | 'recovery'

export function AuthGate({ children }: Props) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false)
  const [mode, setMode] = useState<Mode>('login')

  // Always return Auth emails to the GitHub Pages app root, not the domain root.
  const authRedirectUrl = () => new URL(import.meta.env.BASE_URL || '/', window.location.origin).toString()

  useEffect(() => {
    if (!supabase) { setLoading(false); return }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession)
      if (event === 'PASSWORD_RECOVERY') {
        setMode('recovery')
        setError('')
        setNotice('Придумайте новый пароль для аккаунта.')
      }
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) return
    setBusy(true); setError(''); setNotice('')
    const { data, error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (authError) setError(authError.message)
    else if (data.user) {
      const { data: profile, error: readError } = await supabase.from('profiles').select('id').eq('id', data.user.id).maybeSingle()
      if (readError) setError('Вход выполнен, но не удалось проверить профиль: ' + readError.message)
      else if (!profile) {
        const { error: profileError } = await supabase.from('profiles').insert({
          id: data.user.id,
          full_name: data.user.user_metadata?.full_name || data.user.email?.split('@')[0] || '',
          email: data.user.email || null,
        })
        if (profileError) setError('Вход выполнен, но профиль не создан: ' + profileError.message)
      }
    }
    setBusy(false)
  }

  async function signUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) return
    if (password.length < 8) { setError('Пароль должен содержать не менее 8 символов.'); return }
    setBusy(true); setError(''); setNotice('')
    const redirectTo = authRedirectUrl()
    const { data, error: authError } = await supabase.auth.signUp({
      email: email.trim(), password,
      options: { data: { full_name: fullName.trim() }, emailRedirectTo: redirectTo },
    })
    if (authError) setError(authError.message)
    else if (data.session && data.user) {
      const { error: profileError } = await supabase.from('profiles').upsert({
        id: data.user.id, full_name: fullName.trim(), email: data.user.email || null,
      })
      if (profileError) setError('Аккаунт создан, но профиль не создан: ' + profileError.message)
    } else {
      setAwaitingConfirmation(true)
      setNotice('Аккаунт создан. Откройте письмо от Dnevnik School590 и подтвердите адрес. Если письма нет, проверьте «Спам» или отправьте его повторно ниже.')
      setMode('login')
    }
    setBusy(false)
  }

  async function sendReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) return
    setBusy(true); setError(''); setNotice('')
    const redirectTo = authRedirectUrl()
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo })
    if (resetError) setError(resetError.message)
    else setNotice('Если аккаунт с таким адресом существует, письмо для смены пароля отправлено. Проверьте входящие и папку «Спам».')
    setBusy(false)
  }

  async function resendConfirmation() {
    if (!supabase) return
    if (!email.trim()) { setError('Сначала укажите электронную почту.'); return }
    setBusy(true); setError(''); setNotice('')
    const { error: resendError } = await supabase.auth.resend({
      type: 'signup', email: email.trim(), options: { emailRedirectTo: authRedirectUrl() },
    })
    if (resendError) setError(resendError.message)
    else setNotice('Запрос на повторное письмо отправлен. Проверьте входящие и папку «Спам».')
    setBusy(false)
  }

  async function updatePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) return
    if (password.length < 8) { setError('Пароль должен содержать не менее 8 символов.'); return }
    if (password !== confirmPassword) { setError('Пароли не совпадают.'); return }
    setBusy(true); setError(''); setNotice('')
    const { error: updateError } = await supabase.auth.updateUser({ password })
    if (updateError) setError(updateError.message)
    else {
      setNotice('Пароль обновлён. Теперь можно пользоваться дневником.')
      setMode('login')
      setPassword(''); setConfirmPassword('')
      await supabase.auth.signOut()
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

  if (mode === 'recovery') return <div className="auth-shell"><div className="auth-card">
    <Brand/><h1>Новый пароль</h1><p>Задайте новый пароль для своего аккаунта.</p>
    <form className="auth-form" onSubmit={updatePassword}>
      <label htmlFor="new-password">Новый пароль</label><input id="new-password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Не менее 8 символов"/>
      <label htmlFor="confirm-password">Повторите пароль</label><input id="confirm-password" type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} placeholder="Повторите пароль"/>
      {error&&<div className="auth-error">{error}</div>}{notice&&<div className="success-banner">{notice}</div>}
      <button disabled={busy}>{busy?'Сохранение...':'Сохранить новый пароль'}</button>
    </form>
  </div></div>

  if (session) return <>{children}</>

  const title = mode==='login'?'С возвращением':mode==='signup'?'Создать аккаунт':'Восстановление пароля'
  return <div className="auth-shell"><div className="auth-card">
    <Brand/><h1>{title}</h1>
    <p>{mode==='login'?'Войдите в электронный школьный дневник.':mode==='signup'?'Создайте личный аккаунт. Роль ученика назначается по умолчанию.':'Укажите почту, и мы отправим ссылку для смены пароля.'}</p>
    <form className="auth-form" onSubmit={mode==='login'?signIn:mode==='signup'?signUp:sendReset}>
      {mode==='signup'&&<><label htmlFor="school-name">ФИО</label><input id="school-name" autoComplete="name" required maxLength={120} value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="Иванов Иван"/></>}
      <label htmlFor="school-email">Электронная почта</label>
      <input id="school-email" type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/>
      {mode!=='forgot'&&<><label htmlFor="school-password">Пароль</label><input id="school-password" type="password" autoComplete={mode==='login'?'current-password':'new-password'} minLength={mode==='signup'?8:6} required value={password} onChange={e=>setPassword(e.target.value)} placeholder={mode==='signup'?'Не менее 8 символов':'Ваш пароль'}/></>}
      {error&&<div className="auth-error">{error}</div>}{notice&&<div className="success-banner">{notice}</div>}
      <button disabled={busy}>{busy?'Подождите...':mode==='login'?'Войти':mode==='signup'?'Создать аккаунт':'Отправить ссылку'}</button>
    </form>
    {mode==='login'&&<button className="auth-switch" type="button" onClick={()=>{setMode('forgot');setError('');setNotice('')}}>Забыли пароль?</button>}
    {mode==='login'&&awaitingConfirmation&&<button className="auth-switch" type="button" disabled={busy} onClick={resendConfirmation}>Отправить письмо подтверждения повторно</button>}
    <button className="auth-switch" type="button" onClick={()=>{setMode(mode==='signup'?'login':'signup');setError('');setNotice('')}}>{mode==='signup'?'Уже есть аккаунт? Войти':mode==='login'?'Создать новый аккаунт':'Вернуться ко входу'}</button>
    <p className="auth-note">Доступ к оценкам и личным данным предоставляется только после входа и назначения в класс.</p>
  </div></div>
}

function Brand(){return <div className="auth-brand"><div className="auth-brand-mark"><GraduationCap/></div><div><b>Dnevnik</b><span>School590</span></div></div>}
