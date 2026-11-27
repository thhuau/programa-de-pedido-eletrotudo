import { fetchStoreSnapshot } from '../../src/db/repository.ts';
import type { StoreState } from '../../src/types.ts';
import { broadcastStoreState, getOnlineSessions } from './realtimeService.ts';

export async function getFullState(): Promise<StoreState> {
  const [snapshot, onlineSessions] = await Promise.all([
    fetchStoreSnapshot(),
    getOnlineSessions(),
  ]);
  return {
    ...snapshot,
    onlineSessions,
  };
}

export async function broadcastFullState(
  eventType = 'state_update'
): Promise<StoreState> {
  const state = await getFullState();
  broadcastStoreState(state, eventType);
  return state;
}
