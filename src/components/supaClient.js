import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ygmadwloyrgkqxqkvgxx.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlnbWFkd2xveXJna3F4cWt2Z3h4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MTYyMDI1NDQsImV4cCI6MjAzMTc3ODU0NH0.owI1jDpaIuOIahQq_21CGUM3kf1IS_KMMiHrU5rjvCE';

export const supabase = createClient(supabaseUrl, supabaseKey);
