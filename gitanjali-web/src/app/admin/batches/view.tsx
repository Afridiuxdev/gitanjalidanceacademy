"use client";

import Link from "next/link";
import { useState } from "react";
import { api, useApi } from "@/lib/admin-api";
import type { BatchAdmin, ProgramAdmin } from "@/lib/admin-types";
import { Badge, Button, Card, Empty, ErrorNote, Field, Loading, Modal, PageHeader, inputCls } from "@/components/admin/ui";

type Form = { programId: string; days: string; timeLabel: string; groupLabel: string; capacity: string; active: boolean };
const blank: Form = { programId: "", days: "", timeLabel: "", groupLabel: "", capacity: "12", active: true };

export default function BatchesPage() {
  const { data: batches, error, loading, reload } = useApi<BatchAdmin[]>("/api/admin/batches");
  const { data: programs } = useApi<ProgramAdmin[]>("/api/admin/programs");
  const [editing, setEditing] = useState<BatchAdmin | "new" | null>(null);
  const [f, setF] = useState<Form>(blank);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function open(b: BatchAdmin | "new") {
    setErr(null);
    setF(
      b === "new"
        ? blank
        : { programId: b.programId, days: b.days, timeLabel: b.timeLabel, groupLabel: b.groupLabel, capacity: String(b.capacity), active: b.active },
    );
    setEditing(b);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    const body = { ...f, capacity: Number(f.capacity) };
    try {
      if (editing === "new") await api("/api/admin/batches", { body });
      else if (editing) await api(`/api/admin/batches/${editing.id}`, { method: "PUT", body });
      setEditing(null);
      reload();
    } catch (e2) {
      setErr((e2 as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!editing || editing === "new" || !confirm("Delete this batch?")) return;
    try {
      await api(`/api/admin/batches/${editing.id}`, { method: "DELETE" });
      setEditing(null);
      reload();
    } catch (e) {
      setErr((e as Error).message);
    }
  }

  const byProgram = (programs ?? []).map((p) => ({ p, list: (batches ?? []).filter((b) => b.programId === p.id) }));

  return (
    <>
      <PageHeader
        title="Batches"
        description="Class timings shown on the website. Seats left = capacity minus active students."
        actions={<Button onClick={() => open("new")}>Add batch</Button>}
      />
      <ErrorNote>{error}</ErrorNote>
      {loading && !batches ? (
        <Loading />
      ) : (
        <div className="space-y-5">
          {byProgram.map(({ p, list }) => (
            <Card key={p.id} title={p.name}>
              {list.length === 0 ? (
                <Empty>No batches for this class yet.</Empty>
              ) : (
                <ul className="divide-y divide-zinc-100">
                  {list.map((b) => (
                    <li key={b.id}>
                      <button
                        type="button"
                        onClick={() => open(b)}
                        className="grid w-full gap-1 px-4 py-3 text-left hover:bg-zinc-50 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_9rem_7.5rem] sm:items-center sm:gap-4"
                      >
                        <span className="font-semibold">
                          {b.days}
                          <span className="block text-sm font-normal text-zinc-600">{b.timeLabel}</span>
                        </span>
                        <span className="text-sm text-zinc-700">{b.groupLabel}</span>
                        <span className="text-sm tabular-nums text-zinc-700">
                          {b.enrolled} / {b.capacity} students
                        </span>
                        <span>
                          {!b.active ? (
                            <Badge tone="bg-zinc-200 text-zinc-700">Hidden</Badge>
                          ) : b.seatsLeft === 0 ? (
                            <Badge tone="bg-red-100 text-red-800">Full</Badge>
                          ) : (
                            <Badge tone="bg-emerald-100 text-emerald-900">{b.seatsLeft} seats left</Badge>
                          )}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? "Add batch" : "Edit batch"}>
        <form onSubmit={save} className="space-y-4">
          <Field label="Class">
            <select required value={f.programId} onChange={(e) => setF({ ...f, programId: e.target.value })} className={inputCls}>
              <option value="" disabled>
                Choose a class
              </option>
              {programs?.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Days" hint='e.g. "Mon, Wed, Fri" or "Mon to Fri"'>
            <input required value={f.days} onChange={(e) => setF({ ...f, days: e.target.value })} className={inputCls} />
          </Field>
          <Field label="Time" hint='e.g. "5:00 to 6:00 pm"'>
            <input required value={f.timeLabel} onChange={(e) => setF({ ...f, timeLabel: e.target.value })} className={inputCls} />
          </Field>
          <Field label="Who it is for" hint='e.g. "Kids 5 to 9"'>
            <input required value={f.groupLabel} onChange={(e) => setF({ ...f, groupLabel: e.target.value })} className={inputCls} />
          </Field>
          <Field label="Capacity">
            <input required type="number" min={1} value={f.capacity} onChange={(e) => setF({ ...f, capacity: e.target.value })} className={inputCls} />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} className="size-4 accent-maroon" />
            Show on the website and in attendance
          </label>
          <ErrorNote>{err}</ErrorNote>
          <div className="flex gap-2">
            <Button type="submit" disabled={busy}>
              {busy ? "Saving…" : "Save batch"}
            </Button>
            {editing !== "new" && editing && (
              <>
                <Link href={`/admin/students?batch=${editing.id}`} className="self-center text-sm text-zinc-600 underline">
                  View students
                </Link>
                <Button variant="danger" onClick={remove} className="ml-auto">
                  Delete
                </Button>
              </>
            )}
          </div>
        </form>
      </Modal>
    </>
  );
}
