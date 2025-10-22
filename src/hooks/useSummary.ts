import { useQuery } from "@tanstack/react-query"
import { fetchSummary, type SummaryResponse } from "../services/summary"

export function useSummary() {
  return useQuery<SummaryResponse>({
    queryKey: ["summary"],
    queryFn: () => fetchSummary(),
    refetchInterval: 30000,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: false,
  })
}
