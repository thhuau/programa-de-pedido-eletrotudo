import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type {
  AppNotification,
  AppUser,
  Delivery,
  DeliveryStatus,
  DeliveryType,
  OnlineSession,
  StoreState,
  UserRole,
} from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

function todayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function minutesAgoISO(mins: number): string {
  return new Date(Date.now() - mins * 60000).toISOString();
}

function getNeighborhoodCoords(neighborhood: string): { x: number; y: number } {
  const map: Record<string, { x: number; y: number }> = {
    Torre: { x: 42, y: 38 },
    Centro: { x: 24, y: 34 },
    Expedicionários: { x: 48, y: 45 },
    Tambauzinho: { x: 54, y: 36 },
    Manaíra: { x: 74, y: 24 },
    Tambaú: { x: 78, y: 37 },
    Bessa: { x: 72, y: 12 },
    'Cabo Branco': { x: 82, y: 50 },
    Bancários: { x: 58, y: 66 },
    Mangabeira: { x: 52, y: 83 },
    Geisel: { x: 35, y: 78 },
    Jaguaribe: { x: 31, y: 46 },
    Altiplano: { x: 74, y: 56 },
    Cristo: { x: 33, y: 64 },
  };
  const key = Object.keys(map).find(
    (k) => k.toLowerCase() === neighborhood.trim().toLowerCase()
  );
  if (key) return map[key];
  const hash = Array.from(neighborhood).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return { x: 22 + (hash % 55), y: 20 + ((hash * 3) % 58) };
}

