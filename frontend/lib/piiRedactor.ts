/**
 * PII Redactor — Client-Side Privacy Engine
 *
 * Masks Aadhaar numbers and PAN numbers in plain text before
 * any data leaves the browser. This is the in-browser privacy
 * layer described in the implementation plan (§4 Step 2).
 *
 * Note: This operates on extracted text (from filenames/metadata).
 * For true in-browser document redaction, a WASM PDF processor
 * would be used in Phase 2. This is the Phase 1 regex stand-in.
 */

export interface RedactionResult {
  redactedText: string;
  redactionCount: number;
  typesFound: string[];
}

// Aadhaar: 12 digits, optionally grouped as XXXX XXXX XXXX
const AADHAAR_REGEX = /\b(\d{4}[\s-]?\d{4}[\s-]?\d{4})\b/g;

// PAN: 5 letters, 4 digits, 1 letter (e.g. ABCDE1234F)
const PAN_REGEX = /\b([A-Z]{5}[0-9]{4}[A-Z]{1})\b/g;

// Phone numbers (Indian 10-digit)
const PHONE_REGEX = /\b(\+91[\s-]?)?[6-9]\d{9}\b/g;

/**
 * Redact PII from a plain-text string.
 */
export function redactPII(text: string): RedactionResult {
  let redactedText = text;
  const typesFound: string[] = [];

  // Aadhaar
  const aadhaarMatches = text.match(AADHAAR_REGEX) ?? [];
  if (aadhaarMatches.length > 0) {
    redactedText = redactedText.replace(AADHAAR_REGEX, "XXXX XXXX XXXX");
    typesFound.push("Aadhaar");
  }

  // PAN
  const panMatches = text.match(PAN_REGEX) ?? [];
  if (panMatches.length > 0) {
    redactedText = redactedText.replace(PAN_REGEX, "XXXXX0000X");
    typesFound.push("PAN");
  }

  // Phone
  const phoneMatches = text.match(PHONE_REGEX) ?? [];
  if (phoneMatches.length > 0) {
    redactedText = redactedText.replace(PHONE_REGEX, "XXXXXXXXXX");
    typesFound.push("Phone");
  }

  const redactionCount =
    aadhaarMatches.length + panMatches.length + phoneMatches.length;

  return { redactedText, redactionCount, typesFound };
}

/**
 * Scan a filename or metadata string for PII — returns a warning if found.
 */
export function scanFilenameForPII(filename: string): string[] {
  const warnings: string[] = [];
  if (AADHAAR_REGEX.test(filename)) warnings.push("Aadhaar number in filename");
  if (PAN_REGEX.test(filename)) warnings.push("PAN number in filename");
  return warnings;
}
