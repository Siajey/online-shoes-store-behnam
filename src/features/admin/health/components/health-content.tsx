"use client";

import { Button } from "@/components/ui/button";
import { healthCopy as t } from "../copy";
import { useHealth } from "../use-health";
import { HealthView } from "./health-view";

export function HealthContent() {
  const { state, busy, failed, recheck, retry } = useHealth();
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-fg text-xl font-semibold">{t.title}</h1>
        <p className="text-fg-muted mt-1 text-sm">{t.intro}</p>
      </header>
      {state.status === "loading" ? (
        <p role="status" className="text-fg-muted">
          {t.loading}
        </p>
      ) : state.status === "error" ? (
        <div role="alert" className="bg-surface rounded-card flex flex-col items-start gap-3 p-5">
          <p className="text-danger">{state.message}</p>
          <Button variant="outline" size="sm" onClick={retry}>
            {t.retry}
          </Button>
        </div>
      ) : (
        <HealthView report={state.report} busy={busy} failed={failed} onRecheck={recheck} />
      )}
    </div>
  );
}
