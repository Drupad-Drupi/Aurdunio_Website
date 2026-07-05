import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ijctijpvahlaaekednrv.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

// Prevents initialization failure from completely breaking the build process if variables are evaluated during static generation passes
export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey || "dummy-key-for-build-safety"
);