import assert from "node:assert/strict";
import { test } from "node:test";
import { computeRequestSummary, type RequestSummaryLine } from "./request-summary";

const line = (over: Partial<RequestSummaryLine>): RequestSummaryLine => ({
  id: "x",
  request_group_id: null,
  created_at: "2026-12-10T15:00:00Z",
  status: "unprocessed",
  commission_paid: false,
  employee_full_name: "Alex",
  store_name: "Magasin A",
  ...over,
});

test("compte les demandes et non les appareils", () => {
  const s = computeRequestSummary([
    line({ id: "1", request_group_id: "a", status: "paid", commission_paid: true }),
    line({ id: "2", request_group_id: "a", status: "paid", commission_paid: true }),
    line({ id: "3", status: "label_sent" }),
    line({ id: "4" }),
    line({ id: "5", status: "cancelled" }),
  ]);
  assert.deepEqual(s, { total: 4, completed: 1, inProgress: 2, cancelled: 1, closingRatePercent: 25 });
});

test("une demande payée en partie reste en cours", () => {
  const s = computeRequestSummary([
    line({ id: "1", request_group_id: "a", status: "paid", commission_paid: true }),
    line({ id: "2", request_group_id: "a", status: "label_sent" }),
  ]);
  assert.equal(s.inProgress, 1);
  assert.equal(s.completed, 0);
});

test("suit la période (heure du Québec), le magasin et l'employé", () => {
  const lines = [
    line({ id: "1", created_at: "2026-12-11T04:30:00Z" }), // 10 décembre, 23 h 30
    line({ id: "2", created_at: "2026-12-11T05:30:00Z" }), // 11 décembre, 0 h 30
    line({ id: "3", store_name: "Magasin B" }),
    line({ id: "4", employee_full_name: "Sam" }),
  ];
  assert.equal(computeRequestSummary(lines, { fromDate: "2026-12-11" }).total, 1);
  assert.equal(computeRequestSummary(lines, { toDate: "2026-12-10" }).total, 3);
  assert.equal(computeRequestSummary(lines, { storeName: "Magasin B" }).total, 1);
  assert.equal(computeRequestSummary(lines, { employeeFullName: "Sam" }).total, 1);
});

test("aucune demande donne un taux de zéro", () => {
  assert.equal(computeRequestSummary([]).closingRatePercent, 0);
});
