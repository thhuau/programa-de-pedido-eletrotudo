-- Banco de Dados PostgreSQL — EletroTudo Entregas
-- Tabelas relacionais, chaves estrangeiras, validações e índices

CREATE TABLE IF NOT EXISTS staff_users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('vendedor', 'operador', 'entregador', 'administrador')),
    branch TEXT NOT NULL,
    phone TEXT NOT NULL,
    vehicle TEXT,
    station TEXT,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS deliveries (
    id TEXT PRIMARY KEY,
    order_number TEXT NOT NULL,
    delivery_date TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    address TEXT NOT NULL,
    number TEXT NOT NULL,
    neighborhood TEXT NOT NULL,
    reference_point TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    seller_id TEXT NOT NULL REFERENCES staff_users(id) ON DELETE RESTRICT,
    seller_name TEXT NOT NULL,
    branch TEXT NOT NULL,
    driver_id TEXT REFERENCES staff_users(id) ON DELETE SET NULL,
    driver_name TEXT,
    handling_by_user_id TEXT REFERENCES staff_users(id) ON DELETE SET NULL,
    handling_by_user_name TEXT,
    version INTEGER NOT NULL DEFAULT 1,
    delivery_type TEXT NOT NULL DEFAULT 'normal' CHECK (delivery_type IN ('normal', 'expressa', 'agendada')),
    status TEXT NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'em_rota', 'concluida', 'cancelada')),
    receiver_name TEXT,
    completion_notes TEXT,
    coord_x INTEGER NOT NULL DEFAULT 50,
    coord_y INTEGER NOT NULL DEFAULT 50,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS delivery_events (
    id TEXT PRIMARY KEY,
    delivery_id TEXT NOT NULL REFERENCES deliveries(id) ON DELETE CASCADE,
    timestamp TEXT NOT NULL,
    actor_name TEXT NOT NULL,
    actor_role TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    delivery_id TEXT REFERENCES deliveries(id) ON DELETE SET NULL,
    order_number TEXT,
    type TEXT NOT NULL,
    created_at TEXT NOT NULL,
    read_by JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_staff_users_role_active ON staff_users(role, active);
CREATE INDEX IF NOT EXISTS idx_deliveries_status ON deliveries(status);
CREATE INDEX IF NOT EXISTS idx_deliveries_order_number ON deliveries(order_number);
CREATE INDEX IF NOT EXISTS idx_delivery_events_delivery_id ON delivery_events(delivery_id);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);
