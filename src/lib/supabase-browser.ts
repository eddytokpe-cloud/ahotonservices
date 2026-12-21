import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export type SupabaseBrowserConfig = { url: string; anonKey: string }

export function getSupabaseBrowserConfig(): SupabaseBrowserConfig | null {
  const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim()
  const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim()
  if (!url || !anonKey) return null
  return { url, anonKey }
}

let cachedClient: SupabaseClient | null = null
let cachedKey = ''

export function getSupabaseBrowserClient(): SupabaseClient | null {
  const config = getSupabaseBrowserConfig()
  if (!config) return null

  const key = `${config.url}|${config.anonKey}`
  if (!cachedClient || cachedKey !== key) {
    cachedClient = createClient(config.url, config.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
    cachedKey = key
  }
  return cachedClient
}
