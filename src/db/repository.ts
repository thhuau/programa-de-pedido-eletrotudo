import { and, desc, eq } from 'drizzle-orm';
import type {
  AppNotification,
  AppUser,
  Delivery,
  DeliveryEvent,
  DeliveryStatus,
  DeliveryType,
  StoreState,
  UserRole,
} from '../types.ts';
import { db } from './index.ts';
import {
  deliveries,
  deliveryEvents,
  notifications,
  staffUsers,
} from './schema.ts';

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

export function getNeighborhoodCoords(neighborhood: string): { x: number; y: number } {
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


export async function seedInitialDataIfEmpty(): Promise<void> {
  try {
    const existingUsers = await db.select({ id: staffUsers.id }).from(staffUsers).limit(1);
    if (existingUsers.length > 0) {
      return;
    }

    const today = todayISO();

    await db
      .insert(staffUsers)
      .values([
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
      ])
      .onConflictDoNothing();

    await db
      .insert(deliveries)
      .values([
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
          coordX: 42,
          coordY: 38,
          createdAt: minutesAgoISO(14),
          updatedAt: minutesAgoISO(14),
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
          coordX: 58,
          coordY: 66,
          createdAt: minutesAgoISO(65),
          updatedAt: minutesAgoISO(22),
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
          coordX: 52,
          coordY: 83,
          createdAt: minutesAgoISO(190),
          updatedAt: minutesAgoISO(85),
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
          coordX: 74,
          coordY: 24,
          createdAt: minutesAgoISO(140),
          updatedAt: minutesAgoISO(35),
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
          coordX: 54,
          coordY: 36,
          createdAt: minutesAgoISO(45),
          updatedAt: minutesAgoISO(45),
        },
      ])
      .onConflictDoNothing();

    await db
      .insert(deliveryEvents)
      .values([
        {
          id: 'evt-1528-1',
          deliveryId: 'del-1528',
          timestamp: minutesAgoISO(14),
          actorName: 'Guilherme Pereira',
          actorRole: 'vendedor',
          message: 'Pedido cadastrado e enviado para a fila de entregas.',
          status: 'pendente',
        },
        {
          id: 'evt-1527-1',
          deliveryId: 'del-1527',
          timestamp: minutesAgoISO(65),
          actorName: 'Guilherme Pereira',
          actorRole: 'vendedor',
          message: 'Pedido expresso cadastrado.',
          status: 'pendente',
        },
        {
          id: 'evt-1527-2',
          deliveryId: 'del-1527',
          timestamp: minutesAgoISO(22),
          actorName: 'Rafael Costa',
          actorRole: 'entregador',
          message: 'Saiu para entrega com Rafael Costa.',
          status: 'em_rota',
        },
        {
          id: 'evt-1526-1',
          deliveryId: 'del-1526',
          timestamp: minutesAgoISO(190),
          actorName: 'Guilherme Pereira',
          actorRole: 'vendedor',
          message: 'Pedido cadastrado.',
          status: 'pendente',
        },
        {
          id: 'evt-1526-2',
          deliveryId: 'del-1526',
          timestamp: minutesAgoISO(85),
          actorName: 'Lucas Ferreira',
          actorRole: 'entregador',
          message: 'Entrega concluída para Carlos Lima (Proprietário).',
          status: 'concluida',
        },
        {
          id: 'evt-1525-1',
          deliveryId: 'del-1525',
          timestamp: minutesAgoISO(140),
          actorName: 'Guilherme Pereira',
          actorRole: 'vendedor',
          message: 'Entrega agendada registrada.',
          status: 'pendente',
        },
        {
          id: 'evt-1524-1',
          deliveryId: 'del-1524',
          timestamp: minutesAgoISO(45),
          actorName: 'Camila Andrade',
          actorRole: 'vendedor',
          message: 'Pedido expresso aguardando retirada.',
          status: 'pendente',
        },
      ])
      .onConflictDoNothing();

    await db
      .insert(notifications)
      .values([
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
      ])
      .onConflictDoNothing();
  } catch (error) {
    console.error('Database error seeding initial data:', error);
    throw new Error('Falha ao inicializar dados padrão no banco de dados.', {
      cause: error,
    });
  }
}