function buildInitialState(): StoreState {
  const today = todayISO();

  const users: AppUser[] = [
    {
      id: 'usr-vendedor-1',
      name: 'Guilherme Pereira',
      role: 'vendedor',
      branch: 'Matriz',
      phone: '(83) 99104-2210',
      station: 'Balcão 1',
      active: true,
    },
    {
      id: 'usr-vendedor-2',
      name: 'Camila Andrade',
      role: 'vendedor',
      branch: 'Filial Sul',
      phone: '(83) 99188-4402',
      station: 'Balcão Sul',
      active: true,
    },
    {
      id: 'usr-operador-1',
      name: 'Diego Martins',
      role: 'operador',
      branch: 'Matriz',
      phone: '(83) 99155-7720',
      station: 'Despacho 01',
      active: true,
    },
    {
      id: 'usr-operador-2',
      name: 'Patrícia Lima',
      role: 'operador',
      branch: 'Filial Sul',
      phone: '(83) 99210-3388',
      station: 'Despacho 02',
      active: true,
    },
    {
      id: 'usr-entregador-1',
      name: 'Rafael Costa',
      role: 'entregador',
      branch: 'Matriz',
      phone: '(83) 98811-3340',
      vehicle: 'Fiorino Branca · QFX-4210',
      active: true,
    },
    {
      id: 'usr-entregador-2',
      name: 'Lucas Ferreira',
      role: 'entregador',
      branch: 'Filial Sul',
      phone: '(83) 98745-9012',
      vehicle: 'Saveiro Cab. Simples · RJS-1982',
      active: true,
    },
    {
      id: 'usr-admin-1',
      name: 'Mariana Alves',
      role: 'administrador',
      branch: 'Matriz',
      phone: '(83) 99920-0011',
      station: 'Gerência',
      active: true,
    },
  ];

  const deliveries: Delivery[] = [
    {
      id: 'del-1528',
      orderNumber: '1528',
      deliveryDate: today,
      customerName: 'João Silva',
      customerPhone: '(83) 98872-1106',
      address: 'Av. Barão de Mamanguape',
      number: '520',
      neighborhood: 'Torre',
      referencePoint: 'Em frente ao mercado',
      notes: 'Entrega pela manhã, 3 rolos de cabo flexível 2,5mm e quadro de distribuição.',
      sellerId: 'usr-vendedor-1',
      sellerName: 'Guilherme Pereira',
      branch: 'Matriz',
      version: 1,
      deliveryType: 'normal',
      status: 'pendente',
      createdAt: minutesAgoISO(14),
      updatedAt: minutesAgoISO(14),
      coords: { x: 42, y: 38 },
      history: [
        {
          id: 'evt-1528-1',
          timestamp: minutesAgoISO(14),
          actorName: 'Guilherme Pereira',
          actorRole: 'vendedor',
          message: 'Pedido cadastrado e enviado para a fila de entregas.',
          status: 'pendente',
        },
      ],
    },
    {
      id: 'del-1527',
      orderNumber: '1527',
      deliveryDate: today,
      customerName: 'Maria Souza',
      customerPhone: '(83) 99640-8812',
      address: 'Rua das Acácias',
      number: '210',
      neighborhood: 'Bancários',
      referencePoint: 'Próximo à Praça da Paz',
      notes: 'Ligar 10 minutos antes de chegar na obra.',
      sellerId: 'usr-vendedor-1',
      sellerName: 'Guilherme Pereira',
      branch: 'Matriz',
      driverId: 'usr-entregador-1',
      driverName: 'Rafael Costa',
      version: 2,
      deliveryType: 'expressa',
      status: 'em_rota',
      createdAt: minutesAgoISO(65),
      updatedAt: minutesAgoISO(22),
      coords: { x: 58, y: 66 },
      history: [
        {
          id: 'evt-1527-1',
          timestamp: minutesAgoISO(65),
          actorName: 'Guilherme Pereira',
          actorRole: 'vendedor',
          message: 'Pedido expresso cadastrado.',
          status: 'pendente',
        },
        {
          id: 'evt-1527-2',
          timestamp: minutesAgoISO(22),
          actorName: 'Rafael Costa',
          actorRole: 'entregador',
          message: 'Saiu para entrega com Rafael Costa.',
          status: 'em_rota',
        },
      ],
    },
    {
      id: 'del-1526',
      orderNumber: '1526',
      deliveryDate: today,
      customerName: 'Carlos Lima',
      customerPhone: '(83) 98712-5590',
      address: 'Av. Esperança',
      number: '1450',
      neighborhood: 'Mangabeira',
      referencePoint: 'Ao lado da farmácia',
      notes: 'Material de iluminação LED completo. Entregar na recepção.',
      sellerId: 'usr-vendedor-1',
      sellerName: 'Guilherme Pereira',
      branch: 'Matriz',
      driverId: 'usr-entregador-2',
      driverName: 'Lucas Ferreira',
      version: 3,
      deliveryType: 'normal',
      status: 'concluida',
      receiverName: 'Carlos Lima (Proprietário)',
      completionNotes: 'Materiais conferidos e assinados no canhoto.',
      createdAt: minutesAgoISO(190),
      updatedAt: minutesAgoISO(85),
      coords: { x: 52, y: 83 },
      history: [
        {
          id: 'evt-1526-1',
          timestamp: minutesAgoISO(190),
          actorName: 'Guilherme Pereira',
          actorRole: 'vendedor',
          message: 'Pedido cadastrado.',
          status: 'pendente',
        },
        {
          id: 'evt-1526-2',
          timestamp: minutesAgoISO(130),
          actorName: 'Lucas Ferreira',
          actorRole: 'entregador',
          message: 'Saiu para entrega com Lucas Ferreira.',
          status: 'em_rota',
        },
        {
          id: 'evt-1526-3',
          timestamp: minutesAgoISO(85),
          actorName: 'Lucas Ferreira',
          actorRole: 'entregador',
          message: 'Entrega concluída para Carlos Lima (Proprietário).',
          status: 'concluida',
        },
      ],
    },
    {
      id: 'del-1525',
      orderNumber: '1525',
      deliveryDate: today,
      customerName: 'Construtora Horizonte Ltda',
      customerPhone: '(83) 99310-7741',
      address: 'Av. Gov. Flávio Ribeiro Coutinho',
      number: '840',
      neighborhood: 'Manaíra',
      referencePoint: 'Edifício empresarial em construção',
      notes: 'Descarregar no portão de serviço lateral (eletrodutos 3/4).',
      sellerId: 'usr-vendedor-1',
      sellerName: 'Guilherme Pereira',
      branch: 'Matriz',
      driverId: 'usr-entregador-1',
      driverName: 'Rafael Costa',
      version: 2,
      deliveryType: 'agendada',
      status: 'em_rota',
      createdAt: minutesAgoISO(140),
      updatedAt: minutesAgoISO(35),
      coords: { x: 74, y: 24 },
      history: [
        {
          id: 'evt-1525-1',
          timestamp: minutesAgoISO(140),
          actorName: 'Guilherme Pereira',
          actorRole: 'vendedor',
          message: 'Entrega agendada registrada.',
          status: 'pendente',
        },
        {
          id: 'evt-1525-2',
          timestamp: minutesAgoISO(35),
          actorName: 'Rafael Costa',
          actorRole: 'entregador',
          message: 'Saiu para entrega na rota Orla Norte.',
          status: 'em_rota',
        },
      ],
    },
    {
      id: 'del-1524',
      orderNumber: '1524',
      deliveryDate: today,
      customerName: 'Fernanda Oliveira',
      customerPhone: '(83) 98655-3120',
      address: 'Av. Epitácio Pessoa',
      number: '2310',
      neighborhood: 'Tambauzinho',
      referencePoint: 'Esquina com a clínica odontológica',
      notes: 'Disjuntores DIN e tomadas modulares.',
      sellerId: 'usr-vendedor-2',
      sellerName: 'Camila Andrade',
      branch: 'Filial Sul',
      version: 1,
      deliveryType: 'expressa',
      status: 'pendente',
      createdAt: minutesAgoISO(45),
      updatedAt: minutesAgoISO(45),
      coords: { x: 54, y: 36 },
      history: [
        {
          id: 'evt-1524-1',
          timestamp: minutesAgoISO(45),
          actorName: 'Camila Andrade',
          actorRole: 'vendedor',
          message: 'Pedido expresso aguardando retirada.',
          status: 'pendente',
        },
      ],
    },
    {
      id: 'del-1523',
      orderNumber: '1523',
      deliveryDate: today,
      customerName: 'Pedro Henrique Martins',
      customerPhone: '(83) 99821-6409',
      address: 'Av. Nossa Senhora dos Navegantes',
      number: '415',
      neighborhood: 'Tambaú',
      referencePoint: 'Prédio azul após a padaria',
      notes: 'Interfone 302, falar com zelador Sr. Antônio.',
      sellerId: 'usr-vendedor-1',
      sellerName: 'Guilherme Pereira',
      branch: 'Matriz',
      driverId: 'usr-entregador-2',
      driverName: 'Lucas Ferreira',
      version: 3,
      deliveryType: 'normal',
      status: 'concluida',
      receiverName: 'Sr. Antônio (Zelador)',
      completionNotes: 'Entregue na portaria conforme instrução.',
      createdAt: minutesAgoISO(240),
      updatedAt: minutesAgoISO(120),
      coords: { x: 78, y: 37 },
      history: [
        {
          id: 'evt-1523-1',
          timestamp: minutesAgoISO(240),
          actorName: 'Guilherme Pereira',
          actorRole: 'vendedor',
          message: 'Pedido cadastrado.',
          status: 'pendente',
        },
        {
          id: 'evt-1523-2',
          timestamp: minutesAgoISO(160),
          actorName: 'Lucas Ferreira',
          actorRole: 'entregador',
          message: 'Saiu para entrega.',
          status: 'em_rota',
        },
        {
          id: 'evt-1523-3',
          timestamp: minutesAgoISO(120),
          actorName: 'Lucas Ferreira',
          actorRole: 'entregador',
          message: 'Entrega concluída para Sr. Antônio (Zelador).',
          status: 'concluida',
        },
      ],
    },
    {
      id: 'del-1522',
      orderNumber: '1522',
      deliveryDate: today,
      customerName: 'Elétrica Nordeste Serviços',
      customerPhone: '(83) 99142-8833',
      address: 'Rua Duque de Caxias',
      number: '112',
      neighborhood: 'Centro',
      referencePoint: 'Galpão 2, entrada pela travessa',
      notes: 'Conferir nota fiscal na entrega.',
      sellerId: 'usr-vendedor-2',
      sellerName: 'Camila Andrade',
      branch: 'Filial Sul',
      version: 1,
      deliveryType: 'normal',
      status: 'pendente',
      createdAt: minutesAgoISO(90),
      updatedAt: minutesAgoISO(90),
      coords: { x: 24, y: 34 },
      history: [
        {
          id: 'evt-1522-1',
          timestamp: minutesAgoISO(90),
          actorName: 'Camila Andrade',
          actorRole: 'vendedor',
          message: 'Pedido cadastrado e pronto para separação.',
          status: 'pendente',
        },
      ],
    },
  ];

  const notifications: AppNotification[] = [
    {
      id: 'notif-1',
      title: 'Nova entrega #1528',
      message: 'Guilherme Pereira cadastrou entrega para João Silva (Torre).',
      deliveryId: 'del-1528',
      orderNumber: '1528',
      type: 'new_order',
      createdAt: minutesAgoISO(14),
      readBy: [],
    },
    {
      id: 'notif-2',
      title: 'Entrega #1527 em rota',
      message: 'Rafael Costa iniciou a entrega para Maria Souza (Bancários).',
      deliveryId: 'del-1527',
      orderNumber: '1527',
      type: 'status_change',
      createdAt: minutesAgoISO(22),
      readBy: [],
    },
    {
      id: 'notif-3',
      title: 'Entrega #1526 concluída',
      message: 'Lucas Ferreira finalizou a entrega para Carlos Lima (Mangabeira).',
      deliveryId: 'del-1526',
      orderNumber: '1526',
      type: 'status_change',
      createdAt: minutesAgoISO(85),
      readBy: [],
    },
  ];

  return { users, deliveries, notifications };
}

