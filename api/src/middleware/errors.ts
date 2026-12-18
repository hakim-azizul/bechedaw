import type { ErrorRequestHandler, RequestHandler } from "express";

export type ErrorDetail = { field: string; code: string; message: string };

// Throw this anywhere in a route to answer with a specific status and error code.
export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: ErrorDetail[],
  ) {
    super(message);
  }
}

export const notFound: RequestHandler = () => {
  throw new HttpError(404, "ERR_NOT_FOUND", "This route does not exist.");
};

// Express recognizes an error handler by its four parameters, so _next must stay.
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const { status, code, message, details } = toHttpError(err);
  res.status(status).json({ success: false, error: { code, message, details } });
};

function toHttpError(err: unknown): HttpError {
  if (err instanceof HttpError) return err;

  // Express marks unreadable requests (broken JSON, oversized body, bad URL) with a 4xx status.
  const status = (err as { status?: number } | null)?.status;
  if (status === 413) return new HttpError(413, "ERR_VALIDATION", "The request body is too large.");
  if (status && status >= 400 && status < 500) {
    return new HttpError(400, "ERR_VALIDATION", "The request could not be read.");
  }

  console.error(err);
  return new HttpError(500, "ERR_INTERNAL", "Something went wrong. Please try again.");
}
