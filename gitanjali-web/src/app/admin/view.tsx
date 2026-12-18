"use client";

import Link from "next/link";
import { useApi } from "@/lib/admin-api";
import { LEAD_STATUSES, type LeadStatus } from "@/lib/admin-types";
import { Badge, Card, Empty, ErrorNote, Loading, PageHeader, fmtDate, fmtDateTime, prettyPhone, rupee, telHref } from "@/components/admin/ui";

type Dashboard = {
  today: string;
  newLeads7d: number;
  newLeadsUnhandled: number;
  leadsByStatus: Record<string, number>;
  conversion30d: { leads: number; enrolled: number };
  whatsappClicks7d: number;
  phoneClicks7d: number;
  activeStudents: number;
  leadsBySource30d: { src: string; c: number }[];
  followUpsDue: { id: number; name: string; phone: string; status: LeadStatus; followUpOn: string; programName: string | null }[];
  recentLeads: { id: number; name: string; phone: string; status: LeadStatus; intent: string; createdAt: string; programName: string | null }[];
  todaysBatches: { id: number; programName: string; timeLabel: string; groupLabel: string; enrolled: number }[];
  fees?: {
    collectedThisMonth: number;
    dueThisMonth: number;
    overdueAmount: number;
    overdueStudents: number;
    monthGenerated: boolean;
    onlineAdmissions30d: number;
  };
};

const tone = (s: LeadStatus) => LEAD_STATUSES.find((x) => x.value === s)!;

