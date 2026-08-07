// Thin fetch wrapper for the Kicks API. Calls are same-origin (`/api/...`, proxied
// to the server in dev) and always send the auth cookie. Unwraps the uniform
// { success, data | error } envelope and throws a typed ApiError on failure.

/** Per-field validation messages returned by a 400 (see docs/errors-and-validation.md). */
export type FieldErrors = Record<string, string>;

export class ApiError extends Error {
  readonly status: number;
  readonly fields?: FieldErrors;

  constructor(status: number, message: string, fields?: FieldErrors) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
  }
}

interface SuccessEnvelope<T> {
  success: true;
  data: T;
}

interface ErrorEnvelope {
  success: false;
  error: { message: string; fields?: FieldErrors };
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  // For multipart uploads let the browser set the Content-Type (with its boundary);
  // for everything else we send JSON.
  const isFormData = init?.body instanceof FormData;
  const res = await fetch(`/api${path}`, {
    credentials: 'include',
    ...init,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...init?.headers,
    },
  });

  let body: SuccessEnvelope<T> | ErrorEnvelope | null = null;
  try {
    body = (await res.json()) as SuccessEnvelope<T> | ErrorEnvelope;
  } catch {
    // Non-JSON response (e.g. a proxy error) — fall through to a generic error.
  }

  if (!body) {
    throw new ApiError(res.status, 'Something went wrong. Please try again.');
  }
  if (!body.success) {
    throw new ApiError(res.status, body.error.message, body.error.fields);
  }
  return body.data;
}

export const api = {
  get: <T>(path: string): Promise<T> => request<T>(path, { method: 'GET' }),
  post: <T>(path: string, data?: unknown): Promise<T> =>
    request<T>(path, { method: 'POST', body: data ? JSON.stringify(data) : undefined }),
  patch: <T>(path: string, data?: unknown): Promise<T> =>
    request<T>(path, { method: 'PATCH', body: data ? JSON.stringify(data) : undefined }),
  del: <T>(path: string): Promise<T> => request<T>(path, { method: 'DELETE' }),
  upload: <T>(path: string, form: FormData): Promise<T> =>
    request<T>(path, { method: 'POST', body: form }),
};
