import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { AccountingStatus, Agent, AuditEntry, Job, SyncDetail, SyncRun } from "../types";
import { AccountingTabs } from "./accounting-content";
import { AuditFilters, AuditList } from "./audit-view";
import { JobFilters, JobsList, type JobsListProps } from "./jobs-view";
import { LoadStatus, Pager } from "./pager";
import { AgentsList, CreateAgentForm, SummaryCards, TokenBox } from "./overview-view";
import { SyncDetailView, SyncsList } from "./syncs-view";

const noop = () => {};

const agent = (over: Partial<Agent> = {}): Agent => ({
  id: "a1",
  name: "کامپیوتر مغازه",
  provider: "dasht",
  status: "online",
  isActive: true,
  lastSeenAt: "2026-12-09T09:59:30.000Z",
  lastIp: "192.168.1.10",
  version: "1.0.0",
  providerReachable: true,
  providerError: null,
  offlineSince: null,
  syncRequestedAt: null,
  createdAt: "2026-12-01T10:00:00.000Z",
  ...over,
});

const run = (over: Partial<SyncRun> = {}): SyncRun => ({
  id: "s1",
  agentId: "a1",
  provider: "dasht",
  trigger: "scheduled",
  status: "completed",
  startedAt: "2026-12-09T09:00:00.000Z",
  lastBatchAt: null,
  finishedAt: "2026-12-09T09:02:00.000Z",
  itemsReceived: 100,
  created: 10,
  updated: 20,
  unchanged: 65,
  overridden: 2,
  rejected: 1,
  deactivated: 2,
  changesStored: 33,
  changesTruncated: false,
  error: null,
  ...over,
});

const job = (over: Partial<Job> = {}): Job => ({
  id: "j1",
  type: "invoice.create",
  status: "needs_attention",
  orderId: "123e4567-e89b-12d3-a456-426614174000",
  attempts: 3,
  maxAttempts: 8,
  nextAttemptAt: "2026-12-09T10:00:00.000Z",
  claimedBy: null,
  claimedUntil: null,
  lastError: "ACCOUNTING_ERROR: Provider rejected the invoice",
  payload: { orderNumber: "A-1" },
  result: null,
  createdAt: "2026-12-09T09:00:00.000Z",
  completedAt: null,
  ...over,
});

describe("SummaryCards", () => {
  const status = (over: Partial<AccountingStatus> = {}): AccountingStatus => ({
    now: "2026-12-09T10:00:00.000Z",
    agents: [
      agent(),
      agent({ id: "a2", status: "offline" }),
      agent({ id: "a3", isActive: false, status: "revoked" }),
    ],
    lastSync: run(),
    lastCompletedSync: run(),
    dataAgeSeconds: 300,
    jobs: { pending: 1, claimed: 0, completed: 4, needs_attention: 2 },
    ...over,
  });
  it("شمارش عامل‌های فعال، قدمت داده و شمارنده‌ی کارها", () => {
    const out = renderToStaticMarkup(<SummaryCards status={status()} onOpenJobs={noop} />);
    expect(out).toContain("۱ آنلاین از ۲ فعال");
    expect(out).toContain("۵ دقیقه پیش");
    expect(out).toContain("نیازمند بررسی: ۲");
    expect(out).toContain("موفق");
  });
  it("بدون همگام‌سازی پیام خالی می‌دهد", () => {
    const out = renderToStaticMarkup(
      <SummaryCards
        status={status({ lastSync: null, lastCompletedSync: null, dataAgeSeconds: null })}
        onOpenJobs={noop}
      />,
    );
    expect(out).toContain("هنوز همگام‌سازی انجام نشده");
    expect(out).toContain("داده‌ای دریافت نشده");
  });
});

describe("AgentsList", () => {
  const props = {
    revokingId: null,
    busyId: null,
    onAskRevoke: noop,
    onCancelRevoke: noop,
    onRevoke: noop,
  };
  it("عامل فعال دکمه‌ی ابطال دارد و عامل ابطال‌شده ندارد", () => {
    const out = renderToStaticMarkup(
      <AgentsList
        {...props}
        agents={[agent(), agent({ id: "a2", name: "قدیمی", status: "revoked", isActive: false })]}
      />,
    );
    expect(out).toContain("کامپیوتر مغازه");
    expect(out.match(/ابطال<\/button>/g)?.length).toBe(1);
    expect(out).toContain("ابطال‌شده");
  });
  it("تأیید ابطال و خطای سرویس حسابداری", () => {
    const out = renderToStaticMarkup(
      <AgentsList
        {...props}
        revokingId="a1"
        agents={[agent({ providerReachable: false, providerError: "Connection timeout" })]}
      />,
    );
    expect(out).toContain("بله، ابطال شود");
    expect(out).toContain("پاسخ نمی‌دهد");
    expect(out).toContain("Connection timeout");
  });
  it("بدون عامل پیام خالی", () => {
    expect(renderToStaticMarkup(<AgentsList {...props} agents={[]} />)).toContain(
      "هنوز عاملی ساخته نشده",
    );
  });
});

