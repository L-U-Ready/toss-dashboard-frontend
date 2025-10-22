import { api } from "../api";

export type DashboardLogEntry = Record<string, unknown> | string

export type SummaryResponse = {
  isSuccess: boolean
  code: string
  message: string
  result: {
    period: { from: string; to: string }
    ga: {
      shippedCount: number
    }
    it: {
      total: number
      bySetupStatus: {
        SETUP_WAITING_REGISTERED: number
        SETUP_IN_PROGRESS_REGISTERED: number
        SETUP_DONE_REGISTERED: number
      }
    }
    setup: {
      waitingCount: number
      doneNotIssuedCount: number
    }
    logs: {
      setupWaiting: DashboardLogEntry[]
      setupDone: DashboardLogEntry[]
      gaShipped: DashboardLogEntry[]
      itReceived: DashboardLogEntry[]
    }
  }
}

export type SummaryQuery = {
  from?: string
  to?: string
}

export async function fetchSummary(params: SummaryQuery = {}) {
  const res = await api.get<SummaryResponse>("dashboard/summary", { params })
  return res.data;
}
