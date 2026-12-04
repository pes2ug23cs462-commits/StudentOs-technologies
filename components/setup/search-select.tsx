"use client";

/* A searchable picker: type one to three letters and the matching choices move to the top.
   Arrow keys and Enter work; anything not in the list can still be used as typed
   ("Use “B.Sc Forensics”"), so a missing course never blocks the student. */

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ChevronDownIcon } from "@/components/ui/icons";
import { filterOptions } from "@/lib/courses";
import { cn } from "@/lib/utils";
import { Icon } from "./fields";

export type SearchOption = { name: string; aliases?: string[]; hint?: string };

export function SearchSelect({
  icon,
  value,
  onChange,
  options,
  placeholder,
  invalid,
  allowCustom = true,
  customNote = "Not in the list? Type it and press Enter.",
  label,
}: {
  icon: string;
  value: string;
  onChange: (v: string) => void;
  options: SearchOption[];
  placeholder: string;
  invalid?: boolean;
  allowCustom?: boolean;
  customNote?: string;
  label: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [hi, setHi] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const matches = useMemo(() => filterOptions(options, query), [options, query]);
  const typed = query.trim();
  const exact = matches.some((m) => m.name.toLowerCase() === typed.toLowerCase());
  const custom = allowCustom && typed && !exact ? typed : "";
  const count = matches.length + (custom ? 1 : 0);

  useEffect(() => setHi(0), [query]);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && commit(null);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  });
  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-i="${hi}"]`)?.scrollIntoView({ block: "nearest" });
  }, [hi]);

  /** Pick a choice, or on close keep what was typed if it matches (or is allowed as custom). */
  function commit(v: string | null) {
    setOpen(false);
    if (v != null) onChange(v);
    else if (typed) {
      const m = options.find((o) => o.name.toLowerCase() === typed.toLowerCase());
      if (m) onChange(m.name);
      else if (allowCustom) onChange(typed);
    }
    setQuery("");
  }

  const pickIndex = (i: number) => commit(i < matches.length ? matches[i].name : custom);

  return (
    <div className="relative" ref={box}>
      <Icon name={icon} size={19} className="pointer-events-none absolute top-1/2 left-4 z-[1] -translate-y-1/2 text-white/50" />
      <input
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-label={label}
        aria-invalid={invalid || undefined}
        value={open ? query : value}
        placeholder={open && value ? value : placeholder}
        onFocus={() => {
          setOpen(true);
          setQuery("");
        }}
        onMouseDown={() => {
          if (open) return;
          setOpen(true);
          setQuery("");
        }}
        onChange={(e) => {
          // typing after Escape: start a fresh search instead of adding to the shown value
          const v = e.target.value;
          setQuery(open ? v : v.startsWith(value) ? v.slice(value.length) : v);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            setHi((h) => Math.min(count - 1, h + 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setHi((h) => Math.max(0, h - 1));
          } else if (e.key === "Enter") {
            if (!open) return;
            e.preventDefault();
            if (count) pickIndex(hi);
          } else if (e.key === "Escape") {
            setOpen(false);
            setQuery("");
          } else if (e.key === "Tab" && open) commit(null);
        }}
        className={cn(
          "h-[50px] w-full rounded-xl border bg-white/[0.03] pr-10 pl-12 text-[14.5px] text-white placeholder:text-white/45 outline-none transition focus:border-accent focus:shadow-[0_0_0_3px_rgb(22_163_74/0.12)]",
          invalid ? "border-rose-400" : "border-white/10",
        )}
      />
      <ChevronDownIcon size={17} className={cn("pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-white/60 transition-transform", open && "rotate-180")} />
      {open && (
        <ul id={`${id}-list`} ref={list} role="listbox" className="absolute top-[calc(100%+6px)] right-0 left-0 z-40 max-h-[280px] overflow-y-auto rounded-xl border border-white/12 bg-raised p-1.5 shadow-2xl">
          {matches.map((m, i) => (
            <li
              key={m.name}
              data-i={i}
              role="option"
              aria-selected={m.name === value}
              onMouseDown={(e) => {
                e.preventDefault();
                pickIndex(i);
              }}
              onMouseEnter={() => setHi(i)}
              className={cn("flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-[13.5px]", i === hi ? "bg-white/[0.08] text-white" : "text-white/80", m.name === value && "font-semibold text-white")}
            >
              <span className="truncate">{m.name}</span>
              {m.hint && <span className="shrink-0 text-[11px] text-white/40">{m.hint}</span>}
            </li>
          ))}
          {custom && (
            <li
              data-i={matches.length}
              role="option"
              aria-selected={false}
              onMouseDown={(e) => {
                e.preventDefault();
                pickIndex(matches.length);
              }}
              onMouseEnter={() => setHi(matches.length)}
              className={cn("cursor-pointer rounded-lg border-t border-white/[0.06] px-3 py-2 text-[13px]", hi === matches.length ? "bg-white/[0.08] text-white" : "text-white/70")}
            >
              Use “{custom}” <span className="text-white/40">(Other)</span>
            </li>
          )}
          {!count && <li className="px-3 py-2 text-[12.5px] text-white/45">{allowCustom ? customNote : "No match. Try fewer letters."}</li>}
        </ul>
      )}
    </div>
  );
}

/** Multi-select chips (subjects), with the stream's main subjects suggested first. */
export function ChipPicker({ options, value, onChange }: { options: string[]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button
            key={o}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])}
            className={cn("h-9 rounded-full border px-3.5 text-[13px] transition", on ? "border-accent bg-accent/15 font-medium text-white" : "border-white/12 text-white/70 hover:border-white/25 hover:text-white")}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}
