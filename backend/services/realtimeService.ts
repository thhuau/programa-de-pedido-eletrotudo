import type { Response } from 'express';
import { getStaffUserById } from '../../src/db/repository.ts';
import type { OnlineSession, StoreState } from '../../src/types.ts';

interface SseClient {
  res: Response;
  sessionId: string;
  userId?: string;
  connectedAt: string;
}

const sseClients = new Map<string, SseClient>();

export async function getOnlineSessions(): Promise<OnlineSession[]> {
  const active: OnlineSession[] = [];
  for (const client of sseClients.values()) {
    if (!client.userId) continue;
    try {
      const user = await getStaffUserById(client.userId);
      if (!user) continue;
      active.push({
        sessionId: client.sessionId,
        userId: user.id,
        userName: user.name,
        role: user.role,
        branch: user.branch,
        station: user.station,
        connectedAt: client.connectedAt,
      });
    } catch {
      // ignore transient presence lookup error
    }
  }
  return active;
}

export function registerSseClient(
  sessionId: string,
  res: Response,
  userId?: string
): SseClient {
  const client: SseClient = {
    res,
    sessionId,
    userId,
    connectedAt: new Date().toISOString(),
  };
  sseClients.set(sessionId, client);
  return client;
}

export function removeSseClient(sessionId: string): void {
  sseClients.delete(sessionId);
}

export function setClientPresence(sessionId: string, userId?: string): boolean {
  if (!sessionId || !sseClients.has(sessionId)) {
    return false;
  }
  const client = sseClients.get(sessionId)!;
  client.userId = userId;
  sseClients.set(sessionId, client);
  return true;
}

export function broadcastStoreState(
  state: StoreState,
  eventType = 'state_update'
): void {
  if (sseClients.size === 0) return;
  const payload = JSON.stringify({ type: eventType, state });
  for (const [sessionId, client] of sseClients.entries()) {
    try {
      client.res.write(`event: ${eventType}\ndata: ${payload}\n\n`);
    } catch {
      sseClients.delete(sessionId);
    }
  }
}
