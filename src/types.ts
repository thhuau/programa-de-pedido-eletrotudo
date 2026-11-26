export type UserRole = 'vendedor' | 'operador' | 'entregador' | 'administrador';

export type DeliveryStatus = 'pendente' | 'em_rota' | 'concluida' | 'cancelada';

export type DeliveryType = 'normal' | 'expressa' | 'agendada';

export type AppTab = 'inicio' | 'entregas' | 'mapa' | 'perfil' | 'nova_entrega' | 'relatorios';

export interface AppUser {
  id: string;
  name: string;
  role: UserRole;
  branch: string;
  phone: string;
  vehicle?: string;
  station?: string;
  active: boolean;
}

export interface OnlineSession {
  sessionId: string;
  userId: string;
  userName: string;
  role: UserRole;
  branch: string;
  station?: string;
  connectedAt: string;
}

export interface DeliveryEvent {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  message: string;
  status: DeliveryStatus;
}

export interface Delivery {
  id: string;
  orderNumber: string;
  deliveryDate: string;
  customerName: string;
  customerPhone: string;
  address: string;
  number: string;
  neighborhood: string;
  referencePoint: string;
  notes: string;
  sellerId: string;
  sellerName: string;
  branch: string;
  driverId?: string;
  driverName?: string;
  handlingByUserId?: string;
  handlingByUserName?: string;
  version: number;
  deliveryType: DeliveryType;
  status: DeliveryStatus;
  receiverName?: string;
  completionNotes?: string;
  createdAt: string;
  updatedAt: string;
  coords: { x: number; y: number };
  history: DeliveryEvent[];
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  deliveryId?: string;
  orderNumber?: string;
  type: 'new_order' | 'status_change' | 'assigned' | 'system';
  createdAt: string;
  readBy: string[];
}

export interface StoreState {
  users: AppUser[];
  deliveries: Delivery[];
  notifications: AppNotification[];
  onlineSessions?: OnlineSession[];
}
