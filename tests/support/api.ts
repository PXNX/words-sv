import type { ApiResponse } from '../../server/_lib/http.js';

/**
 * A response stand-in that is structurally an `ApiResponse` (Vercel's helpers) and also exposes the
 * captured `result` for assertions. `status()` and `json()` return the same object, as Vercel's do.
 */
export function responseCapture() {
  // The captured body is arbitrary JSON; each test narrows it where it reads it.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const result: { statusCode: number; body: any } = { statusCode: 200, body: null };
  const res = {
    result,
    get statusCode() {
      return result.statusCode;
    },
    set statusCode(value: number) {
      result.statusCode = value;
    },
    get body() {
      return result.body;
    },
    set body(value: unknown) {
      result.body = value;
    },
    status(code: number) {
      result.statusCode = code;
      return res as unknown as ApiResponse;
    },
    json(body: unknown) {
      result.body = body;
      return res as unknown as ApiResponse;
    },
  };
  return res;
}
