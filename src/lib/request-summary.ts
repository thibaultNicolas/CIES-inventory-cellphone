import {
  normalizeOverallOrderPaymentStatus,
  type OrderPaymentLine,
} from "@/lib/order-status";
import { reportDayEndIso, reportDayStartIso } from "@/lib/report-dates";

export type RequestSummary = {
  total: number;
  completed: number;
  inProgress: number;
  cancelled: number;
  closingRatePercent: number;
};

export type RequestSummaryLine = OrderPaymentLine & {
  id: string;
  request_group_id?: string | null;
  created_at: string;
  employee_full_name?: string | null;
  store_name?: string | null;
};

export type RequestSummaryFilters = {
  fromDate?: string;
  toDate?: string;
  employeeFullName?: string;
  storeName?: string;
};

/**
 * Compte les demandes (et non les appareils), avec le même statut que la liste
 * des commandes : terminées + en cours + annulées = total.
 */
export function computeRequestSummary(
  lines: readonly RequestSummaryLine[],
  filters: RequestSummaryFilters = {},
): RequestSummary {
  const fromMs = filters.fromDate ? Date.parse(reportDayStartIso(filters.fromDate)) : NaN;
  const toMs = filters.toDate ? Date.parse(reportDayEndIso(filters.toDate)) : NaN;

  const linesByRequest = new Map<string, OrderPaymentLine[]>();
  for (const line of lines) {
    const createdMs = Date.parse(line.created_at);
    if (createdMs < fromMs || createdMs > toMs) continue;
    if (filters.employeeFullName && line.employee_full_name !== filters.employeeFullName) continue;
    if (filters.storeName && line.store_name !== filters.storeName) continue;
    const requestId = line.request_group_id ?? line.id;
    const group = linesByRequest.get(requestId) ?? [];
    group.push({ status: line.status, commission_paid: line.commission_paid });
    linesByRequest.set(requestId, group);
  }

  let completed = 0;
  let cancelled = 0;
  for (const group of linesByRequest.values()) {
    const status = normalizeOverallOrderPaymentStatus(group);
    if (status === "paid") completed += 1;
    else if (status === "cancelled") cancelled += 1;
  }

  const total = linesByRequest.size;
  return {
    total,
    completed,
    inProgress: total - completed - cancelled,
    cancelled,
    closingRatePercent: total > 0 ? (completed / total) * 100 : 0,
  };
}