function Stat({ label, value, note, href }: { label: string; value: string | number; note?: string; href?: string }) {
  const body = (
    <>
      <p className="text-sm text-zinc-600">{label}</p>
      <p className="mt-1 text-3xl font-bold tabular-nums text-zinc-900">{value}</p>
      {note && <p className="mt-1 text-xs text-zinc-500">{note}</p>}
    </>
  );
  const cls = "block rounded-lg border border-zinc-200 bg-white p-4";
  return href ? (
    <Link href={href} className={`${cls} hover:border-maroon/40`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

export default function DashboardPage() {
  const { data: d, error, loading } = useApi<Dashboard>("/api/admin/dashboard");
  if (loading && !d) return <Loading />;
  if (error || !d) return <ErrorNote>{error}</ErrorNote>;

  const conv = d.conversion30d.leads ? Math.round((d.conversion30d.enrolled / d.conversion30d.leads) * 100) : 0;
  const pipelineTotal = LEAD_STATUSES.reduce((n, s) => n + (d.leadsByStatus[s.value] ?? 0), 0);

  return (
    <>
      <PageHeader title="Dashboard" description={fmtDate(d.today)} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Stat label="Waiting for a call" value={d.newLeadsUnhandled} note="Leads still marked New" href="/admin/leads?status=NEW" />
        <Stat label="New leads, 7 days" value={d.newLeads7d} href="/admin/leads" />
        <Stat label="Conversion, 30 days" value={`${conv}%`} note={`${d.conversion30d.enrolled} of ${d.conversion30d.leads} leads enrolled`} />
        <Stat label="WhatsApp taps, 7 days" value={d.whatsappClicks7d} note={`${d.phoneClicks7d} phone taps`} />
        <Stat label="Active students" value={d.activeStudents} href="/admin/students" />
      </div>

      {d.fees && (
        <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-3">
          <Stat
            label="Fees collected this month"
            value={rupee(d.fees.collectedThisMonth)}
            note={d.fees.onlineAdmissions30d ? `${d.fees.onlineAdmissions30d} online admissions in 30 days` : undefined}
            href="/admin/fees"
          />
          <Stat
            label="Still due this month"
            value={rupee(d.fees.dueThisMonth)}
            note={d.fees.monthGenerated ? undefined : "This month's fees are not created yet"}
            href="/admin/fees"
          />
          <Stat
            label="Overdue"
            value={rupee(d.fees.overdueAmount)}
            note={`${d.fees.overdueStudents} student${d.fees.overdueStudents === 1 ? "" : "s"}`}
            href="/admin/fees"
          />
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Card title="Follow-ups due" action={<Link href="/admin/leads" className="text-sm font-semibold text-maroon">All leads</Link>}>
            {d.followUpsDue.length === 0 ? (
              <Empty>No follow-ups due. Set a follow-up date on a lead to see it here.</Empty>
            ) : (
              <ul className="divide-y divide-zinc-100">
                {d.followUpsDue.map((l) => (
                  <li key={l.id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div className="min-w-0">
                      <Link href={`/admin/leads?open=${l.id}`} className="font-semibold hover:text-maroon">
                        {l.name}
                      </Link>
                      <p className="truncate text-sm text-zinc-600">
                        {l.programName ?? "No class chosen"}, due {fmtDate(l.followUpOn)}
                      </p>
                    </div>
                    <a href={telHref(l.phone)} className="shrink-0 text-sm font-semibold text-maroon">
                      {prettyPhone(l.phone)}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Latest leads">
            {d.recentLeads.length === 0 ? (
              <Empty>No leads yet. They appear here as soon as someone books a trial on the website.</Empty>
            ) : (
              <ul className="divide-y divide-zinc-100">
                {d.recentLeads.map((l) => (
                  <li key={l.id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div className="min-w-0">
                      <Link href={`/admin/leads?open=${l.id}`} className="font-semibold hover:text-maroon">
                        {l.name}
                      </Link>
                      <p className="truncate text-sm text-zinc-600">
                        {l.intent === "WHATSAPP" ? "WhatsApp enquiry" : l.intent === "CHOREOGRAPHY"
                          ? "Choreography enquiry"
                          : `${l.intent === "ADMISSION" ? "Wants to enrol" : "Free trial"}, ${l.programName ?? "no class chosen"}`}
                        ,{" "}
                        {fmtDateTime(l.createdAt)}
                      </p>
                    </div>
                    <Badge tone={tone(l.status).tone}>{tone(l.status).label}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Today's classes" action={<Link href="/admin/attendance" className="text-sm font-semibold text-maroon">Mark attendance</Link>}>
            {d.todaysBatches.length === 0 ? (
              <Empty>No classes scheduled today.</Empty>
            ) : (
              <ul className="divide-y divide-zinc-100">
                {d.todaysBatches.map((b) => (
                  <li key={b.id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div>
                      <p className="font-semibold">{b.programName}</p>
                      <p className="text-sm text-zinc-600">
                        {b.timeLabel}, {b.groupLabel}
                      </p>
                    </div>
                    <Link href={`/admin/attendance?batch=${b.id}`} className="text-sm text-zinc-600 hover:text-maroon">
                      {b.enrolled} students
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Lead pipeline">
            <ul className="space-y-2 p-4">
              {LEAD_STATUSES.map((s) => {
                const n = d.leadsByStatus[s.value] ?? 0;
                return (
                  <li key={s.value}>
                    <Link href={`/admin/leads?status=${s.value}`} className="group block">
                      <div className="flex justify-between text-sm">
                        <span className="group-hover:text-maroon">{s.label}</span>
                        <span className="tabular-nums text-zinc-600">{n}</span>
                      </div>
                      <div className="mt-1 h-1.5 rounded-full bg-zinc-100">
                        <div className="h-1.5 rounded-full bg-maroon" style={{ width: pipelineTotal ? `${(n / pipelineTotal) * 100}%` : 0 }} />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card title="Where leads came from, 30 days">
            {d.leadsBySource30d.length === 0 ? (
              <Empty>No leads in the last 30 days.</Empty>
            ) : (
              <ul className="divide-y divide-zinc-100">
                {d.leadsBySource30d.map((s) => (
                  <li key={s.src} className="flex justify-between px-4 py-2.5 text-sm">
                    <span className="capitalize">{s.src}</span>
                    <span className="tabular-nums text-zinc-600">{s.c}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
