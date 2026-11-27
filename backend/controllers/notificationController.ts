import type { NextFunction, Request, Response } from 'express';
import {
  fetchStoreSnapshot,
  markNotificationsRead,
} from '../../src/db/repository.ts';
import type { AuthRequest } from '../middleware/auth.ts';
import { broadcastFullState } from '../services/storeService.ts';

export async function listNotifications(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const snapshot = await fetchStoreSnapshot();
    res.json({ notifications: snapshot.notifications });
  } catch (error) {
    next(error);
  }
}

export async function markNotificationsAsRead(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const { notificationId } = req.body as {
      notificationId?: string;
    };
    await markNotificationsRead(req.staffUser!.id, notificationId);
    const state = await broadcastFullState('state_update');
    res.json({ state });
  } catch (error) {
    next(error);
  }
}