function loadStore(): StoreState {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial = buildInitialState();
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as StoreState;
    if (!parsed.users || !parsed.deliveries || !parsed.notifications) {
      throw new Error('Invalid store format');
    }
    const existingIds = new Set(parsed.users.map((u) => u.id));
    if (!parsed.users.some((u) => u.role === 'operador')) {
      parsed.users.push({
        id: 'usr-operador-1',
        name: 'Diego Martins',
        role: 'operador',
        branch: 'Matriz',
        phone: '(83) 99155-7720',
        station: 'Despacho 01',
        active: true,
      });
    }
    if (!existingIds.has('usr-operador-2') && parsed.users.filter((u) => u.role === 'operador').length < 2) {
      parsed.users.push({
        id: 'usr-operador-2',
        name: 'Patrícia Lima',
        role: 'operador',
        branch: 'Filial Sul',
        phone: '(83) 99210-3388',
        station: 'Despacho 02',
        active: true,
      });
    }
    parsed.deliveries = parsed.deliveries.map((d) => ({
      ...d,
      version: typeof d.version === 'number' ? d.version : 1,
    }));
    return parsed;
  } catch {
    const initial = buildInitialState();
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
}

let store: StoreState = loadStore();

interface SseClient {
  res: Response;
  sessionId: string;
  userId?: string;
  connectedAt: string;
}

