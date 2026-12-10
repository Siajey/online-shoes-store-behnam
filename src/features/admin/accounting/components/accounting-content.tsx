"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { accountingCopy as c } from "../copy";
import { AuditContent } from "./audit-content";
import { JobsContent } from "./jobs-content";
import { OverviewContent } from "./overview-content";
import { SyncsContent } from "./syncs-content";

export type AccountingTab = keyof typeof c.tabs;
export const TAB_ORDER: readonly AccountingTab[] = ["overview", "syncs", "audit", "jobs"];

/** نوار تب‌ها با الگوی ARIA tabs (ناوبری با کلیک؛ تب فعال با aria-selected). */
export function AccountingTabs({
  active,
  onSelect,
}: {
  active: AccountingTab;
  onSelect: (tab: AccountingTab) => void;
}) {
  return (
    <div role="tablist" aria-label={c.tabsLabel} className="flex gap-1 overflow-x-auto">
      {TAB_ORDER.map((tab) => {
        const selected = tab === active;
        return (
          <button
            key={tab}
            type="button"
            role="tab"
            id={`acc-tab-${tab}`}
            aria-selected={selected}
            aria-controls={`acc-panel-${tab}`}
            onClick={() => onSelect(tab)}
            className={cn(
              "focus-visible:outline-brand rounded-full px-5 py-2.5 text-sm whitespace-nowrap focus-visible:outline-2",
              selected ? "bg-brand text-on-brand" : "text-fg-secondary hover:bg-surface-2",
            )}
          >
            {c.tabs[tab]}
          </button>
        );
      })}
    </div>
  );
}

export function AccountingContent() {
  const [tab, setTab] = useState<AccountingTab>("overview");
  return (
    <section aria-label={c.title} className="flex flex-col gap-6">
      <AccountingTabs active={tab} onSelect={setTab} />
      <div role="tabpanel" id={`acc-panel-${tab}`} aria-labelledby={`acc-tab-${tab}`}>
        {tab === "overview" && <OverviewContent onOpenJobs={() => setTab("jobs")} />}
        {tab === "syncs" && <SyncsContent />}
        {tab === "audit" && <AuditContent />}
        {tab === "jobs" && <JobsContent />}
      </div>
    </section>
  );
}