describe("CreateAgentForm و TokenBox", () => {
  it("خطاهای فیلد را نشان می‌دهد", () => {
    const out = renderToStaticMarkup(
      <CreateAgentForm
        values={{ name: "", provider: "A" }}
        errors={{ name: "required", provider: "invalid" }}
        pending={false}
        onChange={noop}
        onSubmit={noop}
      />,
    );
    expect(out).toContain("این فیلد الزامی است.");
    expect(out).toContain("با حرف کوچک شروع شود");
  });
  it("کلید فقط با هشدار یک‌بار نمایش و چپ‌به‌راست است", () => {
    const out = renderToStaticMarkup(
      <TokenBox token="key-id.secret" copied={false} onCopy={noop} onDone={noop} />,
    );
    expect(out).toContain("key-id.secret");
    expect(out).toContain("فقط همین یک بار");
    expect(out).toContain('dir="ltr"');
    expect(
      renderToStaticMarkup(<TokenBox token="k" copied onCopy={noop} onDone={noop} />),
    ).toContain("کپی شد");
  });
});

describe("Sync views", () => {
  it("فهرست: وضعیت، نوع، شمارنده‌ی دریافت و خطا", () => {
    const out = renderToStaticMarkup(
      <SyncsList
        selectedId={null}
        onSelect={noop}
        runs={[
          run(),
          run({ id: "s2", status: "running", finishedAt: null, trigger: "manual" }),
          run({ id: "s3", status: "failed", error: "boom" }),
        ]}
      />,
    );
    expect(out).toContain("زمان‌بندی‌شده");
    expect(out).toContain("دستی");
    expect(out).toContain("در حال اجرا");
    expect(out).toContain("boom");
    expect(out).toContain('aria-expanded="false"');
  });
  it("جزئیات: شمارنده‌ها و تغییرهای قبل و بعد", () => {
    const detail: SyncDetail = {
      sync: run(),
      changes: {
        items: [
          {
            externalId: "12345",
            sku: "SKU-12345",
            kind: "updated",
            before: { price: 10000, stock: 5, isActive: true, title: "الف" },
            after: { price: 12000, stock: 8, isActive: true, title: "الف" },
          },
        ],
        total: 1,
        page: 1,
        pageSize: 20,
      },
    };
    const out = renderToStaticMarkup(
      <SyncDetailView detail={detail} kind={undefined} onKind={noop} onPage={noop} />,
    );
    expect(out).toContain("SKU-12345");
    expect(out).toContain("۱۰,۰۰۰  ←  ۱۲,۰۰۰");
    expect(out).toContain("بدون تغییر");
  });
  it("تغییر خالی (پاک‌شده بعد از ۶۰ روز) پیام توضیحی دارد", () => {
    const detail: SyncDetail = {
      sync: run({ changesTruncated: true }),
      changes: { items: [], total: 0, page: 1, pageSize: 20 },
    };
    const out = renderToStaticMarkup(
      <SyncDetailView detail={detail} kind="created" onKind={noop} onPage={noop} />,
    );
    expect(out).toContain("۶۰ روز");
    expect(out).toContain("کوتاه شده");
  });
});

