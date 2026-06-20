import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://imyjaezlrmbyghipberw.supabase.co";

const supabaseKey = "sb_publishable_kzoMDYWkJUg8MyyKfcHqww_9IVA86av";

export const supabase = createClient(supabaseUrl, supabaseKey);