export async function fetchStoreSnapshot(): Promise<StoreState> {
  try {
    await seedInitialDataIfEmpty();

    const [userRows, deliveryRows, eventRows, notifRows] = await Promise.all([
      db.select().from(staffUsers),
      db.select().from(deliveries).orderBy(desc(deliveries.createdAt)),
      db.select().from(deliveryEvents),
      db.select().from(notifications).orderBy(desc(notifications.createdAt)).limit(60),
    ]);

    const eventsByDelivery = new Map<string, DeliveryEvent[]>();
    for (const evt of eventRows) {
      const list = eventsByDelivery.get(evt.deliveryId) || [];
      list.push({
        id: evt.id,
        timestamp: evt.timestamp,
        actorName: evt.actorName,
        actorRole: evt.actorRole as UserRole,
        message: evt.message,
        status: evt.status as DeliveryStatus,
      });
      eventsByDelivery.set(evt.deliveryId, list);
    }

    const mappedUsers: AppUser[] = userRows.map((u) => ({
      id: u.id,
      name: u.name,
      role: u.role as UserRole,
      branch: u.branch,
      phone: u.phone,
      vehicle: u.vehicle || undefined,
      station: u.station || undefined,
      active: u.active,
    }));

    const mappedDeliveries: Delivery[] = deliveryRows.map((d) => ({
      id: d.id,
      orderNumber: d.orderNumber,
      deliveryDate: d.deliveryDate,
      customerName: d.customerName,
      customerPhone: d.customerPhone,
      address: d.address,
      number: d.number,
      neighborhood: d.neighborhood,
      referencePoint: d.referencePoint,
      notes: d.notes,
      sellerId: d.sellerId,
      sellerName: d.sellerName,
      branch: d.branch,
      driverId: d.driverId || undefined,
      driverName: d.driverName || undefined,
      handlingByUserId: d.handlingByUserId || undefined,
      handlingByUserName: d.handlingByUserName || undefined,
      version: d.version,
      deliveryType: d.deliveryType as DeliveryType,
      status: d.status as DeliveryStatus,
      receiverName: d.receiverName || undefined,
      completionNotes: d.completionNotes || undefined,
      createdAt: d.createdAt,
      updatedAt: d.updatedAt,
      coords: { x: d.coordX, y: d.coordY },
      history: (eventsByDelivery.get(d.id) || []).sort((a, b) =>
        a.timestamp.localeCompare(b.timestamp)
      ),
    }));

    const mappedNotifications: AppNotification[] = notifRows.map((n) => ({
      id: n.id,
      title: n.title,
      message: n.message,
      deliveryId: n.deliveryId || undefined,
      orderNumber: n.orderNumber || undefined,
      type: n.type as AppNotification['type'],
      createdAt: n.createdAt,
      readBy: Array.isArray(n.readBy) ? n.readBy : [],
    }));

    return {
      users: mappedUsers,
      deliveries: mappedDeliveries,
      notifications: mappedNotifications,
    };
  } catch (error) {
    console.error('Database query failed in fetchStoreSnapshot:', error);
    throw new Error('Erro ao consultar dados no banco SQL.', { cause: error });
  }
}

export async function getStaffUserById(userId: string): Promise<AppUser | null> {
  try {
    const rows = await db
      .select()
      .from(staffUsers)
      .where(and(eq(staffUsers.id, userId), eq(staffUsers.active, true)))
      .limit(1);
    const u = rows[0];
    if (!u) return null;
    return {
      id: u.id,
      name: u.name,
      role: u.role as UserRole,
      branch: u.branch,
      phone: u.phone,
      vehicle: u.vehicle || undefined,
      station: u.station || undefined,
      active: u.active,
    };
  } catch (error) {
    console.error('Database query failed in getStaffUserById:', error);
    throw new Error('Erro ao buscar usuário no banco SQL.', { cause: error });
  }
}

export async function insertNotification(
  notif: Omit<AppNotification, 'id' | 'createdAt' | 'readBy'>
): Promise<void> {
  try {
    await db.insert(notifications).values({
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: notif.title,
      message: notif.message,
      deliveryId: notif.deliveryId || null,
      orderNumber: notif.orderNumber || null,
      type: notif.type,
      createdAt: new Date().toISOString(),
      readBy: [],
    });
  } catch (error) {
    console.error('Database error inserting notification:', error);
    throw new Error('Erro ao salvar notificação.', { cause: error });
  }
}

