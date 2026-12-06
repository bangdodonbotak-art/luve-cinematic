"use client";

import { useCallback, useRef, type ReactNode } from "react";

// Accessible tabs (WAI-ARIA tabs pattern) — one shared component for
// NotesOrgan and HourFinder. The old tablists were fake ARIA tabs:
// role=tab + aria-selected but no aria-controls, no tabpanel, no arrow
// keys, and Notes switched on hover (an a11y anti-pattern).
// This one: roving tabindex, ArrowLeft/ArrowRight (and Home/End),
// aria-controls + associated tabpanels, activation on Enter/Space/click
// only — never on hover.

export interface TabItem {
  id: string;
  label: string;
}

export default function TabList({
  items,
  active,
  onChange,
  ariaLabel,
  panelId,
  tabClassName,
  renderTab,
  children,
}: {
  items: TabItem[];
  active: string;
  onChange: (id: string) => void;
  ariaLabel: string;
  /** id of the tabpanel element this tablist controls. */
  panelId: string;
  /** Classes for the tab button itself (the pill). */
  tabClassName: (item: TabItem, selected: boolean) => string;
  renderTab: (item: TabItem, selected: boolean) => ReactNode;
  children: ReactNode;
}) {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const focusTab = useCallback((idx: number) => {
    const el = tabRefs.current[idx];
    el?.focus();
  }, []);

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent, idx: number) => {
      const last = items.length - 1;
      let next: number | null = null;
      if (e.key === "ArrowRight") next = idx === last ? 0 : idx + 1;
      else if (e.key === "ArrowLeft") next = idx === 0 ? last : idx - 1;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = last;
      else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onChange(items[idx].id);
        return;
      } else return;
      e.preventDefault();
      if (next !== null) {
        focusTab(next);
        onChange(items[next].id);
      }
    },
    [items, focusTab, onChange],
  );

  return (
    <>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label={ariaLabel}>
        {items.map((item, i) => {
          const selected = item.id === active;
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${item.id}`}
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(item.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={tabClassName(item, selected)}
            >
              {renderTab(item, selected)}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" id={panelId} aria-labelledby={`tab-${active}`}>
        {children}
      </div>
    </>
  );
}