const sseClients = new Map<string, SseClient>();

function getOnlineSessions(): OnlineSession[] {
  const active: OnlineSession[] = [];
  for (const client of sseClients.values()) {
    if (!client.userId) continue;
    const user = store.users.find((u) => u.id === client.userId && u.active);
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
  }
  return active;
}

function getFullState(): StoreState {
  return {
    ...store,
    onlineSessions: getOnlineSessions(),
  };
}

function saveStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf-8');
}

function broadcastUpdate(eventType = 'state_update') {
  const payload = JSON.stringify({ type: eventType, state: getFullState() });
  for (const client of sseClients.values()) {
    client.res.write(`event: ${eventType}\ndata: ${payload}\n\n`);
  }
}

function pushNotification(notif: Omit<AppNotification, 'id' | 'createdAt' | 'readBy'>) {
  const full: AppNotification = {
    ...notif,
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
    readBy: [],
  };
  store.notifications = [full, ...store.notifications].slice(0, 60);
  return full;
}

const app = express();
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, onlineCount: getOnlineSessions().length });
});

app.get('/api/state', (_req: Request, res: Response) => {
  res.json(getFullState());
});

app.get('/api/events', (req: Request, res: Response) => {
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

  sseClients.set(sessionId, {
    res,
    sessionId,
    userId,
    connectedAt: new Date().toISOString(),
  });

  broadcastUpdate('state_update');

  const keepAlive = setInterval(() => {
    res.write(': keepalive\n\n');
  }, 25000);

  req.on('close', () => {
    clearInterval(keepAlive);
    sseClients.delete(sessionId);
    broadcastUpdate('state_update');
  });
});

