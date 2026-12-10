"use client";

import { useCallback, useMemo, useState } from "react";
import { fetchSyncDetail, fetchSyncs } from "../api";
import { useLoad } from "../use-load";
import type { ChangeKind } from "../types";
import { LoadStatus, Pager } from "./pager";
import { SyncDetailView, SyncsList } from "./syncs-view";

const PAGE_SIZE = 20;

function SelectedSync({ id }: { id: string }) {
  const [page, setPage] = useState(1);
  const [kind, setKind] = useState<ChangeKind | undefined>();
  const params = useMemo(() => ({ id, page, kind }), [id, page, kind]);
  const { state, reload } = useLoad(
    params,
    useCallback(
      (p: typeof params, signal: AbortSignal) =>
        fetchSyncDetail(p.id, { page: p.page, pageSize: PAGE_SIZE, kind: p.kind }, signal),
      [],
    ),
  );
  if (state.status !== "ready") return <LoadStatus state={state} onRetry={reload} />;
  return (
    <SyncDetailView
      detail={state.data}
      kind={kind}
      onKind={(k) => {
        setKind(k);
        setPage(1);
      }}
      onPage={setPage}
    />
  );
}

export function SyncsContent() {
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const params = useMemo(() => ({ page }), [page]);
  const { state, reload } = useLoad(
    params,
    useCallback(
      (p: typeof params, signal: AbortSignal) =>
        fetchSyncs({ page: p.page, pageSize: PAGE_SIZE }, signal),
      [],
    ),
  );

  if (state.status !== "ready") return <LoadStatus state={state} onRetry={reload} />;
  const { items, total, pageSize } = state.data;
  return (
    <div className="flex flex-col gap-4" aria-busy={state.refreshing}>
      <SyncsList runs={items} selectedId={selectedId} onSelect={setSelectedId} />
      {selectedId && items.some((r) => r.id === selectedId) && (
        <SelectedSync key={selectedId} id={selectedId} />
      )}
      <Pager
        page={page}
        pageSize={pageSize}
        total={total}
        onPage={(p) => {
          setSelectedId(null);
          setPage(p);
        }}
      />
    </div>
  );
}
