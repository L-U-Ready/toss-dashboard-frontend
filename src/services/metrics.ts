import { api } from "../api";

export type Metric = { id: number; name: string; value: number };

export async function fetchMetrics() {
  const res = await api.get<Metric[]>("metrics");
  return res.data;
}