app.post('/api/presence', (req: Request, res: Response) => {
  const { sessionId, userId } = req.body as {
    sessionId?: string;
    userId?: string | null;
  };
  if (sessionId && sseClients.has(sessionId)) {
    const client = sseClients.get(sessionId)!;
    client.userId = userId || undefined;
    sseClients.set(sessionId, client);
    broadcastUpdate('state_update');
  }
  res.json({ onlineSessions: getOnlineSessions() });
});

app.post('/api/deliveries', (req: Request, res: Response) => {
  const body = req.body as {
    orderNumber?: string;
    deliveryDate?: string;
    customerName?: string;
    customerPhone?: string;
    address?: string;
    number?: string;
    neighborhood?: string;
    referencePoint?: string;
    notes?: string;
    sellerId?: string;
    sellerName?: string;
    branch?: string;
    deliveryType?: DeliveryType;
  };

  if (
    !body.orderNumber?.trim() ||
    !body.customerName?.trim() ||
    !body.customerPhone?.trim() ||
    !body.address?.trim() ||
    !body.number?.trim() ||
    !body.neighborhood?.trim()
  ) {
    res.status(400).json({ error: 'Preencha todos os campos obrigatórios do pedido.' });
    return;
  }

  const now = new Date().toISOString();
  const sellerName = body.sellerName?.trim() || 'Guilherme Pereira';
  const orderNumber = body.orderNumber.trim().replace(/^#/, '');
  const deliveryType: DeliveryType =
    body.deliveryType === 'expressa' || body.deliveryType === 'agendada'
      ? body.deliveryType
      : 'normal';

  const delivery: Delivery = {
    id: `del-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    orderNumber,
    deliveryDate: body.deliveryDate || todayISO(),
    customerName: body.customerName.trim(),
    customerPhone: body.customerPhone.trim(),
    address: body.address.trim(),
    number: body.number.trim(),
    neighborhood: body.neighborhood.trim(),
    referencePoint: body.referencePoint?.trim() || '',
    notes: body.notes?.trim().slice(0, 200) || '',
    sellerId: body.sellerId || 'usr-vendedor-1',
    sellerName,
    branch: body.branch || 'Matriz',
    version: 1,
    deliveryType,
    status: 'pendente',
    createdAt: now,
    updatedAt: now,
    coords: getNeighborhoodCoords(body.neighborhood),
    history: [
      {
        id: `evt-${Date.now()}`,
        timestamp: now,
        actorName: sellerName,
        actorRole: 'vendedor',
        message: 'Pedido cadastrado e enviado para a rota de entregas.',
        status: 'pendente',
      },
    ],
  };

  store.deliveries = [delivery, ...store.deliveries];
  pushNotification({
    title: `Nova entrega #${orderNumber}`,
    message: `${sellerName} enviou pedido para ${delivery.customerName} (${delivery.neighborhood}).`,
    deliveryId: delivery.id,
    orderNumber,
    type: 'new_order',
  });

  saveStore();
  broadcastUpdate('state_update');
  res.status(201).json({ delivery, state: getFullState() });
});

