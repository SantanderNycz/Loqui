export type ParseErrorCode = "type" | "size" | "empty" | "parse";

/** Carries a stable code the UI maps to a localized message. */
export class ParseError extends Error {
  code: ParseErrorCode;
  constructor(code: ParseErrorCode, message?: string) {
    super(message ?? code);
    this.code = code;
    this.name = "ParseError";
  }
}
