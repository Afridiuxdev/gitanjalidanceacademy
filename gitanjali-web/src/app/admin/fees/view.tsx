"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { api, useApi } from "@/lib/admin-api";
import { FEE_STATUSES, PAID_VIA, type Fee, type FeeList, type FeeStatus, type Paged, type PaidVia, type Student } from "@/lib/admin-types";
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
  inputCls,
  prettyPhone,
  rupee,
  todayIso,
  waHref,
} from "@/components/admin/ui";

const statusOf = (s: FeeStatus) => FEE_STATUSES.find((x) => x.value === s)!;
const viaLabel = (v: PaidVia | null) => PAID_VIA.find((x) => x.value === v)?.label ?? "";
const monthLabel = (m: string) =>
  new Date(`${m}-01T00:00:00+05:30`).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

type Tab = "DUE" | "PAID" | "OTHER" | "ALL";
const TABS: { value: Tab; label: string }[] = [
  { value: "DUE", label: "Due" },
  { value: "PAID", label: "Paid" },
  { value: "OTHER", label: "Waived / cancelled" },
  { value: "ALL", label: "All" },
];

type Dialog =
  | { kind: "paid"; fee: Fee }
  | { kind: "link"; fee: Fee; url: string; text: string }
  | { kind: "waive"; fee: Fee }
  | { kind: "charge" }
  | null;

export default function FeesPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Fees />
    </Suspense>
  );
}

