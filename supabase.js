
import { createClient } from
"https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://vttqrbobvplovtvfpvop.supabase.co";

const SUPABASE_KEY = "sb_publishable_jQKZr_-BXqt-M_yW-P_oIw_JkjzHXEj";

export const supabaseClient = createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);
