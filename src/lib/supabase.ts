import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://rrgtiucgvqvpatchvnrf.supabase.co";
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJyZ3RpdWNndnF2cGF0Y2h2bnJmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzExMTQyMTcsImV4cCI6MjA4NjY5MDIxN30.QaDwc38FansTCWTVuIhlgGuDtPT-KIO_NgluR_XUQpk";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