function Fees() {
  const thisMonth = todayIso().slice(0, 7);
  const [month, setMonth] = useState(thisMonth);
  const [allMonths, setAllMonths] = useState(false);
  const [tab, setTab] = useState<Tab>("DUE");
  const [dialog, setDialog] = useState<Dialog>(null);
  const [busy, setBusy] = useState<number | "generate" | null>(null);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  const path = `/api/admin/fees?month=${allMonths ? "all" : month}`;
  const { data, error, loading, reload } = useApi<FeeList>(path);

  const items = useMemo(() => {
    const all = data?.items ?? [];
    if (tab === "ALL") return all;
    if (tab === "OTHER") return all.filter((f) => f.status === "WAIVED" || f.status === "CANCELLED");
    return all.filter((f) => f.status === tab);
  }, [data, tab]);
  const hasMonthly = (data?.items ?? []).some((f) => f.kind === "MONTHLY" && f.period === month);

  async function run(id: number | "generate", fn: () => Promise<unknown>, done?: string) {
    setBusy(id);
    setNote(null);
    try {
      await fn();
      if (done) setNote({ ok: true, text: done });
      reload();
    } catch (e) {
      setNote({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(null);
    }
  }

  async function generate() {
    setBusy("generate");
    setNote(null);
    try {
      const r = await api<{ created: number }>(`/api/admin/fees/generate?month=${month}`, { method: "POST" });
      setNote({
        ok: true,
        text: r.created === 0 ? "Every active student already has a fee for this month." : `Created ${r.created} fee${r.created === 1 ? "" : "s"} for ${monthLabel(month)}.`,
      });
      reload();
    } catch (e) {
      setNote({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(null);
    }
  }

  async function sendLink(fee: Fee) {
    setBusy(fee.id);
    setNote(null);
    try {
      const r = await api<{ url: string; whatsappText: string }>(`/api/admin/fees/${fee.id}/link`, { method: "POST" });
      setDialog({ kind: "link", fee, url: r.url, text: r.whatsappText });
      reload();
    } catch (e) {
      setNote({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(null);
    }
  }

  async function checkLink(fee: Fee) {
    setBusy(fee.id);
    setNote(null);
    try {
      const f = await api<Fee>(`/api/admin/fees/${fee.id}/refresh`, { method: "POST" });
      setNote(
        f.status === "PAID"
          ? { ok: true, text: `${fee.studentName} has paid ${rupee(fee.amount)}.` }
          : { ok: true, text: f.linkUrl ? "Not paid yet. The link is still open." : "The link expired. Send a new one." },
      );
      reload();
    } catch (e) {
      setNote({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(null);
    }
  }

  const s = data?.summary;

  return (
    <>
      <PageHeader
        title="Fees"
        description="Monthly fees, admission payments and dues. Record cash and UPI here, or send a Razorpay link."
        actions={
          <Button variant="secondary" onClick={() => setDialog({ kind: "charge" })}>
            Add a charge
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-end gap-3">
        <Field label="Month" className="w-44">
          <input
            type="month"
            value={month}
            disabled={allMonths}
            onChange={(e) => e.target.value && setMonth(e.target.value)}
            className={inputCls}
          />
        </Field>
        <label className="flex items-center gap-2 pb-2 text-sm text-zinc-700">
          <input type="checkbox" checked={allMonths} onChange={(e) => setAllMonths(e.target.checked)} className="size-4 accent-maroon" />
          All months
        </label>
      </div>

      {s && (
        <dl className="mb-4 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-zinc-200 bg-zinc-200 sm:grid-cols-4">
          {[
            { label: "Collected", value: s.paid, tone: "text-emerald-800" },
            { label: "Still due", value: s.due, tone: "text-zinc-900" },
            { label: "Overdue", value: s.overdue, tone: s.overdue > 0 ? "text-red-700" : "text-zinc-900" },
            { label: "Waived", value: s.waived, tone: "text-zinc-600" },
          ].map((x) => (
            <div key={x.label} className="bg-white px-4 py-3">
              <dt className="text-xs font-medium text-zinc-500">{x.label}</dt>
              <dd className={`mt-0.5 text-xl font-bold tabular-nums ${x.tone}`}>{rupee(x.value)}</dd>
            </div>
          ))}
        </dl>
      )}

      {!allMonths && data && !hasMonthly && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-sm text-amber-950">
            {monthLabel(month)} fees are not created yet. This adds one fee for each active student, at their monthly rate.
          </p>
          <Button onClick={generate} disabled={busy === "generate"}>
            {busy === "generate" ? "Creating…" : `Create ${monthLabel(month).split(" ")[0]} fees`}
          </Button>
        </div>
      )}

      {note && (
        <p
          role={note.ok ? "status" : "alert"}
          className={`mb-4 rounded-md border px-3 py-2 text-sm ${note.ok ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-red-200 bg-red-50 text-red-800"}`}
        >
          {note.text}
        </p>
      )}
      <ErrorNote>{error}</ErrorNote>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 px-2 py-2">
          <div role="tablist" className="flex flex-wrap gap-1">
            {TABS.map((t) => {
              const n =
                t.value === "ALL"
                  ? data?.items.length
                  : t.value === "OTHER"
                    ? (s?.count.WAIVED ?? 0) + (s?.count.CANCELLED ?? 0)
                    : s?.count[t.value];
              return (
                <button
                  key={t.value}
                  role="tab"
                  type="button"
                  aria-selected={tab === t.value}
                  onClick={() => setTab(t.value)}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium ${tab === t.value ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-zinc-100"}`}
                >
                  {t.label}
                  {n != null && <span className="ml-1.5 tabular-nums opacity-70">{n}</span>}
                </button>
              );
            })}
          </div>
          {!allMonths && hasMonthly && (
            <Button variant="ghost" onClick={generate} disabled={busy === "generate"} className="text-xs">
              {busy === "generate" ? "Checking…" : "Add fees for new students"}
            </Button>
          )}
        </div>

        {loading && !data ? (
          <Loading />
        ) : items.length === 0 ? (
          <Empty>
            {tab === "DUE" ? "Nothing due. Every fee here is settled." : "No fees in this view."}
          </Empty>
        ) : (
          <ul className="divide-y divide-zinc-100">
            {items.map((f) => (
              <FeeRow
                key={f.id}
                fee={f}
                busy={busy === f.id}
                paymentsEnabled={data?.paymentsEnabled ?? false}
                onPaid={() => setDialog({ kind: "paid", fee: f })}
                onLink={() => sendLink(f)}
                onCheck={() => checkLink(f)}
                onWaive={() => setDialog({ kind: "waive", fee: f })}
                onUndo={() =>
                  run(f.id, () => api(`/api/admin/fees/${f.id}/status`, { body: { status: "DUE" } }), "Moved back to due.")
                }
                onDelete={() => {
                  if (confirm(`Delete "${f.description}" for ${f.studentName}?`)) {
                    run(f.id, () => api(`/api/admin/fees/${f.id}`, { method: "DELETE" }), "Fee deleted.");
                  }
                }}
              />
            ))}
          </ul>
        )}
      </Card>

      <Modal open={dialog?.kind === "paid"} onClose={() => setDialog(null)} title="Record a payment">
        {dialog?.kind === "paid" && (
          <PaidForm
            fee={dialog.fee}
            onDone={() => {
              setNote({ ok: true, text: `${dialog.fee.studentName}'s payment is recorded.` });
              setDialog(null);
              reload();
            }}
          />
        )}
      </Modal>
      <Modal open={dialog?.kind === "link"} onClose={() => setDialog(null)} title="Payment link ready">
        {dialog?.kind === "link" && <LinkPanel fee={dialog.fee} url={dialog.url} text={dialog.text} />}
      </Modal>
      <Modal open={dialog?.kind === "waive"} onClose={() => setDialog(null)} title="Waive, cancel or delete this fee">
        {dialog?.kind === "waive" && (
          <WaiveForm
            fee={dialog.fee}
            onDelete={() => {
              const f = dialog.fee;
              if (confirm(`Delete "${f.description}" for ${f.studentName}? Use this only for a fee created by mistake.`)) {
                setDialog(null);
                run(f.id, () => api(`/api/admin/fees/${f.id}`, { method: "DELETE" }), "Fee deleted.");
              }
            }}
            onDone={(msg) => {
              setNote({ ok: true, text: msg });
              setDialog(null);
              reload();
            }}
          />
        )}
      </Modal>
      <Modal open={dialog?.kind === "charge"} onClose={() => setDialog(null)} title="Add a charge">
        {dialog?.kind === "charge" && (
          <ChargeForm
            onDone={(msg) => {
              setNote({ ok: true, text: msg });
              setDialog(null);
              reload();
            }}
          />
        )}
      </Modal>
    </>
  );
}

function FeeRow({
  fee: f,
  busy,
  paymentsEnabled,
  onPaid,
  onLink,
  onCheck,
  onWaive,
  onUndo,
  onDelete,
}: {
  fee: Fee;
  busy: boolean;
  paymentsEnabled: boolean;
  onPaid: () => void;
  onLink: () => void;
  onCheck: () => void;
  onWaive: () => void;
  onUndo: () => void;
  onDelete: () => void;
}) {
  const st = statusOf(f.status);
  return (
    <li className="grid gap-3 px-4 py-3 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1.3fr)_6.5rem_minmax(0,19rem)] sm:items-center">
      <div className="min-w-0">
        <Link href={`/admin/students?open=${f.studentId}`} className="font-semibold text-zinc-900 hover:text-maroon hover:underline">
          {f.studentName}
        </Link>
        <p className="truncate text-sm text-zinc-500">
          {f.programName}
          {f.phone && <> · {prettyPhone(f.phone)}</>}
        </p>
      </div>
      <div className="min-w-0 text-sm">
        <p className="truncate text-zinc-800">{f.description}</p>
        <p className={f.overdue ? "font-medium text-red-700" : "text-zinc-500"}>
          {f.status === "PAID"
            ? `Paid ${fmtDate(f.paidAt)}${f.paidVia ? `, ${viaLabel(f.paidVia)}` : ""}`
            : f.status === "DUE"
              ? `${f.overdue ? "Overdue since" : "Due"} ${fmtDate(f.dueOn)}`
              : (f.notes ?? st.label)}
        </p>
      </div>
      <div className="flex items-center gap-2 sm:block sm:text-right">
        <p className="font-semibold tabular-nums text-zinc-900">{rupee(f.amount)}</p>
        <Badge tone={f.overdue ? "bg-red-100 text-red-800" : st.tone}>{f.overdue ? "Overdue" : st.label}</Badge>
      </div>
      <div className="flex flex-wrap gap-1.5 sm:justify-end">
        {f.status === "DUE" ? (
          <>
            <Button onClick={onPaid} disabled={busy} className="px-3 py-1.5">
              Mark paid
            </Button>
            {paymentsEnabled &&
              (f.linkUrl ? (
                <>
                  <Button variant="secondary" onClick={onLink} disabled={busy} className="px-3 py-1.5">
                    Resend link
                  </Button>
                  <Button variant="ghost" onClick={onCheck} disabled={busy} className="px-3 py-1.5">
                    {busy ? "Checking…" : "Check payment"}
                  </Button>
                </>
              ) : (
                <Button variant="secondary" onClick={onLink} disabled={busy || !f.phone} className="px-3 py-1.5">
                  {busy ? "Creating…" : "Send link"}
                </Button>
              ))}
            <Button variant="ghost" onClick={onWaive} disabled={busy} className="px-3 py-1.5">
              Waive
            </Button>
          </>
        ) : f.paidVia === "RAZORPAY" ? (
          <span className="px-3 py-1.5 text-xs text-zinc-500" title={f.paymentRef ?? undefined}>
            Ref {f.paymentRef}
          </span>
        ) : (
          <Button variant="ghost" onClick={onUndo} disabled={busy} className="px-3 py-1.5">
            Move back to due
          </Button>
        )}
        {f.status !== "PAID" && f.status !== "DUE" && (
          <Button variant="ghost" onClick={onDelete} disabled={busy} className="px-3 py-1.5 text-red-700 hover:bg-red-50">
            Delete
          </Button>
        )}
      </div>
    </li>
  );
}

function PaidForm({ fee, onDone }: { fee: Fee; onDone: () => void }) {
  const [via, setVia] = useState<PaidVia>("UPI");
  const [ref, setRef] = useState("");
  const [paidOn, setPaidOn] = useState(todayIso());
  const [err, setErr] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    try {
      await api(`/api/admin/fees/${fee.id}/paid`, { body: { via, ref, paidOn } });
      onDone();
    } catch (e) {
      setErr((e as Error).message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-sm text-zinc-600">
        {fee.studentName}: {fee.description}, <strong className="text-zinc-900">{rupee(fee.amount)}</strong>
      </p>
      <fieldset>
        <legend className="mb-1 text-sm font-medium text-zinc-700">Paid by</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {PAID_VIA.filter((v) => v.value !== "RAZORPAY").map((v) => (
            <label
              key={v.value}
              className="cursor-pointer rounded-md border border-zinc-300 px-3 py-2 text-center text-sm font-medium has-[:checked]:border-maroon has-[:checked]:bg-maroon has-[:checked]:text-white"
            >
              <input type="radio" name="via" value={v.value} checked={via === v.value} onChange={() => setVia(v.value)} className="sr-only" />
              {v.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Paid on">
          <input type="date" required max={todayIso()} value={paidOn} onChange={(e) => setPaidOn(e.target.value)} className={inputCls} />
        </Field>
        <Field label="Reference" hint={via === "CASH" ? "Receipt number, if any" : "UPI or bank reference"}>
          <input value={ref} maxLength={80} onChange={(e) => setRef(e.target.value)} className={inputCls} />
        </Field>
      </div>
      <ErrorNote>{err}</ErrorNote>
      <Button type="submit" disabled={saving} className="w-full">
        {saving ? "Saving…" : `Record ${rupee(fee.amount)} paid`}
      </Button>
    </form>
  );
}

function LinkPanel({ fee, url, text }: { fee: Fee; url: string; text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-600">
        Send this Razorpay link to {fee.studentName}. The fee is marked paid on its own once they pay.
      </p>
      <div className="flex gap-2">
        <input readOnly value={url} className={inputCls} onFocus={(e) => e.currentTarget.select()} aria-label="Payment link" />
        <Button
          variant="secondary"
          onClick={async () => {
            await navigator.clipboard.writeText(url);
            setCopied(true);
          }}
        >
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      {fee.phone && (
        <a
          href={waHref(fee.phone, text)}
          target="_blank"
          rel="noopener"
          className="flex w-full items-center justify-center rounded-md bg-[#1f7a4d] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#17603c]"
        >
          Send on WhatsApp to {prettyPhone(fee.phone)}
        </a>
      )}
      <p className="text-xs text-zinc-500">
        If Razorpay webhooks are not set up yet, use “Check payment” on the fee to update it.
      </p>
    </div>
  );
}

function WaiveForm({ fee, onDone, onDelete }: { fee: Fee; onDone: (msg: string) => void; onDelete: () => void }) {
  const [notes, setNotes] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save(status: "WAIVED" | "CANCELLED") {
    setSaving(true);
    setErr(null);
    try {
      await api(`/api/admin/fees/${fee.id}/status`, { body: { status, notes } });
      onDone(status === "WAIVED" ? "Fee waived." : "Fee cancelled.");
    } catch (e) {
      setErr((e as Error).message);
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-600">
        {fee.studentName}: {fee.description}, {rupee(fee.amount)}. Waive it for a concession or scholarship; cancel it if it was
        created by mistake.
      </p>
      <Field label="Reason" hint="Shown on the fee, for your records">
        <input value={notes} maxLength={500} onChange={(e) => setNotes(e.target.value)} className={inputCls} placeholder="e.g. Sibling discount" />
      </Field>
      <ErrorNote>{err}</ErrorNote>
      <div className="grid grid-cols-2 gap-2">
        <Button onClick={() => save("WAIVED")} disabled={saving}>
          Waive fee
        </Button>
        <Button variant="secondary" onClick={() => save("CANCELLED")} disabled={saving}>
          Cancel fee
        </Button>
      </div>
      <button type="button" onClick={onDelete} disabled={saving} className="text-sm font-medium text-red-700 hover:underline">
        Delete it instead
      </button>
    </div>
  );
}

function ChargeForm({ onDone }: { onDone: (msg: string) => void }) {
  const { data: students } = useApi<Paged<Student>>("/api/admin/students?status=ACTIVE&size=200");
  const [studentId, setStudentId] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [dueOn, setDueOn] = useState(todayIso());
  const [err, setErr] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    try {
      await api("/api/admin/fees/other", {
        body: { studentId: Number(studentId), description, amount: Number(amount), dueOn },
      });
      onDone(`Added ${rupee(Number(amount))} for ${description}.`);
    } catch (e) {
      setErr((e as Error).message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-sm text-zinc-600">For one-off charges such as a costume, exam or recital fee.</p>
      <Field label="Student">
        <select required value={studentId} onChange={(e) => setStudentId(e.target.value)} className={inputCls}>
          <option value="" disabled>
            {students ? "Choose a student" : "Loading…"}
          </option>
          {students?.items.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.programName})
            </option>
          ))}
        </select>
      </Field>
      <Field label="What is it for">
        <input required maxLength={160} value={description} onChange={(e) => setDescription(e.target.value)} className={inputCls} placeholder="Annual day costume" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Amount (₹)">
          <input required type="number" min={1} step={1} inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} className={inputCls} />
        </Field>
        <Field label="Due on">
          <input required type="date" value={dueOn} onChange={(e) => setDueOn(e.target.value)} className={inputCls} />
        </Field>
      </div>
      <ErrorNote>{err}</ErrorNote>
      <Button type="submit" disabled={saving} className="w-full">
        {saving ? "Adding…" : "Add charge"}
      </Button>
    </form>
  );
}
