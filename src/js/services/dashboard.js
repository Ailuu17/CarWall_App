import { supabase } from "../config/supabase.js";

export async function getDashboardMetrics(startDate, endDate) {
  return supabase
    .rpc("get_dashboard_metrics", {
      p_start_date: startDate,
      p_end_date: endDate,
    })
    .single();
}
