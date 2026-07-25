export class BayarlahApiError extends Error {
  readonly status?: number;
  readonly data?: unknown;

  constructor(message: string, status?: number, data?: unknown) {
    super(message);
    this.name = "BayarlahApiError";
    this.status = status;
    this.data = data;
  }
}
