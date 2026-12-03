export class ApiError extends Error {
  constructor(message, status = 500, code = 'server-error') {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export const isNetworkError = (error) => error?.code === 'network-error';
export const isAbortError = (error) => error?.name === 'AbortError';