describe("Audit views", () => {
  const entry = (over: Partial<AuditEntry> = {}): AuditEntry => ({
    id: "e1",
    at: "2026-12-09T09:00:00.000Z",
    event: "provider.down",
    level: "warn",
    summary: "dasht stopped answering on Shop PC",
    agentId: "a1",
    ip: "192.168.1.10",
    data: { error: "Connection timeout" },
    ...over,
  });
  it("رویداد، شدت، عامل، IP و داده‌ی JSON", () => {
    const out = renderToStaticMarkup(<AuditList entries={[entry()]} />);
    expect(out).toContain("هشدار");
    expect(out).toContain("سرویس حسابداری پاسخ نمی‌دهد");
    expect(out).toContain("Connection timeout");
    expect(out).toContain("192.168.1.10");
  });
  it("داده‌ی خالی یا null جزئیات نمی‌سازد؛ فهرست خالی پیام می‌دهد", () => {
    expect(
      renderToStaticMarkup(
        <AuditList entries={[entry({ data: null }), entry({ id: "e2", data: {} })]} />,
      ),
    ).not.toContain("<details");
    expect(renderToStaticMarkup(<AuditList entries={[]} />)).toContain("رویدادی ثبت نشده");
  });
  it("فیلترها شدت و رویداد را دارند", () => {
    const out = renderToStaticMarkup(<AuditFilters values={{ level: "error" }} onChange={noop} />);
    expect(out).toContain("خطا");
    expect(out).toContain("عامل ساخته شد");
  });
});

describe("Jobs views", () => {
  const props: JobsListProps = {
    jobs: [job()],
    busyId: null,
    resolvingId: null,
    note: "",
    onRetry: noop,
    onAskResolve: noop,
    onCancelResolve: noop,
    onNote: noop,
    onResolve: noop,
  };
  it("کار نیازمند بررسی: تلاش دوباره، حل دستی، سفارش و خطا", () => {
    const out = renderToStaticMarkup(<JobsList {...props} />);
    expect(out).toContain("ثبت فاکتور");
    expect(out).toContain("تلاش ۳ از ۸");
    expect(out).toContain("تلاش دوباره");
    expect(out).toContain("حل دستی");
    expect(out).toContain('href="/admin/orders/123e4567-e89b-12d3-a456-426614174000"');
    expect(out).toContain("Provider rejected the invoice");
    expect(out).toContain("orderNumber");
  });
  it("کار تمام‌شده دکمه ندارد و حل دستی نشان می‌دهد", () => {
    const out = renderToStaticMarkup(
      <JobsList
        {...props}
        jobs={[
          job({
            status: "completed",
            lastError: null,
            completedAt: "2026-12-09T10:00:00.000Z",
            result: { resolvedManually: true, note: "ok" },
          }),
        ]}
      />,
    );
    expect(out).not.toContain("تلاش دوباره");
    expect(out).toContain("حل دستی");
  });
  it("فرم حل دستی یادداشت اجباری با خطا", () => {
    const out = renderToStaticMarkup(
      <JobsList {...props} resolvingId="j1" noteError="نوشتن یادداشت الزامی است." />,
    );
    expect(out).toContain("کار را دستی حل کردید؟");
    expect(out).toContain("نوشتن یادداشت الزامی است.");
    expect(out).toContain("ثبت حل دستی");
  });
  it("فیلتر سفارش خطا می‌گیرد", () => {
    const out = renderToStaticMarkup(
      <JobFilters
        values={{ orderId: "abc" }}
        orderIdError="شناسه‌ی سفارش باید یک UUID معتبر باشد."
        onChange={noop}
      />,
    );
    expect(out).toContain("UUID");
    expect(out).toContain("نیازمند بررسی");
  });
});

describe("Pager و LoadStatus و تب‌ها", () => {
  it("صفحه‌بندی فقط وقتی بیش از یک صفحه است", () => {
    expect(
      renderToStaticMarkup(<Pager page={1} pageSize={20} total={5} onPage={noop} />),
    ).not.toContain("بعدی");
    const out = renderToStaticMarkup(<Pager page={1} pageSize={20} total={45} onPage={noop} />);
    expect(out).toContain("صفحه‌ی ۱ از ۳");
    expect(out).toContain("disabled");
  });
  it("بارگذاری و خطا", () => {
    expect(
      renderToStaticMarkup(<LoadStatus state={{ status: "loading" }} onRetry={noop} />),
    ).toContain("در حال بارگذاری");
    const err = renderToStaticMarkup(
      <LoadStatus state={{ status: "error", message: "قطع" }} onRetry={noop} />,
    );
    expect(err).toContain('role="alert"');
    expect(err).toContain("تلاش دوباره");
  });
  it("چهار تب با تب فعال", () => {
    const out = renderToStaticMarkup(<AccountingTabs active="syncs" onSelect={noop} />);
    expect(out.match(/role="tab"/g)?.length).toBe(4);
    expect(out).toMatch(/id="acc-tab-syncs"[^>]*aria-selected="true"/);
    expect(out).not.toMatch(/class="[^"]*(\s|")(ml|mr|pl|pr|left|right)-/);
  });
});
