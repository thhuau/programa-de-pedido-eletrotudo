import { Router } from 'express';
import {
  createDelivery,
  getDeliveryById,
  listDeliveries,
  updateDelivery,
} from '../controllers/deliveryController.ts';
import {
  listNotifications,
  markNotificationsAsRead,
} from '../controllers/notificationController.ts';
import {
  createSession,
  getHealth,
  getState,
  streamEvents,
  updatePresence,
} from '../controllers/sessionController.ts';
import {
  createUser,
  deleteUser,
  listUsers,
  updateUser,
} from '../controllers/userController.ts';
import { requireRole, requireStaffSession } from '../middleware/auth.ts';
import { apiNotFoundHandler } from '../middleware/errorHandler.ts';

export const apiRouter = Router();

// System & real-time session routes
apiRouter.get('/health', getHealth);
apiRouter.get('/state', getState);
apiRouter.get('/events', streamEvents);
apiRouter.post('/session', createSession);
apiRouter.post('/presence', requireStaffSession, updatePresence);

// Deliveries routes
apiRouter.get('/deliveries', listDeliveries);
apiRouter.get('/deliveries/:id', getDeliveryById);
apiRouter.post(
  '/deliveries',
  requireStaffSession,
  requireRole('vendedor', 'operador', 'administrador'),
  createDelivery
);
apiRouter.patch('/deliveries/:id', requireStaffSession, updateDelivery);

// Notifications routes
apiRouter.get('/notifications', listNotifications);
apiRouter.post('/notifications/read', requireStaffSession, markNotificationsAsRead);

// Staff users management routes (admin-only mutations)
apiRouter.get('/users', listUsers);
apiRouter.post('/users', requireStaffSession, requireRole('administrador'), createUser);
apiRouter.patch('/users/:id', requireStaffSession, requireRole('administrador'), updateUser);
apiRouter.delete('/users/:id', requireStaffSession, requireRole('administrador'), deleteUser);

apiRouter.use(apiNotFoundHandler);
