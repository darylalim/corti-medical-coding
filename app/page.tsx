"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  ChevronDown,
  Eraser,
  FileText,
  Loader2,
  Sparkles,
  X,
} from "lucide-react";
import { CodeCard } from "@/components/CodeCard";
import { HighlightedTranscript } from "@/components/HighlightedTranscript";
import {
  CODING_SYSTEMS,
  DEFAULT_CODING_SYSTEM,
  type CodingSystemValue,
} from "@/lib/coding-systems";
import { buildHighlightItems, buildSegments, type HighlightItem } from "@/lib/highlight";
import { SAMPLE_TRANSCRIPT } from "@/lib/sample-transcript";
import type { PredictResponse } from "@/lib/types";

const CORTI_LOGO_URL =
  "https://cdn.prod.website-files.com/679910de24e675a93f045f3b/68417ed4368d812aef21ec5a_corti-logo-black.svg";

interface PredictionResult {
  data: PredictResponse;
  /** Snapshot of the text the prediction ran on — evidence offsets index into this. */
  text: string;
}

export default function Home() {
  const [text, setText] = useState("");
  const [system, setSystem] = useState<CodingSystemValue>(DEFAULT_CODING_SYSTEM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const items: HighlightItem[] = useMemo(
    () => (result ? buildHighlightItems(result.data.codes, result.data.candidates) : []),
    [result],
  );
  const segments = useMemo(
    () => (result ? buildSegments(result.text, items) : []),
    [result, items],
  );

  const canPredict = text.trim().length > 0 && !loading;

  async function handlePredict() {
    if (!canPredict) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/predict-codes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, system }),
      });
      const payload: unknown = await res.json().catch(() => null);
      if (!res.ok) {
        const message =
          payload && typeof payload === "object" && "error" in payload
            ? String((payload as { error: unknown }).error)
            : `Prediction failed (HTTP ${res.status}).`;
        throw new Error(message);
      }
      const data = payload as PredictResponse;
      if (!payload || typeof payload !== "object" || !Array.isArray(data.codes) || !Array.isArray(data.candidates)) {
        throw new Error("Unexpected response from the prediction API.");
      }
      setResult({ data, text });
      setSelectedId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Prediction failed.");
    } finally {
      setLoading(false);
    }
  }

  function handleClear() {
    setResult(null);
    setSelectedId(null);
    setError(null);
  }

  function toggleSelection(id: string) {
    const next = selectedId === id ? null : id;
    setSelectedId(next);
    return next;
  }

  /** Code card clicked → brighten its evidences and bring the first into view. */
  function handleSelectCard(id: string) {
    if (toggleSelection(id) === null) return;
    requestAnimationFrame(() => {
      document
        .querySelector(`mark[data-owner="${id}"]`)
        ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
  }

  /** Evidence span clicked → select the matching code on the right. */
  function handleSelectSpan(id: string) {
    if (toggleSelection(id) === null) return;
    requestAnimationFrame(() => {
      document
        .getElementById(`card-${id}`)
        ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
  }

  const codeItems = items.filter((it) => it.kind === "code");
  const candidateItems = items.filter((it) => it.kind === "candidate");

  return (
    <div className="app">
      <header className="header">
        {/* eslint-disable-next-line @next/next/no-img-element -- remote Corti brand asset, not bundled */}
        <img className="logo" src={CORTI_LOGO_URL} alt="Corti" />
        <span className="header-divider" aria-hidden="true" />
        <h1 className="header-title">Medical Coding</h1>
        <span className="header-spacer" />
        <label className="sr-only" htmlFor="coding-system">
          Coding system
        </label>
        <span className="select-wrap">
          <select
            id="coding-system"
            className="system-select"
            value={system}
            onChange={(e) => setSystem(e.target.value as CodingSystemValue)}
          >
            {CODING_SYSTEMS.map((s) => (
              <option key={s.value} value={s.value} title={s.description}>
                {s.label}
              </option>
            ))}
          </select>
          <ChevronDown size={13} className="select-chevron" aria-hidden="true" />
        </span>
        <button
          type="button"
          className="btn btn-predict"
          onClick={handlePredict}
          disabled={!canPredict}
        >
          {loading ? (
            <Loader2 size={15} className="spin" aria-hidden="true" />
          ) : (
            <Sparkles size={15} aria-hidden="true" />
          )}
          {loading ? "Predicting…" : "Predict"}
        </button>
      </header>

      {error && (
        <div className="error-banner" role="alert">
          <AlertCircle size={15} aria-hidden="true" />
          <span className="error-message">{error}</span>
          <button
            type="button"
            className="error-dismiss"
            aria-label="Dismiss error"
            onClick={() => setError(null)}
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      )}

      <main className="main">
        <section className="pane" aria-label="Clinical text">
          <div className="pane-head">
            <span className="pane-title">Clinical text</span>
            {result && <span className="pane-head-note">Read-only · evidence highlighted</span>}
            <span className="pane-head-spacer" />
            {result ? (
              <button type="button" className="btn btn-ghost" onClick={handleClear}>
                <Eraser size={13} aria-hidden="true" />
                Clear
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setText(SAMPLE_TRANSCRIPT)}
              >
                <FileText size={13} aria-hidden="true" />
                Try sample
              </button>
            )}
          </div>
          <div className="pane-body">
            <textarea
              className="textarea"
              hidden={result !== null}
              placeholder="Paste clinical text and click Predict"
              value={text}
              onChange={(e) => setText(e.target.value)}
              spellCheck={false}
            />
            {result && (
              <HighlightedTranscript
                text={result.text}
                segments={segments}
                selectedId={selectedId}
                onSelectSpan={handleSelectSpan}
              />
            )}
          </div>
        </section>

        <section className="pane" aria-label="Predicted codes">
          <div className="pane-head">
            <span className="pane-title">Predicted codes</span>
          </div>
          <div className="pane-body">
            <div className="section">
              <div className="section-head">
                <span className="section-title">Codes</span>
                {result && <span className="section-count">{codeItems.length}</span>}
              </div>
              {!result ? (
                <p className="section-hint">No codes yet — paste text and click Predict.</p>
              ) : codeItems.length === 0 ? (
                <p className="section-hint">No confident codes for this input.</p>
              ) : (
                <div className="card-list">
                  {codeItems.map((it) => (
                    <CodeCard
                      key={it.id}
                      id={it.id}
                      kind="code"
                      item={it.item}
                      selected={selectedId === it.id}
                      onSelect={handleSelectCard}
                    />
                  ))}
                </div>
              )}
            </div>
            <div className="section">
              <div className="section-head">
                <span className="section-title">Candidates</span>
                {result && <span className="section-count">{candidateItems.length}</span>}
              </div>
              {!result ? (
                <p className="section-hint">
                  Optional codes for review appear here after a prediction.
                </p>
              ) : candidateItems.length === 0 ? (
                <p className="section-hint">No candidate codes for this input.</p>
              ) : (
                <div className="card-list">
                  {candidateItems.map((it) => (
                    <CodeCard
                      key={it.id}
                      id={it.id}
                      kind="candidate"
                      item={it.item}
                      selected={selectedId === it.id}
                      onSelect={handleSelectCard}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
          {result && (
            <div className="credits-footer">
              Credits used:{" "}
              <span className="mono">{result.data.usageInfo.creditsConsumed.toFixed(4)}</span>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
