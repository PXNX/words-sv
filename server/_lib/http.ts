/**
 * What an endpoint reads from a request: Vercel's Node request, narrowed to the parts the handlers
 * use (the stream itself is only touched in `readJson`).
 */
export interface ApiRequest {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
}

/** What an endpoint writes through: Vercel's Node response helpers, narrowed to the ones used here. */
export interface ApiResponse {
  statusCode: number;
  status: (code: number) => ApiResponse;
  json: (body: unknown) => unknown;
  setHeader?: (name: string, value: string) => unknown;
  end?: (body?: string) => unknown;
}

/** A JSON object body, or `{}` for anything else (no body, broken JSON, `null`, a number, an array):
 * every endpoint then answers missing fields with its own 400 instead of failing on the parse. */
function asObject(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function parseObject(text: string): Record<string, unknown> {
  try {
    return asObject(JSON.parse(text));
  } catch {
    return {};
  }
}

export async function readJson(req: ApiRequest): Promise<Record<string, unknown>> {
  if (typeof req.body === 'string') return parseObject(req.body);
  if (req.body !== undefined) return asObject(req.body);
  // A request without a parsed body (a plain Node request) is read from its stream.
  if (typeof (req as { [Symbol.asyncIterator]?: unknown })[Symbol.asyncIterator] !== 'function') return {};
  let raw = '';
  for await (const chunk of req as unknown as AsyncIterable<Uint8Array | string>) raw += chunk;
  return raw ? parseObject(raw) : {};
}

export function respond(res: ApiResponse, status: number, body: unknown): unknown {
  if (typeof res.status === 'function') return res.status(status).json(body);
  res.statusCode = status;
  res.setHeader?.('content-type', 'application/json; charset=utf-8');
  res.end?.(JSON.stringify(body));
  return undefined;
}

export function isMethod(req: ApiRequest, ...methods: string[]) {
  return methods.includes(req.method ?? 'GET');
}
