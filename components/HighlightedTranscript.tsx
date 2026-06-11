"use client";

import type { Segment } from "@/lib/highlight";

interface Props {
  text: string;
  segments: Segment[];
  selectedId: string | null;
  onSelectSpan: (id: string) => void;
}

/**
 * Read-only view of the predicted text. Evidence spans are sliced from the
 * original text by character offset (`text.slice(start, end)`) — never
 * located by searching.
 */
export function HighlightedTranscript({ text, segments, selectedId, onSelectSpan }: Props) {
  return (
    <div className="transcript">
      {segments.map((seg) => {
        const slice = text.slice(seg.start, seg.end);
        if (!seg.ownerId) {
          return <span key={`${seg.start}-${seg.end}`}>{slice}</span>;
        }
        const selected = seg.ownerId === selectedId;
        const ownerId = seg.ownerId;
        return (
          <mark
            key={`${seg.start}-${seg.end}`}
            className={`ev ev-${seg.ownerKind}${selected ? " ev-selected" : ""}`}
            data-owner={ownerId}
            role="button"
            tabIndex={0}
            aria-pressed={selected}
            title="Click to select the matching code"
            onClick={() => onSelectSpan(ownerId)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectSpan(ownerId);
              }
            }}
          >
            {slice}
          </mark>
        );
      })}
    </div>
  );
}
