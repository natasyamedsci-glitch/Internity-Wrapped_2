import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

export const supabase = url && key ? createClient(url, key) : null

export async function ensureSession(): Promise<string> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_PUBLISHABLE_KEY di .env.local')
  const { data } = await supabase.auth.getSession()
  if (data.session) return data.session.user.id
  const { data: d, error } = await supabase.auth.signInAnonymously()
  if (error || !d.user) throw error ?? new Error('Gagal masuk sebagai tamu')
  return d.user.id
}

export async function sessionInfo(): Promise<{ id: string; guest: boolean; email?: string } | null> {
  if (!supabase) return null
  const { data } = await supabase.auth.getSession()
  const u = data.session?.user
  return u ? { id: u.id, guest: !!u.is_anonymous, email: u.email ?? undefined } : null
}

export async function signInWithEmail(email: string) {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi')
  const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.href } })
  if (error) throw error
}
export async function signOut() { await supabase?.auth.signOut() }
