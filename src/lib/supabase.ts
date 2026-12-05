import { createClient } from '@supabase/supabase-js'

// Publishable keys are intended for browser use. Database access is restricted by RLS.
const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || 'https://toxwajjrvjdnieiheppp.supabase.co'
const publishableKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) || 'sb_publishable_nDfLOWnWUdRd_t8g0fg-6w_-9nziwIo'

export const supabaseConfigured = Boolean(url && publishableKey)
export const supabase = supabaseConfigured
  ? createClient(url, publishableKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null
