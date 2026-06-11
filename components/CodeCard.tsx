"use client";

import type { PredictedCode } from "@/lib/types";

interface Props {
  id: string;
  kind: "code" | "candidate";
  item: PredictedCode;
  selected: boolean;
  onSelect: (id: string) => void;
}

export function CodeCard({ id, kind, item, selected, onSelect }: Props) {
  const evidences = (item.evidences ?? []).filter((ev) => ev.contextIndex === 0);
  const alternatives = item.alternatives ?? [];

  return (
    <button
      type="button"
      id={`card-${id}`}
      className={`card${selected ? " selected" : ""}`}
      aria-pressed={selected}
      onClick={() => onSelect(id)}
    >
      <span className="card-top">
        <span className="card-code">{item.code}</span>
        {kind === "candidate" && <span className="tag-candidate">Candidate</span>}
        <span className="card-system">{item.system}</span>
      </span>
      <span className="card-display">{item.display}</span>
      {evidences.length > 0 ? (
        <span className="chips">
          {evidences.map((ev, i) => (
            <span key={i} className="chip" title={ev.text}>
              {ev.text}
            </span>
          ))}
        </span>
      ) : (
        <span className="no-evidence">No evidence spans returned</span>
      )}
      {alternatives.length > 0 && (
        <span
          className="card-alternatives"
          title={alternatives.map((a) => `${a.code} — ${a.display}`).join("\n")}
        >
          +{alternatives.length} alternative{alternatives.length > 1 ? "s" : ""} considered
        </span>
      )}
    </button>
  );
}
