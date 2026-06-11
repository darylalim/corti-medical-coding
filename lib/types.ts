/**
 * Client-safe mirrors of the Corti SDK response types.
 *
 * The UI must never import `@corti/sdk` (server-only), so these shapes are
 * duplicated from the SDK's own definitions in
 * `node_modules/@corti/sdk/dist/cjs/api/types/`:
 * CodesGeneralResponse, CodesGeneralReadResponse,
 * CodesGeneralReadResponseEvidencesItem,
 * CodesGeneralReadResponseAlternativesItem, CommonUsageInfo.
 */

export interface CodeEvidence {
  /** Index from the context input array */
  contextIndex: number;
  /** Part of input text */
  text: string;
  /** 0-based start character offset of the evidence span (inclusive) */
  start: number;
  /** 0-based end character offset of the evidence span (exclusive) */
  end: number;
}

export interface CodeAlternative {
  code: string;
  display: string;
}

export interface PredictedCode {
  /**
   * The coding system used, e.g. "icd10int-outpatient". Intentionally widened
   * from the SDK's CommonCodingSystemEnum union to plain string: the UI only
   * displays it, and a widened type keeps the mirror tolerant of systems
   * added to the API later.
   */
  system: string;
  /** The medical code */
  code: string;
  /** Description of the medical code */
  display: string;
  evidences?: CodeEvidence[];
  alternatives?: CodeAlternative[];
}

export interface PredictResponse {
  /** Codes predicted by the model — route-for-billing confidence. */
  codes: PredictedCode[];
  /** Lower-confidence codes surfaced for human review. */
  candidates: PredictedCode[];
  usageInfo: {
    creditsConsumed: number;
  };
}
