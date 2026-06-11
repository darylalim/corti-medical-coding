/**
 * The coding systems offered in the dropdown. Exactly these four — all are
 * valid `CommonCodingSystemEnum` values in the Corti SDK.
 */
export const CODING_SYSTEMS = [
  {
    value: "icd10int-outpatient",
    label: "ICD-10 Intl. Outpatient",
    description: "International ICD-10, outpatient encounters",
  },
  {
    value: "icd10int-inpatient",
    label: "ICD-10 Intl. Inpatient",
    description: "International ICD-10, inpatient admissions",
  },
  {
    value: "icd10cm-outpatient",
    label: "ICD-10-CM Outpatient (US)",
    description: "US ICD-10-CM, outpatient encounters",
  },
  {
    value: "icd10cm-inpatient",
    label: "ICD-10-CM Inpatient (US)",
    description: "US ICD-10-CM, inpatient admissions",
  },
] as const;

export type CodingSystemValue = (typeof CODING_SYSTEMS)[number]["value"];

export const DEFAULT_CODING_SYSTEM: CodingSystemValue = "icd10int-outpatient";

export function isCodingSystemValue(value: unknown): value is CodingSystemValue {
  return CODING_SYSTEMS.some((s) => s.value === value);
}
