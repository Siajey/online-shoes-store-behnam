"use client";

import { useCallback, useMemo, useState } from "react";
import { fetchAudit } from "../api";
import { accountingCopy as c } from "../copy";
import { useLoad } from "../use-load";
import { AuditFilters, AuditList, type AuditFilterValues } from "./audit-view";
import { LoadStatus, Pager } from "./pager";

const PAGE_SIZE = 20;

export function AuditContent() {
  const [filters, setFilters] = useState<AuditFilterValues>({});
  const [page, setPage] = useState(1);
  const params = useMemo(() => ({ ...filters, page }), [filters, page]);
  const { state, reload } = useLoad(
    params,
    useCallback(
      (p: typeof params, signal: AbortSignal) => fetchAudit({ ...p, pageSize: PAGE_SIZE }, signal),
      [],
    ),
  );

  return (
    <div className="flex flex-col gap-4">
      <AuditFilters
        values={filters}
        onChange={(next) => {
          setFilters(next);
          setPage(1);
        }}
      />
      <p className="text-fg-muted text-xs">{c.audit.note}</p>
      {state.status !== "ready" ? (
        <LoadStatus state={state} onRetry={reload} />
      ) : (
        <div className="flex flex-col gap-4" aria-busy={state.refreshing}>
          <AuditList entries={state.data.items} />
          <Pager
            page={page}
            pageSize={state.data.pageSize}
            total={state.data.total}
            onPage={setPage}
          />
        </div>
      )}
    </div>
  );
}
