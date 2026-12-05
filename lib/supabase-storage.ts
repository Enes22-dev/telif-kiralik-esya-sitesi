import { createClient } from "@supabase/supabase-js";

export const BUCKET = "urun-resimleri";

/**
 * Servis anahtarıyla Supabase istemcisi üretir.
 * service_role anahtarı RLS'i baypas ettiği için bu dosya SADECE sunucuda kullanılmalı;
 * hiçbir client bileşenden import edilmemeli.
 */
export function storageIstemcisi() {
  const url = process.env.SUPABASE_URL;
  const anahtar = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !anahtar) return null;

  return createClient(url, anahtar, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
