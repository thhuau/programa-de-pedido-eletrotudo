import type { NextFunction, Request, Response } from 'express';
import { getStaffUserById } from '../../src/db/repository.ts';
import { issueStaffSessionToken, type AuthRequest } from '../middleware/auth.ts';
import {
  getOnlineSessions,
  registerSseClient,
  removeSseClient,
  setClientPresence,
} from '../services/realtimeService.ts';
import { broadcastFullState, getFullState } from '../services/storeService.ts';

export function getHealth(_req: Request, res: Response) {
  res.json({ ok: true });
}

export async function getState(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const state = await getFullState();
    res.json(state);
  } catch (error) {
    next(error);
  }
}

export async function streamEvents(req: Request, res: Response) {
  const sessionId =
    (typeof req.query.sessionId === 'string' && req.query.sessionId.trim()) ||
    `sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const userId =
    typeof req.query.userId === 'string' && req.query.userId.trim()
      ? req.query.userId.trim()
      : undefined;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  registerSseClient(sessionId, res, userId);

  try {
    await broadcastFullState('state_update');
  } catch (error) {
    console.error('Failed initial SSE broadcast:', error);
  }

  const keepAlive = setInterval(() => {
    try {
      res.write(': keepalive\n\n');
    } catch {
      clearInterval(keepAlive);
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(keepAlive);
    removeSseClient(sessionId);
    void broadcastFullState('state_update').catch(() => {});
  });
}

export async function createSession(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { userId, sessionId } = req.body as {
      userId?: string;
      sessionId?: string;
    };

    if (!userId || typeof userId !== 'string' || !userId.trim()) {
      res.status(400).json({ error: 'Identificador do colaborador é obrigatório.' });
      return;
    }

    const user = await getStaffUserById(userId.trim());
    if (!user || !user.active) {
      res.status(404).json({ error: 'Colaborador não encontrado ou inativo.' });
      return;
    }

    const resolvedSessionId =
      typeof sessionId === 'string' && sessionId.trim()
        ? sessionId.trim()
        : `sess-${Date.now()}`;

    const updatedPresence = setClientPresence(resolvedSessionId, user.id);
    const state = updatedPresence
      ? await broadcastFullState('state_update')
      : await getFullState();

    const token = issueStaffSessionToken(user, resolvedSessionId);
    res.json({ token, user, state });
  } catch (error) {
    next(error);
  }
}

export async function updatePresence(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { sessionId, userId } = req.body as {
      sessionId?: string;
      userId?: string | null;
    };

    if (sessionId && setClientPresence(sessionId, userId ? req.staffUser!.id : undefined)) {
      await broadcastFullState('state_update');
    }

    res.json({ onlineSessions: await getOnlineSessions() });
  } catch (error) {
    next(error);
  }
}
