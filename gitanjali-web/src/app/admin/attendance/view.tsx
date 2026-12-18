"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { api, useApi } from "@/lib/admin-api";
import { Button, Card, Empty, ErrorNote, Loading, PageHeader, fmtDate, inputCls, todayIso } from "@/components/admin/ui";

type DayBatch = { id: number; programName: string; label: string; timeLabel: string; enrolled: number; marked: boolean };
type Sheet = { batchId: number; label: string; date: string; students: { studentId: number; name: string; present: boolean | null }[] };

export default function AttendancePage() {
  return (
    <Suspense fallback={<Loading />}>
      <Attendance />
    </Suspense>
  );
}

function Attendance() {
  // ?batch= comes from the dashboard's "Today's classes"
  const sp = useSearchParams();
  const [date, setDate] = useState(todayIso());
  const [batchId, setBatchId] = useState<number | null>(() => Number(sp.get("batch")) || null);

  const day = useApi<{ date: string; batches: DayBatch[] }>(`/api/admin/attendance/day?date=${date}`);

  return (
    <>
      <PageHeader title="Attendance" description="Pick a class, tap each student, then save." />
      <div className="mb-5 flex flex-wrap items-end gap-3">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-zinc-700">Date</span>
          <input
            type="date"
            value={date}
            max={todayIso()}
            onChange={(e) => {
              setDate(e.target.value);
              setBatchId(null);
            }}
            className={`${inputCls} w-auto`}
          />
        </label>
        {date !== todayIso() && (
          <Button variant="ghost" onClick={() => setDate(todayIso())}>
            Back to today
          </Button>
        )}
      </div>

      {batchId ? (
        <SheetEditor batchId={batchId} date={date} onBack={() => {
          setBatchId(null);
          day.reload();
        }} />
      ) : (
        <Card title={`Classes on ${fmtDate(date)}`}>
          <ErrorNote>{day.error}</ErrorNote>
          {day.loading && !day.data ? (
            <Loading />
          ) : !day.data?.batches.length ? (
            <Empty>No classes are scheduled on this day.</Empty>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {day.data.batches.map((b) => (
                <li key={b.id}>
                  <button type="button" onClick={() => setBatchId(b.id)} className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left hover:bg-zinc-50">
                    <span>
                      <span className="block font-semibold">{b.programName}</span>
                      <span className="text-sm text-zinc-600">{b.label}</span>
                    </span>
                    <span className={`shrink-0 text-sm font-semibold ${b.marked ? "text-emerald-700" : "text-maroon"}`}>
                      {b.marked ? "Marked" : `Mark ${b.enrolled}`}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </>
  );
}

function SheetEditor({ batchId, date, onBack }: { batchId: number; date: string; onBack: () => void }) {
  const { data, error, loading } = useApi<Sheet>(`/api/admin/attendance?batchId=${batchId}&date=${date}`);
  if (loading || !data) return error ? <ErrorNote>{error}</ErrorNote> : <Loading />;
  return <SheetForm key={`${data.batchId}-${data.date}`} data={data} batchId={batchId} date={date} onBack={onBack} />;
}

function SheetForm({ data, batchId, date, onBack }: { data: Sheet; batchId: number; date: string; onBack: () => void }) {
  const [marks, setMarks] = useState<Record<number, boolean>>(() =>
    Object.fromEntries(data.students.filter((s) => s.present !== null).map((s) => [s.studentId, s.present as boolean])),
  );
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const total = data.students.length;
  const marked = Object.keys(marks).length;
  const present = Object.values(marks).filter(Boolean).length;

  function set(id: number, v: boolean) {
    setMarks((m) => ({ ...m, [id]: v }));
    setSaved(false);
  }

  async function save() {
    setBusy(true);
    setErr(null);
    try {
      await api("/api/admin/attendance", {
        method: "PUT",
        body: { batchId, date, marks: Object.entries(marks).map(([studentId, p]) => ({ studentId: Number(studentId), present: p })) },
      });
      setSaved(true);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card
      title={`${data.label}, ${fmtDate(date)}`}
      action={
        <button type="button" onClick={onBack} className="text-sm font-semibold text-maroon">
          All classes
        </button>
      }
    >
      {total === 0 ? (
        <Empty>No active students in this batch. Assign students to it from the Students screen.</Empty>
      ) : (
        <>
          <div className="flex items-center justify-between gap-3 border-b border-zinc-100 px-4 py-3 text-sm">
            <span className="text-zinc-600">
              {present} present, {marked - present} absent, {total - marked} not marked
            </span>
            <Button variant="secondary" onClick={() => setMarks(Object.fromEntries(data.students.map((s) => [s.studentId, true])))}>
              All present
            </Button>
          </div>
          <ul className="divide-y divide-zinc-100">
            {data.students.map((s) => {
              const v = marks[s.studentId];
              return (
                <li key={s.studentId} className="flex items-center justify-between gap-3 px-4 py-3">
                  <span className="font-medium">{s.name}</span>
                  <span className="flex shrink-0 overflow-hidden rounded-md ring-1 ring-zinc-300" role="group" aria-label={`Attendance for ${s.name}`}>
                    <button
                      type="button"
                      aria-pressed={v === true}
                      onClick={() => set(s.studentId, true)}
                      className={`px-4 py-2.5 text-sm font-semibold ${v === true ? "bg-emerald-600 text-white" : "bg-white text-zinc-700"}`}
                    >
                      Present
                    </button>
                    <button
                      type="button"
                      aria-pressed={v === false}
                      onClick={() => set(s.studentId, false)}
                      className={`border-l border-zinc-300 px-4 py-2.5 text-sm font-semibold ${v === false ? "bg-red-600 text-white" : "bg-white text-zinc-700"}`}
                    >
                      Absent
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="sticky bottom-16 flex items-center gap-3 border-t border-zinc-100 bg-white px-4 py-3 lg:bottom-0">
            <Button onClick={save} disabled={busy || marked === 0} className="flex-1 py-3 sm:flex-none">
              {busy ? "Saving…" : "Save attendance"}
            </Button>
            {saved && <span className="text-sm text-emerald-700" role="status">Saved.</span>}
            <ErrorNote>{err}</ErrorNote>
          </div>
        </>
      )}
    </Card>
  );
}
