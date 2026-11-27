import type { NextFunction, Request, Response } from 'express';
import {
  createDeliveryRecord,
  fetchStoreSnapshot,
  updateDeliveryRecord,
} from '../../src/db/repository.ts';
import type { DeliveryStatus, DeliveryType } from '../../src/types.ts';
import type { AuthRequest } from '../middleware/auth.ts';
import { broadcastFullState } from '../services/storeService.ts';

const VALID_STATUSES: DeliveryStatus[] = [
  'pendente',
  'em_rota',
  'concluida',
  'cancelada',
];

export async function listDeliveries(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const snapshot = await fetchStoreSnapshot();
    res.json({ deliveries: snapshot.deliveries });
  } catch (error) {
    next(error);
  }
}

export async function getDeliveryById(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const snapshot = await fetchStoreSnapshot();
    const delivery = snapshot.deliveries.find((d) => d.id === req.params.id);
    if (!delivery) {
      res.status(404).json({ error: 'Entrega não encontrada.' });
      return;
    }
    res.json({ delivery });
  } catch (error) {
    next(error);
  }
}

export async function createDelivery(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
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

  try {
    const deliveryType: DeliveryType =
      body.deliveryType === 'expressa' || body.deliveryType === 'agendada'
        ? body.deliveryType
        : 'normal';

    const now = new Date();
    const fallbackDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(now.getDate()).padStart(2, '0')}`;

    const staffUser = req.staffUser!;
    const delivery = await createDeliveryRecord({
      orderNumber: body.orderNumber.trim().replace(/^#/, ''),
      deliveryDate: body.deliveryDate?.trim() || fallbackDate,
      customerName: body.customerName.trim(),
      customerPhone: body.customerPhone.trim(),
      address: body.address.trim(),
      number: body.number.trim(),
      neighborhood: body.neighborhood.trim(),
      referencePoint: body.referencePoint?.trim() || '',
      notes: body.notes?.trim().slice(0, 200) || '',
      sellerId: staffUser.id,
      sellerName: staffUser.name,
      branch: staffUser.branch,
      deliveryType,
    });

    const state = await broadcastFullState('state_update');
    res.status(201).json({ delivery, state });
  } catch (error) {
    next(error);
  }
}

export async function updateDelivery(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  const { id } = req.params;
  const body = req.body as {
    status?: DeliveryStatus;
    driverId?: string;
    driverName?: string;
    receiverName?: string;
    completionNotes?: string;
    handlingAction?: 'claim' | 'release';
    expectedVersion?: number;
  };

  if (body.status && !VALID_STATUSES.includes(body.status)) {
    res.status(400).json({ error: 'Status de entrega inválido.' });
    return;
  }

  if (
    body.handlingAction &&
    body.handlingAction !== 'claim' &&
    body.handlingAction !== 'release'
  ) {
    res.status(400).json({ error: 'Ação de atendimento inválida.' });
    return;
  }

  try {
    const staffUser = req.staffUser!;
    const result = await updateDeliveryRecord(id, {
      ...body,
      actorId: staffUser.id,
      actorName: staffUser.name,
      actorRole: staffUser.role,
    });

    if (result.conflictError) {
      const state = await broadcastFullState('state_update');
      res.status(409).json({ error: result.conflictError, state });
      return;
    }

    if (!result.delivery) {
      res.status(404).json({ error: 'Entrega não encontrada.' });
      return;
    }

    const state = await broadcastFullState('state_update');
    res.json({ delivery: result.delivery, state });
  } catch (error) {
    next(error);
  }
}