export async function createDeliveryRecord(input: {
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
  deliveryType: DeliveryType;
}): Promise<Delivery> {
  try {
    const now = new Date().toISOString();
    const id = `del-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const coords = getNeighborhoodCoords(input.neighborhood);

    await db.insert(deliveries).values({
      id,
      orderNumber: input.orderNumber,
      deliveryDate: input.deliveryDate,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      address: input.address,
      number: input.number,
      neighborhood: input.neighborhood,
      referencePoint: input.referencePoint,
      notes: input.notes,
      sellerId: input.sellerId,
      sellerName: input.sellerName,
      branch: input.branch,
      version: 1,
      deliveryType: input.deliveryType,
      status: 'pendente',
      coordX: coords.x,
      coordY: coords.y,
      createdAt: now,
      updatedAt: now,
    });

    const event: DeliveryEvent = {
      id: `evt-${Date.now()}`,
      timestamp: now,
      actorName: input.sellerName,
      actorRole: 'vendedor',
      message: 'Pedido cadastrado e enviado para a rota de entregas.',
      status: 'pendente',
    };

    await db.insert(deliveryEvents).values({
      id: event.id,
      deliveryId: id,
      timestamp: event.timestamp,
      actorName: event.actorName,
      actorRole: event.actorRole,
      message: event.message,
      status: event.status,
    });

    await insertNotification({
      title: `Nova entrega #${input.orderNumber}`,
      message: `${input.sellerName} enviou pedido para ${input.customerName} (${input.neighborhood}).`,
      deliveryId: id,
      orderNumber: input.orderNumber,
      type: 'new_order',
    });

    return {
      ...input,
      id,
      version: 1,
      status: 'pendente',
      createdAt: now,
      updatedAt: now,
      coords,
      history: [event],
    };
  } catch (error) {
    console.error('Database error creating delivery:', error);
    throw new Error('Erro ao salvar nova entrega no banco SQL.', { cause: error });
  }
}

