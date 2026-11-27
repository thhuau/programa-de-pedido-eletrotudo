import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const authAccounts = pgTable('auth_accounts', {
  uid: text('uid').primaryKey(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const staffUsers = pgTable('staff_users', {
  id: text('id').primaryKey(),
  authUid: text('auth_uid').references(() => authAccounts.uid, {
    onDelete: 'set null',
  }),
  name: text('name').notNull(),
  role: text('role').notNull(),
  branch: text('branch').notNull(),
  phone: text('phone').notNull(),
  vehicle: text('vehicle'),
  station: text('station'),
  active: boolean('active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const deliveries = pgTable('deliveries', {
  id: text('id').primaryKey(),
  orderNumber: text('order_number').notNull(),
  deliveryDate: text('delivery_date').notNull(),
  customerName: text('customer_name').notNull(),
  customerPhone: text('customer_phone').notNull(),
  address: text('address').notNull(),
  number: text('number').notNull(),
  neighborhood: text('neighborhood').notNull(),
  referencePoint: text('reference_point').default('').notNull(),
  notes: text('notes').default('').notNull(),
  sellerId: text('seller_id')
    .references(() => staffUsers.id, { onDelete: 'restrict' })
    .notNull(),
  sellerName: text('seller_name').notNull(),
  branch: text('branch').notNull(),
  driverId: text('driver_id').references(() => staffUsers.id, {
    onDelete: 'set null',
  }),
  driverName: text('driver_name'),
  handlingByUserId: text('handling_by_user_id').references(() => staffUsers.id, {
    onDelete: 'set null',
  }),
  handlingByUserName: text('handling_by_user_name'),
  version: integer('version').default(1).notNull(),
  deliveryType: text('delivery_type').default('normal').notNull(),
  status: text('status').default('pendente').notNull(),
  receiverName: text('receiver_name'),
  completionNotes: text('completion_notes'),
  coordX: integer('coord_x').default(50).notNull(),
  coordY: integer('coord_y').default(50).notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const deliveryEvents = pgTable('delivery_events', {
  id: text('id').primaryKey(),
  deliveryId: text('delivery_id')
    .references(() => deliveries.id, { onDelete: 'cascade' })
    .notNull(),
  timestamp: text('timestamp').notNull(),
  actorName: text('actor_name').notNull(),
  actorRole: text('actor_role').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull(),
});

export const notifications = pgTable('notifications', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  message: text('message').notNull(),
  deliveryId: text('delivery_id').references(() => deliveries.id, {
    onDelete: 'set null',
  }),
  orderNumber: text('order_number'),
  type: text('type').notNull(),
  createdAt: text('created_at').notNull(),
  readBy: jsonb('read_by').$type<string[]>().default([]).notNull(),
});

export const authAccountsRelations = relations(authAccounts, ({ many }) => ({
  staffProfiles: many(staffUsers),
}));

export const staffUsersRelations = relations(staffUsers, ({ one, many }) => ({
  account: one(authAccounts, {
    fields: [staffUsers.authUid],
    references: [authAccounts.uid],
  }),
  soldDeliveries: many(deliveries, { relationName: 'seller' }),
  drivenDeliveries: many(deliveries, { relationName: 'driver' }),
}));

export const deliveriesRelations = relations(deliveries, ({ one, many }) => ({
  seller: one(staffUsers, {
    fields: [deliveries.sellerId],
    references: [staffUsers.id],
    relationName: 'seller',
  }),
  driver: one(staffUsers, {
    fields: [deliveries.driverId],
    references: [staffUsers.id],
    relationName: 'driver',
  }),
  events: many(deliveryEvents),
}));

export const deliveryEventsRelations = relations(deliveryEvents, ({ one }) => ({
  delivery: one(deliveries, {
    fields: [deliveryEvents.deliveryId],
    references: [deliveries.id],
  }),
}));
