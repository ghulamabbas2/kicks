// A typed error carrying an HTTP status. Thrown by services/controllers and
// translated into the failure envelope by the central error handler.
export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}
