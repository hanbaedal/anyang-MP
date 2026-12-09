import { requireSupervisor } from "@/lib/auth";
import { t } from "@/lib/i18n";
import { readLocale } from "@/lib/i18n-server";
import { formatActiveDuration, readAnalyticsDashboard } from "@/lib/site-analytics";

export const dynamic = "force-dynamic";

/** AMP-185: 최근 30일 추이 — 계정별 5시리즈 (게스트/관리자/운영자/경영자/슈퍼바이저) */
const TREND_SERIES = [
  { key: "publicPv" as const, labelKey: "supervisor.statsTrendPublic", color: "#1e3a8a" },
  { key: "adminPv" as const, labelKey: "supervisor.statsTrendAdmin", color: "#eab308" },
  { key: "operatorPv" as const, labelKey: "supervisor.statsTrendOperator", color: "#16a34a" },
  { key: "ceoPv" as const, labelKey: "supervisor.statsTrendCeo", color: "#38bdf8" },
  { key: "supervisorPv" as const, labelKey: "supervisor.statsTrendSupervisor", color: "#ef4444" },
];

export async function generateMetadata() {
  const locale = await readLocale();
  return { title: t(locale, "supervisor.stats") };
}

function fmtKst(iso: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" });
}

export default async function SupervisorStatsPage() {
  await requireSupervisor();
  const locale = await readLocale();
  const data = await readAnalyticsDashboard();
  const maxDay = Math.max(
    1,
    ...data.last30Days.map((d) => d.publicPv + d.adminPv + d.operatorPv + d.ceoPv + d.supervisorPv),
  );

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 pb-28">
      <div>
        <h1 className="font-serif text-xl text-primary">{t(locale, "supervisor.stats")}</h1>
        {!data.configured ? (
          <p className="mt-2 text-sm text-amber-800">{t(locale, "supervisor.statsNoMongo")}</p>
        ) : null}
      </div>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs text-muted-foreground">{t(locale, "supervisor.statsPublicUvToday")}</p>
          <p className="mt-1 font-serif text-2xl tabular-nums text-primary">
            {data.totals.publicUvToday.toLocaleString("ko-KR")}
          </p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs text-muted-foreground">{t(locale, "supervisor.statsPublicPvToday")}</p>
          <p className="mt-1 font-serif text-2xl tabular-nums text-primary">
            {data.totals.publicPvToday.toLocaleString("ko-KR")}
          </p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs text-muted-foreground">{t(locale, "supervisor.statsPublicUv7d")}</p>
          <p className="mt-1 font-serif text-2xl tabular-nums text-primary">
            {data.totals.publicUv7d.toLocaleString("ko-KR")}
          </p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs text-muted-foreground">{t(locale, "supervisor.statsPublicUv30d")}</p>
          <p className="mt-1 font-serif text-2xl tabular-nums text-primary">
            {data.totals.publicUv30d.toLocaleString("ko-KR")}
          </p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs text-muted-foreground">{t(locale, "supervisor.statsPublicTotal")}</p>
          <p className="mt-1 font-serif text-2xl tabular-nums text-primary">
            {data.totals.publicPv.toLocaleString("ko-KR")}
          </p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs text-muted-foreground">{t(locale, "supervisor.statsPublicUvAll")}</p>
          <p className="mt-1 font-serif text-2xl tabular-nums text-primary">
            {data.totals.publicUvAll.toLocaleString("ko-KR")}
          </p>
        </div>
      </section>

      <section className="rounded-xl border bg-card p-4">
        <p className="text-xs text-muted-foreground">{t(locale, "supervisor.statsStaffTotal")}</p>
        <p className="mt-1 font-serif text-xl tabular-nums text-primary">
          {data.totals.staffPv.toLocaleString("ko-KR")}
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-medium text-primary">{t(locale, "supervisor.statsTrend")}</h2>
        <p className="text-sm text-muted-foreground">{t(locale, "supervisor.statsTrendHint")}</p>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {TREND_SERIES.map((series) => (
            <li key={series.key} className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: series.color }} />
              {t(locale, series.labelKey)}
            </li>
          ))}
        </ul>
        {data.last30Days.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t(locale, "supervisor.statsEmpty")}</p>
        ) : (
          <ul className="space-y-2">
            {data.last30Days.map((day) => {
              const total = day.publicPv + day.adminPv + day.operatorPv + day.ceoPv + day.supervisorPv;
              const w = Math.round((total / maxDay) * 100);
              return (
                <li key={day.date} className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-2 text-sm">
                  <span className="tabular-nums text-muted-foreground">{day.date.slice(5)}</span>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="flex h-full min-w-0"
                      style={{ width: `${Math.max(w, total > 0 ? 4 : 0)}%` }}
                    >
                      {TREND_SERIES.map((series) => {
                        const value = day[series.key];
                        if (value <= 0) return null;
                        return (
                          <span
                            key={series.key}
                            className="h-full min-w-0"
                            title={`${t(locale, series.labelKey)}: ${value.toLocaleString("ko-KR")}`}
                            style={{
                              backgroundColor: series.color,
                              flex: `${value} 0 0`,
                            }}
                          />
                        );
                      })}
                    </div>
                  </div>
                  <span className="tabular-nums text-right text-xs text-muted-foreground">
                    {day.publicUv} · {day.publicPv}/{day.staffPv}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-medium text-primary">{t(locale, "supervisor.statsTopPaths")}</h2>
        {data.topPaths.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t(locale, "supervisor.statsEmpty")}</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">{t(locale, "supervisor.statsPath")}</th>
                  <th className="px-3 py-2 font-medium text-right">{t(locale, "supervisor.statsViews")}</th>
                </tr>
              </thead>
              <tbody>
                {data.topPaths.map((row) => (
                  <tr key={row.path} className="border-b last:border-b-0">
                    <td className="px-3 py-2 font-mono text-xs">{row.path}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{row.views.toLocaleString("ko-KR")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-medium text-primary">{t(locale, "supervisor.statsPresence")}</h2>
        <p className="text-sm text-muted-foreground">{t(locale, "supervisor.statsPresenceHint")}</p>
        {data.staffPresence.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t(locale, "supervisor.statsEmpty")}</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">계정</th>
                  <th className="px-3 py-2 font-medium">역할</th>
                  <th className="px-3 py-2 font-medium">마지막 로그인</th>
                  <th className="px-3 py-2 font-medium">마지막 활동</th>
                  <th className="px-3 py-2 font-medium text-right">추정 이용</th>
                </tr>
              </thead>
              <tbody>
                {data.staffPresence.map((row) => (
                  <tr key={row.username} className="border-b last:border-b-0">
                    <td className="px-3 py-2">
                      {row.name} ({row.username})
                    </td>
                    <td className="px-3 py-2">{row.role}</td>
                    <td className="px-3 py-2 text-xs tabular-nums">{fmtKst(row.lastLoginAt)}</td>
                    <td className="px-3 py-2 text-xs tabular-nums">{fmtKst(row.lastSeenAt)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{formatActiveDuration(row.activeSeconds)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-medium text-primary">{t(locale, "supervisor.statsLogins")}</h2>
        {data.recentLogins.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t(locale, "supervisor.statsEmpty")}</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">시각</th>
                  <th className="px-3 py-2 font-medium">계정</th>
                  <th className="px-3 py-2 font-medium">역할</th>
                  <th className="px-3 py-2 font-medium">IP</th>
                  <th className="px-3 py-2 font-medium">위치</th>
                </tr>
              </thead>
              <tbody>
                {data.recentLogins.map((row, i) => (
                  <tr key={`${row.at}-${i}`} className="border-b last:border-b-0">
                    <td className="px-3 py-2 text-xs tabular-nums">{fmtKst(row.at)}</td>
                    <td className="px-3 py-2">
                      {row.name} ({row.username})
                    </td>
                    <td className="px-3 py-2">{row.role}</td>
                    <td className="px-3 py-2 font-mono text-xs">{row.ip || "—"}</td>
                    <td className="px-3 py-2 text-xs">{row.place || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
