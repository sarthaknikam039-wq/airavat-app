import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://rczigueskhwrysjuhjsl.supabase.co";
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJjemlndWVza2h3cnlzanVoanNsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUyNTY1NjksImV4cCI6MjExMDgzMjU2OX0.InH1gXQuuq3mlPS7QQ-2I_2vPKKAMs_wnvjFSggx9nk";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);