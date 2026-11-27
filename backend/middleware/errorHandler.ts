import type { NextFunction, Request, Response } from 'express';

export class AppError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function apiNotFoundHandler(_req: Request, res: Response) {
  res.status(404).json({ error: 'Rota da API não encontrada.' });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  const message =
    err instanceof Error && err.message
      ? err.message
      : 'Erro interno no servidor.';

  console.error('Unhandled API error:', err);
  res.status(500).json({ error: message });
}
