export type AppErrorKind = 'network' | 'unauthorized' | 'validation' | 'notFound' | 'conflict' | 'server' | 'unknown';

export class AppError extends Error {
  constructor(
    public readonly kind: AppErrorKind,
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = 'AppError';
  }

  static from(e: unknown): AppError {
    if (e instanceof AppError) return e;
    if (e instanceof Error) return new AppError('unknown', e.message);
    return new AppError('unknown', 'Something went wrong');
  }
}

export const errorMessage = (e: unknown) => AppError.from(e).message;