export async function updateDeliveryRecord(
  id: string,
  patch: {
    status?: DeliveryStatus;
    driverId?: string;
    driverName?: string;
    receiverName?: string;
    completionNotes?: string;
    handlingAction?: 'claim' | 'release';
    expectedVersion?: number;
    actorId?: string;
    actorName: string;
    actorRole: UserRole;
  }
): Promise<{ conflictError?: string; delivery?: Delivery }> {
  try {
    const existingRows = await db
      .select()
      .from(deliveries)
      .where(eq(deliveries.id, id))
      .limit(1);

    const current = existingRows[0];
    if (!current) {
      return {};
    }

    if (
      typeof patch.expectedVersion === 'number' &&
      patch.expectedVersion !== current.version
    ) {
      return {
        conflictError:
          'Este pedido acabou de ser atualizado por outro operador. Os dados foram sincronizados.',
      };
    }

    if (
      patch.handlingAction === 'claim' &&
      current.handlingByUserId &&
      current.handlingByUserId !== patch.actorId
    ) {
      return {
        conflictError: `Pedido já está em atendimento por ${current.handlingByUserName}.`,
      };
    }

    const now = new Date().toISOString();
    const nextVersion = current.version + 1;

    let nextDriverId = current.driverId;
    let nextDriverName = current.driverName;
    let nextHandlingId = current.handlingByUserId;
    let nextHandlingName = current.handlingByUserName;
    let nextStatus = current.status as DeliveryStatus;
    let nextReceiver = current.receiverName;
    let nextCompletionNotes = current.completionNotes;
    let eventMessage = '';

    if (patch.handlingAction === 'claim') {
      nextHandlingId = patch.actorId || null;
      nextHandlingName = patch.actorName;
      eventMessage = `Atendimento assumido por ${patch.actorName}.`;
    } else if (patch.handlingAction === 'release') {
      nextHandlingId = null;
      nextHandlingName = null;
      eventMessage = `Atendimento liberado para a fila por ${patch.actorName}.`;
    }

    if (patch.driverId !== undefined) {
      nextDriverId = patch.driverId || null;
      nextDriverName = patch.driverName || null;
      if (patch.driverName) {
        eventMessage = `Entregador ${patch.driverName} atribuído por ${patch.actorName}.`;
      }
    }

    if (patch.status && patch.status !== current.status) {
      nextStatus = patch.status;
      if (patch.status === 'em_rota') {
        nextHandlingId = null;
        nextHandlingName = null;
        eventMessage = `${nextDriverName || patch.actorName} iniciou a rota de entrega.`;
        await insertNotification({
          title: `Entrega #${current.orderNumber} em rota`,
          message: `${nextDriverName || patch.actorName} saiu para entregar para ${current.customerName} (${current.neighborhood}).`,
          deliveryId: current.id,
          orderNumber: current.orderNumber,
          type: 'status_change',
        });
      } else if (patch.status === 'concluida') {
        nextHandlingId = null;
        nextHandlingName = null;
        nextReceiver = patch.receiverName?.trim() || current.customerName;
        nextCompletionNotes = patch.completionNotes?.trim() || '';
        eventMessage = `Entrega concluída para ${nextReceiver}.`;
        await insertNotification({
          title: `Entrega #${current.orderNumber} concluída`,
          message: `Pedido entregue com sucesso para ${current.customerName} (${current.neighborhood}).`,
          deliveryId: current.id,
          orderNumber: current.orderNumber,
          type: 'status_change',
        });
      } else if (patch.status === 'cancelada') {
        nextHandlingId = null;
        nextHandlingName = null;
        eventMessage = `Pedido cancelado por ${patch.actorName}.`;
        await insertNotification({
          title: `Entrega #${current.orderNumber} cancelada`,
          message: `Pedido para ${current.customerName} foi marcado como cancelado.`,
          deliveryId: current.id,
          orderNumber: current.orderNumber,
          type: 'status_change',
        });
      } else if (patch.status === 'pendente') {
        eventMessage = `Pedido retornado para pendente por ${patch.actorName}.`;
      }
    } else if (patch.driverId !== undefined && nextDriverName) {
      await insertNotification({
        title: `Motorista definido (#${current.orderNumber})`,
        message: `${nextDriverName} foi designado por ${patch.actorName} para ${current.customerName} (${current.neighborhood}).`,
        deliveryId: current.id,
        orderNumber: current.orderNumber,
        type: 'assigned',
      });
    }

    const updatedRows = await db
      .update(deliveries)
      .set({
        driverId: nextDriverId,
        driverName: nextDriverName,
        handlingByUserId: nextHandlingId,
        handlingByUserName: nextHandlingName,
        status: nextStatus,
        receiverName: nextReceiver,
        completionNotes: nextCompletionNotes,
        version: nextVersion,
        updatedAt: now,
      })
      .where(and(eq(deliveries.id, id), eq(deliveries.version, current.version)))
      .returning();

    if (updatedRows.length === 0) {
      return {
        conflictError:
          'Este pedido acabou de ser atualizado por outro operador. Os dados foram sincronizados.',
      };
    }

    if (eventMessage) {
      await db.insert(deliveryEvents).values({
        id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        deliveryId: id,
        timestamp: now,
        actorName: patch.actorName,
        actorRole: patch.actorRole,
        message: eventMessage,
        status: nextStatus,
      });
    }

    const updatedRow = updatedRows[0];
    const events = await db
      .select()
      .from(deliveryEvents)
      .where(eq(deliveryEvents.deliveryId, id));

    return {
      delivery: {
        id: updatedRow.id,
        orderNumber: updatedRow.orderNumber,
        deliveryDate: updatedRow.deliveryDate,
        customerName: updatedRow.customerName,
        customerPhone: updatedRow.customerPhone,
        address: updatedRow.address,
        number: updatedRow.number,
        neighborhood: updatedRow.neighborhood,
        referencePoint: updatedRow.referencePoint,
        notes: updatedRow.notes,
        sellerId: updatedRow.sellerId,
        sellerName: updatedRow.sellerName,
        branch: updatedRow.branch,
        driverId: updatedRow.driverId || undefined,
        driverName: updatedRow.driverName || undefined,
        handlingByUserId: updatedRow.handlingByUserId || undefined,
        handlingByUserName: updatedRow.handlingByUserName || undefined,
        version: updatedRow.version,
        deliveryType: updatedRow.deliveryType as DeliveryType,
        status: updatedRow.status as DeliveryStatus,
        receiverName: updatedRow.receiverName || undefined,
        completionNotes: updatedRow.completionNotes || undefined,
        createdAt: updatedRow.createdAt,
        updatedAt: updatedRow.updatedAt,
        coords: { x: updatedRow.coordX, y: updatedRow.coordY },
        history: events.map((e) => ({
          id: e.id,
          timestamp: e.timestamp,
          actorName: e.actorName,
          actorRole: e.actorRole as UserRole,
          message: e.message,
          status: e.status as DeliveryStatus,
        })),
      },
    };
  } catch (error) {
    console.error('Database error updating delivery:', error);
    throw new Error('Erro ao atualizar entrega no banco SQL.', { cause: error });
  }
}