app.patch('/api/deliveries/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const body = req.body as {
    status?: DeliveryStatus;
    driverId?: string;
    driverName?: string;
    receiverName?: string;
    completionNotes?: string;
    handlingAction?: 'claim' | 'release';
    expectedVersion?: number;
    actorId?: string;
    actorName?: string;
    actorRole?: UserRole;
  };

  const idx = store.deliveries.findIndex((d) => d.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Entrega não encontrada.' });
    return;
  }

  const current = store.deliveries[idx];

  // Optimistic concurrency check when multiple operators act simultaneously
  if (
    typeof body.expectedVersion === 'number' &&
    body.expectedVersion !== current.version
  ) {
    res.status(409).json({
      error: `Este pedido acabou de ser atualizado por outro operador (${current.history[current.history.length - 1]?.actorName || 'equipe'}). Os dados foram sincronizados.`,
      state: getFullState(),
    });
    return;
  }

  const now = new Date().toISOString();
  const actorName = body.actorName || 'Equipe EletroTudo';
  const actorRole: UserRole = body.actorRole || 'administrador';

  const updated: Delivery = {
    ...current,
    version: current.version + 1,
    updatedAt: now,
  };

  let eventMessage = '';

  if (body.handlingAction === 'claim') {
    if (
      current.handlingByUserId &&
      current.handlingByUserId !== body.actorId
    ) {
      res.status(409).json({
        error: `Pedido já está em atendimento por ${current.handlingByUserName}.`,
        state: getFullState(),
      });
      return;
    }
    updated.handlingByUserId = body.actorId;
    updated.handlingByUserName = actorName;
    eventMessage = `Atendimento assumido por ${actorName}.`;
  } else if (body.handlingAction === 'release') {
    updated.handlingByUserId = undefined;
    updated.handlingByUserName = undefined;
    eventMessage = `Atendimento liberado para a fila por ${actorName}.`;
  }

  if (body.driverId !== undefined) {
    updated.driverId = body.driverId || undefined;
    updated.driverName = body.driverName || undefined;
    if (body.driverName) {
      eventMessage = `Entregador ${body.driverName} atribuído por ${actorName}.`;
    }
  }

  if (body.status && body.status !== current.status) {
    updated.status = body.status;
    if (body.status === 'em_rota') {
      updated.handlingByUserId = undefined;
      updated.handlingByUserName = undefined;
      eventMessage = `${updated.driverName || actorName} iniciou a rota de entrega.`;
      pushNotification({
        title: `Entrega #${updated.orderNumber} em rota`,
        message: `${updated.driverName || actorName} saiu para entregar para ${updated.customerName} (${updated.neighborhood}).`,
        deliveryId: updated.id,
        orderNumber: updated.orderNumber,
        type: 'status_change',
      });
    } else if (body.status === 'concluida') {
      updated.handlingByUserId = undefined;
      updated.handlingByUserName = undefined;
      updated.receiverName = body.receiverName?.trim() || updated.customerName;
      updated.completionNotes = body.completionNotes?.trim() || '';
      eventMessage = `Entrega concluída para ${updated.receiverName}.`;
      pushNotification({
        title: `Entrega #${updated.orderNumber} concluída`,
        message: `Pedido entregue com sucesso para ${updated.customerName} (${updated.neighborhood}).`,
        deliveryId: updated.id,
        orderNumber: updated.orderNumber,
        type: 'status_change',
      });
    } else if (body.status === 'cancelada') {
      updated.handlingByUserId = undefined;
      updated.handlingByUserName = undefined;
      eventMessage = `Pedido cancelado por ${actorName}.`;
      pushNotification({
        title: `Entrega #${updated.orderNumber} cancelada`,
        message: `Pedido para ${updated.customerName} foi marcado como cancelado.`,
        deliveryId: updated.id,
        orderNumber: updated.orderNumber,
        type: 'status_change',
      });
    } else if (body.status === 'pendente') {
      eventMessage = `Pedido retornado para pendente por ${actorName}.`;
    }
  } else if (body.driverId !== undefined && updated.driverName) {
    pushNotification({
      title: `Motorista definido (#${updated.orderNumber})`,
      message: `${updated.driverName} foi designado por ${actorName} para ${updated.customerName} (${updated.neighborhood}).`,
      deliveryId: updated.id,
      orderNumber: updated.orderNumber,
      type: 'assigned',
    });
  }

  if (eventMessage) {
    updated.history = [
      ...updated.history,
      {
        id: `evt-${Date.now()}`,
        timestamp: now,
        actorName,
        actorRole,
        message: eventMessage,
        status: updated.status,
      },
    ];
  }

  store.deliveries[idx] = updated;
  saveStore();
  broadcastUpdate('state_update');
  res.json({ delivery: updated, state: getFullState() });
});

