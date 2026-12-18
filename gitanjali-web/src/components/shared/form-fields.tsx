"use client";

import * as Popover from "@radix-ui/react-popover";
import * as Select from "@radix-ui/react-select";
import { useId, useState } from "react";
import { DayPicker } from "react-day-picker";
import type { Style } from "@/content/site";

type FieldProps = {
  name: string;
  label: string;
  theme: { field: string; label: string };
};

const trigger = "flex cursor-pointer items-center justify-between gap-2 text-left";

export function ChoiceField({
  name, label, theme, options, placeholder, value, onChange, error, style = "classical",
}: FieldProps & {
  options: (string | { id: string; name: string })[];
  placeholder: string;
  error?: string;
  value?: string;
  onChange?: (value: string) => void;
  style?: Style;
}) {
  const id = useId();
  const [selection, setSelection] = useState("");
  const required = value !== undefined;
  const selected = value ?? selection;
  const choices = options.map((item) => typeof item === "string" ? { id: item, name: item } : item);
  // Radix reserves the empty string for its placeholder. Keep optional fields clearable.
  if (!required) choices.unshift({ id: "unset", name: placeholder });
  const classical = style === "classical";

  return (
    <div className="min-w-0">
      <label htmlFor={id} className={theme.label}>{label}</label>
      <input type="hidden" name={name} value={selected} />
      <Select.Root value={selected || (required ? "" : "unset")}
        onValueChange={(next) => (onChange ?? setSelection)(next === "unset" ? "" : next)}>
        <Select.Trigger id={id} aria-required={required} aria-invalid={!!error}
          aria-describedby={error ? id + "-error" : undefined} className={theme.field + " " + trigger}>
          <Select.Value placeholder={placeholder} />
          <Select.Icon className="shrink-0 transition-transform [[aria-expanded=true]_&]:rotate-180">
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m4 7 6 6 6-6" />
            </svg>
          </Select.Icon>
        </Select.Trigger>
        {/* Keep the popup inside the modal dialog's focus and stacking context. */}
        <Select.Content position="popper" sideOffset={5} collisionPadding={12}
          className={"z-50 max-h-[min(18rem,var(--radix-select-content-available-height))] w-[var(--radix-select-trigger-width)] overflow-hidden border shadow-xl " +
            (classical ? "border-gold bg-[#fffaf5] text-ink" : "border-cyan bg-concrete text-chalk")}>
          <Select.Viewport className="p-1">
            {choices.map((option) => (
              <Select.Item key={option.id} value={option.id}
                className={"flex min-h-11 cursor-pointer items-center justify-between gap-1 px-3 py-2 text-base outline-none data-[state=checked]:font-bold " +
                  (classical ? "data-[highlighted]:bg-maroon data-[highlighted]:text-silk" : "data-[highlighted]:bg-cyan data-[highlighted]:text-void")}>
                <Select.ItemText>{option.name}</Select.ItemText>
                <Select.ItemIndicator aria-hidden>✓</Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Root>
      {error && <p id={id + "-error"} role="alert" className="mt-1 text-sm font-semibold">{error}</p>}
    </div>
  );
}

function localDate(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, "0")).join("-");
}

export function DateField({ name, label, theme }: FieldProps) {
  const id = useId();
  const [date, setDate] = useState<Date>();
  const [open, setOpen] = useState(false);
  function choose(day?: Date) {
    setDate(day);
    setOpen(false);
  }

  return (
    <div className="min-w-0">
      <label htmlFor={id} className={theme.label}>{label}</label>
      <input name={name} type="hidden" value={date ? localDate(date) : ""} />
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger id={id} className={theme.field + " " + trigger}>
          {date ? date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Choose a date"}
          <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="text-maroon">
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M7 2v6m10-6v6M3 11h18" />
          </svg>
        </Popover.Trigger>
        <Popover.Content align="start" sideOffset={6} collisionPadding={10} aria-label="Choose an event date"
          className="z-50 max-h-[var(--radix-popover-content-available-height)] w-[min(21rem,calc(100vw-20px))] overflow-auto border border-gold bg-[#fffaf5] p-3 text-ink shadow-xl">
          <DayPicker mode="single" selected={date} defaultMonth={date} onSelect={choose}
            classNames={{
              root: "relative",
              nav: "absolute inset-x-0 top-0 flex justify-between",
              button_previous: "grid size-10 cursor-pointer place-items-center hover:bg-silk",
              button_next: "grid size-10 cursor-pointer place-items-center hover:bg-silk",
              chevron: "fill-maroon",
              month_caption: "flex h-10 items-center justify-center font-rozha text-xl text-maroon",
              month_grid: "w-full table-fixed text-center",
              weekday: "py-2 text-sm font-semibold text-maroon",
              day_button: "size-full min-h-10 cursor-pointer rounded-full hover:bg-gold-soft aria-[selected=true]:bg-maroon",
              today: "font-bold underline decoration-gold decoration-2 underline-offset-4",
              selected: "[&>button]:bg-maroon [&>button]:text-silk [&>button:hover]:bg-maroon",
            }}
          />
          <div className="mt-2 flex justify-between border-t border-gold/50 pt-2 font-semibold text-maroon">
            <button type="button" className="cursor-pointer p-2 hover:underline" onClick={() => choose()}>Clear</button>
            <button type="button" className="cursor-pointer p-2 hover:underline" onClick={() => choose(new Date())}>Today</button>
          </div>
        </Popover.Content>
      </Popover.Root>
    </div>
  );
}
