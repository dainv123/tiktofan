import { ApiErrorCode } from '@/server/constants';

export class AppError extends Error {
  constructor(
    public readonly code: ApiErrorCode,
    message: string,
    public readonly status = 400,
    public readonly detail?: unknown,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function jsonError(error: unknown, jobId?: string) {
  if (error instanceof AppError) {
    return Response.json(
      {
        error: {
          code: error.code,
          message: error.message,
          jobId,
          detail: error.detail,
        },
      },
      { status: error.status },
    );
  }
  console.error(error);
  return Response.json(
    {
      error: {
        code: ApiErrorCode.BadRequest,
        message: 'Unexpected error',
        jobId,
      },
    },
    { status: 500 },
  );
}
