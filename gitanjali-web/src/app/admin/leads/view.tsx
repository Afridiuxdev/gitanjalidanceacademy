"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { api, useApi } from "@/lib/admin-api";
import {
  LEAD_STATUSES,
  MODE_LABEL,
  type BatchAdmin,
  type Lead,
  type LeadStatus,
  type ModeUpper,
  type Paged,
  type ProgramAdmin,
} from "@/lib/admin-types";
import {
  Badge,
  Button,
  Card,
  Empty,
  ErrorNote,
  Field,
  Loading,
  Modal,
  PageHeader,
  fmtDate,
  fmtDateTime,
  rupee,
  inputCls,
  prettyPhone,
  telHref,
  todayIso,
  waHref,
} from "@/components/admin/ui";

const statusOf = (s: LeadStatus) => LEAD_STATUSES.find((x) => x.value === s)!;

export default function LeadsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Leads />
    </Suspense>
  );
}

function Leads() {
  // ?status= and ?open= come from dashboard links
  const sp = useSearchParams();
  const [status, setStatusRaw] = useState<string>(() => sp.get("status") ?? "");
  const [style, setStyleRaw] = useState("");
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [openId, setOpenId] = useState<number | null>(() => Number(sp.get("open")) || null);

  const setStatus = (v: string) => {
    setStatusRaw(v);
    setPage(0);
  };
  const setStyle = (v: string) => {
    setStyleRaw(v);
    setPage(0);
  };

  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(q.trim());
      setPage(0);
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const path = useMemo(() => {
    const sp = new URLSearchParams({ page: String(page), size: "25" });
    if (status) sp.set("status", status);
    if (style === "choreography" || style === "whatsapp") sp.set("intent", style.toUpperCase());
    else if (style) sp.set("style", style);
    if (query) sp.set("q", query);
    return `/api/admin/leads?${sp}`;
  }, [status, style, query, page]);

  const { data, error, loading, reload } = useApi<Paged<Lead>>(path);
  const pages = data ? Math.ceil(data.total / data.size) : 0;

  return (
    <>
      <PageHeader title="Leads" description="Trial bookings, admissions, choreography and WhatsApp enquiries from the website." />

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {[{ value: "", label: "All" }, ...LEAD_STATUSES].map((s) => (
          <button
            key={s.value}
            type="button"
            onClick={() => setStatus(s.value)}
            className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-semibold ${
              status === s.value ? "bg-maroon text-white" : "bg-white text-zinc-700 ring-1 ring-zinc-200 hover:bg-zinc-100"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="mb-4 grid gap-2 sm:grid-cols-[1fr_200px]">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or phone" aria-label="Search leads" className={inputCls} />
        <select value={style} onChange={(e) => setStyle(e.target.value)} aria-label="Kind of enquiry" className={inputCls}>
          <option value="">All enquiries</option>
          <option value="classical">Classical classes</option>
          <option value="freestyle">Freestyle classes</option>
          <option value="choreography">Choreography</option>
          <option value="whatsapp">WhatsApp enquiries</option>
        </select>
      </div>

      <ErrorNote>{error}</ErrorNote>
      <Card>
        {loading && !data ? (
          <Loading />
        ) : !data?.items.length ? (
          <Empty>{query || status || style ? "No leads match these filters." : "No leads yet. Website trial bookings will appear here."}</Empty>
        ) : (
          <ul className="divide-y divide-zinc-100">
            {data.items.map((l) => (
              <li key={l.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(l.id)}
                  className="grid w-full gap-1 px-4 py-3 text-left hover:bg-zinc-50 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_7.5rem] sm:items-center sm:gap-4"
                >
                  <span>
                    <span className="block font-semibold">{l.name}</span>
                    <span className="text-sm text-zinc-600">{prettyPhone(l.phone)}</span>
                  </span>
                  <span className="text-sm text-zinc-700">
                    {l.intent === "WHATSAPP" ? "WhatsApp enquiry" : l.intent === "CHOREOGRAPHY"
                      ? `Choreography: ${l.eventType ?? "event"}`
                      : `${l.programName ?? "No class chosen"}${l.mode ? `, ${MODE_LABEL[l.mode].toLowerCase()}` : ""}`}
                    <span className="block text-zinc-500">
                      {l.intent === "WHATSAPP" ? (
                        <span className="line-clamp-2 break-words">{l.batchPref}</span>
                      ) : l.intent === "CHOREOGRAPHY" ? (
                        l.eventDate ? `On ${fmtDate(l.eventDate)}` : "Date not fixed"
                      ) : l.paidAmount ? (
                        <span className="font-semibold text-emerald-800">Paid {rupee(l.paidAmount)} online</span>
                      ) : l.intent === "ADMISSION" ? (
                        "Wants to enrol"
                      ) : (
                        "Free trial"
                      )}
                    </span>
                  </span>
                  <span className="text-sm text-zinc-600">
                    {fmtDateTime(l.createdAt)}
                    {l.followUpOn && <span className="block text-zinc-500">Follow up {fmtDate(l.followUpOn)}</span>}
                  </span>
                  <span>
                    <Badge tone={statusOf(l.status).tone}>{statusOf(l.status).label}</Badge>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {pages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-zinc-600">
            {data!.total} leads, page {page + 1} of {pages}
          </span>
          <div className="flex gap-2">
            <Button variant="secondary" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <Button variant="secondary" disabled={page + 1 >= pages} onClick={() => setPage((p) => p + 1)}>
              Next
            </Button>
          </div>
        </div>
      )}

      <LeadPanel id={openId} onClose={() => setOpenId(null)} onChanged={reload} />
    </>
  );
}

function LeadPanel({ id, onClose, onChanged }: { id: number | null; onClose: () => void; onChanged: () => void }) {
  const { data: lead, error, setData } = useApi<Lead>(id ? `/api/admin/leads/${id}` : null);
  const { data: programs } = useApi<ProgramAdmin[]>(id ? "/api/admin/programs" : null);
  const { data: batches } = useApi<BatchAdmin[]>(id ? "/api/admin/batches" : null);
  const shown = lead && lead.id === id ? lead : null;

  return (
    <Modal open={id !== null} onClose={onClose} title={shown ? shown.name : "Lead"} wide>
      {!shown ? (
        error ? <ErrorNote>{error}</ErrorNote> : <Loading />
      ) : (
        <LeadBody
          // Remount when a different lead (or a saved version) arrives, so the form starts from it.
          key={`${shown.id}-${shown.updatedAt}`}
          shown={shown}
          programs={programs ?? []}
          batches={batches ?? []}
          onSaved={(l) => {
            setData(l);
            onChanged();
          }}
          onDeleted={() => {
            onChanged();
            onClose();
          }}
        />
      )}
    </Modal>
  );
}

function LeadBody({
  shown,
  programs,
  batches,
  onSaved,
  onDeleted,
}: {
  shown: Lead;
  programs: ProgramAdmin[];
  batches: BatchAdmin[];
  onSaved: (l: Lead) => void;
  onDeleted: () => void;
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    status: shown.status,
    followUpOn: shown.followUpOn ?? "",
    notes: shown.notes ?? "",
    programId: shown.programId ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [converting, setConverting] = useState(false);

  async function save() {
    setSaving(true);
    setErr(null);
    try {
      const updated = await api<Lead>(`/api/admin/leads/${shown.id}`, {
        method: "PATCH",
        body: { status: form.status, followUpOn: form.followUpOn || null, notes: form.notes, programId: form.programId },
      });
      onSaved(updated);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!confirm(`Delete the lead for ${shown.name}? This cannot be undone.`)) return;
    try {
      await api(`/api/admin/leads/${shown.id}`, { method: "DELETE" });
      onDeleted();
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  const choreo = shown.intent === "CHOREOGRAPHY";
  const whatsapp = shown.intent === "WHATSAPP";
  const waText = `Hi ${shown.name.split(" ")[0]}, this is Geeta from Gitanjali Dance Academy. Thanks for your interest in ${
    choreo ? "choreography" : (shown.programName ?? "my classes")
  }!`;

  return (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <a href={telHref(shown.phone)} className="rounded-md bg-maroon px-4 py-2 text-sm font-semibold text-white">
              Call {prettyPhone(shown.phone)}
            </a>
            <a href={waHref(shown.phone, waText)} target="_blank" rel="noopener" className="rounded-md bg-[#25D366] px-4 py-2 text-sm font-semibold text-black">
              WhatsApp
            </a>
          </div>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-lg bg-zinc-50 p-4 text-sm sm:grid-cols-3">
            <Info label="Wants">
              {whatsapp ? "WhatsApp enquiry" : choreo ? `Choreography, ${shown.eventType ?? "event"}` : shown.intent === "ADMISSION" ? "To enrol" : "Free trial"}
            </Info>
            {shown.paidAmount != null && shown.paidAmount > 0 && (
              <Info label="Paid online">
                <span className="font-semibold text-emerald-800">{rupee(shown.paidAmount)}</span>, {fmtDateTime(shown.paidAt)}
              </Info>
            )}
            {whatsapp ? (
              <div className="col-span-full break-words">
                <Info label="Message">{shown.batchPref ?? "General enquiry"}</Info>
              </div>
            ) : choreo ? (
              <>
                <Info label="Event date">{shown.eventDate ? fmtDate(shown.eventDate) : "Not fixed"}</Info>
                <Info label="Dancers">{shown.groupSize ?? "Not sure"}</Info>
                <Info label="Where">{shown.eventPlace ?? "Not given"}</Info>
                <Info label="Songs or ideas">{shown.batchPref ?? "None given"}</Info>
              </>
            ) : (
              <>
                <Info label="For">{shown.ageGroup}</Info>
                <Info label="Where">{shown.mode ? MODE_LABEL[shown.mode] : "Not chosen"}</Info>
                {shown.style && <Info label="Style">{shown.style === "CLASSICAL" ? "Classical" : "Freestyle"}</Info>}
                <Info label="Preferred time">{shown.batchPref ?? "Flexible"}</Info>
              </>
            )}
            <Info label="Received">{fmtDateTime(shown.createdAt)}</Info>
            <Info label="Came from">
              {[shown.utmSource, shown.utmMedium, shown.utmCampaign].filter(Boolean).join(" / ") || shown.source}
              {shown.page ? `, ${shown.page}` : ""}
            </Info>
            {shown.submitCount > 1 && <Info label="Submitted">{shown.submitCount} times</Info>}
          </dl>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Status">
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as LeadStatus })} className={inputCls}>
                {LEAD_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </Field>
            {!choreo && (
            <Field label="Class">
              <select value={form.programId} onChange={(e) => setForm({ ...form, programId: e.target.value })} className={inputCls}>
                <option value="">Not chosen</option>
                {programs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </Field>
            )}
            <Field label="Follow up on">
              <input type="date" value={form.followUpOn} onChange={(e) => setForm({ ...form, followUpOn: e.target.value })} className={inputCls} />
            </Field>
          </div>
          <Field label="Notes">
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="e.g. Called, mother will bring her on Saturday"
              className={inputCls}
            />
          </Field>

          <ErrorNote>{err}</ErrorNote>
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={save} disabled={saving}>
              {saving ? "Saving…" : "Save changes"}
            </Button>
            {shown.status !== "ENROLLED" && !choreo && (
              <Button variant="secondary" onClick={() => setConverting((c) => !c)}>
                Enrol as student
              </Button>
            )}
            <Button variant="danger" onClick={remove} className="ml-auto">
              Delete lead
            </Button>
          </div>

          {converting && (
            <ConvertForm
              lead={shown}
              programId={form.programId || shown.programId}
              batches={batches}
              onDone={(studentId) => router.push(`/admin/students?open=${studentId}`)}
            />
          )}
        </div>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-zinc-500">{label}</dt>
      <dd className="font-medium text-zinc-900">{children}</dd>
    </div>
  );
}

function ConvertForm({
  lead,
  programId,
  batches,
  onDone,
}: {
  lead: Lead;
  programId: string | null;
  batches: BatchAdmin[];
  onDone: (studentId: number) => void;
}) {
  const options = batches.filter((b) => b.programId === programId && b.active);
  const [batchId, setBatchId] = useState("");
  const [joinedOn, setJoinedOn] = useState(todayIso());
  const [fee, setFee] = useState("");
  const [guardian, setGuardian] = useState("");
  const [mode, setMode] = useState<ModeUpper>(lead.mode ?? "ONLINE");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!programId) return <ErrorNote>Choose the class for this lead and save before enrolling.</ErrorNote>;
  if (programId !== lead.programId) return <ErrorNote>Save the class change first, then enrol.</ErrorNote>;

  async function submit() {
    setBusy(true);
    setErr(null);
    try {
      const r = await api<{ studentId: number }>(`/api/admin/leads/${lead.id}/convert`, {
        body: { batchId: batchId ? Number(batchId) : null, joinedOn, monthlyFee: fee ? Number(fee) : null, guardianName: guardian, mode },
      });
      onDone(r.studentId);
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4 rounded-lg border border-maroon/30 bg-maroon/[0.03] p-4">
      <h3 className="font-semibold">Enrol {lead.name} in {lead.programName}</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Batch">
          <select value={batchId} onChange={(e) => setBatchId(e.target.value)} className={inputCls}>
            <option value="">Assign later</option>
            {options.map((b) => (
              <option key={b.id} value={b.id}>
                {b.label}, {b.seatsLeft} seats left
              </option>
            ))}
          </select>
        </Field>
        <Field label="Classes">
          <select value={mode} onChange={(e) => setMode(e.target.value as ModeUpper)} className={inputCls}>
            <option value="HOME">At home</option>
            <option value="ONLINE">Online</option>
          </select>
        </Field>
        <Field label="Joined on">
          <input type="date" value={joinedOn} onChange={(e) => setJoinedOn(e.target.value)} className={inputCls} />
        </Field>
        <Field label="Parent or guardian name" hint="For children">
          <input value={guardian} onChange={(e) => setGuardian(e.target.value)} className={inputCls} />
        </Field>
        <Field label="Monthly fee override" hint="Leave empty to use the class fee for home or online">
          <input type="number" min={0} inputMode="numeric" value={fee} onChange={(e) => setFee(e.target.value)} className={inputCls} />
        </Field>
      </div>
      <ErrorNote>{err}</ErrorNote>
      <div className="flex gap-2">
        <Button onClick={submit} disabled={busy}>
          {busy ? "Enrolling…" : "Enrol student"}
        </Button>
        <Link href="/admin/batches" className="self-center text-sm text-zinc-600 underline">
          Manage batches
        </Link>
      </div>
    </div>
  );
}