app.post('/api/notifications/read', (req: Request, res: Response) => {
  const { userId, notificationId } = req.body as {
    userId?: string;
    notificationId?: string;
  };
  if (!userId) {
    res.status(400).json({ error: 'userId obrigatório' });
    return;
  }
  store.notifications = store.notifications.map((n) => {
    if (notificationId && n.id !== notificationId) return n;
    if (n.readBy.includes(userId)) return n;
    return { ...n, readBy: [...n.readBy, userId] };
  });
  saveStore();
  broadcastUpdate('state_update');
  res.json({ state: getFullState() });
});

app.post('/api/users', (req: Request, res: Response) => {
  const body = req.body as {
    name?: string;
    role?: UserRole;
    branch?: string;
    phone?: string;
    vehicle?: string;
    station?: string;
  };
  if (!body.name?.trim() || !body.role || !body.branch?.trim()) {
    res.status(400).json({ error: 'Nome, perfil e filial são obrigatórios.' });
    return;
  }
  const roleLabels: Record<UserRole, string> = {
    vendedor: 'Vendedor',
    operador: 'Operador',
    entregador: 'Entregador',
    administrador: 'Administrador',
  };
  const newUser: AppUser = {
    id: `usr-${Date.now()}`,
    name: body.name.trim(),
    role: body.role,
    branch: body.branch.trim(),
    phone: body.phone?.trim() || '(83) 99000-0000',
    vehicle: body.role === 'entregador' ? body.vehicle?.trim() || 'Veículo da Frota' : undefined,
    station: body.station?.trim() || undefined,
    active: true,
  };
  store.users = [...store.users, newUser];
  pushNotification({
    title: 'Novo usuário cadastrado',
    message: `${newUser.name} adicionado como ${roleLabels[newUser.role]} (${newUser.branch}).`,
    type: 'system',
  });
  saveStore();
  broadcastUpdate('state_update');
  res.status(201).json({ user: newUser, state: getFullState() });
});

app.patch('/api/users/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const body = req.body as {
    name?: string;
    role?: UserRole;
    branch?: string;
    phone?: string;
    vehicle?: string;
    station?: string;
    active?: boolean;
  };
  const idx = store.users.findIndex((u) => u.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Usuário não encontrado.' });
    return;
  }
  const prev = store.users[idx];
  const nextRole = body.role || prev.role;
  const isToggleOnly =
    body.name === undefined &&
    body.role === undefined &&
    body.branch === undefined &&
    body.phone === undefined &&
    body.vehicle === undefined &&
    body.station === undefined &&
    body.active === undefined;

  store.users[idx] = {
    ...prev,
    name: body.name !== undefined ? body.name.trim() : prev.name,
    role: nextRole,
    branch: body.branch !== undefined ? body.branch.trim() : prev.branch,
    phone: body.phone !== undefined ? body.phone.trim() : prev.phone,
    station: body.station !== undefined ? body.station.trim() || undefined : prev.station,
    vehicle:
      nextRole === 'entregador'
        ? body.vehicle !== undefined
          ? body.vehicle.trim() || 'Veículo da Frota'
          : prev.vehicle || 'Veículo da Frota'
        : undefined,
    active:
      body.active !== undefined
        ? body.active
        : isToggleOnly
        ? !prev.active
        : prev.active,
  };
  saveStore();
  broadcastUpdate('state_update');
  res.json({ user: store.users[idx], state: getFullState() });
});

app.delete('/api/users/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const idx = store.users.findIndex((u) => u.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Usuário não encontrado.' });
    return;
  }
  const removed = store.users[idx];
  store.users = store.users.filter((u) => u.id !== id);
  pushNotification({
    title: 'Usuário removido',
    message: `${removed.name} foi removido da equipe.`,
    type: 'system',
  });
  saveStore();
  broadcastUpdate('state_update');
  res.json({ state: getFullState() });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT || 3000);
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EletroTudo Entregas server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