export async function markNotificationsRead(userId: string, notificationId?: string) {
  try {
    const rows = notificationId
      ? await db
          .select()
          .from(notifications)
          .where(eq(notifications.id, notificationId))
      : await db.select().from(notifications);

    for (const row of rows) {
      const readBy = Array.isArray(row.readBy) ? row.readBy : [];
      if (!readBy.includes(userId)) {
        await db
          .update(notifications)
          .set({ readBy: [...readBy, userId] })
          .where(eq(notifications.id, row.id));
      }
    }
  } catch (error) {
    console.error('Database error marking notifications read:', error);
    throw new Error('Erro ao atualizar notificações.', { cause: error });
  }
}

export async function createStaffUser(input: {
  name: string;
  role: UserRole;
  branch: string;
  phone: string;
  vehicle?: string;
  station?: string;
}): Promise<AppUser> {
  try {
    const id = `usr-${Date.now()}`;
    const roleLabels: Record<UserRole, string> = {
      vendedor: 'Vendedor',
      operador: 'Operador',
      entregador: 'Entregador',
      administrador: 'Administrador',
    };

    const inserted = await db
      .insert(staffUsers)
      .values({
        id,
        name: input.name,
        role: input.role,
        branch: input.branch,
        phone: input.phone,
        vehicle: input.role === 'entregador' ? input.vehicle || 'Veículo da Frota' : null,
        station: input.role !== 'entregador' ? input.station || null : null,
        active: true,
      })
      .returning();

    await insertNotification({
      title: 'Novo usuário cadastrado',
      message: `${input.name} adicionado como ${roleLabels[input.role]} (${input.branch}).`,
      type: 'system',
    });

    const u = inserted[0];
    return {
      id: u.id,
      name: u.name,
      role: u.role as UserRole,
      branch: u.branch,
      phone: u.phone,
      vehicle: u.vehicle || undefined,
      station: u.station || undefined,
      active: u.active,
    };
  } catch (error) {
    console.error('Database error creating staff user:', error);
    throw new Error('Erro ao cadastrar colaborador no banco SQL.', { cause: error });
  }
}

export async function updateStaffUser(
  id: string,
  patch: {
    name?: string;
    role?: UserRole;
    branch?: string;
    phone?: string;
    vehicle?: string;
    station?: string;
    active?: boolean;
  }
): Promise<AppUser | null> {
  try {
    const existing = await db
      .select()
      .from(staffUsers)
      .where(eq(staffUsers.id, id))
      .limit(1);

    const prev = existing[0];
    if (!prev) return null;

    const nextRole = patch.role || (prev.role as UserRole);
    const isToggleOnly =
      patch.name === undefined &&
      patch.role === undefined &&
      patch.branch === undefined &&
      patch.phone === undefined &&
      patch.vehicle === undefined &&
      patch.station === undefined &&
      patch.active === undefined;

    const updated = await db
      .update(staffUsers)
      .set({
        name: patch.name !== undefined ? patch.name.trim() : prev.name,
        role: nextRole,
        branch: patch.branch !== undefined ? patch.branch.trim() : prev.branch,
        phone: patch.phone !== undefined ? patch.phone.trim() : prev.phone,
        station:
          nextRole !== 'entregador'
            ? patch.station !== undefined
              ? patch.station.trim() || null
              : prev.station
            : null,
        vehicle:
          nextRole === 'entregador'
            ? patch.vehicle !== undefined
              ? patch.vehicle.trim() || 'Veículo da Frota'
              : prev.vehicle || 'Veículo da Frota'
            : null,
        active:
          patch.active !== undefined
            ? patch.active
            : isToggleOnly
            ? !prev.active
            : prev.active,
      })
      .where(eq(staffUsers.id, id))
      .returning();

    const u = updated[0];
    return {
      id: u.id,
      name: u.name,
      role: u.role as UserRole,
      branch: u.branch,
      phone: u.phone,
      vehicle: u.vehicle || undefined,
      station: u.station || undefined,
      active: u.active,
    };
  } catch (error) {
    console.error('Database error updating staff user:', error);
    throw new Error('Erro ao atualizar colaborador no banco SQL.', { cause: error });
  }
}

export async function deleteStaffUser(id: string): Promise<boolean> {
  try {
    const deleted = await db
      .delete(staffUsers)
      .where(eq(staffUsers.id, id))
      .returning();

    if (deleted.length === 0) return false;

    await insertNotification({
      title: 'Usuário removido',
      message: `${deleted[0].name} foi removido da equipe.`,
      type: 'system',
    });
    return true;
  } catch (error) {
    console.error('Database error deleting staff user:', error);
    throw new Error('Erro ao remover colaborador no banco SQL.', { cause: error });
  }
}
