import { createClient } from '@supabase/supabase-js';
import { config } from '../config';

/**
 * Supabase-Zugang für den Verwaltungsbereich. Wird nur geladen, wenn jemand
 * #/kursleitung öffnet – Teilnehmende laden diesen Code nie.
 * Die Anmeldung bleibt auf dem Gerät gespeichert, bis man sich abmeldet.
 */
export const supabase = createClient(config.supabaseUrl, config.supabasePublishableKey, {
  auth: {
    storageKey: 'mbsr-admin-auth',
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});

/** Eigener Speicher-Host: schneller und zuverlässiger für große Uploads */
export const storageUploadUrl = config.supabaseUrl.replace('.supabase.co', '.storage.supabase.co') + '/storage/v1/upload/resumable';

export const AUDIO_BUCKET = 'audio';
