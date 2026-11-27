import type { NextFunction, Request, Response } from 'express';
import {
  createStaffUser,
  deleteStaffUser,
  fetchStoreSnapshot,
  updateStaffUser,
} from '../../src/db/repository.ts';
import type { UserRole } from '../../src/types.ts';
import type { AuthRequest } from '../middleware/auth.ts';
import { broadcastFullState } from '../services/storeService.ts';

const VALID_ROLES: UserRole[] = [
  'vendedor',
  'operador',
  'entregador',
  'administrador',
];

export async function listUsers(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const snapshot = await fetchStoreSnapshot();
    res.json({ users: snapshot.users });
  } catch (error) {
    next(error);
  }
}

export async function createUser(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  const body = req.body as {
    name?: string;
    role?: UserRole;
    branch?: string;
    phone?: string;
    vehicle?: string;
    station?: string;
  };

  if (
    !body.name?.trim() ||
    !body.role ||
    !VALID_ROLES.includes(body.role) ||
    !body.branch?.trim()
  ) {
    res.status(400).json({ error: 'Nome, perfil válido e filial são obrigatórios.' });
    return;
  }

  try {
    const user = await createStaffUser({
      name: body.name.trim(),
      role: body.role,
      branch: body.branch.trim(),
      phone: body.phone?.trim() || '(83) 99000-0000',
      vehicle: body.vehicle?.trim(),
      station: body.station?.trim(),
    });
    const state = await broadcastFullState('state_update');
    res.status(201).json({ user, state });
  } catch (error) {
    next(error);
  }
}

export async function updateUser(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  const body = req.body as {
    name?: string;
    role?: UserRole;
    branch?: string;
    phone?: string;
    vehicle?: string;
    station?: string;
    active?: boolean;
  };

  if (body.role && !VALID_ROLES.includes(body.role)) {
    res.status(400).json({ error: 'Perfil inválido.' });
    return;
  }

  try {
    const user = await updateStaffUser(req.params.id, body);
    if (!user) {
      res.status(404).json({ error: 'Usuário não encontrado.' });
      return;
    }
    const state = await broadcastFullState('state_update');
    res.json({ user, state });
  } catch (error) {
    next(error);
  }
}

export async function deleteUser(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  if (req.params.id === req.staffUser?.id) {
    res.status(400).json({ error: 'Você não pode excluir seu próprio usuário ativo.' });
    return;
  }

  try {
    const deleted = await deleteStaffUser(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Usuário não encontrado.' });
      return;
    }
    const state = await broadcastFullState('state_update');
    res.json({ state });
  } catch (error: unknown) {
    const cause =
      error instanceof Error && 'cause' in error
        ? (error.cause as { code?: string })
        : undefined;
    if (cause?.code === '23503') {
      res.status(409).json({
        error:
          'Não é possível remover este colaborador pois existem entregas vinculadas a ele. Desative o acesso em vez de excluir.',
      });
      return;
    }
    next(error);
  }
}
