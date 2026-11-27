import type {
  AppUser,
  Delivery,
  DeliveryStatus,
  DeliveryType,
  StoreState,
  UserRole,
} from '../types.ts';

let sessionToken: string | null = null;

export function clearApiSessionToken() {
  sessionToken = null;
}

export function hasApiSessionToken(): boolean {
  return sessionToken !== null;
}

export async function fetchStoreState(): Promise<StoreState> {
  const res = await fetch('/api/state');
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Erro ao carregar dados.');
  }
  return data as StoreState;
}

export async function createStaffSession(
  userId: string,
  sessionId: string
): Promise<{ token: string; user: AppUser; state: StoreState }> {
  const res = await fetch('/api/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, sessionId }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Erro ao iniciar sessão do colaborador.');
  }
  sessionToken = data.token;
  return data as { token: string; user: AppUser; state: StoreState };
}

async function authorizedFetch(
  url: string,
  init: RequestInit,
  sessionId: string,
  activeUserId: string | null
): Promise<Response> {
  if (!sessionToken && activeUserId) {
    await createStaffSession(activeUserId, sessionId);
  }
  const headers = new Headers(init.headers || {});
  if (sessionToken) {
    headers.set('Authorization', `Bearer ${sessionToken}`);
  }
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(url, { ...init, headers });
  if (response.status === 401 && activeUserId) {
    await createStaffSession(activeUserId, sessionId);
    if (sessionToken) {
      headers.set('Authorization', `Bearer ${sessionToken}`);
    }
    return fetch(url, { ...init, headers });
  }
  return response;
}

export async function clearPresence(
  sessionId: string,
  activeUserId: string | null
): Promise<void> {
  if (!sessionToken) return;
  try {
    await authorizedFetch(
      '/api/presence',
      {
        method: 'POST',
        body: JSON.stringify({ sessionId, userId: null }),
      },
      sessionId,
      activeUserId
    );
  } catch {
    // ignore logout presence errors
  } finally {
    sessionToken = null;
  }
}

export async function createDeliveryRequest(
  payload: {
    orderNumber: string;
    deliveryDate: string;
    customerName: string;
    customerPhone: string;
    address: string;
    number: string;
    neighborhood: string;
    referencePoint: string;
    notes: string;
    deliveryType: DeliveryType;
  },
  sessionId: string,
  activeUserId: string
): Promise<{ delivery: Delivery; state: StoreState }> {
  const res = await authorizedFetch(
    '/api/deliveries',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    sessionId,
    activeUserId
  );
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Erro ao cadastrar entrega.');
  }
  return data as { delivery: Delivery; state: StoreState };
}

export async function updateDeliveryRequest(
  id: string,
  patch: {
    status?: DeliveryStatus;
    driverId?: string;
    driverName?: string;
    receiverName?: string;
    completionNotes?: string;
    handlingAction?: 'claim' | 'release';
    expectedVersion?: number;
  },
  sessionId: string,
  activeUserId: string
): Promise<{
  ok: boolean;
  error?: string;
  delivery?: Delivery;
  state?: StoreState;
}> {
  const res = await authorizedFetch(
    `/api/deliveries/${id}`,
    {
      method: 'PATCH',
      body: JSON.stringify(patch),
    },
    sessionId,
    activeUserId
  );
  const data = await res.json();
  return {
    ok: res.ok,
    error: data.error,
    delivery: data.delivery,
    state: data.state,
  };
}

export async function markNotificationsReadRequest(
  sessionId: string,
  activeUserId: string,
  notificationId?: string
): Promise<{ state?: StoreState }> {
  const res = await authorizedFetch(
    '/api/notifications/read',
    {
      method: 'POST',
      body: JSON.stringify(notificationId ? { notificationId } : {}),
    },
    sessionId,
    activeUserId
  );
  return (await res.json()) as { state?: StoreState };
}

export async function saveStaffUserRequest(
  payload: {
    id?: string;
    name: string;
    role: UserRole;
    branch: string;
    phone: string;
    vehicle?: string;
    station?: string;
  },
  sessionId: string,
  activeUserId: string
): Promise<{ user: AppUser; state: StoreState }> {
  const isEdit = Boolean(payload.id);
  const res = await authorizedFetch(
    isEdit ? `/api/users/${payload.id}` : '/api/users',
    {
      method: isEdit ? 'PATCH' : 'POST',
      body: JSON.stringify(payload),
    },
    sessionId,
    activeUserId
  );
  const data = await res.json();
  if (!res.ok) {
    throw new Error(
      data.error ||
        (isEdit ? 'Erro ao atualizar colaborador.' : 'Erro ao cadastrar colaborador.')
    );
  }
  return data as { user: AppUser; state: StoreState };
}

export async function toggleStaffUserActiveRequest(
  userId: string,
  sessionId: string,
  activeUserId: string
): Promise<{ state?: StoreState }> {
  const res = await authorizedFetch(
    `/api/users/${userId}`,
    {
      method: 'PATCH',
      body: JSON.stringify({}),
    },
    sessionId,
    activeUserId
  );
  return (await res.json()) as { state?: StoreState };
}

export async function deleteStaffUserRequest(
  userId: string,
  sessionId: string,
  activeUserId: string
): Promise<{ ok: boolean; error?: string; state?: StoreState }> {
  const res = await authorizedFetch(
    `/api/users/${userId}`,
    { method: 'DELETE' },
    sessionId,
    activeUserId
  );
  const data = await res.json();
  return {
    ok: res.ok,
    error: data.error,
    state: data.state,
  };
}

export function subscribeToStoreEvents(
  sessionId: string,
  userId: string | null,
  onStateUpdate: (state: StoreState) => void
): EventSource {
  const params = new URLSearchParams({ sessionId });
  if (userId) params.set('userId', userId);
  const events = new EventSource(`/api/events?${params.toString()}`);
  events.addEventListener('state_update', (evt) => {
    try {
      const parsed = JSON.parse((evt as MessageEvent).data) as {
        type: string;
        state: StoreState;
      };
      if (parsed.state) {
        onStateUpdate(parsed.state);
      }
    } catch {
      // ignore parse errors
    }
  });
  return events;
}
