import type { PredictedCode } from "./types";

/** One predicted/candidate code with a stable id for cross-pane linking. */
export interface HighlightItem {
  id: string;
  kind: "code" | "candidate";
  item: PredictedCode;
}

/**
 * A contiguous slice of the input text. `ownerId` is null for plain text;
 * otherwise it points at the HighlightItem whose evidence covers the slice.
 */
export interface Segment {
  start: number;
  end: number;
  ownerId: string | null;
  ownerKind: "code" | "candidate" | null;
}

export function buildHighlightItems(
  codes: PredictedCode[],
  candidates: PredictedCode[],
): HighlightItem[] {
  return [
    ...codes.map((item, i) => ({ id: `code-${i}`, kind: "code" as const, item })),
    ...candidates.map((item, i) => ({ id: `cand-${i}`, kind: "candidate" as const, item })),
  ];
}

/**
 * Split `text` into segments using the evidence character offsets
 * (`start` inclusive, `end` exclusive — slice with `text.slice(start, end)`).
 * Overlaps resolve last-write-wins; candidates are written first so that a
 * confident code wins any overlap with a candidate.
 */
export function buildSegments(text: string, items: HighlightItem[]): Segment[] {
  const len = text.length;

  const writeOrder = [
    ...items.filter((it) => it.kind === "candidate"),
    ...items.filter((it) => it.kind === "code"),
  ];
  const spans: { start: number; end: number; id: string; kind: "code" | "candidate" }[] = [];
  for (const it of writeOrder) {
    for (const ev of it.item.evidences ?? []) {
      // We send a single context item, so all evidences map to index 0.
      if (ev.contextIndex !== 0) continue;
      const start = Math.max(0, Math.min(ev.start, len));
      const end = Math.max(start, Math.min(ev.end, len));
      if (end > start) spans.push({ start, end, id: it.id, kind: it.kind });
    }
  }

  const points = new Set<number>([0, len]);
  for (const s of spans) {
    points.add(s.start);
    points.add(s.end);
  }
  const sorted = [...points].sort((a, b) => a - b);

  const segments: Segment[] = [];
  for (let i = 0; i < sorted.length - 1; i++) {
    segments.push({ start: sorted[i], end: sorted[i + 1], ownerId: null, ownerKind: null });
  }
  for (const s of spans) {
    for (const seg of segments) {
      if (seg.start >= s.start && seg.end <= s.end) {
        seg.ownerId = s.id;
        seg.ownerKind = s.kind;
      }
    }
  }

  const merged: Segment[] = [];
  for (const seg of segments) {
    const last = merged[merged.length - 1];
    if (last && last.ownerId === seg.ownerId && last.ownerKind === seg.ownerKind && last.end === seg.start) {
      last.end = seg.end;
    } else {
      merged.push({ ...seg });
    }
  }
  return merged;
}
