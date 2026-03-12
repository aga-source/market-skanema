import { createClient } from "@supabase/supabase-js";

const envSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const envSupabaseKey =
	process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_KEY;

const fallbackSupabaseUrl = "https://oeaqpbweuisjxqxfrlkl.supabase.co";
const fallbackSupabaseKey = "sb_publishable_TzQe221DFClH4I2BFBk1Hg_Afm4ge60";

const supabaseUrl = envSupabaseUrl ?? fallbackSupabaseUrl;
const supabaseKey = envSupabaseKey ?? fallbackSupabaseKey;

if (process.env.NODE_ENV === "development" && (!envSupabaseUrl || !envSupabaseKey)) {
	console.warn(
		"Supabase env is missing. Using fallback project. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local to avoid accidental writes.",
	);
}

if (!supabaseUrl || !supabaseKey) {
	throw new Error(
		"Missing Supabase env. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local",
	);
}

export const supabase = createClient(supabaseUrl, supabaseKey);
