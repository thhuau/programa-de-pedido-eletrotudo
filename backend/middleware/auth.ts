import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { getStaffUserById } from '../../src/db/repository.ts';
import type { AppUser, UserRole } from '../../src/types.ts';

const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  return process.env.SESSION_SECRET || EPHEMERAL_SECRET;
}

interface StaffTokenPayload {
  uid: string;
  role: UserRole;
  sid: string;
  exp: number;
}

export interface AuthRequest extends Request {
  staffUser?: AppUser;
  staffSessionId?: string;
}

export function issueStaffSessionToken(user: AppUser, sessionId: string): string {
  const payload: StaffTokenPayload = {
    uid: user.id,
    role: user.role,
    sid: sessionId,
    exp: Date.now() + 1000 * 60 * 60 * 12,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyStaffSessionToken(token: string): StaffTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as StaffTokenPayload;
    if (!parsed.uid || !parsed.exp || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export const requireStaffSession = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Selecione um perfil para realizar esta operação.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  const payload = verifyStaffSessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Sessão expirada ou inválida. Selecione seu perfil novamente.' });
    return;
  }

  try {
    const staffUser = await getStaffUserById(payload.uid);
    if (!staffUser || !staffUser.active) {
      res.status(403).json({ error: 'Colaborador inativo ou não encontrado.' });
      return;
    }
    req.staffUser = staffUser;
    req.staffSessionId = payload.sid;
    next();
  } catch (error) {
    console.error('Error verifying staff session:', error);
    res.status(500).json({ error: 'Erro ao validar sessão do colaborador.' });
  }
};

export const requireRole = (...allowedRoles: UserRole[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.staffUser) {
      res.status(401).json({ error: 'Sessão de colaborador não autenticada.' });
      return;
    }
    if (!allowedRoles.includes(req.staffUser.role)) {
      res.status(403).json({ error: 'Seu perfil não possui permissão para esta ação.' });
      return;
    }
    next();
  };
};
