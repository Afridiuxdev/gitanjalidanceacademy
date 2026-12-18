"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { api, useApi } from "@/lib/admin-api";
import {
  FEE_STATUSES,
  MODE_LABEL,
  STUDENT_STATUSES,
  type BatchAdmin,
  type ModeUpper,
  type Paged,
  type ProgramAdmin,
  type Student,
  type StudentStatus,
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
  inputCls,
  prettyPhone,
  rupee,
  telHref,
  todayIso,
  waHref,
} from "@/components/admin/ui";

const statusOf = (s: StudentStatus) => STUDENT_STATUSES.find((x) => x.value === s)!;

export default function StudentsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Students />
    </Suspense>
  );
}

function Students() {
  // ?open= (after enrolling a lead) and ?batch= (from the Batches screen)
  const sp = useSearchParams();
  const [status, setStatus] = useState<string>("ACTIVE");
  const [programId, setProgramId] = useState("");
  const [batchId, setBatchId] = useState(() => sp.get("batch") ?? "");
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<number | "new" | null>(() => Number(sp.get("open")) || null);
  useEffect(() => {
    const t = setTimeout(() => setQuery(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);

  const path = useMemo(() => {
    const sp = new URLSearchParams({ size: "200" });
    if (status) sp.set("status", status);
    if (programId) sp.set("programId", programId);
    if (batchId) sp.set("batchId", batchId);
    if (query) sp.set("q", query);
    return `/api/admin/students?${sp}`;
  }, [status, programId, batchId, query]);

  const { data, error, loading, reload } = useApi<Paged<Student>>(path);
  const { data: programs } = useApi<ProgramAdmin[]>("/api/admin/programs");
  const { data: batches } = useApi<BatchAdmin[]>("/api/admin/batches");

  return (
    <>
      <PageHeader
        title="Students"
        description={data ? `${data.total} ${status ? statusOf(status as StudentStatus).label.toLowerCase() : ""} students` : undefined}
        actions={<Button onClick={() => setEditing("new")}>Add student</Button>}
      />

      <div className="mb-4 grid gap-2 sm:grid-cols-4">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone or parent" aria-label="Search students" className={`${inputCls} sm:col-span-1`} />
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status" className={inputCls}>
          <option value="">Any status</option>
          {STUDENT_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <select
          value={programId}
          onChange={(e) => {
            setProgramId(e.target.value);
            setBatchId("");
          }}
          aria-label="Class"
          className={inputCls}
        >
          <option value="">All classes</option>
          {programs?.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <select value={batchId} onChange={(e) => setBatchId(e.target.value)} aria-label="Batch" className={inputCls}>
          <option value="">All batches</option>
          {batches
            ?.filter((b) => !programId || b.programId === programId)
            .map((b) => (
              <option key={b.id} value={b.id}>
                {b.programName}: {b.label}
              </option>
            ))}
        </select>
      </div>

      <ErrorNote>{error}</ErrorNote>
      <Card>
        {loading && !data ? (
          <Loading />
        ) : !data?.items.length ? (
          <Empty>{query || programId || batchId ? "No students match these filters." : "No students yet. Add one, or enrol a lead from the Leads screen."}</Empty>
        ) : (
          <ul className="divide-y divide-zinc-100">
            {data.items.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => setEditing(s.id)}
                  className="grid w-full gap-1 px-4 py-3 text-left hover:bg-zinc-50 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1.4fr)_6rem_5rem] sm:items-center sm:gap-4"
                >
                  <span>
                    <span className="block font-semibold">{s.name}</span>
                    <span className="text-sm text-zinc-600">
                      {prettyPhone(s.phone)}
                      {s.guardianName ? `, parent ${s.guardianName}` : ""}
                    </span>
                  </span>
                  <span className="text-sm text-zinc-700">
                    {s.programName}, {MODE_LABEL[s.mode].toLowerCase()}
                    <span className="block text-zinc-500">{s.batchLabel ?? "No batch assigned"}</span>
                  </span>
                  <span className="text-sm tabular-nums text-zinc-700">{rupee(s.effectiveFee)}/mo</span>
                  <span>
                    <Badge tone={statusOf(s.status).tone}>{statusOf(s.status).label}</Badge>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <StudentEditor
        id={editing}
        programs={programs ?? []}
        batches={batches ?? []}
        onClose={() => setEditing(null)}
        onSaved={() => {
          reload();
          setEditing(null);
        }}
      />
    </>
  );
}

const blank = {
  name: "",
  phone: "",
  guardianName: "",
  ageGroup: "",
  dateOfBirth: "",
  programId: "",
  mode: "ONLINE" as ModeUpper,
  batchId: "",
  joinedOn: todayIso(),
  status: "ACTIVE" as StudentStatus,
  monthlyFee: "",
  notes: "",
};

function StudentEditor({
  id,
  programs,
  batches,
  onClose,
  onSaved,
}: {
  id: number | "new" | null;
  programs: ProgramAdmin[];
  batches: BatchAdmin[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const existing = typeof id === "number";
  const { data: student } = useApi<Student>(existing ? `/api/admin/students/${id}` : null);
  const loaded = existing && student && student.id === id ? student : null;
  const name = loaded?.name ?? "Student";
  return (
    <Modal open={id !== null} onClose={onClose} title={existing ? name : "Add student"} wide>
      {id === "new" ? (
        <StudentForm key="new" student={null} programs={programs} batches={batches} onClose={onClose} onSaved={onSaved} />
      ) : loaded ? (
        <StudentForm key={loaded.id} student={loaded} programs={programs} batches={batches} onClose={onClose} onSaved={onSaved} />
      ) : (
        <Loading />
      )}
    </Modal>
  );
}

function StudentForm({
  student,
  programs,
  batches,
  onClose,
  onSaved,
}: {
  student: Student | null;
  programs: ProgramAdmin[];
  batches: BatchAdmin[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const existing = student !== null;
  const id = student?.id;
  const [f, setF] = useState(() =>
    student
      ? {
          name: student.name,
          phone: student.phone,
          guardianName: student.guardianName ?? "",
          ageGroup: student.ageGroup ?? "",
          dateOfBirth: student.dateOfBirth ?? "",
          programId: student.programId,
          mode: student.mode,
          batchId: student.batchId ? String(student.batchId) : "",
          joinedOn: student.joinedOn,
          status: student.status,
          monthlyFee: student.monthlyFee != null ? String(student.monthlyFee) : "",
          notes: student.notes ?? "",
        }
      : { ...blank, joinedOn: todayIso() },
  );
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const set = (k: keyof typeof blank) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF((prev) => ({ ...prev, [k]: e.target.value, ...(k === "programId" ? { batchId: "" } : {}) }));

  const program = programs.find((p) => p.id === f.programId);
  const programFee = program ? (f.mode === "HOME" ? (program.homeFee ?? program.monthlyFee) : program.monthlyFee) : undefined;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    const body = {
      ...f,
      batchId: f.batchId ? Number(f.batchId) : null,
      monthlyFee: f.monthlyFee ? Number(f.monthlyFee) : null,
      dateOfBirth: f.dateOfBirth || null,
      joinedOn: f.joinedOn || null,
    };
    try {
      if (existing) await api(`/api/admin/students/${id}`, { method: "PUT", body });
      else await api("/api/admin/students", { body });
      onSaved();
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!existing || !confirm(`Delete ${f.name} and their attendance history? To keep the history, set the status to Left instead.`)) return;
    try {
      await api(`/api/admin/students/${id}`, { method: "DELETE" });
      onSaved();
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  const att = student?.attendance30d;

  return (
        <form onSubmit={save} className="space-y-5">
          {existing && student && (
            <div className="flex flex-wrap items-center gap-2">
              <a href={telHref(student.phone)} className="rounded-md bg-maroon px-4 py-2 text-sm font-semibold text-white">
                Call
              </a>
              <a href={waHref(student.phone)} target="_blank" rel="noopener" className="rounded-md bg-[#25D366] px-4 py-2 text-sm font-semibold text-black">
                WhatsApp
              </a>
              {att && (
                <span className="text-sm text-zinc-600">
                  Attendance, last 30 days:{" "}
                  <strong className="text-zinc-900">
                    {att.marked ? `${Math.round((att.present / att.marked) * 100)}% (${att.present} of ${att.marked})` : "not marked yet"}
                  </strong>
                </span>
              )}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Student name">
              <input required value={f.name} onChange={set("name")} className={inputCls} />
            </Field>
            <Field label="Mobile number">
              <input required type="tel" inputMode="numeric" value={f.phone} onChange={set("phone")} placeholder="98765 43210" className={inputCls} />
            </Field>
            <Field label="Parent or guardian name">
              <input value={f.guardianName} onChange={set("guardianName")} className={inputCls} />
            </Field>
            <Field label="Date of birth">
              <input type="date" value={f.dateOfBirth} onChange={set("dateOfBirth")} className={inputCls} />
            </Field>
            <Field label="Class">
              <select required value={f.programId} onChange={set("programId")} className={inputCls}>
                <option value="" disabled>
                  Choose a class
                </option>
                {programs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Classes">
              <select value={f.mode} onChange={set("mode")} className={inputCls}>
                <option value="HOME">At home</option>
                <option value="ONLINE">Online</option>
              </select>
            </Field>
            <Field label="Batch">
              <select value={f.batchId} onChange={set("batchId")} className={inputCls} disabled={!f.programId}>
                <option value="">No batch yet</option>
                {batches
                  .filter((b) => b.programId === f.programId)
                  .map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.label}, {b.enrolled}/{b.capacity}
                    </option>
                  ))}
              </select>
            </Field>
            <Field label="Joined on">
              <input type="date" value={f.joinedOn} onChange={set("joinedOn")} className={inputCls} />
            </Field>
            <Field label="Status">
              <select value={f.status} onChange={set("status")} className={inputCls}>
                {STUDENT_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Monthly fee override" hint={programFee != null ? `${f.mode === "HOME" ? "Home" : "Online"} fee is ${rupee(programFee)}. Leave empty to use it.` : undefined}>
              <input type="number" min={0} inputMode="numeric" value={f.monthlyFee} onChange={set("monthlyFee")} className={inputCls} />
            </Field>
            <Field label="Age group">
              <select value={f.ageGroup} onChange={set("ageGroup")} className={inputCls}>
                <option value="">Not set</option>
                <option>Child (under 13)</option>
                <option>Teen (13 to 17)</option>
                <option>Adult (18+)</option>
              </select>
            </Field>
          </div>
          <Field label="Notes">
            <textarea rows={3} value={f.notes} onChange={set("notes")} className={inputCls} />
          </Field>

          {existing && student?.fees && (
            <div>
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <p className="text-sm font-medium text-zinc-700">Fees</p>
                <Link href="/admin/fees" className="text-xs font-medium text-maroon hover:underline">
                  Open fees
                </Link>
              </div>
              {student.fees.length === 0 ? (
                <p className="text-sm text-zinc-500">No fees yet. Monthly fees appear once you create them on the Fees screen.</p>
              ) : (
                <>
                  {(student.feesOutstanding ?? 0) > 0 && (
                    <p className="mb-2 text-sm font-semibold text-red-700">{rupee(student.feesOutstanding)} outstanding</p>
                  )}
                  <ul className="divide-y divide-zinc-100 rounded-md border border-zinc-200 text-sm">
                    {student.fees.map((fee) => (
                      <li key={fee.id} className="flex items-center justify-between gap-3 px-3 py-2">
                        <span className="min-w-0">
                          <span className="block truncate text-zinc-800">{fee.description}</span>
                          <span className={`text-xs ${fee.overdue ? "font-medium text-red-700" : "text-zinc-500"}`}>
                            {fee.status === "PAID"
                              ? `Paid ${fmtDate(fee.paidAt)}`
                              : fee.status === "DUE"
                                ? `${fee.overdue ? "Overdue since" : "Due"} ${fmtDate(fee.dueOn)}`
                                : FEE_STATUSES.find((x) => x.value === fee.status)?.label}
                          </span>
                        </span>
                        <span className="shrink-0 font-semibold tabular-nums">{rupee(fee.amount)}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}

          {existing && student?.recentAttendance && student.recentAttendance.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-medium text-zinc-700">Recent classes</p>
              <ul className="flex flex-wrap gap-1.5">
                {student.recentAttendance.map((a) => (
                  <li
                    key={a.date}
                    title={`${fmtDate(a.date)}: ${a.present ? "present" : "absent"}`}
                    className={`rounded px-2 py-1 text-xs font-semibold ${a.present ? "bg-emerald-100 text-emerald-900" : "bg-red-100 text-red-800"}`}
                  >
                    {fmtDate(a.date).replace(/ \d{4}$/, "")}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <ErrorNote>{err}</ErrorNote>
          <div className="flex gap-2">
            <Button type="submit" disabled={busy}>
              {busy ? "Saving…" : existing ? "Save changes" : "Add student"}
            </Button>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            {existing && (
              <Button variant="danger" onClick={remove} className="ml-auto">
                Delete
              </Button>
            )}
          </div>
        </form>
  );
}
